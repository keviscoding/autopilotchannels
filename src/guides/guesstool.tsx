import type { Block } from './types';
import { Rich } from './rich';
import { CopyBtn, useSaved } from './sheets';
import { clean, S, type Say } from './follow';
import { Out } from './followtools';

/** TEAPOT: made-up pairs of channels. Tap A or B, then see what we'd say and the line on YouTube's page behind it. */
export function GuessPairs({ b }: { b: Extract<Block, { type: 'guesspairs' }> }) {
  const [g, save] = useSaved<string[]>('gd-guesspairs', b.pairs.map(() => ''), (x) => Array.isArray(x) && x.length === b.pairs.length && x.every((v) => ['', 'A', 'B'].includes(v as string)));
  const same = b.pairs.filter((p, i) => g[i] === p.answer).length;
  return (
    <div className="gd-guess">
      {b.pairs.map((p, i) => (
        <section key={p.a.name} className="gd-end gd-guess__pair" aria-label={`Pair ${i + 1}`}>
          <b className="gd-end__title">{p.title}</b>
          <p className="gd-guess__made">We made both of these up</p>
          {(['A', 'B'] as const).map((k) => {
            const ch = k === 'A' ? p.a : p.b;
            return (
              <div key={k} className={`gd-guess__ch${g[i] && p.answer === k ? ' is-ours' : ''}`}>
                <i>{k}</i>
                <div><b>{ch.name}</b><p>{ch.how}</p><ul>{ch.titles.map((t) => <li key={t}>{t}</li>)}</ul></div>
              </div>
            );
          })}
          {!g[i] ? (
            <div className="gd-pick" role="group" aria-label={`Which one should get paid, pair ${i + 1}?`}>
              <b>Which one should get paid?</b>
              <div>{(['A', 'B'] as const).map((k) => <button key={k} type="button" onClick={() => save(g.map((v, j) => (j === i ? k : v)))}>{k}</button>)}</div>
            </div>
          ) : (
            <div className="gd-end__out is-ok" aria-live="polite">
              <strong>I'd say {p.answer}{g[i] === p.answer ? ', same as you' : ''}</strong>
              <p><Rich text={p.why} /></p>
              <p><b>YouTube's page:</b> <Rich text={p.line} /></p>
            </div>
          )}
        </section>
      ))}
      {g.every(Boolean) && (
        <p className="gd-guess__end"><b>We agreed on {same} of {b.pairs.length}.</b> It's YouTube's call, though, not ours. <button type="button" onClick={() => save(b.pairs.map(() => ''))}>Guess again</button></p>
      )}
    </div>
  );
}

type Mine = { t: string; n: string };
const NONE: Mine[] = [0, 1, 2].map(() => ({ t: '', n: '' }));
const word = (s: string) => clean(s).toLowerCase().replace(/[^\p{L}\p{N} ]/gu, '');
const NOTHING = /^(nothing|not much|no|none|idk|same|same thing|i ?don'?t know|dont know)$/;
export function readMine(p: Mine[]): Say {
  const left = p.filter((v) => !clean(v.t) || !clean(v.n)).length;
  if (left === 3) return S('wait', 'Start with your newest', 'Write the title, then one thing they\'d only find out in that video.');
  if (left) return S('wait', `${left} to go`, '');
  const n = p.map((v) => word(v.n));
  if (n.some((x) => NOTHING.test(x))) return S('mind', 'One of them has nothing new in it', '**So you know what to change.** Give your next video one thing nobody\'s heard from you before.');
  if (new Set(n).size < 3) return S('mind', "You've written the same thing twice", "**Two of these might feel like the same video.** Make the next one about something else.");
  return S('ok', 'Three different answers', "**That's a good sign, not a yes from YouTube.** Now swap the thumbnails in your head. Would anybody notice?");
}
/** TEAPOT: now do yours. */
export function LastThree({ b }: { b: Extract<Block, { type: 'lastthree' }> }) {
  const [p, save] = useSaved<Mine[]>('gd-lastthree', NONE, (x) => Array.isArray(x) && x.length === 3 && x.every((v) => v && typeof v.t === 'string' && typeof v.n === 'string'));
  const put = (i: number, o: Partial<Mine>) => save(p.map((v, j) => (j === i ? { ...v, ...o } : v)));
  const any = p.some((v) => clean(v.t) || clean(v.n));
  return (
    <div className="gd-end gd-three">
      <b className="gd-end__title">{b.title}</b>
      {p.map((v, i) => (
        <fieldset key={i} className="gd-row5">
          <legend>{['Newest', 'The one before', 'And the one before that'][i]}</legend>
          <label><span>The title</span><input type="text" maxLength={100} value={v.t} placeholder={i === 0 ? 'like: Blue Teapot' : ''} onChange={(e) => put(i, { t: e.target.value })} /></label>
          <label><span>What's new in this one?</span><input type="text" maxLength={160} value={v.n} placeholder={i === 0 ? 'like: nothing, it just turns around' : ''} onChange={(e) => put(i, { n: e.target.value })} /></label>
        </fieldset>
      ))}
      <Out r={readMine(p)} />
      <div className="gd-end__foot">
        {any && <CopyBtn label="Copy my three" text={() => p.filter((v) => clean(v.t)).map((v) => `${clean(v.t)}\nNew: ${clean(v.n) || '?'}`).join('\n\n')} />}
        {any && <button type="button" onClick={() => save(NONE)}>Start again</button>}
      </div>
      {b.note && <p className="gd-end__note"><Rich text={b.note} /></p>}
    </div>
  );
}

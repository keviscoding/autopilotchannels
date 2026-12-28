/** TWICE page's tools: the rule before and after 1 February, views left, and the five-part plan. Sums in twice.ts. */
import { useEffect, useState } from 'react';
import type { Block } from './types';
import { Rich } from './rich';
import { CopyBtn, useSaved } from './sheets';
import { sheetPic } from './pic';
import { changed, checkBig, checkPart, clock, hoursLeft, NEW, nice, NO_FIVE, NO_HOURS, NO_PART, OLD, type Five, type Hours, type Part } from './twice';

/** False while the page is built, then the reader's own date decides. */
function useChanged() {
  const [on, setOn] = useState(false);
  useEffect(() => setOn(changed(new Date())), []);
  return on;
}

/** A line that turns over by itself on 1 February 2027. */
export function FromFeb({ before, after }: { before: string; after: string }) {
  return <Rich text={useChanged() ? after : before} />;
}

export function RuleSwitch({ b }: { b: Extract<Block, { type: 'ruleswitch' }> }) {
  const on = useChanged();
  return (
    <div className="gd-rule">
      <p className="gd-rule__top"><Rich text={on ? b.after : b.before} /></p>
      <table>
        <thead><tr><th scope="col">To earn from ads</th><th scope="col">{on ? 'Before' : 'Now'}</th><th scope="col">{on ? 'Now' : 'From Feb 1'}</th></tr></thead>
        <tbody>{b.rows.map((r) => <tr key={r[0]}><th scope="row">{r[0]}</th><td className={on ? 'is-old' : ''}>{r[1]}</td><td className={r[1] === r[2] ? '' : 'is-new'}>{r[2]}</td></tr>)}</tbody>
      </table>
      <p className="gd-rule__in"><Rich text={on ? b.inAfter : b.inBefore} /></p>
    </div>
  );
}

export function HoursLeft({ b }: { b: Extract<Block, { type: 'hoursleft' }> }) {
  const on = useChanged();
  const [h, save] = useSaved<Hours>('gd-twice-hours', NO_HOURS, (x) => !!x && (Object.keys(NO_HOURS) as (keyof Hours)[]).every((k) => typeof (x as Hours)[k] === 'string'));
  const r = hoursLeft(h);
  const box = (k: keyof Hours, label: string, ph: string) => <label className="gd-calc__one"><span>{label}</span><input inputMode={k === 'len' || k === 'watch' ? 'text' : 'numeric'} maxLength={12} value={h[k]} placeholder={ph} onChange={(e) => save({ ...h, [k]: e.target.value })} /></label>;
  const near = r.have >= OLD ? `You've already got ${OLD.toLocaleString('en-US')} hours. ${on ? '' : "If you've got 1,000 subscribers too, apply now. "}` : r.have >= 3000 ? `You're ${Math.ceil(OLD - r.have).toLocaleString('en-US')} hours away from 4,000. ` : '';
  return (
    <div className="gd-calc gd-bar gd-hl">
      <b className="gd-calc__title">{b.title}</b>
      <div className="gd-ck__two">
        {box('have', 'Watch hours so far', 'like 850')}
        {box('len', 'Video length', 'like 15')}
        {box('watch', 'How long they watch', '4:30 or 35%')}
        {box('vids', 'Videos to do it in', 'like 10')}
      </div>
      <div className="gd-calc__out gd-ck__out" aria-live="polite">
        {r.say ? <p>{r.say}</p> : r.have >= NEW ? <p><b>You've got the hours.</b> You also need 1,000 subscribers. Then apply in the Earn tab, and YouTube looks at your whole channel.</p> : (
          <>
            {on ? null : r.old > 0 && <p>On today's rule: <b>{nice(r.old)} more views</b></p>}
            <span>{on ? 'Views you still need' : 'Views you still need from February 1'}</span>
            <strong>{nice(r.now)}</strong>
            {r.vids > 0 && <p>That's {nice(Math.ceil(r.now / r.vids))} views {r.vids === 1 ? 'on one video' : `on each of ${r.vids.toLocaleString('en-US')} videos`}.</p>}
            <p className="gd-ck__sm">People watch {clock(r.avg)} of your video, about {r.pct}%.</p>
          </>
        )}
      </div>
      {!r.say && r.have < NEW && (r.longer.length > 0 ? (
        <div className="gd-calc__out gd-ck__out">
          <span>If they stayed longer</span>
          {r.longer.map((x) => <div className="gd-hl__row" key={x.add}><span>{x.add} more minute{x.add > 1 ? 's' : ''} ({x.at})</span><b>{nice(x.views)} views</b></div>)}
        </div>
      ) : <div className="gd-calc__out gd-ck__out"><p>There isn't another minute left in your video for them to watch. A longer one might help, if you've got enough to say.</p></div>)}
      {!r.say && near && r.have < NEW && !on && <p className="gd-hl__near"><Rich text={`**${near.trim()}** A review usually takes about a month. YouTube doesn't say what happens to channels still waiting on February 1, so don't count on it.`} /></p>}
      <div className="gd-calc__presets gd-world__eg">
        <button type="button" onClick={() => save(b.example)}>Try an example</button>
        <button type="button" onClick={() => save(NO_HOURS)}>Clear</button>
      </div>
      {b.note && <p className="gd-calc__note"><Rich text={b.note} /></p>}
    </div>
  );
}

const ok = (x: unknown) => { const f = x as Five; return !!f && typeof f.big === 'string' && typeof f.ans === 'string' && Array.isArray(f.parts) && f.parts.length === 5 && f.parts.every((p) => !!p && typeof p.q === 'string' && typeof p.a === 'string' && typeof p.n === 'string'); };
export function FiveParts({ b }: { b: Extract<Block, { type: 'fiveparts' }> }) {
  const [f, save] = useSaved<Five>('gd-twice-five', NO_FIVE, ok);
  const [pic, setPic] = useState('');
  const [said, setSaid] = useState('');
  const put = (x: Five) => { save(x); setPic(''); setSaid(''); };
  const part = (i: number, d: Partial<Part>) => put({ ...f, parts: f.parts.map((p, j) => (j === i ? { ...p, ...d } : p)) });
  const top = checkBig(f);
  const res = f.parts.map((_, i) => checkPart(f, i));
  const n = res.filter((r) => r.state === 'ok').length;
  const blank = top.state === 'blank' && res.every((r) => r.state === 'blank');
  const area = (label: string, v: string, ph: string, on: (s: string) => void) => <label><span>{label}</span><textarea rows={2} maxLength={300} value={v} placeholder={ph} onChange={(e) => on(e.target.value)} /></label>;
  const text = () => [`My five parts${f.big.trim() ? `\nThe big question: ${f.big.trim()}` : ''}${f.ans.trim() ? `\nThe answer: ${f.ans.trim()}` : ''}`, ...f.parts.map((p, i) => `Part ${i + 1}\nQuestion: ${p.q.trim() || '(empty)'}\nAnswer: ${p.a.trim() || '(empty)'}\n${i < 4 ? 'Why they stay' : 'How it ends'}: ${p.n.trim() || '(empty)'}`)].join('\n\n');
  const draw = () => { const u = sheetPic('My five parts', f.big.trim(), f.parts.map((p, i) => ({ head: `Part ${i + 1}`, text: p.q.trim() || '(no question yet)' }))); setPic(u); setSaid(u ? '' : "Your browser wouldn't make the picture. A screenshot works too."); };
  const out = (r: ReturnType<typeof checkPart>) => r.say && <p className={`gd-sheet__out ${r.state === 'ok' ? 'is-keep' : r.state === 'fix' ? 'is-leave' : ''}`} aria-live="polite">{r.state === 'ok' && <b>Ready</b>}<Rich text={r.say} /></p>;
  return (
    <div className="gd-check gd-sheet gd-eight gd-five">
      <div className="gd-check__top"><b>{b.title}</b><span className="gd-check__count">{n} of 5 ready</span></div>
      {blank && <button type="button" className="gd-sheet__eg" onClick={() => put(b.example)}>Show me a real one filled in</button>}
      <fieldset className={top.state === 'ok' ? 'is-done' : ''}>
        <legend>The whole video</legend>
        {area('The question your title asks', f.big, 'like How do they get a ship out of the ice?', (s) => put({ ...f, big: s }))}
        {area('The answer', f.ans, 'just for you', (s) => put({ ...f, ans: s }))}
        {out(top)}
      </fieldset>
      {f.parts.map((p, i) => (
        <fieldset key={i} className={res[i].state === 'ok' ? 'is-done' : ''}>
          <legend>Part {i + 1}</legend>
          {area('The question it opens', p.q, '', (s) => part(i, { q: s }))}
          {area('What answers it', p.a, '', (s) => part(i, { a: s }))}
          {area(i < 4 ? 'Why they stay for the next part' : 'How it ends', p.n, '', (s) => part(i, { n: s }))}
          {out(res[i])}
        </fieldset>
      ))}
      <div className="gd-ck__btns">
        <CopyBtn label="Copy all five" text={text} />
        <button type="button" className="gd-days__copy" onClick={draw}>Make it a picture</button>
        {!blank && <button type="button" className="gd-days__copy" onClick={() => put({ ...NO_FIVE, parts: NO_FIVE.parts.map(() => NO_PART) })}>Clear it all</button>}
      </div>
      {said && <p className="gd-check__note" aria-live="polite">{said}</p>}
      {pic && <figure className="gd-ck__pic"><img src={pic} alt="Your five parts" /><figcaption>Press and hold to save it.</figcaption></figure>}
      {b.note && <p className="gd-check__note"><Rich text={b.note} /></p>}
    </div>
  );
}

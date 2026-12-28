/** ESCAPE page's tools: the 30-second check, the idea finder, the title swap and the five. Sums in escape.ts. */
import { useEffect, useState } from 'react';
import type { Block } from './types';
import { Rich } from './rich';
import { CopyBtn, useSaved } from './sheets';
import { searchFor } from './movie';
import { checkFive, checkSwap, doorPrompt, fiveChecks, NO_STUCK, NO_VID, nextDoor, slots, split, stuck, swap, whoSay, type Stuck, type SwapSay, type Vid, newest } from './escape';

const strs = (o: object) => (x: unknown) => !!x && Object.keys(o).every((k) => typeof (x as Record<string, unknown>)[k] === 'string');
const ADD = 'gd-escape-add';

export function StuckCheck({ b }: { b: Extract<Block, { type: 'stuckcheck' }> }) {
  const [s, save] = useSaved<Stuck>('gd-escape-stuck', NO_STUCK, strs(NO_STUCK));
  const r = stuck(s);
  const box = (k: keyof Stuck, label: string, ph: string) => <label className="gd-calc__one"><span>{label}</span><input inputMode="decimal" maxLength={14} value={s[k]} placeholder={ph} onChange={(e) => save({ ...s, [k]: e.target.value })} /></label>;
  return (
    <div className="gd-calc gd-bar">
      <b className="gd-calc__title">{b.title}</b>
      <div className="gd-ck__two">
        {box('ups', 'Long videos so far', 'like 12')}
        {box('seen', 'Impressions on one', 'like 3,000')}
        {box('views', 'Views on it', 'like 200')}
        {box('stay', '% of it they watched', 'like 32')}
      </div>
      <div className="gd-calc__out gd-ck__out" aria-live="polite">
        {r.head && <strong className="gd-ck__h">{r.head}</strong>}
        <p><Rich text={r.text} /></p>
        {r.go && <p><a href={r.go.href}>{r.go.label}</a></p>}
      </div>
      {b.note && <p className="gd-calc__note"><Rich text={b.note} /></p>}
    </div>
  );
}

export function NextDoor({ b }: { b: Extract<Block, { type: 'nextdoor' }> }) {
  const [q, save] = useSaved('gd-escape-niche', { niche: '', who: '' }, strs({ niche: '', who: '' }));
  const r = nextDoor(q.niche);
  const w = whoSay(q.who);
  return (
    <div className="gd-calc gd-bar gd-world gd-door">
      <b className="gd-calc__title">{b.title}</b>
      <label className="gd-calc__one"><span>Your niche</span><input type="text" maxLength={80} value={q.niche} placeholder="like medieval history" onChange={(e) => save({ ...q, niche: e.target.value })} /></label>
      <label className="gd-calc__one"><span>Who watches?</span><input type="text" maxLength={120} value={q.who} placeholder="like men over 50 who like old buildings" onChange={(e) => save({ ...q, who: e.target.value })} /></label>
      <div className="gd-calc__out gd-ck__out" aria-live="polite">
        {w && <p>{w}</p>}
        {r.say ? <p>{r.say}</p> : (
          <>
            <span>Next door to {r.name}. Tap one to see this month's videos.</span>
            <div className="gd-door__list">{r.next.map(([n, s]) => <a key={n} href={newest(searchFor(s))} target="_blank" rel="noopener noreferrer">{n}</a>)}</div>
            <p className="gd-ck__sm">Skip any your viewer wouldn't click. Nothing good this month? Try the next one.</p>
          </>
        )}
        {/\p{L}{2}/u.test(q.niche) && <div className="gd-ck__btns"><CopyBtn label="Copy the prompt" done="Copied. Paste it into Claude." text={() => doorPrompt(q.niche, q.who)} /></div>}
      </div>
      {b.note && <p className="gd-calc__note"><Rich text={b.note} /></p>}
    </div>
  );
}

export function FiveChecks({ b }: { b: Extract<Block, { type: 'fivechecks' }> }) {
  const [v, save] = useSaved<Vid>('gd-escape-vid-month', NO_VID, strs(NO_VID));
  const r = fiveChecks(v);
  const yes = r.list.filter((x) => x.ok).length;
  const box = (k: 'views' | 'norm' | 'ups', label: string, ph: string) => <label className="gd-calc__one"><span>{label}</span><input inputMode="text" maxLength={14} value={v[k]} placeholder={ph} onChange={(e) => save({ ...v, [k]: e.target.value })} /></label>;
  const pick = (k: 'age' | 'door', ask: string, o: [string, string][]) => (
    <div className="gd-five5__ask"><span>{ask}</span><div className="gd-calc__presets" role="group" aria-label={ask}>{o.map(([x, l]) => <button type="button" key={x} aria-pressed={v[k] === x} className={v[k] === x ? 'is-on' : ''} onClick={() => save({ ...v, [k]: x } as Vid)}>{l}</button>)}</div></div>
  );
  return (
    <div className="gd-calc gd-bar gd-five5">
      <b className="gd-calc__title">{b.title}</b>
      <div className="gd-ck__two">
        {box('views', "The video's views", 'like 335K')}
        {box('norm', 'Their normal views', 'like 23K')}
        {box('ups', 'Videos they have', 'like 12')}
      </div>
      {pick('age', 'How old is it?', [['new', 'Under a month'], ['old', 'Older']])}
      {pick('door', 'Is it next door?', [['yes', 'Yes, next door'], ['no', "No, it's my niche"]])}
      <div className="gd-calc__out gd-ck__out" aria-live="polite">
        {r.say ? <p>{r.say}</p> : (
          <>
            <span>{r.sum}</span>
            <strong>{r.times.toLocaleString('en-US')}x their normal</strong>
            <ul className="gd-five5__list">{r.list.map((x) => <li key={x.text} className={x.ok ? 'is-ok' : 'is-no'}><i aria-label={x.ok ? 'Yes' : 'No'}>{x.ok ? '✓' : '✗'}</i>{x.text}</li>)}</ul>
            <p><b>{yes === 5 ? 'All five. Take the title.' : `${yes} of 5. Keep looking.`}</b>{v.age === 'old' && " Don't go older. If there's nothing from this month, try another niche next door."}</p>
          </>
        )}
      </div>
      <div className="gd-calc__presets gd-world__eg">
        <button type="button" onClick={() => save(b.example)}>Try a real one</button>
        <button type="button" onClick={() => save(NO_VID)}>Clear</button>
      </div>
      {b.note && <p className="gd-calc__note"><Rich text={b.note} /></p>}
    </div>
  );
}

const Out = ({ r, ok }: { r: SwapSay; ok: string }) => <p className={`gd-sheet__out ${r.state === 'ok' ? 'is-keep' : r.state === 'fix' ? 'is-leave' : ''}`} aria-live="polite">{r.state === 'ok' && <b>{ok}</b>}<Rich text={r.say} /></p>;

export function TitleSwap({ b }: { b: Extract<Block, { type: 'titleswap' }> }) {
  const [t, setT] = useState('');
  const [on, setOn] = useState<number[]>([]);
  const [mine, setMine] = useState<string[]>([]);
  const [hand, setHand] = useState<string | null>(null);
  const [said, setSaid] = useState('');
  const words = split(t);
  const s = slots(words, on);
  const auto = swap(words, s, mine);
  const now = hand ?? auto;
  const r = checkSwap(words, s, mine, now);
  const fresh = () => { setHand(null); setSaid(''); };
  const title = (x: string) => { setT(x); setOn([]); setMine([]); fresh(); };
  const tap = (i: number) => { setOn(on.includes(i) ? on.filter((x) => x !== i) : [...on, i]); setMine([]); fresh(); };
  const add = () => setSaid(window.dispatchEvent(new CustomEvent(ADD, { detail: now.trim(), cancelable: true })) ? "It's in your five, further down." : 'Your five are full. Clear one first.');
  const ready = s.length > 0 && s.every((_, i) => mine[i]?.trim());
  return (
    <div className="gd-check gd-sheet gd-eight gd-swap">
      <div className="gd-check__top"><b>{b.title}</b></div>
      <button type="button" className="gd-sheet__eg" onClick={() => { setT(b.example.title); setOn(b.example.tap); setMine(b.example.mine); fresh(); }}>Show me one done</button>
      <label><span>1. Paste their title</span><textarea rows={2} maxLength={200} value={t} placeholder="Copy it from YouTube" onChange={(e) => title(e.target.value.replace(/\n/g, ' '))} /></label>
      {words.length > 2 && (
        <div className="gd-swap__part">
          <span>2. Tap the subject</span>
          <div className="gd-map__chips gd-swap__words" role="group" aria-label="Tap the words that are the subject">{words.map((w, i) => <button type="button" key={`${i}${w}`} aria-pressed={on.includes(i)} className={on.includes(i) ? 'is-on' : ''} onClick={() => tap(i)}>{w}</button>)}</div>
        </div>
      )}
      {s.map((x, i) => <label key={x.from}><span>{i ? '' : '3. '}Yours instead of "{x.old}"</span><input type="text" maxLength={80} value={mine[i] || ''} onChange={(e) => { const m = s.map((_, k) => mine[k] || ''); m[i] = e.target.value; setMine(m); fresh(); }} /></label>)}
      {ready && <label><span>4. Your title. Tidy it if it reads badly</span><textarea rows={2} maxLength={200} value={now} onChange={(e) => { setHand(e.target.value.replace(/\n/g, ' ')); setSaid(''); }} /></label>}
      <Out r={r} ok="Good swap" />
      {r.state === 'ok' && (
        <div className="gd-ck__btns">
          <a className="gd-days__copy gd-swap__go" href={searchFor(now.trim())} target="_blank" rel="noopener noreferrer">Search this</a>
          <button type="button" className="gd-days__copy" onClick={add}>Add to my five</button>
        </div>
      )}
      {said && <p className="gd-check__note" aria-live="polite">{said}</p>}
      {b.note && <p className="gd-check__note"><Rich text={b.note} /></p>}
    </div>
  );
}

const NONE = ['', '', '', '', ''];
export function MyFive({ b }: { b: Extract<Block, { type: 'myfive' }> }) {
  const [t, save] = useSaved<string[]>('gd-escape-five', NONE, (x) => Array.isArray(x) && x.length === 5 && x.every((s) => typeof s === 'string'));
  useEffect(() => {
    const on = (e: Event) => {
      if (t.some((x) => x.trim() === (e as CustomEvent).detail)) return;
      const i = t.findIndex((x) => !x.trim());
      if (i < 0) e.preventDefault();
      else save(t.map((x, j) => (j === i ? String((e as CustomEvent).detail) : x)));
    };
    window.addEventListener(ADD, on);
    return () => window.removeEventListener(ADD, on);
  });
  const res = t.map((_, i) => checkFive(t, i));
  const n = res.filter((r) => r?.state === 'ok').length;
  return (
    <div className="gd-check gd-sheet gd-eight gd-my5">
      <div className="gd-check__top"><b>{b.title}</b><span className="gd-check__count">{n} of 5</span></div>
      {t.map((x, i) => (
        <div key={i}>
          <label><span>Title {i + 1}</span><textarea rows={2} maxLength={200} value={x} onChange={(e) => save(t.map((y, j) => (j === i ? e.target.value.replace(/\n/g, ' ') : y)))} /></label>
          {res[i]?.state === 'fix' && <Out r={res[i] as SwapSay} ok="" />}
        </div>
      ))}
      {n > 0 && (
        <div className="gd-ck__btns">
          <CopyBtn label="Copy all" text={() => ['My next videos', ...t.filter((x) => x.trim()).map((x, i) => `${i + 1}. ${x.trim()}`)].join('\n')} />
          <button type="button" className="gd-days__copy" onClick={() => save(NONE)}>Clear</button>
        </div>
      )}
      <p className="gd-check__note" aria-live="polite">{n === 5 ? <Rich text="**That's your five.** Post all of them before you change your niche, your voice or your channel." /> : 'They stay on this phone, so you can come back.'}</p>
      {b.note && <p className="gd-check__note"><Rich text={b.note} /></p>}
    </div>
  );
}

/** LESSON page (first-call): the call with its chapters, and four tools. Sums and words are in first.ts. */
import { useRef, useState } from 'react';
import type { Block, CallClip } from './types';
import { Rich } from './rich';
import { CopyBtn, useSaved } from './sheets';
import { chapterAt, clock, drop, feedPrompt, FULL, NO_DROP, NO_SEEN, NO_TALLY, shown, tally, type Call, type Drop, type Seen, type Tally } from './first';

export function CallVideo({ c }: { c: CallClip }) {
  const ref = useRef<HTMLVideoElement>(null);
  const [now, setNow] = useState(-1);
  const [bad, setBad] = useState(false);
  const go = (t: number) => {
    const v = ref.current;
    if (!v) return;
    const jump = () => { v.currentTime = t; };
    if (v.readyState >= 1) jump();
    else v.addEventListener('loadedmetadata', jump, { once: true }); // iPhones load nothing until play()
    v.play().catch(() => { /* they can still press play */ });
    v.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
  };
  return (
    <div className="gd-call">
      <video ref={ref} src={c.src} poster={c.poster} controls playsInline preload="metadata" aria-label={c.label} onError={() => setBad(true)} onTimeUpdate={(e) => setNow(chapterAt(c.chapters, e.currentTarget.currentTime))} />
      {bad && <p className="gd-call__bad">It won't play in here. <a href={c.src} target="_blank" rel="noreferrer">Open the video by itself</a>.</p>}
      <ol className="gd-call__ch" aria-label="Chapters">
        {c.chapters.map((x, i) => (
          <li key={x.t}><button type="button" className={i === now ? 'is-on' : ''} aria-current={i === now} onClick={() => go(x.t)}><span>{clock(x.t)}</span>{x.title}</button></li>
        ))}
      </ol>
      <p className="gd-call__note"><Rich text={c.note} /></p>
    </div>
  );
}

const strs = <T extends object>(first: T) => (x: unknown) => !!x && Object.keys(first).every((k) => typeof (x as Record<string, unknown>)[k] === typeof (first as Record<string, unknown>)[k]);
function Out({ r, children }: { r: Call; children?: React.ReactNode }) {
  return (
    <div className="gd-calc__out gd-ck__out" aria-live="polite">
      {r.word && <strong className="gd-ck__h">{r.word}</strong>}
      <p><Rich text={r.why} /></p>
      {children}
      {r.next && <p><Rich text={r.next} /></p>}
    </div>
  );
}
const Note = ({ t }: { t?: string }) => (t ? <p className="gd-calc__note"><Rich text={t} /></p> : null);

export function FeedPerson({ b }: { b: Extract<Block, { type: 'feedperson' }> }) {
  const [who, save] = useSaved<string>('gd-first-who', '', (x) => typeof x === 'string');
  const p = feedPrompt(who);
  return (
    <div className="gd-calc gd-bar gd-world">
      <b className="gd-calc__title">{b.title}</b>
      <label className="gd-calc__one"><span>Who's watching?</span><input type="text" maxLength={120} value={who} placeholder="like a dentist" onChange={(e) => save(e.target.value)} /></label>
      <div className="gd-calc__presets gd-world__eg" role="group" aria-label="Six people to copy">
        {b.people.map((x) => <button type="button" key={x.label} aria-pressed={who === x.who} className={who === x.who ? 'is-on' : ''} onClick={() => save(x.who)}>{x.label}</button>)}
      </div>
      <div className="gd-calc__out gd-ck__out" aria-live="polite">
        {p ? <><p className="gd-first__p">{p}</p><div className="gd-ck__btns"><CopyBtn key={p} label="Copy it" done="Copied. Paste it into your custom feed." text={() => p} /></div></> : <p>Type a person, or tap one of the six.</p>}
      </div>
      <Note t={b.note} />
    </div>
  );
}

export function DeadCount({ b }: { b: Extract<Block, { type: 'deadcount' }> }) {
  const [q, save] = useSaved<Tally>('gd-first-dead', NO_TALLY, (x) => strs(NO_TALLY)(x) && /^[ad]{0,20}$/.test((x as Tally).marks));
  const r = tally(q);
  const n = q.marks.length;
  const over = q.done || n >= FULL;
  const add = (m: 'a' | 'd') => save({ ...q, marks: q.marks + m });
  return (
    <div className="gd-calc gd-bar gd-world gd-dead">
      <b className="gd-calc__title">{b.title}</b>
      <label className="gd-calc__one"><span>The niche</span><input type="text" maxLength={80} value={q.name} placeholder="like scary stories" onChange={(e) => save({ ...q, name: e.target.value })} /></label>
      <div className="gd-dead__dots" role="img" aria-label={`${n} of ${FULL} counted`}>{Array.from({ length: FULL }, (_, i) => <i key={i} className={q.marks[i] === 'a' ? 'is-a' : q.marks[i] === 'd' ? 'is-d' : ''} />)}</div>
      <div className="gd-ck__two gd-dead__btns">
        <button type="button" className="is-a" disabled={over} onClick={() => add('a')}>Alive</button>
        <button type="button" className="is-d" disabled={over} onClick={() => add('d')}>Dead</button>
      </div>
      <Out r={r} />
      {r.word && r.word !== "Can't tell yet" && <div className="gd-ck__btns gd-dead__copy"><CopyBtn key={q.name + q.marks} label="Copy for my notes" text={() => `${q.name.trim() || 'My niche'}: ${r.word.toLowerCase()}. ${r.why}`} /></div>}
      <div className="gd-calc__presets gd-world__eg">
        {n > 0 && !over && <button type="button" onClick={() => save({ ...q, done: true })}>That's all I can find</button>}
        {n > 0 && <button type="button" onClick={() => save(q.done ? { ...q, done: false } : { ...q, marks: q.marks.slice(0, -1) })}>Undo</button>}
        <button type="button" onClick={() => save(b.example)}>Try our example</button>
        <button type="button" onClick={() => save(NO_TALLY)}>Clear</button>
      </div>
      <Note t={b.note} />
    </div>
  );
}

export function DropCheck({ b }: { b: Extract<Block, { type: 'dropcheck' }> }) {
  const [q, save] = useSaved<Drop>('gd-first-drop', NO_DROP, strs(NO_DROP));
  const r = drop(q);
  const box = (k: keyof Drop, label: string, ph: string) => <label className="gd-calc__one"><span>{label}</span><input inputMode="decimal" maxLength={16} value={q[k]} placeholder={ph} onChange={(e) => save({ ...q, [k]: e.target.value })} /></label>;
  return (
    <div className="gd-calc gd-bar gd-world gd-drop">
      <b className="gd-calc__title">{b.title}</b>
      <b className="gd-drop__h">Before</b>
      <div className="gd-ck__two">{box('v1', 'Views', 'like 100,000')}{box('m1', 'Money', 'like 400')}</div>
      <b className="gd-drop__h">After</b>
      <div className="gd-ck__two">{box('v2', 'Views', 'like 50,000')}{box('m2', 'Money', 'like 200')}</div>
      <Out r={r}>{r.rows && <table className="gd-drop__t"><thead><tr><td /><th scope="col">Before</th><th scope="col">After</th></tr></thead><tbody>{r.rows.map((x) => <tr key={x[0]}><th scope="row">{x[0]}</th><td>{x[1]}</td><td>{x[2]}</td></tr>)}</tbody></table>}</Out>
      <div className="gd-calc__presets gd-world__eg">
        {b.examples.map((x) => <button type="button" key={x.label} onClick={() => save(x.q)}>{x.label}</button>)}
        <button type="button" onClick={() => save(NO_DROP)}>Clear</button>
      </div>
      <Note t={b.note} />
    </div>
  );
}

export function ShownCheck({ b }: { b: Extract<Block, { type: 'showncheck' }> }) {
  const [q, save] = useSaved<Seen>('gd-first-seen', NO_SEEN, (x) => strs(NO_SEEN)(x) && ['', 'new', 'old'].includes((x as Seen).age));
  const r = shown(q);
  return (
    <div className="gd-calc gd-bar gd-world">
      <b className="gd-calc__title">{b.title}</b>
      <div className="gd-ck__two">
        <label className="gd-calc__one"><span>Impressions</span><input inputMode="numeric" maxLength={16} value={q.imp} placeholder="like 4,000" onChange={(e) => save({ ...q, imp: e.target.value })} /></label>
        <label className="gd-calc__one"><span>Click rate, %</span><input inputMode="decimal" maxLength={7} value={q.ctr} placeholder="like 2" onChange={(e) => save({ ...q, ctr: e.target.value })} /></label>
      </div>
      <div className="gd-calc__presets gd-world__eg" role="group" aria-label="How old is the video?">
        {([['new', 'Under a week old'], ['old', 'Older']] as const).map(([k, l]) => <button type="button" key={k} aria-pressed={q.age === k} className={q.age === k ? 'is-on' : ''} onClick={() => save({ ...q, age: k })}>{l}</button>)}
      </div>
      <Out r={r} />
      <div className="gd-calc__presets gd-world__eg">
        <button type="button" onClick={() => save(b.example)}>Try our example</button>
        <button type="button" onClick={() => save(NO_SEEN)}>Clear</button>
      </div>
      <Note t={b.note} />
    </div>
  );
}

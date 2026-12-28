/** MASHUP page's tools: the mixer, ten starter pairs, and "has it been done?". Rules in mashup.ts. */
import { useEffect } from 'react';
import type { Block } from './types';
import { Rich } from './rich';
import { CopyBtn, useSaved } from './sheets';
import { searchFor } from './movie';
import { checkDone, checkMix, JOINS, mixPrompt, NO_DONE, NO_MIX, thisYear, type Done, type Mix } from './mashup';

const EVT = 'gd-mash-use';
const strs = <T extends object>(o: T) => (x: unknown) => !!x && (Object.keys(o) as (keyof T)[]).every((k) => typeof (x as T)[k] === 'string');

export function MashMix({ b }: { b: Extract<Block, { type: 'mashmix' }> }) {
  const [m, save] = useSaved<Mix>('gd-mash-mix', NO_MIX, strs(NO_MIX));
  useEffect(() => {
    const on = (e: Event) => { save((e as CustomEvent<Mix>).detail); document.getElementById('gd-mash')?.scrollIntoView({ behavior: 'smooth', block: 'start' }); };
    window.addEventListener(EVT, on);
    return () => window.removeEventListener(EVT, on);
  });
  const r = checkMix(m);
  const box = (k: 'a' | 'b', label: string, ph: string) => <label className="gd-calc__one"><span>{label}</span><input type="text" maxLength={80} value={m[k]} placeholder={ph} onChange={(e) => save({ ...m, [k]: e.target.value })} /></label>;
  return (
    <div className="gd-calc gd-bar gd-world gd-door gd-mash" id="gd-mash">
      <b className="gd-calc__title">{b.title}</b>
      {box('a', 'First subject', 'like medieval sieges')}
      {box('b', 'Second subject', 'like building underwater')}
      <div className="gd-five5__ask"><span>How do they meet?</span>
        <div className="gd-mash__joins" role="group" aria-label="How do they meet?">{JOINS.map((j) => <button type="button" key={j.id} aria-pressed={m.join === j.id} className={m.join === j.id ? 'is-on' : ''} onClick={() => save({ ...m, join: j.id })}><b>{j.name}</b><span>{j.eg}</span></button>)}</div>
      </div>
      <div className="gd-calc__out gd-ck__out" aria-live="polite">
        <p><Rich text={r.say} /></p>
        {r.ok && (
          <>
            <div className="gd-door__list">{[m.a, m.b].map((x) => <a key={x} href={thisYear(x)} target="_blank" rel="noopener noreferrer">Search: {x.trim()}</a>)}</div>
            <div className="gd-ck__btns"><CopyBtn label="Copy the prompt" done="Copied. Paste it into Claude." text={() => mixPrompt(m)} /></div>
          </>
        )}
      </div>
      <div className="gd-calc__presets gd-world__eg"><button type="button" onClick={() => save(NO_MIX)}>Clear</button></div>
      {b.note && <p className="gd-calc__note"><Rich text={b.note} /></p>}
    </div>
  );
}

export function MashPairs({ b }: { b: Extract<Block, { type: 'mashpairs' }> }) {
  return (
    <ol className="gd-mpairs">
      {b.pairs.map((p) => (
        <li key={p.title}>
          <span className="gd-mpairs__mix">{p.a} + {p.b}</span>
          <b>{p.title}</b>
          <p>{p.seen}</p>
          <div>
            <button type="button" onClick={() => window.dispatchEvent(new CustomEvent(EVT, { detail: { a: p.a, b: p.b, join: p.join } }))}>Use this pair</button>
            <a href={searchFor(p.title)} target="_blank" rel="noopener noreferrer">Search the title</a>
          </div>
        </li>
      ))}
    </ol>
  );
}

export function MashDone({ b }: { b: Extract<Block, { type: 'mashdone' }> }) {
  const [d, save] = useSaved<Done>('gd-mash-done', NO_DONE, strs(NO_DONE));
  const r = checkDone(d);
  const box = (k: keyof Done, label: string, ph: string) => <label className="gd-calc__one"><span>{label}</span><input inputMode="text" maxLength={14} value={d[k]} placeholder={ph} onChange={(e) => save({ ...d, [k]: e.target.value })} /></label>;
  return (
    <div className="gd-calc gd-bar gd-mash">
      <b className="gd-calc__title">{b.title}</b>
      <div className="gd-ck__two">
        {box('a', 'First subject, most views', 'like 980K')}
        {box('b', 'Second subject, most views', 'like 133K')}
        {box('n', 'Videos with your idea', 'like 2')}
        {box('best', 'Most views on those', 'like 1.2K')}
      </div>
      <div className={`gd-calc__out gd-ck__out${r.tone === 'bad' ? ' is-bad' : ''}`} aria-live="polite">{r.head && <strong>{r.head}</strong>}<p><Rich text={r.text} /></p></div>
      <div className="gd-calc__presets gd-world__eg">
        <button type="button" onClick={() => save(b.example)}>Try our example</button>
        <button type="button" onClick={() => save(NO_DONE)}>Clear</button>
      </div>
      {b.note && <p className="gd-calc__note"><Rich text={b.note} /></p>}
    </div>
  );
}

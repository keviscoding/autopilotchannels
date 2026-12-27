/** The MOVIE page's tools: the story map, the plant list, the idea checker and ten worlds that feed it. */
import { useEffect } from 'react';
import type { Block } from './types';
import { Rich } from './rich';
import { CopyBtn, useSaved } from './sheets';
import { checkIdea, NO_IDEA, searchFor, type Idea } from './movie';

const KEY = 'gd-movie-idea';
const isIdea = (x: unknown): x is Idea => !!x && typeof x === 'object' && ['rule', 'who', 'cost', 'pic', 'made'].every((k) => typeof (x as Record<string, unknown>)[k] === 'string');

/** Eight boxes with their minutes: what goes in each, and our own story filled in under it. */
export function StoryMap({ b }: { b: Extract<Block, { type: 'storymap' }> }) {
  return (
    <div className="gd-map">
      <ol>
        {b.boxes.map((x, i) => (
          <li key={i}>
            <div className="gd-map__top"><span>{x.at}</span><h3>{x.title}</h3></div>
            <p><Rich text={x.job} /></p>
            <div className="gd-map__ours"><b>Our story</b>{x.ours.map((t, j) => <p key={j}><Rich text={t} /></p>)}</div>
          </li>
        ))}
      </ol>
      <CopyBtn label="Copy the blank map" text={() => `My story\nRule: \nWho it's about: \n\n${b.boxes.map((x) => `${x.at} ${x.title}\n(${x.job.replace(/\*\*/g, '')})\n> `).join('\n\n')}`} />
    </div>
  );
}

type Row = { saves: string; seen: string };
const NO_ROW: Row = { saves: '', seen: '' };

/** What saves him, and where we saw it first. A row only counts with both. */
export function Plants({ b }: { b: Extract<Block, { type: 'plants' }> }) {
  const [v, save] = useSaved<Row[]>(`gd-plants-${b.id}`, [NO_ROW, NO_ROW, NO_ROW, NO_ROW], (x) => Array.isArray(x) && x.length === 4 && x.every((r) => typeof r?.saves === 'string' && typeof r?.seen === 'string'));
  const set = (i: number, p: Partial<Row>) => save(v.map((r, j) => (j === i ? { ...r, ...p } : r)));
  const done = v.filter((r) => r.saves.trim() && r.seen.trim()).length;
  const free = v.findIndex((r) => !r.saves.trim() && !r.seen.trim());
  return (
    <div className="gd-check gd-sheet">
      <div className="gd-check__top"><b>{b.title}</b><span className="gd-check__count">{done} of 4 ready</span></div>
      <p className="gd-sheet__out">Tap one to use it, or write your own.</p>
      <div className="gd-map__chips">
        {b.facts.map((f) => (
          <button type="button" key={f.chip} disabled={free < 0} onClick={() => set(free, { saves: f.saves, seen: f.seen })}>{f.chip}</button>
        ))}
      </div>
      {free < 0 && <p className="gd-sheet__out">All four are full. Clear one to add another.</p>}
      {v.map((r, i) => (
        <fieldset key={i} className={r.saves.trim() && r.seen.trim() ? 'is-done' : ''}>
          <legend>{i + 1}</legend>
          <label><span>What saves him?</span><textarea rows={3} value={r.saves} onChange={(e) => set(i, { saves: e.target.value })} /></label>
          <label><span>Where did we see it first?</span><textarea rows={3} value={r.seen} onChange={(e) => set(i, { seen: e.target.value })} /></label>
          {r.saves.trim() && !r.seen.trim() && <p className="gd-sheet__out is-leave"><b>Show it earlier</b>Right now it comes out of nowhere. Put it in one of the first four boxes.</p>}
          {!r.saves.trim() && r.seen.trim() && <p className="gd-sheet__out"><b>Use it later</b>People will wait for this to matter.</p>}
          {(r.saves || r.seen) && <button type="button" className="gd-sheet__eg" onClick={() => set(i, NO_ROW)}>Clear</button>}
        </fieldset>
      ))}
      <CopyBtn label="Copy my list" text={() => `What saves him, and where we saw it first\n\n${v.map((r, i) => `${i + 1}. ${r.saves.trim() || '...'}\nSeen first: ${r.seen.trim() || '...'}`).join('\n\n')}`} />
      {b.note && <p className="gd-check__note"><Rich text={b.note} /></p>}
    </div>
  );
}

/** Ten rules to start from. The button puts one in the checker. */
export function Worlds({ b }: { b: Extract<Block, { type: 'worlds' }> }) {
  return (
    <ol className="gd-map gd-map--worlds">
      {b.items.map((w, i) => (
        <li key={i}>
          <div className="gd-map__top"><span>{i + 1}</span><h3>{w.rule}</h3></div>
          <p><b>Worst off:</b> {w.who}</p>
          <p><b>Breaking it:</b> {w.cost}</p>
          <p><b>Picture:</b> {w.pic}</p>
          <p className="gd-map__seen">{w.found}</p>
          <button
            type="button"
            className="gd-sheet__eg"
            onClick={() => {
              window.dispatchEvent(new CustomEvent(KEY, { detail: { rule: w.rule, who: w.who, cost: w.cost, pic: 'yes', made: '' } }));
              document.getElementById('gd-movie-check')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
            }}
          >Put it in the checker</button>
        </li>
      ))}
    </ol>
  );
}

/** Five questions about a world rule: yes, or what to fix. */
export function WorldCheck({ b }: { b: Extract<Block, { type: 'worldcheck' }> }) {
  const [q, save] = useSaved<Idea>(KEY, NO_IDEA, isIdea);
  const set = (p: Partial<Idea>) => save({ ...q, ...p });
  useEffect(() => {
    const f = (e: Event) => save((e as CustomEvent<Idea>).detail);
    window.addEventListener(KEY, f);
    return () => window.removeEventListener(KEY, f);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  const r = checkIdea(q);
  const tap = <K extends 'pic' | 'made'>(k: K, label: string, opts: [Idea[K], string][]) => (
    <>
      <p className="gd-bar__q">{label}</p>
      <div className="gd-calc__presets" role="group" aria-label={label}>
        {opts.map(([v, l]) => <button type="button" key={v} aria-pressed={q[k] === v} className={q[k] === v ? 'is-on' : ''} onClick={() => set({ [k]: v } as Partial<Idea>)}>{l}</button>)}
      </div>
    </>
  );
  return (
    <div className="gd-calc gd-bar gd-world" id="gd-movie-check">
      <b className="gd-calc__title">{b.title}</b>
      <label className="gd-calc__one"><span>In this town...</span><input value={q.rule} maxLength={200} placeholder="nothing broken is allowed" onChange={(e) => set({ rule: e.target.value })} /></label>
      <label className="gd-calc__one"><span>Who has it worst?</span><input value={q.who} maxLength={200} placeholder="the boy who throws it all away" onChange={(e) => set({ who: e.target.value })} /></label>
      <label className="gd-calc__one"><span>What happens if they break the rule?</span><input value={q.cost} maxLength={200} placeholder="they get sent over the wall" onChange={(e) => set({ cost: e.target.value })} /></label>
      {tap('pic', 'Could one picture show it?', [['yes', 'Yes'], ['no', 'Not really']])}
      {tap('made', 'Is there already a long video of it?', [['no', 'No'], ['small', 'Only small ones'], ['big', 'Yes, a big one']])}
      {q.rule.trim() && <p className="gd-calc__note"><a href={searchFor(q.rule)} target="_blank" rel="noopener noreferrer">Look it up on YouTube</a></p>}
      <div className="gd-calc__out gd-ck__out" aria-live="polite">
        {r.blank ? <p>Fill it in and the answer shows here.</p> : r.fix.length ? (
          <><strong className="gd-ck__h">Fix this first</strong><ul>{r.fix.map((f) => <li key={f}><Rich text={f} /></li>)}</ul></>
        ) : r.todo.length ? (
          <><strong className="gd-ck__h">Good so far. Still to do:</strong><ul>{r.todo.map((f) => <li key={f}>{f}</li>)}</ul></>
        ) : (
          <><strong>Yes</strong><p>You've got a rule, a person and something to lose. Now fill in the map.</p></>
        )}
        {r.warn && <p>{r.warn}</p>}
      </div>
      {!r.blank && !r.fix.length && !r.todo.length && <CopyBtn label="Copy my idea" text={() => `Rule: In this town, ${q.rule.trim().replace(/^in this (town|world)\W*/i, '')}\nWho it's about: ${q.who.trim()}\nIf they break it: ${q.cost.trim()}`} />}
      {b.note && <p className="gd-calc__note"><Rich text={b.note} /></p>}
    </div>
  );
}

/** The MOVIE page's tools: the niche mover, the too-late check, the story map and the plant list. Sums in movie.ts. */
import type { Block } from './types';
import { Rich } from './rich';
import { CopyBtn, useSaved } from './sheets';
import { count, moveIt, NO_LATE, NO_MOVE, searchFor, tooLate, type Late, type Move } from './movie';

/** Eight boxes with their minutes: what goes in each, and our own story filled in under it. */
export function StoryMap({ b }: { b: Extract<Block, { type: 'storymap' }> }) {
  return (
    <div className="gd-map">
      <ol>
        {b.boxes.map((x, i) => (
          <li key={i}>
            <div className="gd-map__top"><span>{x.at}</span><h3>{x.title}</h3></div>
            <p><Rich text={x.job} /></p>
            <div className="gd-map__ours"><b>{b.label}</b>{x.ours.map((t, j) => <p key={j}><Rich text={t} /></p>)}</div>
          </li>
        ))}
      </ol>
      <CopyBtn label="Copy the blank map" text={() => `My story\nWhere they're stuck: \nWhat only they can do: \n\n${b.boxes.map((x) => `${x.at} ${x.title}\n(${x.job.replace(/\*\*/g, '')})\n> `).join('\n\n')}`} />
    </div>
  );
}

type Row = { saves: string; seen: string };
const NO_ROW: Row = { saves: '', seen: '' };

/** What saves them, and where we saw it first. A row only counts with both. */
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
          <label><span>What saves them?</span><textarea rows={3} value={r.saves} onChange={(e) => set(i, { saves: e.target.value })} /></label>
          <label><span>Where did we see it first?</span><textarea rows={3} value={r.seen} onChange={(e) => set(i, { seen: e.target.value })} /></label>
          {r.saves.trim() && !r.seen.trim() && <p className="gd-sheet__out is-leave"><b>Show it earlier</b>Right now it comes out of nowhere. Put it in one of the first four boxes.</p>}
          {!r.saves.trim() && r.seen.trim() && <p className="gd-sheet__out"><b>Use it later</b>People will wait for this to matter.</p>}
          {(r.saves || r.seen) && <button type="button" className="gd-sheet__eg" onClick={() => set(i, NO_ROW)}>Clear</button>}
        </fieldset>
      ))}
      <CopyBtn label="Copy my list" text={() => `What saves them, and where we saw it first\n\n${v.map((r, i) => `${i + 1}. ${r.saves.trim() || '...'}\nSeen first: ${r.seen.trim() || '...'}`).join('\n\n')}`} />
      {b.note && <p className="gd-check__note"><Rich text={b.note} /></p>}
    </div>
  );
}

const strings = (x: unknown, keys: string[]) => !!x && typeof x === 'object' && keys.every((k) => typeof (x as Record<string, unknown>)[k] === 'string');

/** What they know, a terrible place and one skill: three titles, a one-line story and a search for each. */
export function Mover({ b }: { b: Extract<Block, { type: 'mover' }> }) {
  const [q, save] = useSaved<Move>('gd-movie-move', NO_MOVE, (x) => strings(x, ['know', 'stuck', 'edge']));
  const r = moveIt(q);
  const box = (k: keyof Move, label: string, ph: string) => (
    <label className="gd-calc__one"><span>{label}</span><input value={q[k]} maxLength={120} placeholder={ph} onChange={(e) => save({ ...q, [k]: e.target.value })} /></label>
  );
  return (
    <div className="gd-calc gd-bar gd-world">
      <b className="gd-calc__title">{b.title}</b>
      {box('know', 'I know a lot about...', 'my job, a hobby, a subject')}
      {box('stuck', "The worst place to be stuck there is...", 'on a night shift with no doctor')}
      {box('edge', 'But I can...', "tell what's wrong from one cough")}
      <div className="gd-calc__out gd-ck__out" aria-live="polite">
        {r.blank ? <p>Fill in all three and your titles show here.</p> : r.fix.length ? (
          <><strong className="gd-ck__h">Make it sharper</strong><ul>{r.fix.map((f) => <li key={f}><Rich text={f} /></li>)}</ul></>
        ) : r.todo.length ? (
          <><strong className="gd-ck__h">Good so far. Still to do:</strong><ul>{r.todo.map((f) => <li key={f}>{f}</li>)}</ul></>
        ) : (
          <>
            {r.titles.map((t) => (
              <div className="gd-ck__grp" key={t}>
                <strong className="gd-ck__h">{t}</strong>
                {t.length > 100 && <p>That's {t.length} letters. YouTube stops at 100, so say it in fewer words.</p>}
                <p><a href={searchFor(t)} target="_blank" rel="noopener noreferrer">Search this on YouTube</a></p>
              </div>
            ))}
            <div className="gd-ck__grp"><p><b>Your story:</b> {r.story}</p></div>
          </>
        )}
      </div>
      {r.titles.length > 0 && <CopyBtn label="Copy all of it" text={() => `I know about: ${q.know.trim()}\n\n${r.titles.join('\n')}\n\n${r.story}`} />}
      {b.note && <p className="gd-calc__note"><Rich text={b.note} /></p>}
    </div>
  );
}

/** How many channels got there first, their best views and how old: go, twist it, or move on. */
export function TooLate({ b }: { b: Extract<Block, { type: 'toolate' }> }) {
  const [q, save] = useSaved<Late>('gd-movie-late', NO_LATE, (x) => strings(x, ['chans', 'best', 'age']));
  const r = tooLate(q);
  const none = count(q.chans) === 0;
  return (
    <div className="gd-calc gd-bar gd-world">
      <b className="gd-calc__title">{b.title}</b>
      <div className="gd-ck__two">
        <label className="gd-calc__one"><span>Channels that made it</span><input inputMode="numeric" maxLength={20} value={q.chans} placeholder="like 4" onChange={(e) => save({ ...q, chans: e.target.value })} /></label>
        <label className="gd-calc__one"><span>Views on the biggest</span><input maxLength={20} value={q.best} placeholder="like 12K" onChange={(e) => save({ ...q, best: e.target.value })} /></label>
      </div>
      {!none && (
        <>
          <p className="gd-bar__q">How old is the first one?</p>
          <div className="gd-calc__presets" role="group" aria-label="How old is the first one?">
            {([['new', 'Under a month'], ['mid', '1 to 3 months'], ['old', 'Older']] as [Late['age'], string][]).map(([k, l]) => (
              <button type="button" key={k} aria-pressed={q.age === k} className={q.age === k ? 'is-on' : ''} onClick={() => save({ ...q, age: k })}>{l}</button>
            ))}
          </div>
        </>
      )}
      <div className="gd-calc__out gd-ck__out" aria-live="polite">{r.word && <strong>{r.word}</strong>}<p>{r.why}</p></div>
      <div className="gd-calc__presets gd-world__eg">
        <button type="button" onClick={() => save(b.example)}>Show me the Titanic</button>
        <button type="button" onClick={() => save(NO_LATE)}>Clear</button>
      </div>
      {b.note && <p className="gd-calc__note"><Rich text={b.note} /></p>}
    </div>
  );
}

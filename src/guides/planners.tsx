/** Blocks that work something out from the reader's own answers: appeal dates, what repeats. Used by blocks.tsx. */
import { useState } from 'react';
import type { Block } from './types';
import { Rich } from './rich';

const DAY = 86400000;
/** Dates are handled as UTC midnights so a time zone or clock change never moves them by a day. */
export const today = () => {
  const d = new Date();
  return Date.UTC(d.getFullYear(), d.getMonth(), d.getDate());
};
export const fromInput = (s: string) => (/^\d{4}-\d\d-\d\d$/.test(s) ? Date.parse(s + 'T00:00:00Z') : NaN);
export const long = (t: number) => new Date(t).toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric', year: 'numeric', timeZone: 'UTC' });

/** Pick what happened and when: it counts out every date that follows. */
export function Deadline({ b }: { b: Extract<Block, { type: 'deadline' }> }) {
  const [sel, setSel] = useState(0);
  const [when, setWhen] = useState('');
  const base = fromInput(when);
  const cur = b.options[sel];
  const left = (t: number) => {
    const n = Math.round((t - today()) / DAY);
    return n > 1 ? `${n} days from now` : n === 1 ? 'tomorrow' : n === 0 ? 'today' : 'already passed';
  };
  return (
    <div className="gd-calc gd-bar">
      <b className="gd-calc__title">{b.title}</b>
      <div className="gd-calc__presets" role="group" aria-label={b.title}>
        {b.options.map((o, i) => (
          <button type="button" key={o.label} aria-pressed={i === sel} className={i === sel ? 'is-on' : ''} onClick={() => setSel(i)}>{o.label}</button>
        ))}
      </div>
      <label className="gd-calc__one gd-plan__date">
        <span>{cur.ask}</span>
        <input type="date" value={when} onChange={(e) => setWhen(e.target.value)} />
      </label>
      <div className="gd-calc__out" aria-live="polite">
        {Number.isNaN(base) ? <span>Pick the date and yours will show here.</span> : cur.dates.map((d) => (
          <p className="gd-plan__row" key={d.label}>
            <span>{d.label}</span>
            <strong>{long(base + d.days * DAY)}</strong>
            <span>{left(base + d.days * DAY)}</span>
          </p>
        ))}
      </div>
      <p className="gd-calc__note"><Rich text={cur.text} /></p>
      {b.note && <p className="gd-calc__note"><Rich text={b.note} /></p>}
    </div>
  );
}

/** Tick what stays the same from video to video: it says what to change first. The items run from most to least important. */
export function Repeats({ b }: { b: Extract<Block, { type: 'repeats' }> }) {
  const [on, setOn] = useState<boolean[]>(b.items.map(() => false));
  const hit = b.items.filter((_, i) => on[i]);
  return (
    <div className="gd-calc gd-bar">
      <b className="gd-calc__title">{b.title}</b>
      <div className="gd-calc__presets" role="group" aria-label={b.title}>
        {b.items.map((x, i) => (
          <button type="button" key={x.label} aria-pressed={on[i]} className={on[i] ? 'is-on' : ''} onClick={() => setOn(on.map((v, j) => (j === i ? !v : v)))}>{x.label}</button>
        ))}
      </div>
      <div className="gd-calc__out gd-plan__fix" aria-live="polite">
        {!hit.length && <p><Rich text={b.none} /></p>}
        {hit.map((x, i) => (
          <p key={x.label}><b>{i === 0 ? 'Change this first' : i === 1 ? 'Then' : 'After that'}: {x.label.toLowerCase()}.</b> <Rich text={x.fix} /></p>
        ))}
      </div>
      {b.note && <p className="gd-calc__note"><Rich text={b.note} /></p>}
    </div>
  );
}

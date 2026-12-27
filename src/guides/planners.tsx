/** Blocks that work something out from the reader's own answers: appeal dates, what repeats. Used by blocks.tsx. */
import { useEffect, useState } from 'react';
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

type Saved = { start?: string; pace?: number; done?: Record<string, boolean> };
const short = (t: number) => new Date(t).toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric', timeZone: 'UTC' });

/** Pick a start date and a pace: every day of the plan gets its real date, with ticks and a copy to keep. */
export function DayPlan({ b }: { b: Extract<Block, { type: 'dayplan' }> }) {
  const key = `gd-days-${b.id}`;
  const [v, setV] = useState<Saved>({});
  const [copied, setCopied] = useState('');
  useEffect(() => {
    try {
      const raw = JSON.parse(window.localStorage.getItem(key) || 'null');
      if (raw && typeof raw === 'object') setV(raw);
    } catch {
      /* private mode: it still works, it just isn't kept */
    }
  }, [key]);
  const save = (next: Saved) => {
    setV(next);
    setCopied('');
    try {
      window.localStorage.setItem(key, JSON.stringify(next));
    } catch {
      /* ignore */
    }
  };
  const pi = b.paces[v.pace || 0] ? v.pace || 0 : 0;
  const pace = b.paces[pi];
  const base = fromInput(v.start || '');
  const has = !Number.isNaN(base);
  const when = (d: number) => (has ? short(base + (d - 1) * DAY) : `Day ${d}`);
  const all = pace.groups.flatMap((g) => g.days);
  const id = (d: number) => `${pi}-${d}`;
  const n = all.filter((x) => v.done?.[id(x.d)]).length;
  const nextUp = all.find((x) => !v.done?.[id(x.d)]);
  const copy = async () => {
    const text = [b.title, ...pace.groups.map((g) => `${g.name}\n${g.days.map((x) => `[${v.done?.[id(x.d)] ? 'x' : ' '}] ${when(x.d)}: ${x.title}`).join('\n')}`)].join('\n\n');
    try {
      await navigator.clipboard.writeText(text);
      setCopied('Copied. Paste it in your notes.');
    } catch {
      setCopied("Your browser wouldn't copy it. A screenshot works too.");
    }
  };
  return (
    <div className="gd-check gd-days">
      <div className="gd-check__top">
        <b>{b.title}</b>
        <span className="gd-check__count">{n} of {all.length} done</span>
      </div>
      <div className="gd-days__paces" role="group" aria-label="How often you'll post">
        {b.paces.map((x, i) => (
          <button type="button" key={x.label} aria-pressed={i === pi} className={i === pi ? 'is-on' : ''} onClick={() => save({ ...v, pace: i })}>{x.label}</button>
        ))}
      </div>
      <p className="gd-days__about"><Rich text={pace.text} /></p>
      <label className="gd-days__date">
        <span>When do you want to start?</span>
        <input type="date" value={v.start || ''} onChange={(e) => save({ ...v, start: e.target.value })} />
      </label>
      {has && <p className="gd-days__end" aria-live="polite">Your last day is <b>{long(base + (all[all.length - 1].d - 1) * DAY)}</b>.</p>}
      <div className="gd-check__bar" aria-hidden="true"><i style={{ width: `${(100 * n) / all.length}%` }} /></div>
      {pace.groups.map((g) => (
        <div key={g.name}>
          <h4 className="gd-days__h">{g.name}</h4>
          <ul>
            {g.days.map((x) => (
              <li key={x.d} className={(v.done?.[id(x.d)] ? 'is-done' : '') + (x === nextUp ? ' is-next' : '')}>
                <label>
                  <input type="checkbox" checked={!!v.done?.[id(x.d)]} onChange={() => save({ ...v, done: { ...v.done, [id(x.d)]: !v.done?.[id(x.d)] } })} />
                  <span className="gd-check__box" aria-hidden="true"><svg className="gd-ic" viewBox="0 0 24 24" width="1em" height="1em" fill="none" stroke="currentColor" strokeWidth="3"><path d="M20 6 9 17l-5-5" /></svg></span>
                  <span className="gd-check__txt">
                    <i className="gd-days__when">{when(x.d)}</i>
                    <b><Rich text={x.title} /></b>
                    <span><Rich text={x.text} /></span>
                  </span>
                </label>
              </li>
            ))}
          </ul>
        </div>
      ))}
      <button type="button" className="gd-days__copy" onClick={copy}>Copy my plan</button>
      {copied && <p className="gd-check__note" aria-live="polite">{copied}</p>}
      {b.note && <p className="gd-check__note"><Rich text={b.note} /></p>}
    </div>
  );
}

/** Type in three numbers from YouTube Studio: it names the one thing to change, checking them in order. */
export function Diagnose({ b }: { b: Extract<Block, { type: 'diagnose' }> }) {
  const [late, setLate] = useState<boolean | null>(null);
  const [q, setQ] = useState({ seen: '', click: '', stay: '' });
  const num = (s: string) => (s.trim() === '' ? NaN : Number(s.replace(/[,\s%]/g, '')));
  const seen = num(q.seen);
  const click = num(q.click);
  const stay = num(q.stay);
  const bad = (s: string, x: number, max: number) => s.trim() !== '' && (Number.isNaN(x) || x < 0 || x > max);
  let head = '';
  let text = 'Fill these in and your one fix will show here.';
  if (late === false) { head = 'Wait a bit longer'; text = b.early; }
  else if (bad(q.seen, seen, 1e10) || bad(q.click, click, 100) || bad(q.stay, stay, 100)) { text = 'Something looks off. Impressions is a whole number, and the other two are between 0 and 100.'; }
  else if (late === null) { if (q.seen || q.click || q.stay) text = 'Tell me when you posted it first.'; }
  else if (!Number.isNaN(seen)) {
    if (seen < b.seen) { head = 'Change the idea'; text = b.unseen; }
    else if (Number.isNaN(click)) text = 'Good, people are being shown it. Now add the click rate.';
    else if (click < b.click) { head = 'Change the title and thumbnail'; text = b.unclicked; }
    else if (Number.isNaN(stay)) text = 'Clicks look normal. Now add how many are left at 30 seconds.';
    else if (stay < b.stay) { head = 'Fix the first 30 seconds'; text = b.left; }
    else { head = 'Nothing stands out'; text = b.fine; }
  }
  const box = (k: 'seen' | 'click' | 'stay', label: string, ph: string) => (
    <label className="gd-calc__one gd-plan__date">
      <span>{label}</span>
      <input inputMode="decimal" value={q[k]} placeholder={ph} onChange={(e) => setQ({ ...q, [k]: e.target.value })} />
    </label>
  );
  return (
    <div className="gd-calc gd-bar">
      <b className="gd-calc__title">{b.title}</b>
      <div className="gd-calc__presets" role="group" aria-label="When did you post it?">
        <button type="button" aria-pressed={late === true} className={late === true ? 'is-on' : ''} onClick={() => setLate(true)}>Posted over 48 hours ago</button>
        <button type="button" aria-pressed={late === false} className={late === false ? 'is-on' : ''} onClick={() => setLate(false)}>Newer than that</button>
      </div>
      {box('seen', 'Impressions', 'like 2,400')}
      {box('click', 'Click rate, %', 'like 4.1')}
      {box('stay', 'Still watching at 30 seconds, %', 'like 55')}
      <div className="gd-calc__out gd-plan__fix" aria-live="polite">
        <p>{head && <b className="gd-plan__head">{head}</b>}<Rich text={text} /></p>
      </div>
      {b.note && <p className="gd-calc__note"><Rich text={b.note} /></p>}
    </div>
  );
}

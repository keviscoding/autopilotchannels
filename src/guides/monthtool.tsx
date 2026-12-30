import { useState } from 'react';
import type { Block } from './types';
import { Rich } from './rich';
import { CopyBtn, useSaved } from './sheets';
import { clean } from './follow';

/** CALENDAR: 31 small jobs, a video every other day from day 3. What they type is filled into the words they copy. */
type Fill = { who: string; c1: string; c2: string; q: string; subj: string };
type Month = { start: string; done: number[]; fill: Fill };
const NO_FILL: Fill = { who: '', c1: '', c2: '', q: '', subj: '' };
const FIRST = '2027-01-01';
const NONE: Month = { start: FIRST, done: [], fill: NO_FILL };
const ASK: [keyof Fill, string, string][] = [
  ['who', 'Who are they?', 'like: a retired biker'],
  ['c1', 'Small channel 1', 'like: Bob on Wheels'],
  ['c2', 'Small channel 2', 'like: MotoDecrypt'],
  ['q', 'Their title that did well', 'like: Why Neutral Is Between 1st and 2nd'],
  ['subj', 'Your subject', 'like: tractors'],
];
const EMPTY: Fill = { who: '[your person]', c1: '[channel 1]', c2: '[channel 2]', q: '[their title that did well]', subj: '[your subject]' };
const iso = (d: Date) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
export const dayDate = (start: string, d: number) => {
  const [y, m, n] = start.split('-').map(Number);
  return new Date(y, m - 1, n + d - 1).toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' });
};
export const fillIn = (t: string, f: Fill) => t.replace(/\{(who|c1|c2|q|subj)\}/g, (_, k: keyof Fill) => clean(f[k]) || EMPTY[k]);
export function MonthPlan({ b }: { b: Extract<Block, { type: 'month' }> }) {
  const [m, save] = useSaved<Month>('gd-month', NONE, (x) => {
    const v = x as Month;
    return !!v && /^\d{4}-\d\d-\d\d$/.test(v.start) && Array.isArray(v.done) && !!v.fill && Object.keys(NO_FILL).every((k) => typeof v.fill[k as keyof Fill] === 'string');
  });
  const [tapped, setTapped] = useState<number | null>(null);
  const [shown, setShown] = useState(true);
  const next = b.days.find((d) => !m.done.includes(d.d))?.d ?? 0;
  const open = tapped ?? next;
  const ups = b.days.filter((d) => d.video && m.done.includes(d.d)).length;
  const videos = b.days.filter((d) => d.video).length;
  const any = m.done.length > 0 || m.start !== FIRST || Object.values(m.fill).some(clean);
  const tick = (d: number) => {
    save({ ...m, done: m.done.includes(d) ? m.done.filter((x) => x !== d) : [...m.done, d] });
    setTapped(null);
  };
  return (
    <div className="gd-end gd-month">
      <b className="gd-end__title">{b.title}</b>
      <div className="gd-month__top" aria-live="polite"><span><b>{m.done.length}</b> of {b.days.length} days</span><span><b>{ups}</b> of {videos} videos up</span></div>
      <div className="gd-check__bar" aria-hidden="true"><i style={{ width: `${(100 * m.done.length) / b.days.length}%` }} /></div>
      <div className="gd-pick" role="group" aria-label="When do you start?">
        <b>When do you start?</b>
        <div>
          <button type="button" aria-pressed={m.start === FIRST} className={m.start === FIRST ? 'is-on' : undefined} onClick={() => save({ ...m, start: FIRST })}>January 1st</button>
          <button type="button" aria-pressed={m.start !== FIRST} className={m.start !== FIRST ? 'is-on' : undefined} onClick={() => save({ ...m, start: iso(new Date()) })}>Today</button>
        </div>
      </div>
      <details className="gd-month__fill" open={shown} onToggle={(e) => setShown(e.currentTarget.open)}>
        <summary>What you've picked</summary>
        <p className="gd-end__note">Fill these in on days 1 and 2. They go into the words you copy.</p>
        {ASK.map(([k, l, ph]) => (
          <label key={k}><span>{l}</span><input type="text" maxLength={100} value={m.fill[k]} placeholder={ph} onChange={(e) => save({ ...m, fill: { ...m.fill, [k]: e.target.value } })} /></label>
        ))}
      </details>
      <ol className="gd-month__days">
        {b.days.map((d) => {
          const on = open === d.d;
          const done = m.done.includes(d.d);
          return (
            <li key={d.d} className={`${done ? 'is-done' : ''}${d.video ? ' is-video' : ''}${on ? ' is-open' : ''}`}>
              <button type="button" className="gd-month__head" aria-expanded={on} onClick={() => setTapped(on ? 0 : d.d)}>
                <i>{done ? '✓' : d.d}</i>
                <span><b>{d.title}</b><small>{dayDate(m.start, d.d)} · about {d.mins}</small></span>
              </button>
              {on && (
                <div className="gd-month__body">
                  {d.todo.map((t) => <p key={t}><Rich text={fillIn(t, m.fill)} /></p>)}
                  {d.type && (
                    <>
                      <p className="gd-month__say">What to type</p>
                      <blockquote>{fillIn(d.type, m.fill)}</blockquote>
                      <CopyBtn label="Copy it" text={() => fillIn(d.type!, m.fill)} done="Copied." />
                    </>
                  )}
                  <p className="gd-month__have"><b>You now have:</b> {d.have}</p>
                  <button type="button" className="gd-month__tick" onClick={() => tick(d.d)}>{done ? 'Not done yet' : `Day ${d.d} done`}</button>
                </div>
              )}
            </li>
          );
        })}
      </ol>
      {next === 0 && <div className="gd-end__out is-ok"><strong>That's all 31</strong><p>You've got 15 videos up, and you know which kind works. Make five more like your best one.</p></div>}
      <div className="gd-end__foot">{any && <button type="button" onClick={() => { save(NONE); setTapped(null); }}>Start again</button>}</div>
      {b.note && <p className="gd-end__note"><Rich text={b.note} /></p>}
    </div>
  );
}

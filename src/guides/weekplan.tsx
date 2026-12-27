/** Pick the shifts, the kids and the minutes: it fills one real week around them. The sums are in week.ts. */
import { useEffect, useState } from 'react';
import type { Block } from './types';
import { Rich } from './rich';
import { today } from './planners';
import { buildWeek, tooTight, type DayKind, type Job } from './week';

const NAMES = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];
const DAY = 1440;
type Kind = 'day' | 'night' | 'rota';
type Saved = { kind: Kind; days: DayKind[]; day: [string, string]; night: [string, string]; kids: boolean; mins: number; videos: number };
const week = (k: DayKind): DayKind[] => [k, k, k, k, k, 'off', 'off'];
const FIRST: Saved = { kind: 'day', days: week('day'), day: ['09:00', '17:00'], night: ['22:00', '06:00'], kids: false, mins: 40, videos: 3 };

const min = (s: string) => (/^\d\d:\d\d/.test(s) ? Number(s.slice(0, 2)) * 60 + Number(s.slice(3, 5)) : NaN);
const clock = (at: number) => {
  const m = at % DAY;
  const h = Math.floor(m / 60);
  return `${h % 12 || 12}:${String(m % 60).padStart(2, '0')} ${h < 12 ? 'am' : 'pm'}`;
};
const hours = (m: number) => {
  const h = Math.floor(m / 60);
  const r = m % 60;
  return [h ? `${h} hour${h > 1 ? 's' : ''}` : '', r ? `${r} minutes` : ''].filter(Boolean).join(' ');
};

export function WeekPlan({ b }: { b: Extract<Block, { type: 'week' }> }) {
  const key = `gd-week-${b.id}`;
  const [v, setV] = useState<Saved>(FIRST);
  const [said, setSaid] = useState('');
  useEffect(() => {
    try {
      const raw = JSON.parse(window.localStorage.getItem(key) || 'null');
      if (raw && Array.isArray(raw.days) && raw.days.length === 7) setV({ ...FIRST, ...raw });
    } catch {
      /* private mode: it still works, it just isn't kept */
    }
  }, [key]);
  const save = (p: Partial<Saved>) => {
    const next = { ...v, ...p };
    setV(next);
    setSaid('');
    try {
      window.localStorage.setItem(key, JSON.stringify(next));
    } catch {
      /* ignore */
    }
  };
  const pick = (kind: Kind) => {
    if (kind === v.kind) return;
    const days = kind === 'rota' ? (['day', 'day', 'off', 'night', 'night', 'off', 'off'] as DayKind[]) : v.days.map((d) => (d === 'off' ? 'off' : kind));
    save({ kind, days: days.every((d) => d === 'off') ? week(kind === 'rota' ? 'day' : kind) : days });
  };
  const turn = (i: number) => {
    const order: DayKind[] = v.kind === 'rota' ? ['day', 'night', 'off'] : [v.kind, 'off'];
    save({ days: v.days.map((d, j) => (j === i ? order[(order.indexOf(d) + 1) % order.length] : d)) });
  };
  const isDay = v.kind !== 'night';
  const isNight = v.kind !== 'day';
  const nums = { days: v.days, day: v.day.map(min) as [number, number], night: v.night.map(min) as [number, number] };
  let stop = '';
  if ([...(isDay ? nums.day : []), ...(isNight ? nums.night : [])].some(Number.isNaN)) stop = 'Fill in when you start and finish, and your week will show here.';
  else if (isDay && nums.day[1] <= nums.day[0]) stop = 'That shift finishes the next morning, so pick Nights or It changes.';
  else if (isNight && nums.night[1] > nums.night[0]) stop = "That night shift starts and finishes on the same day, so put it in as a day shift.";
  else if (tooTight(nums)) stop = "You've got less than 8 hours between two of those shifts. Sleep. Mark the day after as off, or check your times.";
  const w = stop ? null : buildWeek({ ...nums, kids: v.kids, mins: v.mins, videos: v.videos });

  const place = (j: Job) => {
    const k = v.days[Math.floor(j.at / DAY)];
    const work = k !== 'off' || (j.at < DAY * 7 && inShift(j.at));
    switch (j.what) {
      case 'title': return ['Find the idea and pick the title', work ? 'On your break' : 'With a coffee'];
      case 'voice': return ['Record the voice note', work ? 'On your way home. Hands-free if you drive' : 'On a walk'];
      case 'script': return ['Turn it into a script, then read it', 'The prompt is further down'];
      case 'edit': return ['Start the edit, then leave it', 'It runs while you sleep or work'];
      case 'watch': return ['Watch it to the end and fix it', 'With the sound on'];
      case 'post': return ['Make the thumbnail and schedule it', ''];
      default: return [v.videos > 1 ? "Plan next week's videos" : "Plan next week's video", 'One idea each. Nothing more'];
    }
  };
  /** A night shift runs into the next day, so its break and its way home can land on a day off. */
  const inShift = (at: number) => v.days.some((k, i) => {
    if (k === 'off') return false;
    const [s, f] = k === 'day' ? nums.day : nums.night;
    return at >= i * DAY + s && at <= i * DAY + f + (f <= s ? DAY : 0) + 10;
  });
  const label = (j: Job) => place(j)[0] + (j.video && w && w.fits > 1 ? ` (video\u00a0${j.video})` : '');

  const copy = async () => {
    if (!w) return;
    const text = ['My YouTube week', ...NAMES.map((n, i) => ({ n, js: w.jobs.filter((j) => Math.floor(j.at / DAY) === i) })).filter((x) => x.js.length).map((x) => `${x.n}\n${x.js.map((j) => `${clock(j.at)}, ${j.len} min: ${label(j)}`).join('\n')}`)].join('\n\n');
    try {
      await navigator.clipboard.writeText(text);
      setSaid('Copied. Paste it in your notes.');
    } catch {
      setSaid("Your browser wouldn't copy it. A screenshot works too.");
    }
  };
  const calendar = () => {
    if (!w) return;
    const t = today();
    const monday = t + (((8 - new Date(t).getUTCDay()) % 7) || 7) * 86400000;
    const stamp = (at: number) => new Date(monday + at * 60000).toISOString().slice(0, 19).replace(/[-:]/g, '');
    const now = new Date().toISOString().slice(0, 19).replace(/[-:]/g, '') + 'Z';
    const ics = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//HeadStart Channels//Week//EN',
      ...w.jobs.flatMap((j) => ['BEGIN:VEVENT', `UID:${stamp(j.at)}-${j.what}@headstartchannels.com`, `DTSTAMP:${now}`, `DTSTART:${stamp(j.at)}`, `DTEND:${stamp(j.at + j.len)}`, `SUMMARY:${label(j).replace(/([,;\\])/g, '\\$1')}`, 'END:VEVENT']),
      'END:VCALENDAR', ''].join('\r\n');
    const url = URL.createObjectURL(new Blob([ics], { type: 'text/calendar;charset=utf-8' }));
    const a = document.createElement('a');
    a.href = url;
    a.download = 'my-youtube-week.ics';
    document.body.appendChild(a);
    a.click();
    a.remove();
    window.setTimeout(() => URL.revokeObjectURL(url), 10000);
    setSaid("Open the file to add next week. Nothing happened? Instagram's browser can block it, so open this page in Safari or Chrome.");
  };

  const pills = <T,>(q: string, opts: [T, string][], cur: T, set: (x: T) => void) => (
    <>
      <p className="gd-wk__q">{q}</p>
      <div className="gd-days__paces" role="group" aria-label={q}>
        {opts.map(([x, l]) => (
          <button type="button" key={l} aria-pressed={x === cur} className={x === cur ? 'is-on' : ''} onClick={() => set(x)}>{l}</button>
        ))}
      </div>
    </>
  );
  const times = (k: 'day' | 'night', name: string) => (
    <div className="gd-wk__times">
      {([0, 1] as const).map((i) => (
        <label className="gd-days__date" key={i}>
          <span>{name} {i ? 'finish' : 'start'}</span>
          <input type="time" value={v[k][i]} onChange={(e) => save({ [k]: i ? [v[k][0], e.target.value] : [e.target.value, v[k][1]] } as Partial<Saved>)} />
        </label>
      ))}
    </div>
  );
  return (
    <div className="gd-check gd-days gd-wk">
      <div className="gd-check__top"><b>{b.title}</b></div>
      {pills<Kind>('When do you work?', [['day', 'Days'], ['night', 'Nights'], ['rota', 'It changes']], v.kind, pick)}
      {isDay && times('day', v.kind === 'rota' ? 'Days' : 'You')}
      {isNight && times('night', v.kind === 'rota' ? 'Nights' : 'You')}
      <p className="gd-wk__q">{v.kind === 'rota' ? 'Tap each day until it matches this week' : 'Tap your days off'}</p>
      <div className="gd-wk__days">
        {v.days.map((d, i) => (
          <button type="button" key={NAMES[i]} className={`is-${d}`} aria-label={`${NAMES[i]}: ${d === 'off' ? 'off' : `${d} shift`}`} onClick={() => turn(i)}>
            <b>{NAMES[i].slice(0, 3)}</b>
            <span>{d === 'off' ? 'Off' : d === 'day' ? (v.kind === 'rota' ? 'Day' : 'Work') : v.kind === 'rota' ? 'Night' : 'Work'}</span>
          </button>
        ))}
      </div>
      {pills('Have you got kids at home?', [[false, 'No'], [true, 'Yes']], v.kids, (kids) => save({ kids }))}
      {pills('How long can you really do on a work day?', [[20, '20 minutes'], [40, '40 minutes'], [60, 'An hour']], v.mins, (mins) => save({ mins }))}
      {pills('How many videos a week?', [[1, 'One'], [2, 'Two'], [3, 'Three']], v.videos, (videos) => save({ videos }))}
      <div aria-live="polite">
        {stop && <p className="gd-wk__sum">{stop}</p>}
        {w && w.fits === 0 && <p className="gd-wk__sum"><b>There isn't room this week</b>Even one video doesn't fit around those shifts. Do the bad week plan further down, or pick a longer time.</p>}
        {w && w.fits > 0 && (
          <p className="gd-wk__sum">
            <b>{w.fits === 1 ? 'One video' : w.fits === 2 ? 'Two videos' : 'Three videos'}, {hours(w.total)}</b>
            {w.fits < v.videos && `${v.videos === 3 ? 'Three' : 'Two'} won't fit in the time you've got, so I've planned ${w.fits === 1 ? 'one' : 'two'}. `}
            At this pace, ten videos take {Math.ceil(10 / w.fits)} weeks. <Rich text={b.long} />
          </p>
        )}
      </div>
      {w && w.fits > 0 && (
        <>
          {NAMES.map((n, i) => {
            const js = w.jobs.filter((j) => Math.floor(j.at / DAY) === i);
            return (
              <div key={n}>
                <h4 className="gd-days__h">{n}</h4>
                <div className="gd-wk__list">
                  {!js.length && <div className="gd-wk__row"><time>All day</time><div>Nothing. Rest</div></div>}
                  {js.map((j) => (
                    <div className="gd-wk__row" key={j.at}>
                      <time>{clock(j.at)}</time>
                      <div>{label(j)}<span>{[`${j.len} minutes`, place(j)[1]].filter(Boolean).join('. ')}</span></div>
                    </div>
                  ))}
                </div>
              </div>
            );
          })}
          <div className="gd-wk__btns">
            <button type="button" className="gd-days__copy" onClick={copy}>Copy my week</button>
            <button type="button" className="gd-days__copy" onClick={calendar}>Add to my calendar</button>
          </div>
          {said && <p className="gd-check__note">{said}</p>}
        </>
      )}
      {b.note && <p className="gd-check__note"><Rich text={b.note} /></p>}
    </div>
  );
}

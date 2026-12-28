/** SEED page's tools: the eight-video planner, "is it already full", a one-tap answer card and the views you'd need. Sums in seed.ts. */
import { useState } from 'react';
import type { Block } from './types';
import { Rich } from './rich';
import { CopyBtn, useSaved } from './sheets';
import { fromInput, long, today } from './planners';
import { searchFor } from './movie';
import { sheetPic } from './pic';
import { checkTop, checkVid, isFull, jobOf, NO_PLAN, NO_VID, PLAN_DAYS, short, STOP_DAY, viewsFor, type Full, type Plan, type Vid } from './seed';

const DAY = 86400000;
const isPlan = (x: unknown) => {
  const p = x as Plan;
  return !!p && typeof p === 'object' && (['chan', 'best', 'who', 'why', 'start'] as const).every((k) => typeof p[k] === 'string') && Array.isArray(p.vids) && p.vids.length === 8 && p.vids.every((v) => !!v && typeof v.t === 'string' && typeof v.b === 'string' && typeof v.a === 'string');
};
const ASK = { same: 'Would that same person click it?', wide: "Would your neighbor know what it's about?", best: 'Which one is it more of?' };
const OPTS: Record<string, [string, string][]> = {
  same: [['yes', 'Yes'], ['maybe', 'Not sure'], ['no', 'No']],
  wide: [['yes', 'Yes'], ['no', 'No']],
  best: ['1', '2', '3', '4', '5', '6'].map((n) => [n, `Video ${n}`]),
};
/** Titles are one line, even in a box two lines tall. */
const line = (s: string) => s.replace(/\s*\n\s*/g, ' ');
const WEEK = ['Week 1: same viewer', 'Week 2: same viewer again', 'Week 3: everybody knows it', 'Week 4: your best one, twice more'];

export function EightPlan({ b }: { b: Extract<Block, { type: 'eightplan' }> }) {
  const [p, save] = useSaved<Plan>('gd-seed-plan', NO_PLAN, isPlan);
  const [pic, setPic] = useState('');
  const [said, setSaid] = useState('');
  const put = (n: Plan) => { save(n); setPic(''); setSaid(''); };
  const set = (k: 'chan' | 'best' | 'who' | 'why' | 'start', v: string) => put({ ...p, [k]: v });
  const vid = (i: number, d: Partial<Vid>) => put({ ...p, vids: p.vids.map((v, j) => (j === i ? { ...v, ...d } : v)) });
  const res = p.vids.map((_, i) => checkVid(p, i));
  const n = res.filter((r) => r.state === 'ok').length;
  const top = checkTop(p);
  const t0 = fromInput(p.start);
  const soon = !Number.isNaN(t0) && t0 >= today() - 366 * DAY && t0 <= today() + 3660 * DAY;
  const day = (d: number) => (soon ? long(t0 + d * DAY).replace(/, \d{4}$/, '') : '');
  const blank = !top && res.every((r) => r.state === 'blank');
  const rows = () => p.vids.map((v, i) => ({ head: `Video ${i + 1}${soon ? `, ${day(PLAN_DAYS[i])}` : ''}`, text: v.t.trim() || '(no title yet)' }));
  const stop = `Stop and look${soon ? `, ${day(STOP_DAY)}` : ''}`;
  const who = p.who.trim() ? `For: ${p.who.trim()}` : '';
  const text = () => {
    const r = rows().map((x, i) => `${x.head}\n${x.text}${p.vids[i].b.trim() ? `\nThey'd click because ${p.vids[i].b.trim()}` : ''}`);
    r.splice(4, 0, `${stop}\nWhich videos are suggesting mine?`);
    return [`My first eight videos${who ? `\n${who}` : ''}`, ...r].join('\n\n');
  };
  const draw = () => {
    const r: Parameters<typeof sheetPic>[2] = rows();
    r.splice(4, 0, { head: stop, text: 'Which videos are suggesting mine?', bg: '#11201b', ink: '#fff' });
    const u = sheetPic('My first eight videos', who, r);
    setPic(u);
    setSaid(u ? '' : "Your browser wouldn't make the picture. A screenshot works too.");
  };
  const box = (k: 'chan' | 'best' | 'who' | 'why', label: string, ph: string) => (
    <label><span>{label}</span><textarea rows={k === 'chan' ? 1 : 2} maxLength={160} value={p[k]} placeholder={ph} onChange={(e) => set(k, line(e.target.value))} /></label>
  );
  return (
    <div className="gd-check gd-sheet gd-eight">
      <div className="gd-check__top"><b>{b.title}</b><span className="gd-check__count">{n} of 8 ready</span></div>
      {blank && <button type="button" className="gd-sheet__eg" onClick={() => put({ ...b.example, start: p.start })}>Show me one filled in</button>}
      <fieldset className={top === 'ok' ? 'is-done' : ''}>
        <legend>Start here</legend>
        {box('chan', 'The small channel that\'s winning', 'its name')}
        {box('best', 'Its best title', 'copy it out in full')}
        {box('who', 'Who watches it?', 'like people who drive trucks')}
        {box('why', 'Why do they click?', "like they've always wondered")}
        {top && <p className={`gd-sheet__out ${top === 'ok' ? 'is-keep' : ''}`}>{top === 'ok' ? <><b>Ready</b>Now write four videos for that one person.</> : <Rich text={top} />}</p>}
      </fieldset>
      <label className="gd-days__date"><span>When does the first one go up?</span><input type="date" value={p.start} onChange={(e) => set('start', e.target.value)} /></label>
      {p.start && !soon && <p className="gd-sheet__out">Pick a day in the next few months.</p>}
      {p.vids.map((v, i) => {
        const j = jobOf(i);
        const r = res[i];
        return (
          <div key={i}>
            {i === 4 && <div className="gd-eight__stop"><b>Stop{soon && `. ${day(STOP_DAY)}`}</b><Rich text="Before you make video 5, [check your seed](#check)." /></div>}
            {i % 2 === 0 && <h3 className="gd-days__h">{WEEK[i / 2]}</h3>}
            <fieldset className={r.state === 'ok' ? 'is-done' : ''}>
              <legend>Video {i + 1}{soon && <small>, {day(PLAN_DAYS[i])}</small>}</legend>
              <label><span>Title</span><textarea rows={2} maxLength={160} value={v.t} onChange={(e) => vid(i, { t: line(e.target.value) })} /></label>
              <label><span>That viewer clicks because...</span><textarea rows={2} maxLength={300} value={v.b} onChange={(e) => vid(i, { b: e.target.value })} /></label>
              <p className="gd-eight__ask">{ASK[j]}</p>
              <div className="gd-map__chips" role="group" aria-label={`${ASK[j]} Video ${i + 1}`}>
                {OPTS[j].map(([k, l]) => <button type="button" key={k} aria-pressed={v.a === k} className={v.a === k ? 'is-on' : ''} onClick={() => vid(i, { a: k })}>{l}</button>)}
              </div>
              <p className={`gd-sheet__out ${r.state === 'ok' ? 'is-keep' : r.state === 'fix' ? 'is-leave' : ''}`}>{r.state === 'ok' && <b>Ready</b>}<Rich text={r.say} /></p>
              {v.t.trim() && <a className="gd-eight__go" href={searchFor(v.t.trim())} target="_blank" rel="noopener noreferrer">Search this on YouTube</a>}
            </fieldset>
          </div>
        );
      })}
      <div className="gd-ck__btns">
        <CopyBtn label="Copy all eight" text={text} />
        <button type="button" className="gd-days__copy" onClick={draw}>Make it a picture</button>
        {!blank && <button type="button" className="gd-days__copy" onClick={() => put({ ...NO_PLAN, vids: NO_PLAN.vids.map(() => NO_VID) })}>Clear it all</button>}
      </div>
      {said && <p className="gd-check__note" aria-live="polite">{said}</p>}
      {pic && <figure className="gd-ck__pic"><img src={pic} alt="Your first eight videos, in order" /><figcaption>Press and hold to save it.</figcaption></figure>}
      {b.note && <p className="gd-check__note"><Rich text={b.note} /></p>}
    </div>
  );
}

const NO_FULL: Full = { all: '', dead: '' };
export function IsFull({ b }: { b: Extract<Block, { type: 'isfull' }> }) {
  const [q, save] = useSaved<Full>('gd-seed-full', NO_FULL, (x) => !!x && typeof (x as Full).all === 'string' && typeof (x as Full).dead === 'string');
  const r = isFull(q);
  return (
    <div className="gd-calc gd-bar gd-world">
      <b className="gd-calc__title">{b.title}</b>
      <div className="gd-ck__two">
        <label className="gd-calc__one"><span>Videos on your idea</span><input inputMode="numeric" maxLength={20} value={q.all} placeholder="like 10" onChange={(e) => save({ ...q, all: e.target.value })} /></label>
        <label className="gd-calc__one"><span>Under 1,000 views</span><input inputMode="numeric" maxLength={20} value={q.dead} placeholder="like 3" onChange={(e) => save({ ...q, dead: e.target.value })} /></label>
      </div>
      <div className="gd-calc__out gd-ck__out" aria-live="polite">{r.word && <strong>{r.word}</strong>}<p>{r.why}</p></div>
      <div className="gd-calc__presets gd-world__eg">
        <button type="button" onClick={() => save({ all: b.example.all, dead: b.example.dead })}>{b.example.label}</button>
        <button type="button" onClick={() => save(NO_FULL)}>Clear</button>
      </div>
      {b.note && <p className="gd-calc__note"><Rich text={b.note} /></p>}
    </div>
  );
}

/** One question, a few answers, and what to do for the one they tap. */
export function PickOne({ b }: { b: Extract<Block, { type: 'pickone' }> }) {
  const [i, setI] = useState(-1);
  const o = b.options[i];
  return (
    <div className="gd-calc gd-bar gd-world">
      <b className="gd-calc__title">{b.title}</b>
      <div className="gd-calc__presets" role="group" aria-label={b.title}>
        {b.options.map((x, k) => <button type="button" key={x.label} aria-pressed={i === k} className={i === k ? 'is-on' : ''} onClick={() => setI(k)}>{x.label}</button>)}
      </div>
      <div className="gd-calc__out gd-ck__out" aria-live="polite">
        {o ? <><strong className="gd-ck__h">{o.head}</strong>{o.paras.map((t) => <p key={t}><Rich text={t} /></p>)}{o.copy && <div className="gd-ck__btns"><CopyBtn key={o.label} label={o.copy.label} text={() => o.copy?.text || ''} done="Copied. Paste it into a new Claude chat." /></div>}</> : <p>Tap the one that looks like yours.</p>}
      </div>
      {b.note && <p className="gd-calc__note"><Rich text={b.note} /></p>}
    </div>
  );
}

/** A money target and $ per 1,000 views in, the monthly views out, with a lower rate beside it. */
export function ViewsNeed({ b }: { b: Extract<Block, { type: 'viewsneed' }> }) {
  const [t, setT] = useState(b.target.toLocaleString('en-US'));
  const [r, setR] = useState(String(b.rpm));
  const x = viewsFor(t, r);
  const low = viewsFor(t, String(b.low));
  return (
    <div className="gd-calc gd-bar">
      <b className="gd-calc__title">{b.title}</b>
      <div className="gd-ck__two">
        <label className="gd-calc__one"><span>$ a month</span><input inputMode="decimal" maxLength={16} value={t} onChange={(e) => setT(e.target.value)} /></label>
        <label className="gd-calc__one"><span>$ per 1,000 views</span><input inputMode="decimal" maxLength={16} value={r} onChange={(e) => setR(e.target.value)} /></label>
      </div>
      <div className="gd-calc__out gd-ck__out" aria-live="polite">
        {!x.views ? <p>{x.say}</p> : (
          <>
            <span>Views a month, across all your videos</span>
            <strong>{short(x.views)}</strong>
            {x.say && <p>{x.say}</p>}
            {low.views > x.views && <p>If it's only ${b.low} per 1,000, you'd need <b>{short(low.views)}</b>.</p>}
          </>
        )}
      </div>
      {b.note && <p className="gd-calc__note"><Rich text={b.note} /></p>}
    </div>
  );
}

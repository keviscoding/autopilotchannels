import { useState } from 'react';
import type { Block } from './types';
import { Rich } from './rich';
import { CopyBtn, useSaved } from './sheets';
import { clean, S, type Say } from './follow';
import { Out } from './followtools';
import { count } from './movie';
import { mins } from './twice';

/** TOAST: 8,000 hours, shared out over a year of videos. */
export type Per = { say: string; total: number; vids: number; each: number };
export function perVideo(watch: string, week: string): Per {
  const no = (say: string): Per => ({ say, total: 0, vids: 0, each: 0 });
  const m = mins(watch), w = Number(week.trim().replace(',', '.'));
  if (!watch.trim() || !week.trim()) return no('Fill in both boxes.');
  if (!(m > 0) || m > 720) return no('Type the minutes somebody watches, like 5 or 4:30.');
  if (!(w > 0) || w > 50) return no('Type how many videos you make a week, like 2.');
  const vids = Math.max(1, Math.round(w * 52));
  return { say: '', total: Math.round(480000 / m), vids, each: Math.round(480000 / m / vids) };
}
const n = (x: number) => x.toLocaleString('en-US');
export function PerVideo({ b }: { b: Extract<Block, { type: 'pervideo' }> }) {
  const [m, setM] = useState('5');
  const [w, setW] = useState('2');
  const r = perVideo(m, w);
  return (
    <div className="gd-calc gd-bar gd-per">
      <b className="gd-calc__title">{b.title}</b>
      <div className="gd-ck__two">
        <label className="gd-calc__one"><span>Minutes each person watches</span><input inputMode="text" maxLength={6} value={m} onChange={(e) => setM(e.target.value)} /></label>
        <label className="gd-calc__one"><span>Videos a week</span><input inputMode="decimal" maxLength={4} value={w} onChange={(e) => setW(e.target.value)} /></label>
      </div>
      <div className="gd-calc__out gd-ck__out" aria-live="polite">
        {r.say ? <p>{r.say}</p> : (
          <>
            <span>Views you need on each video</span>
            <strong>{n(r.each)}</strong>
            <p>That's {n(r.total)} views in a year, over {n(r.vids)} {r.vids === 1 ? 'video' : 'videos'}.</p>
          </>
        )}
      </div>
      {b.note && <p className="gd-calc__note"><Rich text={b.note} /></p>}
    </div>
  );
}

/** WOMBAT: three Shorts, how many stayed on each, and which one to make long. */
type Row = { idea: string; views: string; stayed: string };
const ROW: Row = { idea: '', views: '', stayed: '' };
const FEW = 200;
export const pct = (s: string) => { const m = s.trim().match(/^(\d{1,3}(?:[.,]\d+)?)\s*%?$/); const x = m ? Number(m[1].replace(',', '.')) : NaN; return x >= 0 && x <= 100 ? x : NaN; };
export function readThree(rows: Row[]): Say {
  const f = rows.map((r, i) => ({ name: clean(r.idea) || `Short ${i + 1}`, v: count(r.views), p: pct(r.stayed), blank: !r.stayed.trim() }));
  if (f.some((r) => !r.blank && Number.isNaN(r.p))) return S('bad', "I can't read one of those", 'Stayed to watch is a number from 0 to 100, like 62.');
  const got = f.filter((r) => !r.blank);
  if (got.length < 3) return S('wait', got.length ? `${3 - got.length} to go` : 'Fill in all three', 'Leave each Short alone for 24 hours first.');
  const best = Math.max(...got.map((r) => r.p)), top = got.filter((r) => r.p === best);
  if (best < 50) return S('mind', 'None of these', `**More than half swiped on all three.** The best one kept ${best}%. Try three new ideas, or write new first lines.`);
  const few = got.filter((r) => r.v < FEW).map((r) => r.name);
  if (few.length) return S('mind', 'Give it another day', `Not many people have seen ${few.length > 1 ? 'some of these' : `"${few[0]}"`} yet. Under ${FEW} views, a few people can change the whole number.`);
  if (top.length > 1) return S('mind', "It's a tie", `Make the one you've got the most to say about: ${top.map((r) => `"${r.name}"`).join(' or ')}.`);
  const next = Math.max(...got.filter((r) => r !== top[0]).map((r) => r.p));
  return S('ok', `Make "${top[0].name}" long`, `${best}% stayed, so ${Math.round((100 - best) * 10) / 10}% swiped away.${best - next < 5 ? " **It's close, though.** Second place was only just behind." : ''}`);
}
export function ThreeShorts({ b }: { b: Extract<Block, { type: 'threeshorts' }> }) {
  const [v, save] = useSaved<Row[]>('gd-wombat', [ROW, ROW, ROW], (x) => Array.isArray(x) && x.length === 3 && x.every((r) => !!r && Object.keys(ROW).every((k) => typeof (r as Record<string, unknown>)[k] === 'string')));
  const set = (i: number, p: Partial<Row>) => save(v.map((r, j) => (j === i ? { ...r, ...p } : r)));
  const text = () => v.map((r, i) => `${i + 1}. ${clean(r.idea) || 'Short ' + (i + 1)}: ${clean(r.views) || '?'} views, ${clean(r.stayed).replace('%', '') || '?'}% stayed to watch`).join('\n');
  return (
    <div className="gd-end gd-three">
      <b className="gd-end__title">{b.title}</b>
      {v.map((r, i) => (
        <fieldset key={i}>
          <legend>Short {i + 1}</legend>
          <label><span>The idea</span><input type="text" maxLength={60} value={r.idea} placeholder={`like: ${b.like[i]}`} onChange={(e) => set(i, { idea: e.target.value })} /></label>
          <div className="gd-three__two">
            <label><span>Views</span><input type="text" inputMode="text" maxLength={9} value={r.views} placeholder="like 1,200" onChange={(e) => set(i, { views: e.target.value })} /></label>
            <label><span>Stayed to watch, %</span><input type="text" inputMode="decimal" maxLength={6} value={r.stayed} placeholder="like 62" onChange={(e) => set(i, { stayed: e.target.value })} /></label>
          </div>
        </fieldset>
      ))}
      <Out r={readThree(v)} />
      <div className="gd-end__foot">
        <CopyBtn label="Copy it" text={text} />
        <button type="button" onClick={() => save([ROW, ROW, ROW])}>Start again</button>
      </div>
      {b.note && <p className="gd-end__note"><Rich text={b.note} /></p>}
    </div>
  );
}

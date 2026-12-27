/** The CLOCK page's tools: how often to post, how long to make it, and the next two weeks. Sums in clock.ts. */
import { useEffect, useRef, useState } from 'react';
import type { Block } from './types';
import { Rich } from './rich';
import { fromInput, long, today } from './planners';
import { clock, howLong, howOften, postDays, toLen, words, type Coming, type Group, type Kind } from './clock';

const DAY = 86400000;
const read = (k: string) => {
  try {
    return JSON.parse(window.localStorage.getItem(k) || 'null');
  } catch {
    return null;
  }
};
const keep = (k: string, v: unknown) => {
  try {
    window.localStorage.setItem(k, JSON.stringify(v));
  } catch {
    /* private mode: it still works, it just isn't kept */
  }
};
type Pace = { perWeek: number; everyWeeks: number };
const PACE = 'gd-clock-pace';
const hrs = (n: number) => `${Math.round(n * 100) / 100} hour${Math.round(n * 100) === 100 ? '' : 's'}`;
export const say = (p: Pace) => (p.perWeek ? `${p.perWeek} a week` : `One every ${p.everyWeeks} weeks`);

export function HowOften({ b }: { b: Extract<Block, { type: 'howoften' }> }) {
  const [q, setQ] = useState({ hours: '', each: '', views: 'no' as Coming });
  useEffect(() => {
    const s = read('gd-clock-often');
    if (s && typeof s.hours === 'string' && typeof s.each === 'string' && ['no', 'little', 'yes'].includes(s.views)) setQ(s);
  }, []);
  const r = howOften(q.hours, q.each, q.views);
  const pace = r.ok ? `${r.perWeek}/${r.everyWeeks}` : '';
  useEffect(() => {
    if (!pace) return;
    const [perWeek, everyWeeks] = pace.split('/').map(Number);
    keep(PACE, { perWeek, everyWeeks });
    window.dispatchEvent(new CustomEvent(PACE, { detail: { perWeek, everyWeeks } }));
  }, [pace]);
  const set = (p: Partial<typeof q>) => {
    const n = { ...q, ...p };
    setQ(n);
    keep('gd-clock-often', n);
  };
  return (
    <div className="gd-calc gd-bar">
      <b className="gd-calc__title">{b.title}</b>
      <div className="gd-ck__two">
        <label className="gd-calc__one"><span>Hours you have in a week</span><input inputMode="decimal" value={q.hours} placeholder="like 8" onChange={(e) => set({ hours: e.target.value })} /></label>
        <label className="gd-calc__one"><span>Hours one video takes</span><input inputMode="decimal" value={q.each} placeholder="like 2.5" onChange={(e) => set({ each: e.target.value })} /></label>
      </div>
      <p className="gd-bar__q">Are views already coming in?</p>
      <div className="gd-calc__presets" role="group" aria-label="Are views already coming in?">
        {([['no', 'Not yet'], ['little', 'A little'], ['yes', 'Yes']] as [Coming, string][]).map(([k, l]) => (
          <button type="button" key={k} aria-pressed={q.views === k} className={q.views === k ? 'is-on' : ''} onClick={() => set({ views: k })}>{l}</button>
        ))}
      </div>
      <div className="gd-calc__out gd-ck__out" aria-live="polite">
        {!r.ok ? <p>{r.say}</p> : (
          <>
            <strong>{say(r)}</strong>
            {r.perWeek > 0 && r.fits <= r.cap && <p>{`${hrs(r.h)} ÷ ${hrs(r.v)} = ${Math.round((r.h / r.v) * 10) / 10}`}{r.h / r.v - r.fits > 0.05 ? `, so ${r.fits}` : ''}{r.left >= 0.1 ? `. You'd have ${hrs(r.left)} spare for a bad week.` : '. That uses every hour you have, so make one less if a week goes wrong.'}</p>}
            {r.fits > r.cap && <p>{`You've got time for ${r.fits}, but stop at ${r.cap === 7 ? 'one a day until views are coming in' : 'two a day'}. Put the other ${hrs(r.left)} into making each one better.`}</p>}
            {r.perWeek > 3 && <p>Only if they stay good. If they start getting worse, drop to 3.</p>}
            {r.perWeek > 0 && q.views === 'no' && <p>No views yet? Try a different idea before you try more videos.</p>}
            {!r.perWeek && (
              <>
                <p>{r.everyWeeks > 8 ? "That's a long time to wait for one video, so make it simpler first." : "That's fine to start with."} Don't find more hours. <b>Make each video quicker to make:</b></p>
                <ul>
                  <li>Write three scripts in one sitting.</li>
                  <li>Keep the same layout, music and thumbnail style every time.</li>
                  <li>Make it shorter, if your niche allows it. The next tool tells you.</li>
                </ul>
              </>
            )}
          </>
        )}
      </div>
      {b.note && <p className="gd-calc__note"><Rich text={b.note} /></p>}
    </div>
  );
}

const EMPTY = () => Array.from({ length: 10 }, () => '');
type Lens = { long: string[]; short: string[]; speed: string };

export function HowLong({ b }: { b: Extract<Block, { type: 'howlong' }> }) {
  const [kind, setKind] = useState<Kind>('long');
  const [v, setV] = useState<Lens>({ long: EMPTY(), short: EMPTY(), speed: String(b.speed) });
  const box = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const s = read('gd-clock-long');
    const ok = (a: unknown) => Array.isArray(a) && a.length === 10 && a.every((x) => typeof x === 'string');
    if (s && ok(s.long) && ok(s.short) && typeof s.speed === 'string') setV(s);
  }, []);
  const save = (p: Partial<Lens>) => {
    const n = { ...v, ...p };
    setV(n);
    keep('gd-clock-long', n);
  };
  const list = v[kind];
  const got = list.map((x) => toLen(x, kind));
  const secs = got.flatMap((x) => (x && 'sec' in x ? [x.sec] : []));
  const bad = got.filter((x) => x && 'say' in x).length;
  const r = howLong(secs);
  const odd = !!r?.split && Math.min(r.split[0].n, r.split[1].n) === 1 && Math.max(r.split[0].n, r.split[1].n) > 2;
  const show = (s: number) => (kind === 'short' && s < 60 ? `${Math.round(s)} second${Math.round(s) === 1 ? '' : 's'}` : clock(s));
  const sp = Number(v.speed);
  const speedOk = v.speed.trim() !== '' && sp >= 60 && sp <= 300;
  const script = (s: number) => (speedOk ? `about ${words(s, sp).toLocaleString('en-US')} words` : '');
  const set = (i: number, x: string) => save({ [kind]: list.map((o, j) => (j === i ? x : o)) });
  const target = (g: Group) => {
    if (kind === 'short') return <p>Stay between {show(Math.max(1, g.mid - 5))} and {show(g.mid + 5)}.{speedOk && ` That's ${script(g.mid)}.`}</p>;
    const m = Math.round(g.mid);
    return (
      <>
        {speedOk && <p>Your script: {script(g.mid)}.</p>}
        {m >= 390 && m < 480 && <p><b>You're close to 8 minutes, so get it there.</b> Add one more useful part{speedOk && `, up to ${script(480)}`}. Then you can have ads in the middle once you're monetized. <Rich text="[See how](#eight)." /></p>}
        {m < 390 && <p>Leave it there. Don't stretch it to 8 minutes just for the ads.</p>}
        {m >= 480 && <p>It's 8 minutes or more, so you can have ads in the middle once you're monetized.</p>}
      </>
    );
  };
  return (
    <div className="gd-calc gd-bar" ref={box}>
      <b className="gd-calc__title">{b.title}</b>
      <div className="gd-calc__presets" role="group" aria-label="What are you making?">
        {(['long', 'short'] as Kind[]).map((k) => (
          <button type="button" key={k} aria-pressed={kind === k} className={kind === k ? 'is-on' : ''} onClick={() => setKind(k)}>{k === 'long' ? 'Long videos' : 'Shorts'}</button>
        ))}
      </div>
      <p className="gd-calc__note">{kind === 'long' ? 'You can skip the colon. 1234 turns into 12:34, and 12 means 12 minutes.' : 'Type the seconds, like 38.'}</p>
      <div className="gd-ck__grid">
        {list.map((x, i) => {
          const g = got[i];
          return (
            <label key={`${kind}${i}`} className={g && 'say' in g ? 'is-off' : ''}>
              <span>{i + 1}</span>
              <input
                inputMode="numeric"
                enterKeyHint={i < 9 ? 'next' : 'done'}
                aria-label={`Length of video ${i + 1}`}
                value={x}
                placeholder={kind === 'long' ? '12:34' : '38'}
                onChange={(e) => set(i, e.target.value)}
                onBlur={() => { if (g && 'sec' in g && kind === 'long' && x !== clock(g.sec)) set(i, clock(g.sec)); }}
                onKeyDown={(e) => {
                  if (e.key !== 'Enter') return;
                  const all = box.current?.querySelectorAll<HTMLInputElement>('.gd-ck__grid input');
                  if (all?.[i + 1]) all[i + 1].focus();
                  else e.currentTarget.blur();
                }}
              />
              {g && 'say' in g && <em>{g.say}</em>}
            </label>
          );
        })}
      </div>
      <div className="gd-ck__row">
        {kind === 'long' && list.every((x) => !x.trim()) && <button type="button" onClick={() => save({ long: [...b.example] })}>Show me ten filled in</button>}
        {list.some((x) => x.trim()) && <button type="button" onClick={() => save({ [kind]: EMPTY() })}>Clear them</button>}
      </div>
      <div className="gd-calc__out gd-ck__out" aria-live="polite">
        {!r ? <p>{secs.length ? `That's ${secs.length}. Add ${3 - secs.length} more and your length shows here.` : 'Add at least three and your length shows here. Ten is better.'}</p>
          : r.split ? (
            <>
              <b className="gd-ck__h">{odd ? "One of these isn't like the others" : "You've got two kinds of video in here"}</b>
              <p>They run from {show(r.all.min)} to {show(r.all.max)}, {odd ? 'so leave the odd one out.' : "so those channels aren't making the same thing. Go with the ones that look like yours."}</p>
              {r.split.map((g, i) => (
                <div className="gd-ck__grp" key={i}>
                  <span>{i ? 'The longer' : 'The shorter'} {g.n === 1 ? 'one' : g.n}</span>
                  <strong>{show(g.mid)}</strong>
                  {g.n < 3 ? <p>{g.n === 1 ? "That's only one video" : "That's only two videos"}, so find a few more like {g.n === 1 ? 'it' : 'them'} or leave {g.n === 1 ? 'it' : 'them'} out.</p> : target(g)}
                </div>
              ))}
            </>
          ) : (
            <>
              <span>Your length</span>
              <strong>{show(r.all.mid)}</strong>
              <span>Shortest {show(r.all.min)}. Longest {show(r.all.max)}.</span>
              {target(r.all)}
              {r.far && <p>The longest is more than twice the shortest. Check they're all the same kind of video.</p>}
            </>
          )}
        {r && secs.length < 10 && <p className="gd-ck__sm">That's from {secs.length}. Ten gives you a better answer.</p>}
        {bad > 0 && <p className="gd-ck__sm">{bad === 1 ? "I left out one box I couldn't read." : `I left out ${bad} boxes I couldn't read.`}</p>}
      </div>
      <label className="gd-calc__one gd-plan__date">
        <span>Words you say in a minute</span>
        <input inputMode="numeric" value={v.speed} onChange={(e) => save({ speed: e.target.value })} />
      </label>
      {!speedOk && <p className="gd-calc__note">Put a number from 60 to 300 to see how many words to write.</p>}
      {b.note && <p className="gd-calc__note"><Rich text={b.note} /></p>}
    </div>
  );
}

const iso = (t: number) => new Date(t).toISOString().slice(0, 10);
const wd = (t: number) => new Date(t).toLocaleDateString('en-US', { weekday: 'short', timeZone: 'UTC' });
const md = (t: number) => new Date(t).toLocaleDateString('en-US', { month: 'short', day: 'numeric', timeZone: 'UTC' });

/** The next two weeks, filled from HowOften. Copy it, or turn it into a picture to press and hold. */
export function TwoWeeks({ b }: { b: Extract<Block, { type: 'twoweeks' }> }) {
  const [pace, setPace] = useState<Pace | null>(null);
  const [start, setStart] = useState('');
  const [said, setSaid] = useState('');
  const [pic, setPic] = useState('');
  useEffect(() => {
    const fit = (p: unknown): p is Pace => !!p && Number.isInteger((p as Pace).perWeek) && Number.isInteger((p as Pace).everyWeeks) && (p as Pace).perWeek >= 0 && (p as Pace).perWeek <= 14 && (p as Pace).everyWeeks >= 1;
    const p = read(PACE);
    if (fit(p)) setPace(p);
    setStart(iso(today() + DAY));
    const on = (e: Event) => { setPace((e as CustomEvent).detail); setPic(''); setSaid(''); };
    window.addEventListener(PACE, on);
    return () => window.removeEventListener(PACE, on);
  }, []);
  const p = pace || { perWeek: 3, everyWeeks: 1 };
  const t0 = fromInput(start);
  const has = !Number.isNaN(t0);
  const days = postDays(p.perWeek, p.everyWeeks);
  const nums = (d: number) => days.flatMap((x, i) => (x === d ? [i + 1] : []));
  const late = days[0] > 13;
  const tell = (d: number) => (nums(d).length ? `Post video ${nums(d).join(' and ')}` : '');
  const text = () => [`My next two weeks: ${say(p).toLowerCase()}`, ...(late ? [`${long(t0 + days[0] * DAY)}: Post video 1`] : Array.from({ length: 14 }, (_, d) => (tell(d) ? `${wd(t0 + d * DAY)}, ${md(t0 + d * DAY)}: ${tell(d)}` : '')).filter(Boolean))].join('\n');
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(text());
      setSaid('Copied. Paste it in your notes.');
    } catch {
      setSaid("Your browser wouldn't copy it. Use the picture, or take a screenshot.");
    }
  };
  const draw = () => {
    const c = document.createElement('canvas');
    c.width = 1080; c.height = 1350;
    const g = c.getContext('2d');
    if (!g) return setSaid("Your browser wouldn't make the picture. A screenshot works too.");
    const f = (n: number, w = 700) => { g.font = `${w} ${n}px "Hanken Grotesk", system-ui, sans-serif`; };
    g.fillStyle = '#faf8f3'; g.fillRect(0, 0, 1080, 1350);
    g.fillStyle = '#11201b'; f(64, 800); g.fillText('My next two weeks', 60, 120);
    g.fillStyle = '#17704f'; f(44); g.fillText(say(p), 60, 185);
    for (let d = 0; d < 14; d++) {
      const x = 60 + (d % 2) * 490; const y = 240 + Math.floor(d / 2) * 146; const on = !!tell(d);
      g.fillStyle = on ? '#17704f' : '#fff'; g.strokeStyle = '#ddd8cc'; g.lineWidth = 2;
      g.beginPath(); g.rect(x, y, 470, 126); g.fill(); g.stroke();
      g.fillStyle = on ? '#fff' : '#6b7671'; f(32); g.fillText(`${wd(t0 + d * DAY)}, ${md(t0 + d * DAY)}`, x + 24, y + 50);
      f(30, 500); g.fillText(tell(d) || 'Make the next one', x + 24, y + 96);
    }
    if (late) { g.fillStyle = '#11201b'; f(30); g.fillText(`Post video 1: ${long(t0 + days[0] * DAY)}`, 60, 1310); }
    setPic(c.toDataURL('image/png'));
    setSaid('');
  };
  return (
    <div className="gd-check gd-days">
      <div className="gd-check__top"><b>{b.title}</b><span className="gd-check__count">{say(p)}</span></div>
      {!pace && <p className="gd-days__about">This shows 3 a week for now. <Rich text="[Work out your number](#often)" /> and it changes by itself.</p>}
      <label className="gd-days__date">
        <span>When do you want to start?</span>
        <input type="date" value={start} onChange={(e) => { setStart(e.target.value); setPic(''); setSaid(''); }} />
      </label>
      {!has ? <p className="gd-check__note">Pick a day and your two weeks show here.</p> : (
        <>
          <ol className="gd-ck__cal">
            {Array.from({ length: 14 }, (_, d) => (
              <li key={d} className={tell(d) ? 'is-on' : ''}><b>{wd(t0 + d * DAY)}</b><span>{md(t0 + d * DAY)}</span><i>{tell(d) || 'Make the next one'}</i></li>
            ))}
          </ol>
          {late && <p className="gd-days__end">Your first video goes up on <b>{long(t0 + days[0] * DAY)}</b>. Use these two weeks to make it.</p>}
          <div className="gd-ck__btns">
            <button type="button" className="gd-days__copy" onClick={copy}>Copy it</button>
            <button type="button" className="gd-days__copy" onClick={draw}>Make it a picture</button>
          </div>
        </>
      )}
      {said && <p className="gd-check__note" aria-live="polite">{said}</p>}
      {pic && has && <figure className="gd-ck__pic"><img src={pic} width={1080} height={1350} alt={`Your next two weeks, ${say(p).toLowerCase()}`} /><figcaption>Press and hold to save it.</figcaption></figure>}
      {b.note && <p className="gd-check__note"><Rich text={b.note} /></p>}
    </div>
  );
}

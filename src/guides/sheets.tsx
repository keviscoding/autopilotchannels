/** Worksheets the reader fills in and takes away: three channels, five video ideas. Kept in this browser. */
import { useEffect, useState } from 'react';
import type { Block } from './types';
import { Rich } from './rich';

export function useSaved<T>(key: string, first: T, ok: (x: unknown) => boolean): [T, (x: T) => void] {
  const [v, setV] = useState<T>(first);
  useEffect(() => {
    try {
      const raw = JSON.parse(window.localStorage.getItem(key) || 'null');
      if (ok(raw)) setV(raw);
    } catch {
      /* private mode: it still works, it just isn't kept */
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key]);
  return [v, (x) => {
    setV(x);
    try {
      window.localStorage.setItem(key, JSON.stringify(x));
    } catch {
      /* ignore */
    }
  }];
}

const toNum = (s: string) => {
  const m = s.replace(/,/g, '').match(/^([\d.]+)\s*([kmb]?)/i);
  return m ? Number(m[1]) * ({ k: 1e3, m: 1e6, b: 1e9 } as Record<string, number>)[m[2].toLowerCase()] || Number(m[1]) : NaN;
};
/** The first ten view counts in what they typed. Pasting the whole channel page works too: then only "89K views" counts. */
export function readViews(text: string): number[] {
  const page = [...text.matchAll(/([\d.,]+\s*[kmb]?)\s*views/gi)].map((m) => m[1]);
  const typed = text.match(/\d{1,3}(?:,\d{3})+(?!\d)|\d+(?:\.\d+)?\s*[kmb]?\b/gi) || [];
  return (page.length ? page : typed).map(toNum).filter((n) => !Number.isNaN(n)).slice(0, 10);
}
export type Verdict = { word: '' | 'Keep' | 'Leave' | 'Look again'; why: string };
export function judge(count: number, views: number[], line: number): Verdict {
  const n = views.length;
  const over = views.filter((x) => x >= line).length;
  if (!n) return { word: '', why: '' };
  if (n < 5) return { word: '', why: `That's ${n} so far. Add their last ten, or all of them if they've got fewer.` };
  const got = `${over} of ${n} are over ${line.toLocaleString('en-US')}.`;
  if (over === 1) return { word: 'Leave', why: `${got} That's one big video, and it's hard to know if it'll happen again.` };
  if (over / n <= 0.3) return { word: 'Leave', why: `${got} Not enough people are watching right now.` };
  if (over / n <= 0.5) return { word: 'Look again', why: `${got} It's close. If the low ones are only a few days old, come back later in the week.` };
  if (Number.isNaN(count)) return { word: '', why: `${got} Now add how many videos they've made.` };
  if (count >= 50) return { word: 'Look again', why: `${got} People want this, but the channel isn't small. Look for a newer one making the same kind of video.` };
  return { word: 'Keep', why: `${got} It's small, and people are watching now.` };
}

type Chan = { name: string; count: string; views: string };
const NONE: Chan = { name: '', count: '', views: '' };

export function CopyBtn({ label, text, done = 'Copied. Paste it in your notes.' }: { label: string; text: () => string; done?: string }) {
  const [said, setSaid] = useState('');
  return (
    <>
      <button
        type="button"
        className="gd-days__copy"
        onClick={async () => {
          try {
            await navigator.clipboard.writeText(text());
            setSaid(done);
          } catch {
            setSaid("Your browser wouldn't copy it. A screenshot works too.");
          }
        }}
      >{label}</button>
      {said && <p className="gd-check__note" aria-live="polite">{said}</p>}
    </>
  );
}

/** Three channels and their last ten view counts: keep, leave or look again. */
export function Channels({ b }: { b: Extract<Block, { type: 'channels' }> }) {
  const [v, save] = useSaved<Chan[]>(`gd-chan-${b.id}`, [NONE, NONE, NONE], (x) => Array.isArray(x) && x.length === 3);
  const res = v.map((c) => judge(c.count.trim() ? Number(c.count.replace(/\D/g, '')) : NaN, readViews(c.views), b.line));
  const keeps = res.filter((r) => r.word === 'Keep').length;
  const set = (i: number, p: Partial<Chan>) => save(v.map((c, j) => (j === i ? { ...c, ...p } : c)));
  return (
    <div className="gd-check gd-sheet">
      <div className="gd-check__top"><b>{b.title}</b><span className="gd-check__count">{keeps} of 3 found</span></div>
      <button type="button" className="gd-sheet__eg" onClick={() => set(0, b.example)}>Show me one filled in</button>
      {v.map((c, i) => (
        <fieldset key={i}>
          <legend>Channel {i + 1}</legend>
          <label><span>Name or link</span><input type="text" value={c.name} placeholder="@channel" onChange={(e) => set(i, { name: e.target.value })} /></label>
          <label><span>How many videos have they made?</span><input type="text" inputMode="numeric" value={c.count} placeholder="like 24" onChange={(e) => set(i, { count: e.target.value })} /></label>
          <label><span>Views on their last ten, newest first</span><textarea rows={2} value={c.views} placeholder="like 89K, 109K, 2.4K" onChange={(e) => set(i, { views: e.target.value })} /></label>
          {res[i].why && <p className={`gd-sheet__out is-${res[i].word.split(' ')[0].toLowerCase()}`} aria-live="polite">{res[i].word && <b>{res[i].word}</b>}{res[i].why}</p>}
        </fieldset>
      ))}
      <p className="gd-wk__sum" aria-live="polite">
        <b>{keeps === 3 ? "That's your niche" : keeps ? `${keeps} down, ${3 - keeps} to go` : 'Find three you can keep'}</b>
        {keeps === 3 ? 'As long as all three are for the same kind of viewer. Now pick your five videos.' : 'Got one to leave? Delete it and put another one in its place.'}
      </p>
      <CopyBtn label="Copy my channels" text={() => `My channels\n\n${v.map((c, i) => `${i + 1}. ${c.name || '(empty)'}\nVideos: ${c.count || '?'}\nLast ten: ${c.views || '?'}\n${res[i].word || 'Not checked yet'}`).join('\n\n')}`} />
      {b.note && <p className="gd-check__note"><Rich text={b.note} /></p>}
    </div>
  );
}

type Idea = { title: string; because: string; make: string };
const BLANK: Idea = { title: '', because: '', make: '' };

/** Video ideas. One only counts once it has a title, a reason to click and a way to make it. */
export function Ideas({ b }: { b: Extract<Block, { type: 'ideas' }> }) {
  const [v, save] = useSaved<Idea[]>(`gd-ideas-${b.id}`, b.slots.map(() => BLANK), (x) => Array.isArray(x) && x.length === b.slots.length);
  const left = (d: Idea) => [!d.title.trim() && 'a title', !d.because.trim() && 'why they\'d click', !d.make.trim() && 'how you\'ll make it'].filter(Boolean) as string[];
  const n = v.filter((d) => !left(d).length).length;
  const set = (i: number, p: Partial<Idea>) => save(v.map((d, j) => (j === i ? { ...d, ...p } : d)));
  return (
    <div className="gd-check gd-sheet">
      <div className="gd-check__top"><b>{b.title}</b><span className="gd-check__count">{n} of {v.length} ready</span></div>
      {v.map((d, i) => {
        const l = left(d);
        return (
          <fieldset key={i} className={l.length ? '' : 'is-done'}>
            <legend>Video {i + 1}: {b.slots[i].kind}</legend>
            <label><span>Title</span><input type="text" value={d.title} placeholder={b.slots[i].hint} onChange={(e) => set(i, { title: e.target.value })} /></label>
            <label><span>They'd click because...</span><textarea rows={2} value={d.because} onChange={(e) => set(i, { because: e.target.value })} /></label>
            <label><span>I can make it with...</span><textarea rows={2} value={d.make} onChange={(e) => set(i, { make: e.target.value })} /></label>
            <p className={`gd-sheet__out ${l.length ? '' : 'is-keep'}`}>{l.length === 3 ? 'Nothing here yet.' : l.length ? `Still needs ${l.join(' and ')}.` : <><b>Ready</b>This one can go on your list.</>}</p>
          </fieldset>
        );
      })}
      <CopyBtn label="Copy all five" text={() => `My five videos\n\n${v.map((d, i) => `${i + 1}. ${d.title || '(no title yet)'}\nThey'd click because ${d.because || '...'}\nI can make it with ${d.make || '...'}`).join('\n\n')}`} />
      {b.note && <p className="gd-check__note"><Rich text={b.note} /></p>}
    </div>
  );
}

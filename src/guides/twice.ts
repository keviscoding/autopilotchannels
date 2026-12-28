/** TWICE page: views left to 4,000 and 8,000 watch hours, and a five-part plan where every part opens a question. No React here. */
import { count } from './movie';
import { alike } from './seed';

export const OLD = 4000;
export const NEW = 8000;
/** 1 February 2027. YouTube doesn't give a time zone, so it's midnight where the reader is. */
export const changed = (now: Date) => now >= new Date(2027, 1, 1);

/** "4:30", "1:02:00", "4.5", "4 min" to minutes. */
export const mins = (s: string) => {
  const t = s.trim().toLowerCase().replace(',', '.').replace(/\s*(minutes?|mins?|m)$/, '');
  if (/^\d{1,4}(\.\d+)?$/.test(t)) return Number(t);
  const p = t.match(/^(?:(\d{1,2}):)?(\d{1,3}):([0-5]\d)$/);
  return p ? Number(p[1] || 0) * 60 + Number(p[2]) + Number(p[3]) / 60 : NaN;
};
export const clock = (m: number) => { const s = Math.round(m * 60); return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`; };
export const nice = (n: number) => (n >= 1e9 ? 'over a billion' : n >= 1e6 ? `${Math.round(n / 1e5) / 10} million` : n >= 1e4 ? (Math.ceil(n / 100) * 100).toLocaleString('en-US') : n.toLocaleString('en-US'));

export type Hours = { have: string; len: string; watch: string; vids: string };
export const NO_HOURS: Hours = { have: '', len: '', watch: '', vids: '' };
export type Left = { say: string; avg: number; pct: number; old: number; now: number; have: number; vids: number; longer: { add: number; at: string; views: number }[] };
export function hoursLeft(h: Hours): Left {
  const no = (say: string): Left => ({ say, avg: 0, pct: 0, old: 0, now: 0, have: 0, vids: 0, longer: [] });
  if (![h.have, h.len, h.watch].some((s) => s.trim())) return no('Fill in the first three boxes. If you\'ve got no hours yet, type 0.');
  const have = h.have.trim() ? count(h.have.replace(/\s*(hours?|hrs?|h)$/i, '')) : NaN;
  if (!h.have.trim()) return no('Now type your watch hours. 0 is fine.');
  if (Number.isNaN(have)) return no("I can't read your hours. Type a number, like 850.");
  if (!h.len.trim()) return no('Now type how long your videos are, like 15.');
  const len = mins(h.len);
  if (Number.isNaN(len) || len <= 0) return no("I can't read your video length. Type minutes, like 15 or 15:30.");
  if (len > 720) return no("That's over 12 hours long. Type the length in minutes.");
  if (!h.watch.trim()) return no('Now type how long people watch, like 4:30 or 35%.');
  const pc = h.watch.trim().match(/^(\d{1,3}(?:\.\d+)?)\s*%$/);
  const avg = pc ? (Number(pc[1]) / 100) * len : mins(h.watch);
  if (Number.isNaN(avg) || avg <= 0) return no("I can't read how long people watch. Try 4:30, or 35%.");
  if (avg > len) return no("They can't watch longer than the video. Check those two boxes.");
  const v = h.vids.trim() ? count(h.vids) : 0;
  if (Number.isNaN(v) || v % 1) return no('Type how many videos as a whole number, like 10.');
  const need = (goal: number, a: number) => Math.max(0, Math.ceil(((goal - have) * 60) / a - 1e-6));
  return {
    say: '', avg, pct: Math.round((avg / len) * 100), old: need(OLD, avg), now: need(NEW, avg), have, vids: v,
    longer: [1, 2, 3].filter((x) => avg + x <= len).map((x) => ({ add: x, at: clock(avg + x), views: need(NEW, avg + x) })),
  };
}

export type Part = { q: string; a: string; n: string };
export type Five = { big: string; ans: string; parts: Part[] };
export const NO_PART: Part = { q: '', a: '', n: '' };
export const NO_FIVE: Five = { big: '', ans: '', parts: Array.from({ length: 5 }, () => NO_PART) };
const words = (s: string) => (s.match(/[\p{L}\p{N}'’]+/gu) || []).length;
const isAsk = (s: string) => /[?？]/.test(s) || /^(so |and |but |then )*(how|why|what|who|whose|where|when|which|can|could|does|do|did|is|are|was|were|will|would|has|have|should)\b/i.test(s.trim());
export type Check = { state: 'blank' | 'todo' | 'fix' | 'ok'; say: string };
export function checkBig(f: Five): Check {
  const q = f.big.trim();
  if (!q && !f.ans.trim()) return { state: 'blank', say: '' };
  if (!q) return { state: 'todo', say: 'Now write the question your title asks.' };
  if (words(q) < 3 || !isAsk(q)) return { state: 'fix', say: '**Write it as a question.** What does somebody want to know when they click?' };
  if (!f.ans.trim()) return { state: 'todo', say: "Now the answer. It's only for you, so you know when you've given it away." };
  if (alike(q, f.ans) >= 0.99) return { state: 'fix', say: "**That's the question again.** What's the answer?" };
  return { state: 'ok', say: 'Keep that answer for part four or five.' };
}
export function checkPart(f: Five, i: number): Check {
  const p = f.parts[i];
  const [q, a, n] = [p.q.trim(), p.a.trim(), p.n.trim()];
  if (!q && !a && !n) return { state: 'blank', say: 'Nothing here yet.' };
  if (!q) return { state: 'fix', say: "**There's no question.** What will they want to know by the end of this part?" };
  if (words(q) < 3 || !isAsk(q)) return { state: 'fix', say: "**That's a subject, not a question.** Start it with how, why, what or who." };
  const twin = f.parts.findIndex((o, j) => j < i && o.q.trim() && alike(q, o.q) >= 0.85);
  if (twin >= 0) return { state: 'fix', say: `**Part ${twin + 1} already asks that.** What do they want to know next?` };
  if (!a) return { state: 'todo', say: 'Now say what answers it.' };
  if (alike(q, a) >= 0.99) return { state: 'fix', say: "**That's the question again.** What's the answer?" };
  if (i < 3 && f.ans.trim() && alike(a, f.ans) >= 0.6) return { state: 'fix', say: "**You've given the big answer away.** There's nothing left to wait for. Can it go in part four?" };
  const later = f.parts.findIndex((o, j) => j > i && o.a.trim() && alike(a, o.a) >= 0.85);
  if (later >= 0) return { state: 'fix', say: `**This is also the answer to part ${later + 1}.** Save it until then.` };
  if (!n) return { state: 'todo', say: i < 4 ? 'Last box: what makes them stay for the next part?' : 'Last box: how does it end?' };
  if (words(n) < 3) return { state: 'fix', say: i < 4 ? '**Say a bit more.** What do they still not know?' : '**Say a bit more.** What do they leave with?' };
  return { state: 'ok', say: 'Ready to write.' };
}

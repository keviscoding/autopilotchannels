/** Sums behind the CLOCK page: how many videos a week, the right length, and the two-week calendar. No React here. */
const EPS = 1e-9;

/** Hours the way people type them: 3, 1.5, 1,5, 1:30, 90 min, 2h 30m. NaN when it can't be read. */
export function toHours(raw: string): number {
  const s = raw.trim().toLowerCase();
  if (!s) return NaN;
  let m = s.match(/^(\d+):([0-5]\d)$/);
  if (m) return Number(m[1]) + Number(m[2]) / 60;
  m = s.match(/^(?:(\d+(?:[.,]\d+)?)\s*h(?:ours?|rs?)?)?\s*(?:(\d+)\s*m(?:in(?:ute)?s?)?)?$/);
  if (m && (m[1] || m[2])) return Number((m[1] || '0').replace(',', '.')) + Number(m[2] || 0) / 60;
  m = s.match(/^\d*[.,]?\d+$/);
  return m ? Number(s.replace(',', '.')) : NaN;
}

export type Coming = 'no' | 'little' | 'yes';
export type Often =
  | { ok: false; say: string }
  | { ok: true; perWeek: number; everyWeeks: number; fits: number; cap: number; left: number; h: number; v: number };

export function howOften(hours: string, each: string, views: Coming): Often {
  const h = toHours(hours);
  const v = toHours(each);
  if (!hours.trim() && !each.trim()) return { ok: false, say: 'Fill in both boxes and your number shows here.' };
  if (hours.trim() && Number.isNaN(h)) return { ok: false, say: "I can't read your hours. Try 6 or 6.5." };
  if (each.trim() && Number.isNaN(v)) return { ok: false, say: "I can't read how long a video takes. Try 3 or 3.5." };
  if (h > 168) return { ok: false, say: "There are only 168 hours in a week. Check the first box." };
  if (h === 0) return { ok: false, say: "No hours means no videos yet. Find one hour somewhere in your week, then put 1 in the box." };
  if (v === 0) return { ok: false, say: "A video can't take zero hours. Count the script, the voice, the edit and the thumbnail." };
  if (Number.isNaN(h)) return { ok: false, say: 'Now add the hours you have in a week.' };
  if (Number.isNaN(v)) return { ok: false, say: 'Now add how long one video takes you.' };
  const cap = views === 'yes' ? 14 : 7;
  const fits = Math.floor(h / v + EPS);
  const perWeek = Math.min(fits, cap);
  return { ok: true, perWeek, everyWeeks: perWeek ? 1 : Math.ceil(v / h - EPS), fits, cap, left: Math.max(0, h - perWeek * v), h, v };
}

export type Kind = 'long' | 'short';
export type Len = { sec: number } | { say: string } | null;
const pad = (n: number) => String(n).padStart(2, '0');
/** 754 -> 12:34, 3730 -> 1:02:10. */
export function clock(sec: number): string {
  const s = Math.round(sec);
  const h = Math.floor(s / 3600);
  const m = Math.floor((s % 3600) / 60);
  return h ? `${h}:${pad(m)}:${pad(s % 60)}` : `${m}:${pad(s % 60)}`;
}

/** One length box. Long videos: 12 is minutes, 1234 is 12:34, 10210 is 1:02:10. Shorts: a plain number is seconds. */
export function toLen(raw: string, kind: Kind): Len {
  const s = raw.trim().replace(/[.;,\s]+/g, ':');
  if (!s) return null;
  let sec = NaN;
  if (/^\d+$/.test(s)) {
    if (kind === 'short') sec = Number(s);
    else if (s.length <= 2) sec = Number(s) * 60;
    else if (s.length <= 6) {
      const p = s.padStart(6, '0');
      if (Number(p.slice(2, 4)) > 59 || Number(p.slice(4)) > 59) return { say: `${raw.trim()}? Type it like 12:34.` };
      sec = Number(p.slice(0, 2)) * 3600 + Number(p.slice(2, 4)) * 60 + Number(p.slice(4));
    }
  } else {
    const half = s.match(/^((?:\d{1,2}:)?\d{1,3}):(\d)$/);
    if (half) return { say: `Is that ${half[1]}:0${half[2]}${Number(half[2]) < 6 ? ` or ${half[1]}:${half[2]}0` : ''}?` };
    const m = s.match(/^(?:(\d{1,2}):)?(\d{1,3}):(\d\d)$/);
    if (m && Number(m[3]) < 60 && !(m[1] && Number(m[2]) > 59)) sec = Number(m[1] || 0) * 3600 + Number(m[2]) * 60 + Number(m[3]);
  }
  if (Number.isNaN(sec)) return { say: kind === 'long' ? 'Type it like 12:34.' : 'Type the seconds, like 38.' };
  if (sec <= 0) return { say: "It can't be zero." };
  if (kind === 'long' && sec < 60) return { say: 'Under a minute? Use the Shorts tab.' };
  if (kind === 'short' && sec > 180) return { say: 'Shorts stop at 3 minutes.' };
  if (sec > 12 * 3600) return { say: 'That looks too long. Check it.' };
  return { sec };
}

export const middle = (sorted: number[]) => {
  const i = Math.floor(sorted.length / 2);
  return sorted.length % 2 ? sorted[i] : (sorted[i - 1] + sorted[i]) / 2;
};
export type Group = { n: number; min: number; max: number; mid: number };
const group = (a: number[]): Group => ({ n: a.length, min: a[0], max: a[a.length - 1], mid: middle(a) });
/** The middle one, and two groups when the longest is over twice the shortest and there's a clear gap to split at. */
export function howLong(secs: number[]): { all: Group; far: boolean; split: [Group, Group] | null } | null {
  if (secs.length < 3) return null;
  const a = [...secs].sort((x, y) => x - y);
  const far = a[a.length - 1] > 2 * a[0];
  let at = 1;
  for (let i = 2; i < a.length; i++) if (a[i] / a[i - 1] > a[at] / a[at - 1]) at = i;
  const split: [Group, Group] | null = far && a[at] / a[at - 1] >= 1.5 ? [group(a.slice(0, at)), group(a.slice(at))] : null;
  return { all: group(a), far, split };
}
export const words = (sec: number, perMinute: number) => Math.round((sec / 60) * perMinute / 10) * 10 || Math.round((sec / 60) * perMinute);

/** Day numbers (0 = the first day) of the uploads in the two weeks, evenly spread. Two on one day only above one a day. */
export function postDays(perWeek: number, everyWeeks: number): number[] {
  if (!perWeek) return [everyWeeks * 7 - 1];
  const week = Array.from({ length: perWeek }, (_, i) => Math.floor((i * 7) / perWeek));
  return [...week, ...week.map((d) => d + 7)];
}

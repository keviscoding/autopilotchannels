/** Works out a week around a job. Minutes count from Monday 00:00. No React here, so it can be tested on its own. */
export type DayKind = 'day' | 'night' | 'off';
export type WeekIn = {
  days: DayKind[]; // Monday first
  day: [number, number]; // start and finish, minutes after midnight
  night: [number, number];
  kids: boolean;
  mins: number; // what they can really do at home on a work day
  videos: number;
};
export type Job = { at: number; len: number; what: string; video?: number };
export type WeekOut = { jobs: Job[]; fits: number; total: number };

const H = 60;
const D = 24 * H;
const PLAN = 20;
type Slot = { at: number; left: number; kind: 'break' | 'walk' | 'home'; off: boolean };

/** When there's time each day: a break at work, the way home, and one sitting at home. */
function slots(w: WeekIn): Slot[] {
  const out: Slot[] = [];
  let freeFrom = 0; // asleep after a night shift until then
  const span = (i: number): [number, number] | null => {
    const k = w.days[i];
    if (!k || k === 'off') return null;
    const [s, f] = k === 'day' ? w.day : w.night;
    return [i * D + s, i * D + f + (f <= s ? D : 0)];
  };
  // Last week's Sunday night shift ends on Monday morning
  if (w.days[6] === 'night' && w.night[1] <= w.night[0]) freeFrom = w.night[1] + 9 * H;
  for (let i = 0; i < 7; i++) {
    const sh = span(i);
    if (!sh) {
      const from = Math.max(i * D + 10 * H, freeFrom);
      out.push({ at: from, left: 10, kind: 'break', off: true }, { at: from + 30, left: 10, kind: 'walk', off: true });
      const next = span(i + 1);
      const home = w.kids ? Math.max(i * D + 20 * H + 30, from + H) : from + H;
      if (!next || home + 60 <= next[0] - H) out.push({ at: home, left: 60, kind: 'home', off: true });
      continue;
    }
    const [s, f] = sh;
    const late = f > i * D + 20 * H; // finishes too late to do anything after: use the time before the shift
    if (late) {
      const wake = Math.max(freeFrom, i * D + 9 * H);
      const latest = s - H - w.mins;
      const at = Math.min(Math.max(wake, Math.min(s - 3 * H, latest)), latest);
      if (at >= wake) out.push({ at, left: w.mins, kind: 'home', off: false });
    } else out.push({ at: Math.max(f + 90, w.kids ? i * D + 20 * H + 30 : 0), left: w.mins, kind: 'home', off: false });
    out.push({ at: Math.round((s + (f - s) / 2) / 30) * 30, left: 10, kind: 'break', off: false }, { at: f, left: 10, kind: 'walk', off: false });
    if (f > (i + 1) * D) freeFrom = f + 9 * H;
  }
  return out.filter((x) => x.at < 7 * D).sort((a, b) => a.at - b.at);
}

function tryWeek(w: WeekIn, videos: number): Job[] | null {
  const ss = slots(w);
  const jobs: Job[] = [];
  const put = (kind: Slot['kind'], len: number, after: number, what: string, video?: number): number | null => {
    const x = ss.find((q) => q.kind === kind && q.left >= len && q.at >= after);
    if (!x) return null;
    jobs.push({ at: x.at, len, what, video });
    x.at += len;
    x.left -= len;
    return x.at;
  };
  // Planning goes on the last free day, or the last sitting of the week
  const homes = ss.filter((q) => q.kind === 'home');
  const p = [...homes].reverse().find((q) => q.off) || homes[homes.length - 1];
  if (!p) return null;
  const planned: Job = { at: p.at + p.left - PLAN, len: PLAN, what: 'plan' };
  p.left -= PLAN;
  let start = 0;
  for (let v = 1; v <= videos; v++) {
    const a = put('break', 10, start, 'title', v);
    if (a === null) return null;
    start = a;
    const b = put('walk', 10, a, 'voice', v);
    if (b === null) return null;
    const c = put('home', 20, b, 'script', v);
    if (c === null) return null;
    const d = put('home', 10, c, 'edit', v);
    if (d === null) return null;
    const e = put('home', 20, d + 5 * H, 'watch', v);
    if (e === null) return null;
    if (put('home', 20, e, 'post', v) === null) return null;
  }
  return [...jobs, planned].sort((x, y) => x.at - y.at);
}

export function buildWeek(w: WeekIn): WeekOut {
  for (let n = w.videos; n >= 0; n--) {
    const jobs = tryWeek(w, n);
    if (jobs) return { jobs, fits: n, total: jobs.reduce((t, j) => t + j.len, 0) };
  }
  return { jobs: [], fits: 0, total: 0 };
}

/** Under 8 hours between two shifts: no plan fits that, so the page says so. */
export function tooTight(w: Pick<WeekIn, 'days' | 'day' | 'night'>): boolean {
  const s = w.days.flatMap((k, i) => {
    if (k === 'off') return [];
    const [a, b] = k === 'day' ? w.day : w.night;
    return [[i * D + a, i * D + b + (b <= a ? D : 0)]];
  });
  return s.some((x, i) => i > 0 && x[0] - s[i - 1][1] < 8 * H);
}

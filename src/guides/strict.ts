/** STRICT page: reads a flop against the reader's own normal, in the order shown, clicked, watched. No React here. */
import { count } from './movie';
import { clock, mins } from './twice';

export type Side = { seen: string; click: string; watch: string; len: string };
export type Flop = { v: Side; n: Side };
export const NO_SIDE: Side = { seen: '', click: '', watch: '', len: '' };
export const NO_FLOP: Flop = { v: NO_SIDE, n: NO_SIDE };
/** Our own rules of thumb, always against the reader's normal: half the impressions, or a fifth down on clicks or watching. */
const SHOWN = 0.5;
const DOWN = 0.8;
type Nums = { seen: number; click: number; min: number; share: number };
const pct = (x: number) => `${Math.round(x * 10) / 10}%`;

function read(s: Side, who: 'this video' | 'your normal'): Nums | string {
  const mine = who === 'this video';
  const names: [keyof Side, string][] = [['seen', 'impressions'], ['click', 'click rate'], ['watch', 'how long they watched'], ['len', 'video length']];
  const gone = names.filter(([k]) => !s[k].trim()).map(([, l]) => l);
  if (gone.length) return `Still needs ${gone.length > 1 ? `${gone.slice(0, -1).join(', ')} and ${gone[gone.length - 1]}` : gone[0]} for ${who}.`;
  const seen = count(s.seen.replace(/\s*impressions?$/i, ''));
  if (Number.isNaN(seen) || (!mine && !seen)) return `I can't read the impressions for ${who}. Type a number, like 2,400.`;
  const c = s.click.trim().replace(',', '.').match(/^(\d{1,3}(?:\.\d+)?)\s*%?$/);
  if (!c || Number(c[1]) > 100 || (!mine && !Number(c[1]))) return `The click rate for ${who} should be a percent, like 4.1.`;
  const len = mins(s.len);
  if (Number.isNaN(len) || len <= 0 || len > 720) return `I can't read the length for ${who}. Type minutes, like 12 or 12:30.`;
  const p = s.watch.trim().match(/^(\d{1,3}(?:\.\d+)?)\s*%$/);
  const min = p ? (Number(p[1]) / 100) * len : mins(s.watch);
  if (Number.isNaN(min) || (!mine && !min)) return `I can't read how long they watched for ${who}. Try 3:20, or 28%.`;
  if (min > len) return `They can't watch longer than the video. Check ${who}.`;
  return { seen, click: Number(c[1]), min, share: min / len };
}

export type Answer = { word: '' | 'Not shown' | 'Not clicked' | 'Not watched' | "It's fine"; why: string; next: string };
export function flop(f: Flop): Answer {
  const no = (why: string): Answer => ({ word: '', why, next: '' });
  if (Object.values(f.v).every((s) => !s.trim()) && Object.values(f.n).every((s) => !s.trim())) return no('Fill in both sides, and the answer shows up here.');
  const v = read(f.v, 'this video');
  if (typeof v === 'string') return no(v);
  const n = read(f.n, 'your normal');
  if (typeof n === 'string') return no(n);
  const [vs, ns] = [v.seen.toLocaleString('en-US'), n.seen.toLocaleString('en-US')];
  if (v.seen < n.seen * SHOWN) return { word: 'Not shown', why: `YouTube showed it ${vs} times. Your normal is ${ns}.`, next: "**Leave the thumbnail alone.** Hardly anyone's seen it. If it's under a week old, wait. If it's older, the idea is the first place to look." };
  if (v.click < n.click * DOWN) {
    if (v.seen >= n.seen * 3) return { word: "It's fine", why: `The click rate's lower, ${pct(v.click)} against ${pct(n.click)}. But it was shown ${vs} times, and your normal is ${ns}.`, next: "**Don't touch it.** When a video goes out to more people, plenty of them don't know you, so fewer click." };
    return { word: 'Not clicked', why: `${pct(v.click)} clicked. Your normal is ${pct(n.click)}.`, next: '**Look at the idea, the title and the thumbnail, in that order.** Search your title on YouTube and see what it sat next to.' };
  }
  if (v.share < n.share * DOWN && v.min < n.min) return { word: 'Not watched', why: `They stayed ${clock(v.min)}, about ${pct(v.share * 100)} of it. Your normal is ${clock(n.min)}, about ${pct(n.share * 100)}.`, next: "**Read your first 30 seconds out loud.** Does it start with what the title promised? If it doesn't, that's what to fix next time." };
  return { word: "It's fine", why: 'It was shown, clicked and watched about as much as your others, or more.', next: '**Make another one for the same viewer.** There\'s nothing here to fix.' };
}

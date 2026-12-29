/** LESSON page (first-call): the sums and words behind its four tools. No React here. */
import { count } from './movie';

export type Chapter = { t: number; title: string };
export const clock = (s: number) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`;
export const chapterAt = (ch: Chapter[], t: number) => ch.reduce((n, c, i) => (t + 0.25 >= c.t ? i : n), 0);

const tidy = (s: string) => s.trim().replace(/\s+/g, ' ').replace(/[.!?,;:]+$/, '');
export function feedPrompt(who: string): string {
  let w = tidy(who).replace(/^videos (that |which )?/i, '');
  if (!/[\p{L}\p{N}]/u.test(w)) return '';
  if (!/\bwould (watch|like|love|enjoy)\b/i.test(w)) w += ' would watch on a weekday evening';
  return `Videos ${w}, uploaded in the last month`;
}

/* Twenty small channels. Our own rule of thumb: half of them dead and we'd walk away. */
export const FULL = 20;
export type Tally = { name: string; marks: string; done: boolean };
export const NO_TALLY: Tally = { name: '', marks: '', done: false };
export type Call = { word: string; why: string; next: string };
export function tally(q: Tally): Call {
  const n = q.marks.length;
  const dead = q.marks.split('d').length - 1;
  const live = n - dead;
  if (!q.done && n < FULL) return { word: '', why: n ? `${n} counted: ${live} alive, ${dead} dead. ${FULL - n} to go.` : 'Open the first small channel, then tap Alive or Dead.', next: '' };
  if (n < 3) return { word: "Can't tell yet", why: `You only found ${n}.`, next: 'Search the bigger subject. If people watch that, yours might be a gap. If they don\'t, that\'s probably why nobody\'s making it.' };
  if (dead * 2 >= n) return { word: 'Walk away', why: `${dead} of ${n} are dead.`, next: '**Too many people are making the same thing.** Try something narrower inside it, and count again.' };
  return { word: 'Test it', why: `${live} of ${n} are getting views.`, next: `**Make one video and see.** ${n < 10 ? 'That\'s a small count, so check each one has more than one good video.' : 'Don\'t copy the biggest one. Make the next video those people would watch.'}` };
}

/* Did the views drop, or the pay? Anything within a tenth counts as the same. */
export type Drop = { v1: string; m1: string; v2: string; m2: string };
export const NO_DROP: Drop = { v1: '', m1: '', v2: '', m2: '' };
const SAME = 0.9;
const cash = (s: string) => count(s.replace(/[^\d.,kmb]/gi, ''));
export function drop(q: Drop): Call & { rows?: [string, string, string][] } {
  const no = (why: string) => ({ word: '', why, next: '' });
  if (Object.values(q).some((x) => !x.trim())) return no('Fill in all four, and the answer shows up here.');
  const [v1, v2] = [count(q.v1), count(q.v2)];
  const [m1, m2] = [cash(q.m1), cash(q.m2)];
  if ([v1, v2, m1, m2].some(Number.isNaN)) return no("I can't read one of those. Try numbers like 100,000 and 400.");
  if (!v1 || !m1) return no('The first pair needs to be more than zero.');
  if (!v2) return { word: 'The views dropped', why: 'There weren\'t any views the second time.', next: '**Go back to the last video that worked,** and make the next one like that.' };
  const sign = (q.m1 + q.m2).match(/[£€$]/)?.[0] || '$';
  const [r1, r2] = [(m1 / v1) * 1000, (m2 / v2) * 1000];
  const rows: [string, string, string][] = [['Views', v1.toLocaleString('en-US'), v2.toLocaleString('en-US')], ['Pay per 1,000', sign + r1.toFixed(2), sign + r2.toFixed(2)]];
  const [v, r] = [v2 / v1, r2 / r1];
  const VIEWS = '**Go back to the video that worked,** and make the next one like that.';
  const PAY = "**Look at who's watching, and how long your videos are.** More views from Shorts can bring it down too. Uploading more of the same won't fix it.";
  if (m2 >= m1) return { word: "Your money didn't drop", why: v < SAME ? 'Fewer people watched, but each 1,000 views paid more.' : 'You made the same, or more.', next: v < SAME ? VIEWS : "**There's nothing to fix here.**", rows };
  if (v < SAME && r < SAME) return v <= r ? { word: 'Both dropped, mostly the views', why: 'Start with the views.', next: VIEWS, rows } : { word: 'Both dropped, mostly the pay', why: 'Start with the pay.', next: PAY, rows };
  if (v < SAME) return { word: 'The views dropped', why: 'Each 1,000 views still pays about the same, or more.', next: VIEWS, rows };
  if (r < SAME) return { word: 'The pay dropped', why: 'People are still watching about as much, or more.', next: PAY, rows };
  return { word: "It's a small dip", why: 'Both are within about a tenth of where they were.', next: "**Leave it for now.** Check again in a few weeks.", rows };
}

/* Was it shown? 1,000 impressions and 3% are our own lines; the 2% to 10% range is YouTube's. */
export type Seen = { imp: string; ctr: string; age: '' | 'new' | 'old' };
export const NO_SEEN: Seen = { imp: '', ctr: '', age: '' };
export function shown(q: Seen): Call {
  const no = (why: string): Call => ({ word: '', why, next: '' });
  if (!q.imp.trim()) return no('Start with the impressions.');
  const n = count(q.imp.replace(/\s*impressions?$/i, ''));
  if (Number.isNaN(n)) return no("I can't read the impressions. Type a number, like 4,000.");
  if (!q.age) return no('Now tap how old the video is.');
  const times = `${n.toLocaleString('en-US')} time${n === 1 ? '' : 's'}`;
  if (n < 1000) return { word: 'Not shown much', why: `YouTube has shown it ${times}.`, next: q.age === 'new' ? "**Give it the rest of the week.** It's early, and there isn't enough here to judge the picture." : "**Leave the picture alone, hardly anyone's seen it.** Look at the idea. Is anybody watching videos like it this month?" };
  if (!q.ctr.trim()) return no(`YouTube has shown it ${times}. So it isn't hiding it. Now add the click rate.`);
  const m = q.ctr.trim().replace(',', '.').match(/^(\d{1,3}(?:\.\d+)?)\s*%?$/);
  const c = m ? Number(m[1]) : NaN;
  if (Number.isNaN(c) || c > 100) return no('The click rate should be a percent, like 2.');
  const clicks = Math.round((n * c) / 100);
  const why = `YouTube showed it ${times}, and that got about ${clicks.toLocaleString('en-US')} click${clicks === 1 ? '' : 's'}. **It isn't hiding your video.**`;
  if (c < 3) return { word: 'Shown, not clicked', why, next: "**Don't delete it. Change the picture and the title.** If that's far more impressions than you normally get, a lower click rate's normal, so leave it." };
  return { word: 'Shown and clicked', why, next: "**The picture and title are doing their job.** Now look at where people stop watching. That's what to fix in the next one." };
}

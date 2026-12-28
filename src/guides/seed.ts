/** Sums behind SEED (eight videos) and MARKER (niche board). No React here. */
import { count } from './movie';

export type Vid = { t: string; b: string; a: string };
export type Plan = { chan: string; best: string; who: string; why: string; start: string; vids: Vid[] };
export const NO_VID: Vid = { t: '', b: '', a: '' };
export const NO_PLAN: Plan = { chan: '', best: '', who: '', why: '', start: '', vids: Array.from({ length: 8 }, () => NO_VID) };
/** What each of the eight is for: the same viewer, something everybody knows, or more of your best one. */
export type Job = 'same' | 'wide' | 'best';
export const jobOf = (i: number): Job => (i < 4 ? 'same' : i < 6 ? 'wide' : 'best');

const wordsOf = (s: string) => (s.toLowerCase().match(/[\p{L}\p{N}'’]+/gu) || []).filter((w) => /[aeiouy]/.test(w) || /[^\x00-\x7f]/.test(w) || /^\d+$/.test(w));
const DULL = new Set(['a', 'an', 'the', 'and', 'or', 'of', 'in', 'on', 'at', 'to', 'for', 'from', 'by', 'with', 'is', 'are', 'was', 'it', 'its', 'how', 'why', 'what', 'when', 'does', 'do', 'did', 'this', 'that']);
const root = (w: string) => w.replace(/['’]s$/, '').replace(/(?<=\w{3})(es|s)$/, '');
const key = (s: string) => new Set(wordsOf(s).filter((w) => !DULL.has(w)).map(root));
/** How much of the shorter title is inside the other one, 0 to 1. */
export function alike(a: string, b: string) {
  const x = key(a);
  const y = key(b);
  const n = Math.min(x.size, y.size);
  if (n < 2) return a.trim().toLowerCase() === b.trim().toLowerCase() && a.trim() ? 1 : 0;
  return [...x].filter((w) => y.has(w)).length / n;
}
const VAGUE = /^(because )?(it'?s |its |they'?re |they |i |is |the video is )*(really |very |so |just )*(interesting|cool|good|fun|funny|nice|great|like it|love it|like this|curious|bored|amazing|viral|clickbait|idk|i don'?t know|yes|no)\W*$/i;

/** What's wrong with video i, worst first. Blank boxes come back as 'todo'. */
export function checkVid(p: Plan, i: number): { state: 'blank' | 'todo' | 'fix' | 'ok'; say: string } {
  const v = p.vids[i];
  const t = v.t.trim();
  const b = v.b.trim();
  if (!t && !b) return { state: 'blank', say: 'Nothing here yet.' };
  if (!t) return { state: 'todo', say: 'Still needs a title.' };
  const n = new Set(wordsOf(t)).size;
  if (!n) return { state: 'fix', say: "I can't read that as a title. Write it the way you'd see it on YouTube." };
  if (n < 3) return { state: 'fix', say: "**That's a subject, not a title.** Say what happens, or ask the question they'd want answered." };
  if (p.best.trim() && alike(t, p.best) >= 0.75) return { state: 'fix', say: "**That's their video.** Pick the one somebody would watch *after* it." };
  const twin = p.vids.findIndex((o, j) => j < i && o.t.trim() && alike(t, o.t) >= 0.85);
  if (twin >= 0) return { state: 'fix', say: `**Too close to video ${twin + 1}.** Keep the viewer, and change the question.` };
  if (t.length > 100) return { state: 'fix', say: `That's ${t.length} letters, and YouTube stops at 100. Say it in fewer words.` };
  if (!b) return { state: 'todo', say: 'Now say why that viewer would click it.' };
  if (new Set(wordsOf(b)).size < 3 || VAGUE.test(b)) return { state: 'fix', say: '**That reason fits any video.** What have they seen, done or worried about that makes them want this one?' };
  const j = jobOf(i);
  if (j === 'same') {
    if (!v.a) return { state: 'todo', say: 'Last one: tap whether the same person would click it.' };
    if (v.a === 'no') return { state: 'fix', say: '**Save this one for another channel.** The first four are all for the same person.' };
    if (v.a === 'maybe') return { state: 'fix', say: "**Not sure usually means no.** Look at what else that viewer watches, and pick something closer." };
  } else if (j === 'wide') {
    if (!v.a) return { state: 'todo', say: "Last one: tap whether your neighbor would know what it's about." };
    if (v.a === 'no') return { state: 'fix', say: '**Too narrow for week three.** Keep your style, and use something everybody has seen, used or heard of.' };
  } else if (!v.a) return { state: 'todo', say: 'Last one: tap the video it copies the idea from.' };
  return { state: 'ok', say: j === 'best' ? "That's a good guess for now. Change it once you've seen your numbers." : 'This one can go on your list.' };
}
export function checkTop(p: Plan): string {
  const thin = (s: string) => new Set(wordsOf(s)).size;
  if (![p.chan, p.best, p.who, p.why].some((s) => s.trim())) return '';
  if (p.who.trim() && (!thin(p.who) || /^\W*(every(one|body)|any(one|body)|all( ages| people)?|people|men|women|humans?|viewers?|me|idk)\W*$/i.test(p.who))) return "**That's everybody.** Who watches it most? Think of their age, their job, or what they do on a Sunday.";
  if (p.why.trim() && (thin(p.why) < 3 || VAGUE.test(p.why))) return "**Why do they really click?** \"It's interesting\" fits any video. Try \"they used to do this job\" or \"they've always wondered\".";
  if (p.best.trim() && thin(p.best) < 3) return 'Copy their best title out in full, so I can tell you when yours gets too close.';
  const left = [!p.chan.trim() && 'the channel', !p.best.trim() && 'its best title', !p.who.trim() && 'who watches', !p.why.trim() && 'why they click'].filter(Boolean) as string[];
  return left.length ? `Still needs ${left.length > 1 ? `${left.slice(0, -1).join(', ')} and ${left[left.length - 1]}` : left[0]}.` : 'ok';
}
/** Days after the start for each of the eight (two a week), and for the day you stop and look. */
export const PLAN_DAYS = [0, 3, 7, 10, 14, 17, 21, 24];
export const STOP_DAY = 13;

export type Full = { all: string; dead: string };
/** Our own rule of thumb: when most of what comes up is under 1,000 views, pick another. */
export function isFull(q: Full): { word: '' | 'Go' | 'Only with a twist' | 'Pick another'; why: string } {
  const n = count(q.all);
  const d = count(q.dead);
  if (!q.all.trim()) return { word: '', why: 'Start with how many videos came up on your idea.' };
  if (Number.isNaN(n) || n % 1) return { word: '', why: 'Type how many videos as a whole number, like 10.' };
  if (n === 0) return { word: 'Go', why: "Nobody's made it. Now search the bigger subject. If people watch that, start writing. If they don't, that's why it's empty." };
  if (!q.dead.trim()) return { word: '', why: 'Now count the ones under 1,000 views.' };
  if (Number.isNaN(d) || d % 1) return { word: '', why: 'Type the second one as a whole number too. 0 is fine.' };
  if (d > n) return { word: '', why: "You can't have more under 1,000 than you found. Check the two boxes." };
  const s = d / n;
  const part = `${d} of ${n} ${d === 1 ? 'is' : 'are'} under 1,000 views`;
  if (n < 5) return s > 0.5 ? { word: 'Only with a twist', why: `${part}. A few people tried it and it didn't land. Watch them, and work out where you'd have stopped.` } : { word: 'Go', why: `Only ${n}, and people are watching. Make yours answer something they left out.` };
  if (s >= 0.7) return { word: 'Pick another', why: `${part}. Lots of people had the same idea, and almost nobody watched.` };
  if (s >= 0.35 || n > 15) return { word: 'Only with a twist', why: s >= 0.35 ? `${part}. It works for some of them. Look at what the winners did that the others didn't.` : `People watch it, but ${n} is a lot. Come at it from a side nobody's used.` };
  return { word: 'Go', why: `Only ${part.replace(' of ', ' of the ')}. People want this. Don't copy the winner, make the next one they'd watch.` };
}

/** "$5", "5,000", "5k" all read as numbers. */
export const cash = (s: string) => count(s.replace(/[$£€]/g, ''));
export function viewsFor(target: string, rpm: string): { views: number; say: string } {
  const t = cash(target);
  const r = cash(rpm);
  if (!target.trim() || !rpm.trim()) return { views: 0, say: 'Fill in both boxes.' };
  if (Number.isNaN(t) || Number.isNaN(r)) return { views: 0, say: "I can't read one of those. Try 5,000 and 5." };
  if (t <= 0 || r <= 0) return { views: 0, say: 'Both need to be more than zero.' };
  return { views: Math.ceil((t / r) * 1000), say: r > 50 ? "That's a very high number for 1,000 views. Check it before you plan around it." : '' };
}
export const short = (n: number) => (n >= 1e9 ? 'over a billion' : n >= 1e6 ? `${Math.round(n / 1e5) / 10} million` : n.toLocaleString('en-US'));

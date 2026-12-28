/** MARKER page: up to three niches side by side on the seven questions, and which one to start. */
import { cash, short, viewsFor } from './seed';

export type Niche = { name: string; vids: string; over: string; like: string; who: string; mins: string; last: string; rpm: string };
export const NO_NICHE: Niche = { name: '', vids: '', over: '', like: '', who: '', mins: '', last: '', rpm: '' };
export type Tone = 'good' | 'ok' | 'bad' | 'none' | 'err';
export type Cell = { tone: Tone; val: string; why: string };
export type Key = 'vids' | 'over' | 'like' | 'who' | 'mins' | 'last' | 'rpm';
export const ROWS: { k: Key; label: string }[] = [
  { k: 'vids', label: 'Channel size' }, { k: 'over', label: 'Last ten over 30K' }, { k: 'like', label: 'Channels like it' }, { k: 'who', label: "Who's watching" },
  { k: 'mins', label: 'Video length' }, { k: 'last', label: 'In two years' }, { k: 'rpm', label: 'Views for $5K' },
];
const c = (tone: Tone, val: string, why: string): Cell => ({ tone, val, why });
const NONE = c('none', '', '');
const whole = (s: string) => { const n = cash(s); return Number.isInteger(n) && n >= 0 ? n : NaN; };
/** "12", "12:30", "1:02:00" or "12 min" to minutes. */
export const minutes = (s: string) => {
  const t = s.trim().toLowerCase().replace(/\s*(minutes?|mins?|m)$/, '');
  if (/^\d{1,3}(\.\d+)?$/.test(t)) return Number(t);
  const p = t.match(/^(?:(\d{1,2}):)?(\d{1,3}):([0-5]\d)$/);
  return p ? Number(p[1] || 0) * 60 + Number(p[2]) + Number(p[3]) / 60 : NaN;
};

export function cell(n: Niche, k: Key): Cell {
  const s = n[k].trim();
  if (!s) return NONE;
  const bad = (why: string) => c('err', '?', why);
  if (k === 'who') return s === 'older' ? c('good', 'Over 35, US', "Good. They're usually worth more to advertisers. Usually, not always.") : s === 'mix' ? c('ok', 'A mix', 'Fine. Just expect less than $5 for every 1,000 views.') : s === 'young' ? c('bad', 'Young, or not US', "You'll probably need a lot more views for the same money.") : c('ok', 'Not sure', 'Read thirty comments on its biggest video, then come back.');
  if (k === 'last') return s === 'yes' ? c('good', 'Yes', "Good. A video you make now can still bring people in later.") : s === 'some' ? c('ok', 'Some of it', "Make the ones that last, and skip the news.") : c('bad', 'No', "Old videos stop helping you, so you can never take a month off.");
  if (k === 'mins') {
    const m = minutes(s);
    if (Number.isNaN(m) || m <= 0) return bad('Type the minutes, like 12 or 12:30.');
    const v = `${Math.round(m)} min`;
    return m >= 8 ? c('good', v, m > 40 ? "Long enough. That's a lot to make every week, though." : 'Long enough for ads in the middle.') : m >= 5 ? c('ok', v, "Under eight, so no ads in the middle. Could yours be longer?") : c('bad', v, "Too short for ads in the middle, and there's not much room to grow it.");
  }
  if (k === 'rpm') {
    const r = viewsFor('5000', s);
    if (!r.views) return bad('Type the dollars, like 5 or 3.50.');
    const d = cash(s);
    return c(d > 30 ? 'ok' : d >= 5 ? 'good' : d >= 2 ? 'ok' : 'bad', short(r.views), d > 30 ? "That's a very high guess. Where did you get it?" : d >= 5 ? 'Across all your videos, not on each one.' : d >= 2 ? "It's a lot, so check you'd still want it." : "That's a very big channel. Can you find viewers worth more?");
  }
  const v = whole(s);
  if (Number.isNaN(v)) return bad('Type a whole number, like 7.');
  if (k === 'vids') return v === 0 ? bad("It needs at least one video.") : v < 5 ? c('ok', `${v}`, "Very new. It might just be one lucky video.") : v < 50 ? c('good', `${v}`, "Small. So a new channel can still get in.") : v <= 100 ? c('ok', `${v}`, "Not small. Look for a newer channel doing the same thing.") : c('bad', `${v.toLocaleString('en-US')}`, "It's had a big head start. Find a small one that's winning.");
  if (k === 'like') return v > 10 ? c('bad', `${v}`, "More than ten are already getting views. You're late.") : v >= 3 ? c('good', `${v}`, v >= 8 ? "In range, but it's filling up. Start soon." : 'More than one channel is doing it, and it isn\'t packed.') : c('ok', `${v}`, v ? "Not many. You could be early, or people might not want it." : "Nobody else getting views? One channel on its own doesn't prove much.");
  const size = whole(n.vids);
  const of = size > 0 && size < 10 ? size : 10;
  if (v > of) return bad(of < 10 ? `The channel only has ${of} videos.` : "It's out of ten, so 10 is the most.");
  const x = `${v} of ${of}`;
  return v / of > 0.5 ? c('good', x, 'Most of them. People want this right now.') : v / of > 0.3 ? c('ok', x, "Some of them. Work out what the winners have in common, and only make those.") : c('bad', x, v ? "One big video can hide a lot of quiet ones." : 'Nobody\'s turning up at the moment.');
}

export const started = (n: Niche) => ROWS.some((r) => n[r.k].trim());
export const nameOf = (n: Niche, i: number) => n.name.trim() || `Niche ${i + 1}`;
/** Two reds you can't fix yourself: nobody's watching, or it's packed. */
const HARD: Key[] = ['over', 'like'];
const FIX: Record<Key, string> = {
  over: "Open its last ten videos and look at what the big ones share. Can you make ten more like those?",
  like: 'Search the subject again, this month only, and count the channels getting over 10,000 views.',
  who: 'Read thirty comments on its biggest video. How old do they sound, and where do they live?',
  last: "Write ten titles that'll still make sense in two years. If you can't get to ten, leave it.",
  mins: 'Check you can fill eight good minutes. Write one full script before you make anything.',
  rpm: 'Work out the views again at $3. Would you still want it?',
  vids: 'Look for a smaller, newer channel making the same kind of video.',
};
export type Pick = { best: number; head: string; say: string; check: string };
export function pick(all: Niche[]): Pick {
  const on = all.map((n, i) => ({ n, i, cells: ROWS.map((r) => ({ k: r.k, ...cell(n, r.k) })) })).filter((x) => started(x.n));
  if (!on.length) return { best: -1, head: 'Fill in one niche', say: 'One is enough. Two or three is better, because then you can compare.', check: '' };
  const done = on.filter((x) => x.cells.every((y) => y.tone !== 'none' && y.tone !== 'err'));
  const open = on.filter((x) => !done.includes(x)).map((x) => {
    const left = x.cells.filter((y) => y.tone === 'none' || y.tone === 'err');
    return `${nameOf(x.n, x.i)} still needs ${left.length === 1 ? 'one box' : `${left.length} boxes`}, starting with "${ROWS.find((r) => r.k === left[0].k)!.label}".`;
  });
  if (!done.length) return { best: -1, head: 'Not finished yet', say: open.join(' '), check: '' };
  const pts = (x: (typeof on)[0]) => x.cells.reduce((a, y) => a + (y.tone === 'good' ? 2 : y.tone === 'ok' ? 1 : 0), 0);
  const share = (x: (typeof on)[0]) => { const [a, b] = x.cells[1].val.split(' of ').map(Number); return a / b; };
  const dead = (x: (typeof on)[0]) => x.cells.some((y) => HARD.includes(y.k) && y.tone === 'bad');
  const live = done.filter((x) => !dead(x)).sort((a, b) => pts(b) - pts(a) || share(b) - share(a));
  const more = open.length ? ` ${open.join(' ')}` : '';
  if (!live.length) return { best: -1, head: done.length > 1 ? "Don't start any of these" : "Don't start this one", say: `${done.map((x) => `${nameOf(x.n, x.i)}: ${x.cells.find((y) => HARD.includes(y.k) && y.tone === 'bad')!.why}`).join(' ')}${more}`, check: 'Find another channel and fill the board in again.' };
  const w = live[0];
  const worst = (['bad', 'ok'] as Tone[]).flatMap((t) => (['over', 'like', 'last', 'who', 'mins', 'vids', 'rpm'] as Key[]).filter((k) => w.cells.find((y) => y.k === k)!.tone === t))[0];
  const reds = w.cells.filter((y) => y.tone === 'bad').length;
  const green = w.cells.filter((y) => y.tone === 'good').length;
  const tie = live[1] && pts(live[1]) === pts(w) && share(live[1]) === share(w);
  return {
    best: w.i,
    head: reds > 1 ? `${nameOf(w.n, w.i)}, but not yet` : `Start with ${nameOf(w.n, w.i)}`,
    say: `${green} green ${green === 1 ? 'box' : 'boxes'} out of 7.${tie ? ` It's level with ${nameOf(live[1].n, live[1].i)}, so go with the one you'd enjoy more.` : ''}${more}`,
    check: worst ? FIX[worst] : "Search your first title on YouTube, and make sure it isn't already full.",
  };
}

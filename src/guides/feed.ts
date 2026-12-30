/** SAILOR and RAILROAD pages: two small channels, five subjects, and keep/change. Sums and words only, no React here. */
export type Small = { name: string; vids: string; subs: string; best: string; when: '' | 'new' | 'mid' | 'old' };
export const NO_SMALL: Small = { name: '', vids: '', subs: '', best: '', when: '' };
/** The reel's own line: under 20 videos, and one with more than 20,000 views. */
export const MAX_VIDS = 20;
export const MIN_BEST = 20000;

const tidy = (s: string) => s.trim().replace(/\s+/g, ' ');
const has = (s: string) => /[\p{L}\p{N}]/u.test(s);
const same = (a: string, b: string) => has(a) && tidy(a).toLowerCase().replace(/^@/, '') === tidy(b).toLowerCase().replace(/^@/, '');
/** "77K", "77,666", "1.2M views". NaN when it isn't a number. */
export function num(s: string) {
  const m = s.trim().replace(/[,\s](?=\d{3}(?!\d))/g, '').match(/^(\d+(?:\.\d+)?)\s*(k|m|thousand|million)?(?![\p{L}\d])/iu);
  return m ? Math.round(Number(m[1]) * ({ k: 1e3, t: 1e3, m: 1e6 } as Record<string, number>)[(m[2] || '').charAt(0).toLowerCase()] || Number(m[1])) : NaN;
}

export type Read = { state: 'wait' | 'bad' | 'mind' | 'ok'; head: string; say: string };
const R = (state: Read['state'], head: string, say: string): Read => ({ state, head, say });

export function readSmall(c: Small): Read {
  const v = num(c.vids); const b = num(c.best); const s = num(c.subs);
  if (!has(c.name) && !c.vids.trim() && !c.best.trim()) return R('wait', '', '');
  if (Number.isNaN(v) || v < 1) return R('wait', 'How many videos have they got?', "It's next to the subscribers, at the top of their channel.");
  if (v >= MAX_VIDS) return R('bad', 'Too many videos', `They've made ${v.toLocaleString('en-US')}. Look for one with under ${MAX_VIDS}.`);
  if (Number.isNaN(b)) return R('wait', 'What did the biggest one get?', 'Tap **Popular** on their Videos tab. If it isn\'t there, just look down the list.');
  if (b < MIN_BEST) return R('bad', 'Not big enough', `Find one with a video over ${MIN_BEST.toLocaleString('en-US')} views.`);
  if (!c.when) return R('wait', 'When did they post it?', "It's next to the views.");
  if (c.when === 'old') return R('bad', "That's too long ago", 'People might have moved on since. Find one from the last three months.');
  if (!has(c.name)) return R('wait', 'Who is it?', 'Add the name, so you can find them again.');
  if (!Number.isNaN(s) && s >= 100000) return R('mind', 'They were big already', "With that many subscribers, their own fans could've done it. Find a smaller one.");
  return R('ok', 'This one counts', '');
}
export function readTwo(p: Small[]): Read {
  const r = p.map(readSmall);
  const ok = r.filter((x) => x.state === 'ok').length;
  if (ok === 2 && same(p[0].name, p[1].name)) return R('bad', "That's the same channel twice", 'You need two different ones.');
  if (ok === 2) return R('ok', "That's two", "**So it wasn't just luck.** It doesn't mean yours will do the same, but there's room for a new channel.");
  if (ok === 1) return R('mind', 'One is luck', '**Find another.** It has to be the same kind of video, for the same kind of person.');
  return R('wait', 'Find two', `Under ${MAX_VIDS} videos, and one of them over ${MIN_BEST.toLocaleString('en-US')} views.`);
}
export const readClick = (s: string): Read =>
  !has(s) ? R('wait', '', "What's the same in both big videos? **Don't write the niche. Write what they came to see.**")
    : (s.match(/[\p{L}\p{N}']+/gu) || []).length < 3 ? R('wait', '', "**That's the niche.** What happens in the video?")
      : R('ok', '', `**${tidy(s)}.** Now think of five more like that.`);

export type Subject = { s: string; n: string };
export const NO_FIVE: Subject[] = Array.from({ length: 5 }, () => ({ s: '', n: '' }));
export const searchUrl = (s: string) => `https://www.youtube.com/results?search_query=${encodeURIComponent(tidy(s)).replace(/%20/g, '+')}`;
/** How many of the first ten results are really about it: 0 to 10, or NaN. */
export const outOfTen = (s: string) => (/^\s*(\d|10)\s*$/.test(s) ? Number(s) : NaN);
export function readFive(rows: Subject[]): Read & { pick: number[] } {
  const F = (r: Read, pick: number[] = []) => ({ ...r, pick });
  const named = rows.filter((r) => has(r.s)).length;
  if (!named) return F(R('wait', 'Write down five', "Don't look any of them up yet."));
  const twin = rows.findIndex((r, i) => rows.some((o, j) => j < i && same(o.s, r.s)));
  if (twin >= 0) return F(R('wait', `Number ${twin + 1} is there twice`, 'Swap it for another one.'));
  const off = rows.findIndex((r) => r.n.trim() && Number.isNaN(outOfTen(r.n)));
  if (off >= 0) return F(R('wait', `Check number ${off + 1}`, "You're only counting the first ten, so it's **a number from 0 to 10**."));
  if (named < 5) return F(R('wait', `${5 - named} more to write`, 'The first ones you think of are the ones everybody thinks of. **Keep going.**'));
  const left = rows.filter((r) => Number.isNaN(outOfTen(r.n))).length;
  if (left) return F(R('wait', left === 5 ? 'Now search them' : `${left} more to search`, 'Look at the first ten videos. **How many are really about it?**'));
  const min = Math.min(...rows.map((r) => outOfTen(r.n)));
  const pick = rows.map((_, i) => i).filter((i) => outOfTen(rows[i].n) === min);
  if (min >= 8) return F(R('bad', 'All five are full', '**You\'ve picked the famous ones.** Write five that fewer people have heard of.'));
  const names = pick.map((i) => `"${tidy(rows[i].s)}"`);
  if (min === 0) return F(R('mind', `Nobody's made ${names[0]}`, "**That can be good or bad.** Check the spelling, then search it with different words. If there's still nothing, make sure you can find enough about it to fill a video."), pick);
  if (pick.length > 1) return F(R('ok', "It's a tie", `${names.slice(0, -1).join(', ')} and ${names[names.length - 1]} have ${min} each. **Pick the one you'd tell a friend about.**`), pick);
  return F(R('ok', `Make ${names[0]}`, `**Only ${min} of the first ten ${min === 1 ? 'is' : 'are'} about it.** Watch ${min === 1 ? 'it' : 'them'} first, so you know what's missing.`), pick);
}
export const fiveNotes = (rows: Subject[]) => `My five subjects, and how many of the first ten YouTube results are about each one:\n${rows.map((r, i) => `${i + 1}. ${tidy(r.s) || '-'}: ${r.n.trim() || '?'}`).join('\n')}`;

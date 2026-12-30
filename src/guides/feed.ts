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

/** RAILROAD page: how many already copy it, what to keep, the new story, and one title at the end. */
export type Keep = { copies: string; keep: string; story: string; found: string; title: string };
export const NO_KEEP: Keep = { copies: '', keep: '', story: '', found: '', title: '' };
const words = (s: string) => s.match(/[\p{L}\p{N}']+/gu) || [];
export const keepSearch = (k: Keep) => tidy(`${k.story} ${k.keep}`);
export function readCopies(k: Keep): Read {
  const n = num(k.copies);
  if (!k.copies.trim()) return R('wait', '', '');
  if (Number.isNaN(n)) return R('wait', '', 'Just the number.');
  if (n === 0) return R('mind', '', "**None at all?** Search it another way. If two channels are doing well, somebody's usually copying them.");
  return R('ok', '', `**${n === 1 ? 'One other channel is' : `${n} other channels are`} at it already.** So the same video again won't stand out.`);
}
export function readKeep(k: Keep): Read {
  if (!k.copies.trim() || Number.isNaN(num(k.copies))) return R('wait', 'Count the copies first', 'Search the kind of video the two channels make. **How many others are doing it?**');
  if (!has(k.keep)) return R('wait', 'What will you keep?', "The way it's made. **It's what the two channels have in common.**");
  if (!has(k.story)) return R('wait', 'What will you change?', 'The story. **Pick one you\'d happily read about for an hour.**');
  if (same(k.keep, k.story)) return R('bad', "That's the same thing twice", 'Keep the way it looks. **Change what it\'s about.**');
  const f = outOfTen(k.found);
  if (Number.isNaN(f)) return R('wait', 'Now search the two together', `**How many of the first ten tell that story in that way?** It's a number from 0 to 10.`);
  if (f >= 5) return R('bad', 'Try another story', `${f} of the first ten have done it already. **Keep the style and change the story again.**`);
  if (words(k.title).length < 3) return R('wait', 'Write the title', 'Just one. **Say what happened, in words you\'d use out loud.**');
  return R('ok', 'Picked', `**${tidy(k.title)}.** That's your first video. ${f === 0 ? 'Nobody in the first ten has done it like that.' : `Watch the ${f === 1 ? 'one' : f} already there before you start.`}`);
}
export const keepNotes = (k: Keep) => `MY FIRST VIDEO\nTitle: ${tidy(k.title)}\nThe story: ${tidy(k.story)}\nHow it's made: ${tidy(k.keep)}\nOther channels making this kind of video: ${tidy(k.copies)}\nAlready told this way: ${tidy(k.found)} of the first ten`;

/** GLASSES page: three small channels, checked by size, date, views, their other videos, and likes and comments. Nothing here ever says views were bought. */
export type Look = { name: string; subs: string; when: '' | 'new' | 'mid' | 'old'; best: string; more: string; likes: string; talk: string };
export const NO_LOOK: Look = { name: '', subs: '', when: '', best: '', more: '', likes: '', talk: '' };
/** Our own line, not YouTube's: fewer than 5 likes for every 1,000 views. */
export const LOW_LIKES = 5;
export function likesSay(l: Look): string {
  const v = num(l.best); const n = num(l.likes); const c = num(l.talk);
  if (Number.isNaN(v) || v < 1 || Number.isNaN(n)) return '';
  const per = (n / v) * 1000;
  const got = per < 1 ? 'Fewer than 1 like' : `About ${Math.round(per)} ${Math.round(per) === 1 ? 'like' : 'likes'}`;
  if (per < LOW_LIKES) return `**${got} for every 1,000 views. Look closer.** There can be plenty of reasons for that, so read the comments and see if people are talking about the video.`;
  return `${got} for every 1,000 views.${c === 0 ? " No comments, though. They might be turned off." : ''}`;
}
export function readLook(l: Look): Read {
  const s = num(l.subs); const v = num(l.best); const m = num(l.more);
  if (!Object.values(l).some((x) => x.trim())) return R('wait', '', '');
  if (Number.isNaN(s)) return R('wait', 'How big is it?', 'Subscribers, at the top of the channel.');
  if (s >= 20000) return R('bad', "That's not a small one", "You're checking if **somebody small** can do it. Find one under 20,000 subscribers.");
  if (!l.when) return R('wait', 'When did the big one go up?', "It's next to the views.");
  if (l.when === 'old') return R('bad', "That's too long ago", "It doesn't tell you much about now. Find one from the last three months.");
  if (Number.isNaN(v)) return R('wait', 'How many views has it got?', 'Their biggest one.');
  if (v < MIN_BEST) return R('bad', 'Nothing big yet', `Their best one's under ${MIN_BEST.toLocaleString('en-US')} views. Try another channel.`);
  if (Number.isNaN(m)) return R('wait', "Now the one people skip", `**How many of their other videos passed ${MIN_BEST.toLocaleString('en-US')}?** Put 0 if none did.`);
  if (m === 0) return R('mind', 'One hit. Keep looking', "It's hard to know if it'll happen again.");
  return R('ok', 'Two or more did well', 'Worth a closer look.');
}
export function readThree(p: Look[]): Read {
  const r = p.map(readLook);
  const done = r.filter((x) => x.state !== 'wait');
  const names = p.map((l) => tidy(l.name).toLowerCase().replace(/^@/, '')).filter(Boolean);
  if (new Set(names).size < names.length) return R('wait', "One of them's there twice", 'You need three different channels.');
  if (done.length < 3) return R('wait', done.length ? `${3 - done.length} to go` : 'Check three', done.length ? 'Do all three before you decide anything.' : "Small ones. **Don't stop at the first good one.**");
  const ok = r.filter((x) => x.state === 'ok').length;
  if (ok === 3) return R('ok', 'All three did it more than once', "**So small channels are getting views with this kind of video.** That doesn't mean yours will. Nobody can promise you that.");
  if (ok) return R('mind', `${ok} out of 3 did it more than once`, "**It can be done, and it's not a sure thing.** Look at a few more before you decide.");
  return R('bad', 'None of them did it twice', 'Try another kind of video, and check three more.');
}
const WHEN = { '': '?', new: 'under a month ago', mid: '1 to 3 months ago', old: 'longer ago' };
export const lookNotes = (p: Look[]) => p.map((l, i) => `CHANNEL ${i + 1}: ${tidy(l.name) || '?'}\nSubscribers: ${l.subs.trim() || '?'}\nBiggest video: ${l.best.trim() || '?'} views, ${WHEN[l.when]}\nOther videos over 20,000: ${l.more.trim() || '?'}\nLikes: ${l.likes.trim() || '?'}. Comments: ${l.talk.trim() || '?'}\nWhat it says: ${readLook(l).head || '?'}`).join('\n\n');

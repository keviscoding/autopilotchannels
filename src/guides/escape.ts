/** ESCAPE page: is it the ideas, next-door niches, the five checks, and the title swap. No React here. */
import { count } from './movie';
import { alike } from './seed';

export type Stuck = { ups: string; seen: string; views: string; stay: string };
export const NO_STUCK: Stuck = { ups: '', seen: '', views: '', stay: '' };
export type Says = { head: string; text: string; go?: { label: string; href: string } };
/** 500 impressions and 25% watched are our own lines, the same as on the REPAIR page. 2% is the low end YouTube gives for most channels. */
export function stuck(s: Stuck): Says {
  const no = (text: string): Says => ({ head: '', text });
  const n = (x: string) => (x.trim() ? count(x) : NaN);
  if (![s.ups, s.seen, s.views].some((x) => x.trim())) return no('Start with how many long videos you\'ve posted.');
  if (!s.ups.trim()) return no('How many long videos have you posted?');
  const ups = n(s.ups);
  if (Number.isNaN(ups) || ups % 1) return no("I can't read how many videos. Type a whole number, like 12.");
  if (ups < 5) return { head: 'Keep posting', text: "**Don't change anything yet.** " + (ups ? `You've only posted ${ups}.` : "You haven't posted one yet.") + ' Get to five first. You can still use the ideas below.' };
  if (!s.seen.trim()) return no('Now pick a normal video of yours, at least a week old, and type its impressions.');
  const seen = n(s.seen);
  if (Number.isNaN(seen)) return no("I can't read the impressions. Type a number, like 3,000.");
  if (seen < 100) return { head: 'Almost nobody was shown it', text: "**Check the settings first.** Is it set to Public? Is it marked as made for kids by mistake? Has your channel got a strike? If all of that's fine, look at the idea." };
  if (seen < 500) return { head: "It's probably the idea", text: '**YouTube tried it on a few people and stopped.** Leave the thumbnail alone for now, and carry on below.' };
  if (!s.views.trim()) return no('Now type its views.');
  const views = n(s.views);
  if (Number.isNaN(views)) return no("I can't read the views. Type a number, like 200.");
  if (views > seen) return no('It has more views than impressions, so a lot of them came from somewhere else, like a link you shared. Try a different video.');
  const ctr = (views / seen) * 100;
  const about = `About ${Math.round(ctr * 10) / 10 || '0'} in 100 people watched.`;
  if (ctr < 2) return { head: "It's the idea or the title", text: `**They saw it and kept scrolling.** ${about} Carry on below.` };
  if (!s.stay.trim()) return no(`People are clicking. ${about} Now type how much of it they watched, as a percent.`);
  const m = s.stay.trim().replace(',', '.').match(/^(\d{1,3}(?:\.\d+)?)\s*%?$/);
  if (!m || Number(m[1]) > 100) return no('How much they watched should be a percent, like 32.');
  if (Number(m[1]) < 25) return { head: "It's the first 30 seconds", text: "**They clicked, then left.** New ideas won't fix that on their own.", go: { label: 'Find out where they leave', href: '/guide/why-no-views?source=guide-escape' } };
  return { head: 'Nothing looks broken', text: "**They click and they stay.** You probably need ideas that more people want. That's what's below." };
}

/** YouTube's own filter: videos from this month. Checked on the phone and desktop sites, 28 December 2026. */
export const newest = (href: string) => `${href}&sp=EgQIBBAB`;

/** Same viewer, different subject. Our own picks: [name, what to search]. */
type Door = { is: RegExp; name: string; next: [string, string][] };
const DOORS: Door[] = [
  { is: /true ?crime|murder|serial|detective|cold case/, name: 'true crime', next: [['Heists and robberies', 'biggest heist explained'], ['Scams and con artists', 'con artist story'], ['Prison escapes', 'prison escape story'], ['People who disappeared', 'vanished without a trace story'], ['Court cases', 'strange court case explained']] },
  { is: /medieval|histor|ancient|roman|egypt|victorian|viking/, name: 'history', next: [['How old buildings worked', 'how castles were built explained'], ['Old jobs that are gone', 'jobs that no longer exist history'], ['Ships and shipwrecks', 'shipwreck story documentary'], ['What people used to eat', 'what people ate history'], ['Lost cities', 'abandoned city history']] },
  { is: /\bwars?\b|military|army|navy|wwii|ww2|tank|weapon|soldier/, name: 'war and military', next: [['Spies', 'spy story declassified'], ['Submarines and ships', 'life inside submarine'], ['Planes that went wrong', 'plane design failure story'], ['Survival stories', 'survival story documentary'], ['Rescue missions', 'rescue mission story']] },
  { is: /train|railway|railroad|engineer|machine|ship|plane|aircraft|aviation|construction|mega ?project/, name: 'machines and engineering', next: [['How everyday things are made', 'how it is made factory explained'], ['Life in extreme jobs', 'life inside oil rig'], ['Disasters and what caused them', 'engineering disaster explained'], ['Mines and tunnels', 'deepest mine life inside'], ['Forgotten inventions', 'forgotten invention history']] },
  { is: /\bcars?\b|truck|motor|vehicle|racing|formula/, name: 'cars', next: [['Why car brands failed', 'why car brand failed'], ['Engines explained', 'engine explained why it failed'], ['Truck driver life', 'truck driver life explained'], ['Old gas stations and roads', 'route 66 forgotten history'], ['Famous getaway cars', 'getaway car story']] },
  { is: /financ|money|invest|stock|crypto|econom|wealth|budget|tax/, name: 'money', next: [['Companies that collapsed', 'company collapse story'], ['Why things cost so much', 'why is it so expensive explained'], ['Scams', 'investment scam story'], ['What life costs in other countries', 'cost of living in'], ['Old prices against today', 'what things cost in 1970 vs today']] },
  { is: /business|brand|compan|entrepreneur|startup|marketing/, name: 'business', next: [['Shops that disappeared', 'forgotten stores history'], ['Products that flopped', 'biggest product failure'], ['How a cheap thing makes money', 'how do they make money explained'], ['Family feuds behind brands', 'family feud brand history'], ['Fast food secrets', 'fast food history explained']] },
  { is: /space|astro|planet|nasa|universe|cosmo/, name: 'space', next: [['The deep sea', 'deep sea what lives explained'], ['What if questions', 'what if earth'], ['Extreme places on Earth', 'coldest place on earth life'], ['Rocket disasters', 'rocket disaster explained'], ['Strange weather', 'worst storm explained']] },
  { is: /animal|wild ?life|nature|insect|\bants?\b|dinosaur|ocean|shark|\bdogs?\b|\bcats?\b|\bpets?\b/, name: 'animals', next: [['Animals that are gone', 'extinct animals explained'], ['Which would win', 'animal vs animal who would win'], ['Movie creatures, if they were real', 'creature anatomy explained'], ['Animals living in cities', 'city animals documentary'], ['Dangerous plants', 'most dangerous plants']] },
  { is: /health|fitness|gym|diet|nutrition|medical|doctor|sleep|weight/, name: 'health', next: [['What a habit does to your body', 'what happens to your body when'], ['How people live past 100', 'how people live to 100'], ['Old remedies, checked', 'old remedies history'], ['Strange medical cases', 'strange medical case explained'], ['How foods are really made', 'how it is made food factory']] },
  { is: /retire|senior|pension|over ?[56]0|older/, name: 'retirement', next: [['Cheap places to live', 'cheapest places to live'], ['Things from their childhood', 'things from the 1960s that disappeared'], ['Scams aimed at older people', 'scams targeting seniors'], ['Downsizing', 'downsizing home mistakes'], ['Old TV and film stars', 'classic actors what happened']] },
  { is: /psycholog|stoic|philosoph|motivat|self ?(help|improve)|mindset|relationship|dating|narciss/, name: 'psychology', next: [['Body language', 'body language explained'], ['How cults work', 'how cults work explained'], ['Famous experiments', 'psychology experiment that went wrong'], ['Why people buy things', 'why you buy things psychology'], ['Lives of old thinkers', 'philosopher life story']] },
  { is: /gam(e|es|er|ing)\b|minecraft|roblox|fortnite|\bgta\b/, name: 'gaming', next: [['Games that never came out', 'cancelled games story'], ['The real history behind games', 'real history behind game'], ['Consoles that failed', 'failed console history'], ['Game characters, if they were real', 'video game characters in real life'], ['Records nobody can beat', 'speedrun history explained']] },
  { is: /\bai\b|artificial|tech|software|coding|computer|gadget|phone/, name: 'tech', next: [['Gadgets that failed', 'failed gadget history'], ['How the internet works', 'how internet cables work'], ['Hackers', 'hacker story'], ['Old computers', 'old computer history'], ['Jobs machines took', 'jobs replaced by machines history']] },
  { is: /horror|scary|creepy|paranormal|ghost|myster|unsolved|\bufo|alien/, name: 'scary stories', next: [['Places you can\'t visit', 'forbidden places on earth'], ['Myths and where they came from', 'mythology monster origin'], ['Survival gone wrong', 'survival story gone wrong'], ['Abandoned places', 'abandoned place history'], ['Strange discoveries', 'strange discovery explained']] },
  { is: /travel|countr|geograph|\bcit(y|ies)\b|places|island/, name: 'travel and places', next: [['Borders that make no sense', 'strange borders explained'], ['Towns people left', 'why everyone left town'], ['Remote places', 'life in most remote place'], ['Dangerous roads', 'most dangerous road'], ['How a city gets its water', 'how city gets water explained']] },
  { is: /cook|food|recipe|baking|kitchen/, name: 'food', next: [['How food is made in factories', 'food factory how it is made'], ['Food from the past', 'depression era food'], ['Food scandals', 'food scandal story'], ['Restaurants that closed', 'restaurant chains that disappeared'], ['What people eat around the world', 'what people eat in a day country']] },
  { is: /bible|christian|jesus|islam|relig|church|faith/, name: 'faith', next: [['Places from the stories, today', 'biblical places today'], ['Old manuscripts', 'ancient manuscript discovery'], ['Daily life back then', 'daily life in ancient jerusalem'], ['Lives of saints', 'saint life story'], ['How cathedrals were built', 'how cathedrals were built']] },
  { is: /movie|film|celeb|actor|hollywood|music|\btv\b|disney/, name: 'film and celebrities', next: [['Films that nearly weren\'t made', 'movie production disaster'], ['Child stars later', 'child stars what happened'], ['Real stories behind films', 'true story behind movie'], ['Theme park disasters', 'theme park ride accident story'], ['Old Hollywood secrets', 'old hollywood story']] },
  { is: /farm|garden|homestead|\bdiy\b|\bhomes?\b|house|build|wood/, name: 'homes and land', next: [['Why old houses had that', 'why old houses had'], ['Old tools', 'forgotten tools history'], ['Cheap places to live', 'cheapest land to live on'], ['How people kept warm', 'how people kept warm before heating'], ['Tiny homes', 'tiny house problems']] },
  { is: /sport|football|soccer|basketball|\bnba\b|\bnfl\b|boxing|\bufc\b|\bmma\b|golf|cricket|tennis/, name: 'sports', next: [['Stadiums nobody uses', 'abandoned stadium story'], ['Clubs that went broke', 'club bankruptcy story'], ['Rules that got changed', 'why rule was changed sports'], ['Cheating scandals', 'sports cheating scandal'], ['Stars who lost it all', 'athlete lost everything story']] },
];
export type Doors = { say: string; name: string; next: [string, string][] };
export function nextDoor(niche: string): Doors {
  const q = niche.trim().toLowerCase();
  if (!q) return { say: 'Type your niche first.', name: '', next: [] };
  if (!/\p{L}{2}/u.test(q)) return { say: "I can't read that as a niche. Say what your videos are about.", name: '', next: [] };
  const d = DOORS.find((x) => x.is.test(q));
  return d ? { say: '', name: d.name, next: d.next } : { say: "I haven't got a list for that one. Copy this into Claude and it'll write you one.", name: '', next: [] };
}
const EVERY = /^\W*(every(one|body)|any(one|body)|all( ages| people)?|people|viewers?|me|idk|humans?)\W*$/i;
export const whoSay = (w: string) => (EVERY.test(w) ? "That's everybody. Who watches it most? Think of their age, or their job." : '');
export const doorPrompt = (niche: string, who: string) => `My YouTube niche: ${niche.trim() || '[YOUR NICHE]'}
Who watches: ${(!whoSay(who) && who.trim()) || '[AGE, JOB, WHAT THEY LIKE]'}

List ten niches next door to mine. Same viewer,
different subject. Not smaller versions of my niche.
For each one, tell me why my viewer would click,
and give me three searches to type into YouTube.
You can't see today's numbers, so don't guess
which ones are popular. I'll check that myself.`;

export type Vid = { views: string; norm: string; ups: string; age: '' | 'new' | 'old'; door: '' | 'yes' | 'no' };
export const NO_VID: Vid = { views: '', norm: '', ups: '', age: '', door: '' };
export type Five = { say: string; times: number; sum: string; list: { ok: boolean; text: string }[] };
export function fiveChecks(v: Vid): Five {
  const no = (say: string): Five => ({ say, times: 0, sum: '', list: [] });
  if (![v.views, v.norm, v.ups, v.age, v.door].some((x) => x.trim())) return no('Find a video, then fill this in.');
  const boxes: [string, string][] = [[v.views, "the video's views"], [v.norm, "the channel's normal views"], [v.ups, 'how many videos they have']];
  for (const [x, what] of boxes) if (x.trim() && Number.isNaN(count(x))) return no(`I can't read ${what}. Type a number, like 45K or 45,000.`);
  const left = [...boxes.filter(([x]) => !x.trim()).map(([, w]) => w), ...(v.age ? [] : ['how old it is']), ...(v.door ? [] : ['whether it\'s next door'])];
  if (left.length) return no(`Still needs ${left.length > 1 ? `${left.slice(0, -1).join(', ')} and ${left[left.length - 1]}` : left[0]}.`);
  const [views, norm, ups] = [count(v.views), count(v.norm), count(v.ups)];
  if (!norm) return no("The normal views can't be 0. Look at their last ten and use the one in the middle.");
  if (!ups || ups % 1) return no('They need at least one video. Type a whole number.');
  const t = views / norm;
  const times = t < 10 ? Math.floor(t * 10) / 10 : Math.floor(t);
  const f = (n: number) => n.toLocaleString('en-US');
  return {
    say: '', times, sum: `${f(views)} ÷ ${f(norm)}`,
    list: [
      { ok: v.door === 'yes', text: v.door === 'yes' ? 'Next door to you' : "In your own niche. Everybody there's already seen it" },
      { ok: ups < 50, text: ups < 50 ? `Small channel, ${f(ups)} video${ups === 1 ? '' : 's'}` : `${f(ups)} videos. You want under 50` },
      { ok: t >= 3, text: t >= 3 ? 'At least 3 times their normal' : 'Not 3 times their normal' },
      { ok: views > 30000, text: views > 30000 ? 'Over 30,000 views' : 'Not over 30,000 views' },
      { ok: v.age === 'new', text: v.age === 'new' ? 'Under a month old' : 'Over a month old' },
    ],
  };
}

/** Splits a title on spaces. A tap marks a word as part of the subject. Words marked side by side are one slot. */
export const split = (t: string) => t.trim().split(/\s+/).filter(Boolean);
export type Slot = { from: number; to: number; old: string };
export function slots(words: string[], on: number[]): Slot[] {
  const out: Slot[] = [];
  [...new Set(on)].filter((i) => i >= 0 && i < words.length).sort((a, b) => a - b).forEach((i) => {
    const l = out[out.length - 1];
    if (l && l.to === i - 1) l.to = i;
    else out.push({ from: i, to: i, old: '' });
  });
  return out.map((s) => ({ ...s, old: bare(words.slice(s.from, s.to + 1).join(' ')) }));
}
const bare = (s: string) => s.replace(/^[\s"'“‘(]+|[\s:,.!?;"”)]+$/g, '');
/** The new title, keeping any comma or colon that sat on the end of the old words. Blank slots show as ___. */
export function swap(words: string[], s: Slot[], mine: string[]) {
  const out: string[] = [];
  for (let i = 0; i < words.length; i++) {
    const k = s.findIndex((x) => x.from === i);
    if (k < 0) { out.push(words[i]); continue; }
    const end = words[s[k].to].match(/[:,.!?;"”)]+$/)?.[0] || '';
    out.push((mine[k]?.trim() || '___') + end);
    i = s[k].to;
  }
  return out.join(' ');
}
const low = (s: string): string[] => (s.toLowerCase().match(/[\p{L}\p{N}'’]+/gu) || []);
export type SwapSay = { state: 'todo' | 'fix' | 'ok'; say: string };
/** `now` is what's in the last box, which they can edit by hand. */
export function checkSwap(words: string[], s: Slot[], mine: string[], now: string): SwapSay {
  const all = words.join(' ');
  if (!words.length) return { state: 'todo', say: 'Paste a title that passed the five checks.' };
  if (low(all).length < 3) return { state: 'fix', say: "**That's too short to be a title.** Copy the whole thing from YouTube." };
  if (!s.length) return { state: 'todo', say: "Tap the words that say what it's about. Leave the rest." };
  const kept = words.filter((_, i) => !s.some((x) => i >= x.from && i <= x.to));
  if (low(kept.join(' ')).length < 2) return { state: 'fix', say: "**You've tapped nearly all of it.** Only tap the subject. The sentence around it is what you're keeping." };
  const gap = s.findIndex((_, i) => !mine[i]?.trim());
  if (gap >= 0) return { state: 'todo', say: `Now type yours instead of "${s[gap].old}".` };
  if (low(now).join(' ') === low(all).join(' ')) return { state: 'fix', say: "**That's their title, word for word.** Put your own subject in." };
  if (!low(now).length) return { state: 'fix', say: "**It's empty.** Tap a word again to start over." };
  const same = s.find((x: Slot, i: number) => alike(x.old, mine[i]) >= 0.75 || low(x.old).join(' ') === low(mine[i]).join(' '));
  if (same) return { state: 'fix', say: `**You've kept their subject.** "${same.old}" needs to be something else.` };
  const nw = low(now);
  const kw = low(kept.join(' '));
  if (kw.filter((w) => nw.includes(w)).length / kw.length < 0.7) return { state: 'fix', say: "**You've changed the sentence.** That's the part that worked. Put their words back, and only change the subject." };
  if (now.trim().length > 100) return { state: 'fix', say: `That's ${now.trim().length} letters, and YouTube stops at 100. Use a shorter subject.` };
  return { state: 'ok', say: "Read it out loud. If it sounds right, search it. If your exact idea's already there, try another subject." };
}

export function checkFive(t: string[], i: number): SwapSay | null {
  const x = t[i].trim();
  if (!x) return null;
  if (low(x).length < 3) return { state: 'fix', say: "**That's a subject, not a title.** Write it the way you'd see it on YouTube." };
  const twin = t.findIndex((o, j) => j < i && o.trim() && alike(x, o) >= 0.85);
  if (twin >= 0) return { state: 'fix', say: `**Too close to number ${twin + 1}.** Swap in a different subject.` };
  return { state: 'ok', say: '' };
}

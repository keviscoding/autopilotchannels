/** Logic for the follow-ideas pages (TURBO, CROCODILE, KETTLE...). No React here, so it can be tested alone. */
export type Say = { state: 'wait' | 'bad' | 'mind' | 'ok'; head: string; say: string };
export const S = (state: Say['state'], head: string, say: string): Say => ({ state, head, say });
export const clean = (t: string) => t.trim().replace(/\s+/g, ' ');
/** YouTube search, uploaded this month, most views first. */
export const monthUrl = (q: string) => `https://www.youtube.com/results?search_query=${encodeURIComponent(clean(q))}&sp=CAMSAggE`;

/** TURBO: what people own, put into five titles. `bad` = it calls a product bad, so it needs a test to show. */
export const thing = (t: string) => clean(t).replace(/^(a|an|the|my|your|some)\s+/i, '').replace(/[.!?,]+$/, '');
const caps = (t: string) => t.replace(/(^|[\s-])([a-z])/g, (_, a, b) => a + b.toUpperCase());
export const SHAPES: { title: (x: string) => string; q: (x: string) => string; bad: boolean }[] = [
  { title: (x) => `10 ${x} That Break First`, q: (x) => `worst ${x}`, bad: true },
  { title: (x) => `10 ${x} People Regret Buying. Is Yours Here?`, q: (x) => `${x} to avoid`, bad: true },
  { title: (x) => `What's Really Inside Your ${x}?`, q: (x) => `what's inside ${x}`, bad: false },
  { title: (x) => `7 Signs Your ${x} Won't Last Another Year`, q: (x) => `signs you need new ${x}`, bad: false },
  { title: (x) => `${x}: Every Type Explained, and Which You've Got`, q: (x) => `types of ${x} explained`, bad: false },
];
export const shape = (i: number, x: string) => ({ title: SHAPES[i].title(caps(thing(x))), q: SHAPES[i].q(thing(x).toLowerCase()), bad: SHAPES[i].bad });
export const oneOnly = (x: string) => !!thing(x) && !/[^s]s$/i.test(thing(x)) && !/^(jeans|people|children|teeth|dice)$/i.test(thing(x));
export type Own = { x: string; pick: string; found: '' | 'small' | 'big' | 'none'; miss: string };
export const NO_OWN: Own = { x: '', pick: '', found: '', miss: '' };
export function readFound(o: Own): Say {
  if (o.found === 'small') return S('ok', "Good. Now find the one they missed", "Read every title on that channel, then write one it hasn't made. **Same kind of video, not the same video.**");
  if (o.found === 'big') return S('mind', 'Keep looking', 'Big channels get views on nearly anything. **Scroll until you find a small one that did well.** If there isn\'t one, try another title.');
  if (o.found === 'none') return S('bad', 'Try another title', "Maybe you're first. It's more likely people aren't looking for it.");
  return S('wait', 'Search it first', 'It opens on this month, most views first.');
}
export const ownNotes = (o: Own) => {
  const t = o.pick === '' ? null : shape(Number(o.pick), o.x);
  return [`WHAT THEY OWN: ${thing(o.x)}`, t && `TITLE: ${t.title}`, t && `SEARCH: ${t.q}, this month`, o.found && `WHAT I FOUND: ${readFound(o).head}`, clean(o.miss) && `THE ONE THEY MISSED: ${clean(o.miss)}`, t?.bad && 'BEFORE I MAKE IT: find the test that shows it, and put it on screen.'].filter(Boolean).join('\n');
};

/** CROCODILE: a niche he wouldn't start, what to make for the same viewer, and one real thing to go and find. */
export type Swap = { not: string; make: string; like: string; line: string; look: string };
export type Find = { pick: string; own: string; what: string; got: '' | 'yes' | 'know' | 'no' };
export const NO_FIND: Find = { pick: '', own: '', what: '', got: '' };
export function readFind(f: Find): Say {
  if (!clean(f.what)) return S('wait', 'What could you go and find?', 'One real thing. **A letter, a court case, a question.**');
  if (f.got === 'yes') return S('ok', "That's your first video", 'Say what you found, and put it on screen so people can see it\'s real.');
  if (f.got === 'know') return S('mind', 'Go and get it first', "Give it an evening. If it isn't there, pick something else.");
  if (f.got === 'no') return S('bad', "I wouldn't start it yet", "If you can't find one, the next video's going to be even harder.");
  return S('wait', 'Have you found it?', 'Pick one above.');
}
export const findNotes = (f: Find, swaps: Swap[]) => {
  const s = f.pick === 'own' || f.pick === '' ? null : swaps[Number(f.pick)];
  return [`NOT THIS: ${s ? s.not : clean(f.own) || '?'}`, s && `THIS: ${s.make}`, `THE REAL THING I COULD GO AND FIND: ${clean(f.what)}`, readFind(f).head].filter(Boolean).join('\n');
};

/** YouTube search, uploaded this month, in YouTube's own order. */
export const monthRel = (q: string) => `https://www.youtube.com/results?search_query=${encodeURIComponent(clean(q))}&sp=EgIIBA%253D%253D`;
/** "164K", "1.2m", "1,260" */
export const count = (t: string) => {
  const m = t.replace(/[,\s]/g, '').match(/^(\d*\.?\d+)([kmb]?)/i);
  return m ? Number(m[1]) * ({ k: 1e3, m: 1e6, b: 1e9 } as Record<string, number>)[m[2].toLowerCase()] || Number(m[1]) : NaN;
};
/** KETTLE: three questions people ask about your job, the small channel one of them turned up, and the bigger question. */
export type Kettle = { job: string; q: string[]; hit: '' | '0' | '1' | '2' | 'none'; chan: string; subs: string; best: string; big: string; ten: '' | 'yes' | 'no' };
export const NO_KETTLE: Kettle = { job: '', q: ['', '', ''], hit: '', chan: '', subs: '', best: '', big: '', ten: '' };
export function readKettle(k: Kettle): Say {
  const n = k.q.filter((x) => clean(x)).length;
  if (n < 3) return S('wait', n ? `${3 - n} more to write` : 'Write down three', 'Things people ask you when they find out what you do.');
  if (!k.hit) return S('wait', 'Search all three', 'Look for a small channel with one big video.');
  if (k.hit === 'none') return S('bad', 'Ask somebody else', "Ask a friend what they've always wanted to know about your job. **Then write three more.**");
  const s = count(k.subs); const b = count(k.best);
  if (Number.isNaN(s) || Number.isNaN(b)) return S('wait', 'Open that channel', 'Write down its subscribers, and the views on its biggest video.');
  if (s >= 20000) return S('mind', "That one's not small", 'Find one under 20,000 subscribers. Big channels get views on nearly anything.');
  if (b < 20000) return S('mind', "It hasn't had a big one", 'Look for at least 20,000 views on one video.');
  if (!clean(k.big)) return S('wait', "Now what's the bigger question?", '"Can I catch worms from my dog?" is one video. **"What\'s living inside you?" is a niche.**');
  if (k.ten === 'yes') return S('ok', 'Try that one', '**Make the first video and see.** It\'s a good sign, not a sure thing.');
  if (k.ten === 'no') return S('bad', 'Still too small', "Ask it again without your job in it. **What's the thing they really want to know?**");
  return S('wait', 'Can you get ten videos out of it?', 'Count them on your fingers. Then pick one above.');
}
export const kettleNotes = (k: Kettle) => [`MY JOB: ${clean(k.job) || '?'}`, ...k.q.map((x, i) => `${i + 1}. ${clean(x)}`), k.hit && k.hit !== 'none' && `THE ONE THAT WORKED: ${clean(k.q[Number(k.hit)])}`, clean(k.chan) && `CHANNEL: ${clean(k.chan)}, ${k.subs.trim()} subscribers, best video ${k.best.trim()}`, clean(k.big) && `THE BIGGER QUESTION: ${clean(k.big)}`, readKettle(k).head].filter(Boolean).join('\n');

/** STOPWATCH: the five niches an AI gave them, checked on YouTube by hand. The 50,000 is the number in the prompt. */
export type Five = { niche: string; after: '' | 'yes' | 'no'; q: string; chan: string; views: string; when: '' | 'new' | 'mid' | 'old' };
export const NO_FIVE5: Five = { niche: '', after: '', q: '', chan: '', views: '', when: '' };
export function readRow(f: Five): Say {
  if (!clean(f.niche)) return S('wait', '', '');
  if (!f.after) return S('wait', 'Could you make it after work?', '');
  if (f.after === 'no') return S('bad', 'Throw it out', "It doesn't matter how good it is if you haven't got the time.");
  if (!clean(f.chan)) return S('wait', 'Find one small channel yourself', '');
  const v = count(f.views);
  if (Number.isNaN(v) || !f.when) return S('wait', 'How many views, and when?', '');
  if (f.when === 'old') return S('mind', 'Too long ago', 'Look for one from the last 60 days.');
  if (v < 50000) return S('mind', 'Not enough yet', "We asked for 50,000 views. Try another question, then move on.");
  return S('ok', 'This one passes', 'Open the channel and look at its other videos before you start.');
}
export function readFive5(p: Five[]): Say {
  const r = p.map(readRow); const done = r.filter((x) => x.state !== 'wait').length; const ok = r.filter((x) => x.state === 'ok').length;
  if (ok) return S('ok', `${ok} ${ok === 1 ? 'passes' : 'pass'}`, ok === 1 ? "**That's the one to look at tonight.** It's still not a promise." : "Pick the one you'd still like making in March.");
  if (done === 5) return S('mind', 'None of them passed', "That's what happened to us. **Ask for five more, or make your best one smaller and search again.**");
  return S('wait', done ? `${5 - done} still to check` : 'Paste in your five', done ? '' : 'Throw out the ones you haven\'t got time for first.');
}
const WHEN5 = { '': '?', new: 'under a month ago', mid: '1 to 2 months ago', old: 'longer ago' };
export const fiveRows = (p: Five[]) => p.filter((f) => clean(f.niche)).map((f, i) => `${i + 1}. ${clean(f.niche)}\nAfter work: ${f.after || '?'}\nSearched: ${clean(f.q) || '?'}\nSmall channel: ${clean(f.chan) || '?'}, ${f.views.trim() || '?'} views, ${WHEN5[f.when]}\n${readRow(f).head}`).join('\n\n');

/** KITTEN: three biggest and three newest, three questions each. Never says a channel will pass. */
export type Six = { t: string; same: '' | 'yes' | 'no'; mine: '' | 'yes' | 'no'; told: '' | 'yes' | 'no' };
export const NO_SIX: Six = { t: '', same: '', mine: '', told: '' };
export function readSix(v: Six): Say {
  if (!clean(v.t)) return S('wait', '', '');
  if (!v.same || !v.mine || !v.told) return S('wait', '', '');
  const why = [v.same === 'yes' && "It's the same thing happening again.", v.mine === 'no' && "The clips aren't yours.", v.told === 'no' && "Nobody's telling a story."].filter(Boolean);
  return why.length ? S('mind', 'Look at this one', why.join(' ')) : S('ok', 'Fine', 'Your clips, your story, and something new happens.');
}
export function readAllSix(p: Six[]): Say {
  const r = p.map(readSix).filter((x) => x.head); const n = r.filter((x) => x.state === 'mind').length; const left = p.length - r.length;
  if (!r.length) return S('wait', 'Start with your biggest video', 'Three questions each. Be honest, nobody else sees this.');
  if (left) return S('wait', `${left} still to do`, n ? `${n} to look at so far.` : '');
  if (!n) return S('ok', 'Nothing jumped out', "**That isn't a yes from YouTube.** They look at your whole channel, and it's their call. Do these six again in a month.");
  const c = { same: p.filter((v) => v.same === 'yes').length, mine: p.filter((v) => v.mine === 'no').length, told: p.filter((v) => v.told === 'no').length };
  const top = (['mine', 'same', 'told'] as const).reduce((a, k) => (c[k] > c[a] ? k : a), 'mine' as 'mine' | 'same' | 'told');
  const fix = { same: 'In your next video, make something happen that hasn\'t happened before.', mine: 'In your next video, use clips you filmed or made.', told: 'In your next video, tell people what happened, and why.' }[top];
  return S('mind', `${n} to look at`, `**${fix}** Leave the old ones up for now.`);
}
export const sixRows = (p: Six[]) => p.map((v, i) => ({ v, l: `${i < 3 ? 'Biggest' : 'Newest'} ${(i % 3) + 1}` })).filter((x) => clean(x.v.t)).map(({ v, l }) => { const r = readSix(v); return `${l}: ${clean(v.t)}\n${r.head ? `${r.head}. ${r.say}` : 'Not finished'}`; }).join('\n\n');

/** NAPKIN: a channel, ten titles, one recorded minute. The DM button only shows once all three are done. Never a booking link here: one question gets asked in the DMs first. */
export type Nap = { chan: string; link: string; subs: string; best: string; t: string[]; rec: '' | 'yes' };
export const NO_NAP: Nap = { chan: '', link: '', subs: '', best: '', t: Array(10).fill(''), rec: '' };
export const napTitles = (n: Nap) => new Set(n.t.map((x) => clean(x).toLowerCase()).filter(Boolean)).size;
export const napDone = (n: Nap) => [!!(clean(n.chan) && clean(n.link) && clean(n.subs) && clean(n.best)), napTitles(n) === 10, n.rec === 'yes'];
export function readNap(n: Nap): Say {
  const [a, b, c] = napDone(n); const t = napTitles(n);
  if (a && b && c) return S('ok', "Now a call's worth your time", "You know what you want to make, and you've started. **You might not even need us.**");
  if (!a) return S('wait', clean(n.chan) ? 'Fill in the rest of the channel' : 'Start with one channel', 'A small one, that you\'d actually like to make.');
  if (!b) return S('wait', `${10 - t} more ${10 - t === 1 ? 'title' : 'titles'}`, t >= 5 ? "Stuck? Leave it till tomorrow. **If you still can't get to ten, try another niche.** It hasn't cost you anything." : "Things that channel hasn't made yet.");
  return S('wait', 'Now record one minute', "Pick one title. Just your voice, on your phone.");
}
export const napDm = (n: Nap) => `CHANNEL. The one I picked is ${clean(n.chan)}`;
export const napNotes = (n: Nap) => `THE CHANNEL: ${clean(n.chan) || '?'}, ${clean(n.subs) || '?'} subscribers\n${n.link.trim() || '?'}\nBest video: ${clean(n.best) || '?'}\n\nMY TEN\n${n.t.map((x, i) => `${i + 1}. ${clean(x)}`).join('\n')}\n\nRecorded a minute: ${n.rec ? 'yes' : 'not yet'}`;

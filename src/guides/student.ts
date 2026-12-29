/** The student-story pages (RIVALS, HOTEL, TWIST, BAKER, CHICKEN, TRIPLE): one sheet each, checked as they type. No React here. */
import { alike } from './seed';

export type SheetId = 'rival' | 'first' | 'twist' | 'ending' | 'ask' | 'triple';
export type Vals = Record<string, string>;
export type Field = { k: string; label: string; ph: string; big?: boolean };
export type Out = { label: string; text: string; cut?: boolean };
export type Result = { ok: boolean; head?: string; say: string; outs?: Out[]; copy?: { label: string; done: string; text: string } };
export type Sheet = { fields: Field[]; example: Vals; run: (v: Vals) => Result };

const tidy = (s = '') => s.trim().replace(/\s+/g, ' ');
const words = (s: string) => tidy(s).split(' ').filter((w) => /[\p{L}\p{N}]/u.test(w));
const bare = (s: string) => tidy(s).replace(/[.!?,;:]+$/, '');
const low = (s: string) => s.toLowerCase();
const up = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);
const no = (say: string): Result => ({ ok: false, say });
const has = (text: string, bit: string) => new RegExp(`(^|[^\\p{L}\\p{N}])${bit.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}(?=$|[^\\p{L}\\p{N}])`, 'iu').test(text);
const missing = (v: Vals, f: Field[]) => f.filter((x) => !/[\p{L}\p{N}]/u.test(v[x.k] || ''));
const CLAUDE = 'Copied. Paste it into Claude.';

/* 1. RIVALS: the shape of one video, then your subject. */
const RIVAL: Field[] = [
  { k: 'first', label: '1. The first thing they say, word for word', ph: 'like: This house cost one dollar.', big: true },
  { k: 'look', label: '2. The colours', ph: 'like bright blue sky, yellow words' },
  { k: 'pace', label: '3. How fast it moves', ph: 'like a new shot every 3 seconds' },
  { k: 'len', label: '4. How long it is', ph: 'like 12 minutes' },
  { k: 'end', label: '5. How it ends', ph: 'like: they show the finished house', big: true },
  { k: 'mine', label: "What's yours about?", ph: 'like a free boat' },
];
function rival(v: Vals): Result {
  const gone = missing(v, RIVAL);
  if (gone.length === RIVAL.length) return no("Watch one of their videos, then fill these in as you go.");
  if (gone.length) return no(`${gone.length} to go. Next: ${low(gone[0].label.replace(/^\d\. /, ''))}`);
  if (words(v.first).length < 4) return no('**Write their first line out in full.** The exact words are what you need.');
  if (!/\d/.test(v.len) && !/minute|second|hour/i.test(v.len)) return no('How long is it? Put the number of minutes or seconds.');
  if (words(v.end).length < 3) return no('**Say a bit more about the ending.** What do you see last?');
  if (/^(good|nice|fast|slow|ok|okay|normal|cool)$/i.test(bare(v.pace))) return no(`"${bare(v.pace)}" won't help you copy it. **Count the seconds between two cuts.**`);
  const thing = words(low(v.mine)).filter((w) => w.length > 3 && !/^(free|cheap|about|with|that|this|from)$/.test(w));
  if (alike(v.mine, v.first) >= 0.5 || thing.some((w) => has(v.first, w))) return no("**That's their subject.** Keep the shape, and pick something else for yours.");
  return {
    ok: true, head: "That's your shape", say: 'Give it to Claude, and check whatever comes back.',
    copy: { label: 'Copy it for Claude', done: CLAUDE, text: `I studied one YouTube video that's doing well. I want to use its shape, not its story.

First line: ${tidy(v.first)}
Colours: ${tidy(v.look)}
Pace: ${tidy(v.pace)}
Length: ${tidy(v.len)}
Ending: ${tidy(v.end)}

Mine is about: ${tidy(v.mine)}

1. Say the shape in one line, like "something cheap, then something wrong".
2. Write me five first lines with that shape, about my subject.
3. Plan my video: what happens at the start, in the middle and at the end.

Don't reuse their words, their title or their story. Don't make up facts about my subject. If you need to know something, ask me.` },
  };
}

/* 2. HOTEL: what to cut from the opening of a Short. */
const FILLER = /^(hey|hi|hello|yo|welcome|what'?s up|good (morning|afternoon|evening))\b|\b(today,? (i'?m|i am|we'?re|we are|i'?ll|we'?ll|i want|we (look|talk|want|have))|in (this|today'?s) (video|short|clip)|(i'?m|we'?re) (going to|gonna) (show|tell|talk|be)|let me (show|tell|explain)|let'?s (get|dive|jump) (into|in|started|right)|before (we|i) (start|begin|get)|my name is|(don'?t forget|make sure|remember) to|(like|follow|subscribe) (and|for|to|if))\b/i;
const FIRST: Field[] = [{ k: 'open', label: 'The first few lines of your Short', ph: "like: Hey guys, today I'm going to show you a haunted hotel. Room nine has no door handle on the inside.", big: true }];
const secs = (s: string) => Math.max(0.5, Math.round((words(s).length / 2.5) * 2) / 2);
const sec = (n: number) => `${n} second${n === 1 ? '' : 's'}`;
function first(v: Vals): Result {
  const t = tidy((v.open || '').replace(/[’‘]/g, "'"));
  if (!words(t).length) return no("Paste the first few lines, just as you say them.");
  if (words(t).length < 4) return no('Give me a bit more than that. The first two or three sentences.');
  const parts = t.match(/[^.!?]+[.!?]*/g)?.map((x) => x.trim()).filter((x) => words(x).length) || [t];
  let i = 0;
  while (i < parts.length && FILLER.test(parts[i])) i++;
  const copy = { label: 'Get five more from Claude', done: CLAUDE, text: `This is how my Short starts now:
${t}

Here's the rest of it:
[PASTE YOUR SCRIPT]

Find the moment where something first goes wrong, or looks strange.
Write me five first lines that start there. Under ten words each.
No hello, no "today", no "in this video".
Only use what's really in my script. Don't make anything up.` };
  if (i === parts.length) return { ok: false, head: 'All of it can go', say: `That's about ${sec(secs(t))} of talking, and nothing's happened yet. **What goes wrong in your video? Start there.**`, outs: [{ label: 'Cut', text: t, cut: true }], copy };
  if (i > 0) {
    const gone = parts.slice(0, i).join(' ');
    return { ok: true, head: `Cut the first ${sec(secs(gone))}`, say: 'Then watch it back with the sound off.', outs: [{ label: 'Cut', text: gone, cut: true }, { label: 'Start here', text: parts[i] }], copy };
  }
  const n = words(parts[0]).length;
  if (n > 12) return { ok: false, head: "It's a long first line", say: `It takes about ${sec(secs(parts[0]))} to say. **Get it under ten words.** Put the strange bit first.`, outs: [{ label: 'Your first line', text: parts[0] }], copy };
  return { ok: true, head: 'No hello to cut', say: `It takes about ${sec(secs(parts[0]))} to say. **I can't tell if it's interesting, though.** Read it to someone. Do they ask you what happens next?`, outs: [{ label: 'Your first line', text: parts[0] }], copy };
}

/* 3. TWIST: one part of the title swapped, five times. */
const TWIST: Field[] = [
  { k: 'title', label: 'Your best video so far', ph: 'like: I spent a day as the smallest player', big: true },
  { k: 'bit', label: "The bit you'll swap", ph: 'like: smallest' },
  ...[1, 2, 3, 4, 5].flatMap((n) => [
    { k: `n${n}`, label: `Swap ${n}`, ph: ['like: biggest', 'like: oldest', 'like: slowest', 'like: only left-footed', 'like: newest'][n - 1] },
    { k: `e${n}`, label: `How does ${n} end?`, ph: ['like: he breaks the goal', 'like: he scores the winner', 'like: he never gets the ball', 'like: he swaps feet', 'like: they pick him again'][n - 1] },
  ]),
];
function twist(v: Vals): Result {
  const title = tidy(v.title); const bit = bare(v.bit);
  if (words(title).length < 3) return no(title ? 'Put the whole title in.' : 'Start with the video that did best.');
  if (!bit) return no("Now pick one bit of that title to swap.");
  const at = low(title).indexOf(low(bit));
  if (at < 0 || !has(title, bit)) return no(`"${bit}" isn't in your title. **Type it just as it is up there.**`);
  if (words(bit).length > words(title).length / 2) return no("**That's most of the title.** Swap one small thing, or it's a new idea.");
  const all = [1, 2, 3, 4, 5].map((n) => bare(v[`n${n}`])).filter((x) => /[\p{L}\p{N}]/u.test(x));
  if (!all.length) return no("What could go there instead? Fill in the five swaps.");
  const same = all.find((x) => low(x) === low(bit));
  if (same) return no(`"${same}" is what you've already got. That's the same video again.`);
  const twice = all.find((x, i) => all.findIndex((y) => low(y) === low(x)) !== i);
  if (twice) return no(`You've put "${twice}" in twice.`);
  // Same situation, same outcome, over and over is on YouTube's list of what can't be monetized (Help 1311392): each one needs its own ending.
  const used = [1, 2, 3, 4, 5].filter((n) => /[\p{L}\p{N}]/u.test(bare(v[`n${n}`])));
  const ends = used.map((n) => tidy(v[`e${n}`]));
  const made = all.map((x) => up(title.slice(0, at) + x + title.slice(at + bit.length)));
  const shown = made.map((text, i) => ({ label: words(ends[i]).length ? `Ends with: ${ends[i]}` : "You haven't said how it ends", text, cut: false }));
  const open = ends.filter((e) => words(e).length < 2).length;
  if (open) return { ok: false, head: `${open} ${open === 1 ? 'needs' : 'need'} an ending`, say: '**How does each one end?** If you can\'t say, or it ends the same way, drop it.', outs: shown };
  const again = ends.findIndex((e, i) => ends.some((d, k) => k < i && alike(e, d) >= 0.7));
  if (again > 0) return { ok: false, head: 'Two of them end the same way', say: `**Change how "${made[again]}" ends.** YouTube can stop paying you for the same ending over and over.`, outs: shown };
  return {
    ok: true, head: all.length === 5 ? 'Your next five' : `${all.length} so far`,
    say: 'Same start, one thing swapped, **and something different happens**.',
    outs: shown,
    copy: { label: 'Check them with Claude', done: CLAUDE, text: `My best video was: ${title}
I want to make it again with one thing changed. Here are my ideas:
${made.map((x, i) => `${i + 1}. ${x}. It ends with: ${ends[i]}`).join('\n')}

For each one, tell me:
- what would happen in it that didn't happen in the first one
- if my ending is really different, or just sounds it
- what I'd have to film or find

If one would play out the same way as my first video, say so and drop it. YouTube doesn't pay for the same story over and over.
Then put the rest in order, most different first.` },
  };
}

/* 4. BAKER: last line, first line, three clues. */
const ENDING: Field[] = [
  { k: 'who', label: 'The answer, in one or two words', ph: 'like: the baker' },
  { k: 'last', label: 'Your last line', ph: "like: And that's when he found out the baker had been paying his rent.", big: true },
  { k: 'first', label: 'Your first line', ph: "like: For two years, somebody paid this man's rent, and never left a name.", big: true },
  { k: 'c1', label: 'Clue 1', ph: "like: The landlord won't say who it is." },
  { k: 'c2', label: 'Clue 2', ph: 'like: The envelope smells of bread.' },
  { k: 'c3', label: 'Clue 3', ph: 'like: The baker never lets him pay.' },
];
function ending(v: Vals): Result {
  const who = bare(v.who).replace(/^(the|a|an|his|her|their|my) /i, '');
  if (missing(v, ENDING).length === ENDING.length) return no("Start with the answer. What do they find out at the end?");
  if (!who) return no('What do they find out? One or two words.');
  if (words(who).length > 4) return no('**Make the answer shorter.** Just the person, or the thing.');
  if (words(v.last).length < 5) return no('Now write the last line. The whole sentence.');
  if (!has(v.last, who)) return no(`Your last line doesn't say "${who}". **That's the moment they've been waiting for,** so say it.`);
  if (words(v.first).length < 5) return no('Now the first line. Say what happened, and leave out who or why.');
  if (has(v.first, who)) return no(`**Your first line gives it away.** Take "${who}" out of it.`);
  if (alike(v.first, v.last) >= 0.7) return no("Your first and last lines are nearly the same. The last one should tell us something new.");
  const clues = [v.c1, v.c2, v.c3].map(tidy);
  const left = clues.filter((c) => words(c).length < 3).length;
  if (left) return no(`${left === 3 ? 'Three clues' : left === 2 ? 'Two more clues' : 'One more clue'} to go. Each one should make sense once you know the answer.`);
  if (clues.some((c, i) => clues.some((d, j) => j < i && alike(c, d) >= 0.7))) return no('Two of your clues say the same thing.');
  if (has(clues[0], who)) return no(`Clue 1 already says "${who}". **Save that for clue 3.**`);
  const story = [tidy(v.first), ...clues, tidy(v.last)];
  return {
    ok: true, head: "That's your story", say: 'Read it out loud. If you guessed it at clue 1, change clue 1.',
    outs: story.map((text, i) => ({ label: ['First line', 'Clue 1', 'Clue 2', 'Clue 3', 'Last line'][i], text })),
    copy: { label: 'Copy it for Claude', done: CLAUDE, text: `Here's a short story for a YouTube Short, about 40 seconds:

${story.join('\n')}

Before you write anything, tell me at which line you'd guess the ending.
If it's before the last clue, tell me which clue to change and why.
Then write it out as a script. Keep my first line and my last line.
Short sentences. One thing happens in each.
If I say it's a true story, don't add anything that didn't happen. If I made it up, don't call it true.` },
  };
}

/* 5. CHICKEN: one person's answers into titles. */
const ASK: Field[] = [
  { k: 'new', label: "What are they new at?", ph: 'like: air fryers' },
  { k: 'act', label: 'What were they trying to do?', ph: 'like: cook chicken in an air fryer' },
  { k: 'bad', label: 'What went wrong?', ph: 'like: it came out dry' },
  { k: 'fix', label: 'What sorts it out? Until you...', ph: 'like: get a meat thermometer' },
];
function ask(v: Vals): Result {
  if (missing(v, ASK).length === ASK.length) return no('Ask them first, then put their answers in here.');
  const act = bare(v.act).replace(/^(to|i was trying to|trying to|i was|don'?t|how to) /i, '');
  if (!words(v.new).length) return no('What are they new at?');
  if (words(act).length < 2) return no('What were they trying to do? Start with the doing word, like "cook" or "plant".');
  if (/^\w+ing$/i.test(words(act)[0]) && !/^(bring|sing|sting|swing|string|cling|fling|ring|spring|wring)$/i.test(words(act)[0])) return no(`Start with "${low(words(act)[0])}" the short way, like "cook" and not "cooking".`);
  const doing = act.charAt(0).toLowerCase() + act.slice(1);
  if (words(v.bad).length < 2) return no('**What went wrong?** Use their words, not yours.');
  const soft = [`Don't ${doing} until you do this`, `New to ${bare(v.new)}? Don't ${doing} until you've seen this`];
  const fix = bare(v.fix).replace(/^(until )?(you |you've |they )?/i, '');
  if (words(fix).length < 2) return { ok: false, head: 'You need the fix', say: "**Find out what really sorts it before you make this.** Look it up, or ask somebody who's good at it.", outs: soft.map((text, i) => ({ label: `${i + 1}`, text })) };
  return {
    ok: true, head: 'Three titles', say: 'Pick the one that sounds like you. **Then make sure the fix works.**',
    outs: [...soft, `Don't ${doing} until you ${fix.charAt(0).toLowerCase() + fix.slice(1)}`].map((text, i) => ({ label: `${i + 1}`, text })),
    copy: { label: 'Copy it for Claude', done: CLAUDE, text: `Somebody who's new to ${bare(v.new)} just told me what went wrong.

They tried to: ${doing}
What happened: ${tidy(v.bad)}
What I think fixes it: ${tidy(v.fix)}

1. Is that really the fix? Tell me where I can check it. If I'm wrong, say so.
2. What else goes wrong at the same stage? Give me three things.
3. What will they get stuck on next, once this is sorted? That's my next video.
4. Plan this video. Start with it going wrong, then the fix, then why it works.

Plain words. They're a beginner. If it could hurt somebody, tell me what I have to warn them about.` },
  };
}

/* 6. TRIPLE: the three asks, and when to say them. */
const TRIPLE: Field[] = [
  { k: 'niche', label: 'What are your videos about?', ph: 'like: old shipwrecks' },
  { k: 'len', label: 'How long is this one, in minutes?', ph: 'like 12' },
  { k: 'next', label: "What's the next one about? Leave it blank if you don't know", ph: 'like: the ship that sank twice' },
];
export const mins = (s: string) => {
  const m = tidy(s).match(/^(\d{1,3}):([0-5]\d)$/);
  if (m) return +m[1] + +m[2] / 60;
  const n = tidy(s).match(/^(\d{1,3}(?:\.\d+)?) ?(m|min|mins|minutes?)?$/i);
  return n ? +n[1] : NaN;
};
const at = (s: number) => `${Math.floor(s / 60)}:${String(Math.round(s % 60)).padStart(2, '0')}`;
function triple(v: Vals): Result {
  const niche = bare(v.niche);
  if (!niche && !tidy(v.len)) return no("Tell me what your videos are about, and I'll write all three.");
  if (!words(niche).length) return no('What are your videos about?');
  if (words(niche).length > 6) return no('**Make that shorter.** Two or three words, like "old shipwrecks".');
  const m = mins(v.len);
  if (!tidy(v.len)) return no('How long is the video?');
  if (Number.isNaN(m) || m <= 0) return no(`I can't read "${tidy(v.len)}" as minutes. Try 12 or 12:30.`);
  if (m > 180) return no("That's over three hours. Is it in minutes?");
  const n = niche.charAt(0).toLowerCase() + niche.slice(1); const name = /^[A-Z].*[A-Z]|^[A-Z]{2}/.test(niche) ? niche : n;
  const one = `I'm a small channel. If you like ${name}, subscribing is free, and it helps me a lot.`;
  if (m < 4) return { ok: true, head: 'Just one ask', say: "**There's no room for three in a video this short.** Say this near the end.", outs: [{ label: at(m * 60 * 0.85), text: one }], copy: { label: 'Copy it', done: 'Copied.', text: `${at(m * 60 * 0.85)}  ${one}` } };
  const next = bare(v.next); const T = m * 60;
  const outs: Out[] = [
    { label: `${at(Math.min(60, Math.max(25, T * 0.06)))} Right after your intro`, text: one },
    { label: `${at(T * 0.5)} When it's getting good`, text: `Still here? Then this channel's for you. There's more on ${name} coming. Subscribe.` },
  ];
  if (/[\p{L}\p{N}]/u.test(next)) outs.push({ label: `${at(T - Math.min(40, T * 0.08))} Just before the end`, text: `Next time, it's ${next}. Subscribe so you don't miss it.` });
  return {
    ok: true, head: outs.length === 3 ? 'Your three asks' : 'Your first two', say: outs.length === 3 ? '**One sentence each, then straight back to the story.** Move the times to fit yours.' : "**The third one needs a next video.** Don't promise one you're not making.", outs,
    copy: { label: 'Copy them', done: 'Copied. Paste them into your script.', text: outs.map((o) => `${o.label}\n${o.text}`).join('\n\n') },
  };
}

export const SHEETS: Record<SheetId, Sheet> = {
  rival: { fields: RIVAL, run: rival, example: { first: "This house cost one dollar. Here's what's wrong with it.", look: 'Blue sky, yellow words, one person in front', pace: 'A new shot every 3 or 4 seconds', len: '12 minutes', end: 'They walk through the finished house', mine: 'a free boat' } },
  first: { fields: FIRST, run: first, example: { open: "Hey guys, today I'm going to show you a haunted hotel. Room nine has no door handle on the inside." } },
  twist: { fields: TWIST, run: twist, example: { title: 'I spent a day as the smallest player', bit: 'smallest', n1: 'biggest', e1: 'he breaks the goal', n2: 'oldest', e2: 'he scores the winner', n3: 'slowest', e3: 'nobody passes to him, so he goes in goal', n4: 'only left-footed', e4: 'he has to take the penalty with his right', n5: 'newest', e5: 'they ask him to come back' } },
  ending: { fields: ENDING, run: ending, example: { who: 'the baker', last: "And that's when he found out the baker had been paying his rent.", first: "For two years, somebody paid this man's rent, and never left a name.", c1: "The landlord won't say who it is.", c2: 'The envelope smells of bread.', c3: 'The baker never lets him pay.' } },
  ask: { fields: ASK, run: ask, example: { new: 'air fryers', act: 'cook chicken in an air fryer', bad: 'it came out dry', fix: 'get a meat thermometer' } },
  triple: { fields: TRIPLE, run: triple, example: { niche: 'old shipwrecks', len: '12', next: 'the ship that sank twice' } },
};
export const blank = (id: SheetId): Vals => Object.fromEntries(SHEETS[id].fields.map((f) => [f.k, '']));

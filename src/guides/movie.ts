/** The MOVIE page's sums: move a story to the reader's own niche, and is it too late for an idea? */
export type Move = { know: string; stuck: string; edge: string };
export const NO_MOVE: Move = { know: '', stuck: '', edge: '' };

const wordsOf = (s: string) => s.match(/[\p{L}\p{N}'’]+/gu) || [];
/** A real word, as far as we can tell: a vowel in it, or letters outside a to z. */
const realWords = (s: string) => new Set(wordsOf(s.toLowerCase()).filter((w) => /\p{L}/u.test(w) && (/[aeiouy]/.test(w) || /[^\x00-\x7f]/.test(w)))).size;
const tidy = (s: string) => s.replace(/\s+/g, ' ').trim().replace(/[.!?,;:\s]+$/, '');
const SMALL = new Set(['a', 'an', 'the', 'and', 'or', 'of', 'in', 'on', 'at', 'to', 'for', 'from', 'by', 'with', 'my']);
const titled = (s: string) => s.split(' ').map((w, i) => (i && SMALL.has(w.toLowerCase()) ? w.toLowerCase() : w.charAt(0).toUpperCase() + w.slice(1))).join(' ');

/** "I'm stuck in a kitchen" and "a kitchen" both come out as "in a kitchen". */
export const whereOf = (s: string) => {
  const t = tidy(s).replace(/^(i'?m |i am |you'?re |being |getting )?(stuck|trapped|locked)\s+/i, '').replace(/^(i'?m|i am|you'?re|being)\s+/i, '');
  return /^(in|on|at|under|inside|behind|with|without|between|outside|near|by|into|down|up|alone|working|running|living|underneath|below|above|halfway|next)\b/i.test(t) ? t : t && `in ${t}`;
};
/** "can hear..." or "know every law", with the I taken off. */
export const skillOf = (s: string) => {
  const t = tidy(s).replace(/^(but\s+)?(i\s+)?/i, '');
  return /^(know|knows)\b/i.test(t) ? t.replace(/^knows/i, 'know') : `can ${t.replace(/^(can|could|am able to|be able to)\s+/i, '')}`;
};

const TAKEN = /\b(titanic|alcatraz|area\s*51|north korea|squid game|prison|jail)\b/i;
export type Moved = { blank: boolean; todo: string[]; fix: string[]; titles: string[]; story: string };
export function moveIt(q: Move): Moved {
  const todo: string[] = [];
  const fix: string[] = [];
  const know = tidy(q.know);
  const where = whereOf(q.stuck);
  const skill = skillOf(q.edge);
  if (!know) todo.push('Say what you know about.');
  else if (!realWords(know) || /^(nothing|nothing really|everything|anything|idk|i don'?t know|not sure|dunno|stuff|things|no)$/i.test(know)) fix.push("**Pick one real thing.** What was your last job? What do friends ask you for help with? What could you talk about for an hour?");
  else if (/^(money|making money|youtube|videos|content|business|life)$/i.test(know)) fix.push(`**"${know}" is too big.** Pick one corner of it. Not money, but credit cards. Not business, but running a food truck.`);

  if (!tidy(q.stuck)) todo.push('Say where they\'re stuck.');
  else if (TAKEN.test(q.stuck)) fix.push("**That place is crowded.** Lots of channels have made the Titanic, Alcatraz, Area 51 and prison. Use a place from the thing you know.");
  else if (realWords(where.replace(/^in\s/i, '')) < 3) fix.push("**Where exactly?** Add what makes it terrible. Not \"a hospital\", but \"on a night shift with no doctor\".");

  const bareSkill = skill.replace(/^(can|know)\s*/i, '');
  if (!tidy(q.edge)) todo.push('Say the one thing they can do.');
  else if (/infinite|unlimited/i.test(q.edge)) fix.push('**Infinite IQ is the bit everybody copied.** Give them one small, real skill from the thing you know.');
  else if (realWords(bareSkill) < 3 || /\b(anything|everything)$/i.test(bareSkill) || /^(can )?(be |am |i'?m |really |very |so )*(smart|clever|strong|fast|brave|lucky|rich|good|great|the best|tough|a genius|genius)\b/i.test(tidy(q.edge).replace(/^i\s+/i, ''))) fix.push("**That could be anybody.** Say exactly what they can do. \"Smart\" isn't it. \"Hear what's wrong with any engine\" is.");

  const ok = !todo.length && !fix.length;
  // Mid-title, so a small first word stays small.
  const W = titled(`x ${where}`).slice(2);
  const S = titled(skill);
  const titles = ok ? [`I'm Stuck ${W}... But I ${S}`, `They Left Me ${W}. Big Mistake. I ${S}`, `24 Hours ${W}, and I ${S}`] : [];
  const story = ok ? `I'm stuck ${where}. Nobody's coming to help. All I've got is that I ${skill}, and that's what gets me out, a bit at a time.` : '';
  return { blank: !know && !tidy(q.stuck) && !tidy(q.edge), todo, fix, titles, story };
}
export const searchFor = (t: string) => `https://www.youtube.com/results?search_query=${encodeURIComponent(t.replace(/\.{3}/g, ' ').slice(0, 150))}`;

/** "25K", "1.2m", "404,926" and "30 channels" all read as numbers. A minus or a word doesn't. */
export const count = (s: string) => {
  const m = s.trim().replace(/,/g, '').match(/^(\d+(?:\.\d+)?)\s*([kmb]?)(?:\s*(?:channels?|views?|videos?))?$/i);
  return m ? Number(m[1]) * ({ '': 1, k: 1e3, m: 1e6, b: 1e9 } as Record<string, number>)[m[2].toLowerCase()] : NaN;
};
export type Late = { chans: string; best: string; age: '' | 'new' | 'mid' | 'old' };
export const NO_LATE: Late = { chans: '', best: '', age: '' };
export type Verdict = { word: '' | 'Go' | 'Only with a twist' | 'Move on'; why: string };
/** Our own rule of thumb: ten channels and you're late. */
export function tooLate(q: Late): Verdict {
  const n = count(q.chans);
  const best = count(q.best);
  if (!q.chans.trim()) return { word: '', why: 'Count the channels first. Look at the first 20 or so results.' };
  if (Number.isNaN(n) || n % 1) return { word: '', why: 'Type how many channels as a whole number, like 4.' };
  if (n >= 10) return { word: 'Move on', why: `${n.toLocaleString('en-US')} channels is a crowd. Keep the story, and change the place, the skill, or both.` };
  if (n === 0) return { word: 'Go', why: "Nobody's done it. One more check: search for the subject on its own. If people already watch videos about it, start writing. If nobody does, that's why it's empty." };
  if (!q.best.trim()) return { word: '', why: 'Now add the views on the biggest one.' };
  if (Number.isNaN(best)) return { word: '', why: 'Type the views like 12,000 or 12K.' };
  if (!q.age) return { word: '', why: 'Now tap how old the first one is.' };
  if (n >= 5) return { word: 'Only with a twist', why: `${n} channels is getting busy. ${best >= 1e5 ? 'People do want it, so' : "And none of them has really taken off, so"} change something big: a different person, a different place, or a different way out.` };
  if (best >= 1e5) return { word: q.age === 'old' ? 'Only with a twist' : 'Go', why: q.age === 'old' ? "It worked, but a while ago. Bring something they didn't: a new place, or a skill nobody's used." : "It's working, and hardly anyone's there. Don't wait, because others will see it too. Tell your own story, not theirs." };
  if (best < 1e3 && q.age !== 'new') return { word: 'Only with a twist', why: "People have tried it, and hardly anyone watched. That could be the idea or how they made it. Watch the biggest one and work out where you'd have stopped." };
  return { word: 'Go', why: "There's still room. Watch the ones that are there, so yours doesn't come out the same." };
}

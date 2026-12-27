/** The MOVIE page's checks: is this world rule ready to become a story? */
export type Idea = { rule: string; who: string; cost: string; pic: '' | 'yes' | 'no'; made: '' | 'no' | 'small' | 'big' };
export const NO_IDEA: Idea = { rule: '', who: '', cost: '', pic: '', made: '' };

const wordsOf = (s: string) => s.toLowerCase().match(/[\p{L}\p{N}'’]+/gu) || [];
/** A real word, as far as we can tell: a vowel in it, or letters outside a to z. */
const real = (w: string) => /[aeiouy]/.test(w) || /[^\x00-\x7f]/.test(w);
const letters = (s: string) => new Set(wordsOf(s).filter((w) => /\p{L}/u.test(w) && real(w))).size;
export const bare = (rule: string) => rule.trim().replace(/^in (this|my|our|a) (town|world|city|village|school|house|place)\s*[,.:…-]*\s*/i, '');

export type Check = { blank: boolean; fix: string[]; todo: string[]; warn: string };
export function checkIdea(q: Idea): Check {
  const fix: string[] = [];
  const todo: string[] = [];
  const rule = bare(q.rule);
  const n = wordsOf(rule).length;
  if (!q.rule.trim()) todo.push('Type your rule.');
  else if (n < 3 || letters(rule) < 2) fix.push("**That isn't a rule yet.** Say what everybody in that town has to do, or can't do. Like: nothing broken is allowed.");
  else if (n > 14) fix.push(`**The rule is ${n} words long.** Get it down to 14 or fewer, so people get it straight away.`);
  else if (/[.!?…]\s+\S/.test(rule) || /\b(unless|except)\b/i.test(rule)) fix.push('**That sounds like more than one rule.** Keep the first part. Save the rest for a surprise later in the story.');

  const who = q.who.trim();
  if (!who) todo.push("Say who's worst off.");
  else if (!letters(who)) fix.push('**Who is that?** Write it so a friend would know who you mean, like: the boy who throws the broken things away.');
  else if (/^(everyone|everybody|every one|all of them|all|people|nobody|no one|them|the town|the whole town|us)\W*$/i.test(who)) fix.push('**That\'s everybody.** Pick one person who has it worse than all the others.');

  const cost = q.cost.trim();
  if (!cost) todo.push('Say what happens if you break the rule.');
  else if (/^(nothing|nothing happens|none|no|idk|i don'?t know|not sure|dunno)\W*$/i.test(cost) || !letters(cost)) fix.push("**Breaking it doesn't cost anything yet.** Pick something they'd really miss, like their home or someone they love.");

  if (!q.pic) todo.push('Say if one picture shows it.');
  else if (q.pic === 'no') fix.push("**There's no picture yet.** Say what's in it in one line: who, where, and the thing that's gone wrong. If you can't, change the rule.");

  if (!q.made) todo.push('Look it up on YouTube.');
  else if (q.made === 'big') fix.push("**Somebody's already had the big long one.** Change the rule, or tell it about a different person who wants something else.");

  const warn = /\b(kill\w*|murder\w*|dead|dies?|death|blood\w*|guns?|shoot\w*|shot|knife|knives|stab\w*)\b/i.test(`${q.rule} ${q.who} ${q.cost}`)
    ? "Will kids watch this? YouTube doesn't allow violence and death in cartoons made for young kids. Being sent away or forgotten works just as well."
    : '';
  return { blank: !q.rule.trim() && !who && !cost && !q.pic && !q.made, fix, todo, warn };
}
export const searchFor = (rule: string) => `https://www.youtube.com/results?search_query=${encodeURIComponent(`in this town ${bare(rule)}`.slice(0, 120))}`;

/** MASHUP page: two subjects, one question. Pair checks, the Claude prompt, and "has it been done?". No React here. */
import { count, searchFor } from './movie';
import { alike } from './seed';

export type Join = '' | 'lens' | 'inside' | 'same' | 'versus';
export type Mix = { a: string; b: string; join: Join };
export const NO_MIX: Mix = { a: '', b: '', join: '' };
export const JOINS: { id: Exclude<Join, ''>; name: string; eg: string; tell: string }[] = [
  { id: 'lens', name: 'Explain one like the other', eg: 'A battle, explained like a chess game', tell: 'explain the first one the way an expert in the second one would' },
  { id: 'inside', name: 'Put one inside the other', eg: 'A modern aircraft carrier in ancient Rome', tell: 'drop one into the world of the other and work out what would really happen' },
  { id: 'same', name: 'Same problem', eg: "Building in the sea while you're under attack", tell: 'find one problem that both of them had to solve' },
  { id: 'versus', name: 'Which is harder?', eg: 'Escaping Alcatraz, or a sunken submarine', tell: 'compare them on one clear question and give an answer' },
];
/** YouTube's own filter: videos from this year. */
export const thisYear = (q: string) => `${searchFor(q.trim())}&sp=EgQIBRAB`;

const WIDE = /^(the )?(history|science|nature|facts?|documentar(y|ies)|animals?|wars?|space|money|business|technology|tech|health|people|life|the world|stories|education|entertainment|food|travel|sports?|music|art|crime)$/i;
const tidy = (s: string) => s.trim().replace(/\s+/g, ' ');
export function checkMix(m: Mix): { ok: boolean; say: string } {
  const [a, b] = [tidy(m.a), tidy(m.b)];
  const no = (say: string) => ({ ok: false, say });
  if (!a && !b) return no('Type two subjects, or pick a starter pair further down.');
  if (!a || !b) return no('Now type the other one.');
  const odd = [a, b].find((x) => !/\p{L}{2}/u.test(x));
  if (odd) return no(`I can't read "${odd}" as a subject. Say what the videos are about.`);
  if (alike(a, b) >= 0.5 || a.toLowerCase().includes(b.toLowerCase()) || b.toLowerCase().includes(a.toLowerCase())) return no('**Those are nearly the same subject.** Pick one from somewhere else.');
  const wide = [a, b].find((x) => WIDE.test(x));
  if (wide) return no(`**"${wide}" is too wide.** Which part of it? Like "castles", not "history".`);
  if (!m.join) return no('Good. Now pick how they meet.');
  return { ok: true, say: '**See if people watch both,** then copy the prompt.' };
}
export function mixPrompt(m: Mix): string {
  const j = JOINS.find((x) => x.id === m.join);
  return `I want to make one YouTube documentary that mixes two subjects:
1. ${tidy(m.a) || '[FIRST SUBJECT]'}
2. ${tidy(m.b) || '[SECOND SUBJECT]'}

How I want to join them: ${j ? j.tell : '[HOW THEY MEET]'}.

First, list five real places where these two meet. Use a real event, person, machine or problem, and give me a source I can check for each one. If the link is weak, say so. Don't make one up.

Then pick the best three and write one title for each. Each title should ask one clear question, in under 70 characters.

For each title, tell me who would click on it and why. Then give me three things to search on YouTube, so I can see if somebody's already made it.

You can't see YouTube's numbers, so don't guess them.`;
}

export type Done = { a: string; b: string; n: string; best: string };
export const NO_DONE: Done = { a: '', b: '', n: '', best: '' };
/** Our own lines, not YouTube's: 100,000 views for each half this year, under 5,000 for a mix nobody clicked, 30,000 for one that worked. */
export const HALF = 100000;
export type Verdict = { tone: '' | 'good' | 'bad'; head: string; text: string };
export function checkDone(d: Done): Verdict {
  const ask = (text: string): Verdict => ({ tone: '', head: '', text });
  const rows: [string, string][] = [[d.a, "the first subject's views"], [d.b, "the second subject's views"], [d.n, 'how many you found'], [d.best, "the best one's views"]];
  if (rows.every(([x]) => !x.trim())) return ask('Do the three searches, then fill this in.');
  for (const [x, what] of rows) if (x.trim() && Number.isNaN(count(x))) return ask(`I can't read ${what}. Type a number, like 45K or 45,000.`);
  for (const [x, what] of rows.slice(0, 3)) if (!x.trim()) return ask(`Still needs ${what}.`);
  const [a, b, n] = [count(d.a), count(d.b), count(d.n)];
  if (n % 1) return ask('How many you found should be a whole number.');
  if (a < HALF || b < HALF) return { tone: 'bad', head: a < HALF && b < HALF ? 'Both halves are too small' : 'One half is too small', text: "If people don't watch it on its own, mixing it won't help. Swap that one for something bigger." };
  if (!n) return { tone: 'good', head: "Nobody's made it", text: "**Make one and see.** Nobody making it doesn't prove people want it, so don't plan ten yet." };
  if (!d.best.trim()) return ask("Still needs the best one's views.");
  const best = count(d.best);
  if (best >= 30000) return { tone: 'good', head: 'People want this', text: '**Keep the mix and ask a different question.** If you make the same video, you\'re just another copy.' };
  if (best < 5000) return { tone: 'bad', head: "It's been tried", text: `${n === 1 ? 'Somebody' : 'People'} made it, and not many clicked. **Change the question,** or change one of the subjects.` };
  return { tone: 'good', head: "There's still room", text: "It's been done, but nobody owns it. **Ask a clearer question than they did.**" };
}

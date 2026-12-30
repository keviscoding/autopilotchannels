/** RADIATOR: fifty questions, five to a chapter, and what the answers turn into. Nothing here leaves the phone. */
import { clean, S, type Say } from './follow';

export const CHAPTERS: [string, string[]][] = [
  ['The house', ['What did you see first when you came in the front door?', 'What was on the living room wall?', "Which room weren't you allowed in?", 'How did you keep warm in winter?', 'What could you hear when you were in bed?']],
  ['The kitchen', ['What was always on the kitchen table?', "What did you eat when there wasn't much money?", 'What did the kitchen smell of on a Sunday?', 'What did you have to finish before you could get down?', 'What was in the cupboard that you never see now?']],
  ['The street', ['Who lived next door?', 'What did you play outside, and what did you use for a ball or a goal?', 'How did you know it was time to come in?', 'Who was everybody a bit scared of?', "What's there now that wasn't there then?"]],
  ['School', ['How did you get to school?', 'What did you wear, and what did you hate about it?', 'What did you get for lunch?', 'What happened if you got in trouble?', 'Which teacher do you still think about, and why?']],
  ['The rules', ["What weren't you allowed to touch?", 'What did you never say in front of your parents?', 'What did you do when visitors came?', 'What was only for best?', 'What did you get away with?']],
  ['Money', ['Did you get pocket money, and what did you spend it on?', 'What did your family save up for?', 'What did you wear that belonged to somebody else first?', "What got mended that you'd throw away now?", 'What did you want and never get?']],
  ['The shops', ['Which shop did you get sent to, and what for?', 'What did the person behind the counter call you?', 'Which sweets did you buy, and how were they sold?', 'What got delivered to the door?', 'Which shop do you wish was still open?']],
  ['Evenings', ['What did you all do after dinner?', 'Who chose what went on the TV or the radio?', 'Where was the phone, and who was allowed to use it?', 'What time was bedtime, and what did you do instead?', 'What did you do when the power went out?']],
  ['Getting about', ['What was the first car you remember, and what did it smell of?', 'Where did you go on vacation, and how long did it take?', 'What did you do in the back seat?', 'How far could you go on your own?', 'What trip did you make every week?']],
  ['When it changed', ['What was the first new thing that made the house feel different?', 'What was your first job, and what did they pay you?', 'What did your parents worry about?', "When did you know you weren't a kid any more?", 'What do you miss that you never thought you would?']],
];
export const FIFTY = CHAPTERS.flatMap(([, q]) => q);
export type Fifty = { year: string; street: string; land: string; at: number; a: string[] };
export const NO_FIFTY: Fifty = { year: '', street: '', land: '', at: 0, a: Array(50).fill('') };
export const goodYear = (y: string) => /^(19|20)\d\d$/.test(y.trim()) && Number(y) <= 2015;
export const answered = (f: Fifty) => f.a.filter((x) => x.trim()).length;
const grouped = (f: Fifty, least: number) =>
  CHAPTERS.map(([name, q], c) => ({ name, got: q.map((ask, i) => ({ ask, said: f.a[c * 5 + i].trim() })).filter((x) => x.said) })).filter((x) => x.got.length >= least);
/** A chapter needs two answers. */
export const chapters = (f: Fifty) => grouped(f, 2);
export const bornQ = (f: Fifty) => `if you were born in ${clean(f.land)} in ${f.year.trim()}`;
export function readFifty(f: Fifty): Say {
  const n = answered(f);
  const c = chapters(f).length;
  if (!n) return S('wait', 'No answers yet', "Skip the ones that don't bring anything back.");
  if (c < 4) return S('wait', `${n} ${n === 1 ? 'answer' : 'answers'} so far`, `A chapter needs two answers, and a video needs about four chapters. **You've got ${c}.**`);
  return S('ok', `${c} chapters`, "That's enough to start one video. **The best answers are the ones only you'd know.**");
}
export const fiftyNotes = (f: Fifty) =>
  `Born: ${f.year.trim() || '?'}\nStreet: ${clean(f.street) || '?'}\n\n` +
  grouped(f, 1).map((x) => `${x.name.toUpperCase()}\n${x.got.map((g) => `- ${g.ask} ${g.said}`).join('\n')}`).join('\n\n');
export const fiftyPrompt = (f: Fifty) => `These are my own memories of growing up. I want to turn them into one long YouTube video called "${clean(f.land) ? bornQ(f).replace(/^i/, 'I') : `If you were born in [country] in ${f.year.trim()}`}".

Put them in an order that makes somebody want to keep watching. Use my chapters. Start with the memory that'll surprise people most. Keep it in my words, and talk to one person.

Ask me about anything that sounds wrong, and don't add memories I didn't give you. If a chapter's too thin, ask me one question about it.

MY MEMORIES
${fiftyNotes(f)}`;

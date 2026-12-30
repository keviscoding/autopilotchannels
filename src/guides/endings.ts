/** The "same ending" sheet: five videos on paper, repeats in the last column ringed, then a new ending for the next one. No React here.
 *  The rule behind it: YouTube Help 1311392, the same situation over and over with the same outcome can't be monetized. */
export type Row = { w: string; p: string; e: string };
export type Paper = { rows: Row[]; next: string };
export const NO_PAPER: Paper = { rows: Array.from({ length: 5 }, () => ({ w: '', p: '', e: '' })), next: '' };
export const HOUSE: Paper = {
  rows: [
    { w: 'A family', p: 'A noise', e: 'They run' },
    { w: 'A couple', p: 'A noise', e: 'They run away' },
    { w: 'A student', p: 'A noise', e: 'He runs' },
    { w: 'Two brothers', p: 'A noise', e: 'They escape' },
    { w: 'A nurse', p: 'A noise', e: 'She gets out' },
  ],
  next: '',
};

/** Ten ways to end it, each worked through on the made-up haunted house: same family, same house, same noise. */
export const ENDS: { way: string; house: string }[] = [
  { way: 'They find somebody', house: "They follow the noise. There's a door behind the wardrobe, and somebody's been living there." },
  { way: 'It was trying to help', house: "The knocking's always by the boiler. They get it checked, and it's been leaking gas." },
  { way: "It's one of them", house: "They set up a camera. It's the youngest, walking about in his sleep." },
  { way: 'Somebody lied to them', house: 'The man who sold it knew. He kept a key, and he comes back at night.' },
  { way: 'They stay', house: "They can't afford to move. So they give the noise the attic, and it goes quiet." },
  { way: 'Leaving makes no difference', house: "They sell it and move. First night in the new house, there's the noise." },
  { way: 'It wanted something', house: "It's always the same floorboard. There's a box of letters under it, so they post them." },
  { way: "They're the strange ones", house: "Nobody next door ever waves back. It's the family who died there." },
  { way: 'It costs them something', house: 'They get rid of the noise. Now the dog won\'t come inside.' },
  { way: 'They do it to someone else', house: 'They sell to another family, and never say a word about it.' },
];

const wordsOf = (s: string) => s.toLowerCase().replace(/[‘’]/g, "'").match(/[\p{L}\p{N}']+/gu) || [];
const full = (s: string) => /[\p{L}\p{N}]/u.test(s);
const tidy = (s: string) => s.trim().replace(/\s+/g, ' ');
// Words that only say who or where. Changing them doesn't change what happens.
const DULL = new Set("a an the and or of in on at to for from by with is are was were be it its it's this that there there's then so just all they them their he him his she her we us our i my you your who everyone everybody someone somebody one two three family couple man woman men women boy girl kid kids student students people person friend friends brothers sisters house home away up out back off".split(' '));
const root = (w: string) => w.replace(/'s$/, '').replace(/(?<=\w{3})(ing|ed|es|s)$/, '').replace(/(.)\1$/, '$1');
const bag = (s: string) => new Set(wordsOf(s).filter((w) => !DULL.has(w)).map(root));
/** The endings people write most, in the different words they use for them. */
const SAME: [string, RegExp][] = [
  ['leave', /\b(runs?|ran|running|escap\w+|flees?|fled|leaves?|leaving|(they|he|she|family|couple|everyone|and) left|left (the|that|it|town|for)|(gets?|got|moves?|moved|drives?|drove) (out|away|off))\b/],
  ['die', /\b(dies?|died|dying|dead|killed|gets? killed|kills? (them|him|her))\b/],
  ['dream', /\b(dream\w*|nightmare|w[oa]kes? up|woke up)\b/],
  ['win', /\b(wins?|won|winning|beats? (them|him|her|it))\b/],
  ['caught', /\b(caught|arrested|(goes|sent|went) to (jail|prison))\b/],
  ['saved', /\b(rescued|saved|surviv\w+)\b/],
  ['rich', /\b(rich|millionaires?)\b/],
];
const NOT = /\b(\w+n't|not|never|nobody|no one|instead of|without)\b(\W+\w+){0,2}$/;
/** What sort of ending it is, or '' when it goes on to do something of its own ("they run, but it follows them"). */
function sort(s: string) {
  const t = wordsOf(s).join(' ');
  if (/\b(but|until|except|only to|and then|then)\b(\W+\w+){2,}/.test(t)) return '';
  for (const [name, re] of SAME) {
    const m = re.exec(t);
    if (m && !NOT.test(t.slice(0, m.index).trim()) && bag(t).size <= 3) return name;
  }
  return '';
}
export function alikeEnds(a: string, b: string) {
  if (!full(a) || !full(b)) return false;
  if (wordsOf(a).join(' ') === wordsOf(b).join(' ')) return true;
  if (sort(a) && sort(a) === sort(b)) return true;
  if (NOT.test(wordsOf(a).join(' ')) !== NOT.test(wordsOf(b).join(' ')) || /n't|\b(not|never)\b/i.test(a) !== /n't|\b(not|never)\b/i.test(b)) return false;
  const x = bag(a); const y = bag(b); const n = Math.min(x.size, y.size); const big = Math.max(x.size, y.size);
  if (!n || (n === 1 && big > 1)) return false;
  const both = [...x].filter((w) => y.has(w)).length;
  return both / n >= 0.75 && both / big >= 0.5;
}

/** For each video, the first earlier-or-equal one with the same ending: [0,0,2,...]. A video that stands alone points at itself. */
export function groups(rows: Row[]) {
  const g: number[] = [];
  rows.forEach((r, i) => {
    const j = rows.findIndex((o, k) => k < i && alikeEnds(o.e, r.e));
    g.push(j >= 0 ? g[j] : i);
  });
  return g;
}
const BLUR = /^(it'?s |its |really |very |a )*(good|nice|bad|sad|happy|happily|funny|scary|normal|ok|okay|cool|idk|i don'?t know|nothing|the end|cliffhanger)( ending| end)?\W*$/i;
const NUM = ['', '', 'Two', 'Three', 'Four', 'All five'];

export type Read = { state: 'wait' | 'bad' | 'mind' | 'ok'; head: string; say: string; ring: number[]; keep: number };
export function readPaper(p: Paper): Read {
  const { rows } = p;
  const done = rows.filter((r) => full(r.e)).length;
  const g = groups(rows);
  const size = (i: number) => rows.filter((r, k) => full(r.e) && g[k] === g[i]).length;
  const ring = rows.map((_, i) => i).filter((i) => full(rows[i].e) && size(i) > 1);
  const keep = ring.length ? ring.reduce((a, b) => (size(b) > size(a) ? b : a)) : 0;
  const wait = (head: string, say: string): Read => ({ state: 'wait', head, say, ring, keep });
  if (!done) return wait('Start with the last box', '**How does each video end?** Skip the titles.');
  const blur = rows.findIndex((r) => full(r.e) && BLUR.test(r.e.trim()));
  if (blur >= 0) return wait(`Video ${blur + 1} needs a real ending`, `"${tidy(rows[blur].e)}" could be anything. **What's the last thing that happens?**`);
  if (done < 5) return wait(`${5 - done} to go`, ring.length ? "There's a repeat already. Finish the list first." : 'Look at your last five videos, in order.');
  const top = Math.max(...rows.map((_, i) => size(i)));
  if (top === 1) return { state: 'ok', head: 'Five different endings', say: "**We only look at the words.** So read the last boxes out loud, to somebody else. If they say \"isn't that the same one?\", believe them.", ring, keep };
  const mine = rows.filter((_, i) => g[i] === g[keep]);
  const how = mine.filter((r) => full(r.p));
  // three with the same thing going wrong AND the same ending is already "over and over"
  const samePlot = how.some((r) => how.filter((o) => alikeEnds(o.p, r.p)).length >= 3);
  if (top === 2) return { state: 'mind', head: 'Two end the same way', say: "**That's not the end of the world.** Just don't make a third. Change the next one.", ring, keep };
  if (how.length === mine.length && !samePlot) return { state: 'mind', head: `${NUM[top]} end the same way`, say: '**They do get there differently,** and that helps. But anybody who watches a few can guess your ending. Change the next one.', ring, keep };
  return { state: 'bad', head: `${NUM[top]} end the same way`, say: samePlot ? "**And the same thing goes wrong in them.** That's what YouTube's rule describes. Change the next one." : '**Fill in what goes wrong, too.** If that\'s the same as well, it\'s what YouTube\'s rule describes.', ring, keep };
}

export function readNext(p: Paper): { ok: boolean; say: string } {
  if (!full(p.next)) return { ok: false, say: 'Same start. **What happens this time instead?**' };
  if (BLUR.test(p.next.trim()) || wordsOf(p.next).length < 2) return { ok: false, say: "**Say what happens.** One line's enough." };
  const j = p.rows.findIndex((r) => alikeEnds(r.e, p.next));
  if (j >= 0) return { ok: false, say: `**That's how video ${j + 1} ends.** Try another one.` };
  return { ok: true, say: "**That's a different ending.** Now check the middle. Something new should happen on the way there, too." };
}

export const claudeText = (p: Paper) => `These are the last five videos on my channel.

${p.rows.map((r, i) => `${i + 1}. Who: ${tidy(r.w) || '(not filled in)'}. What goes wrong: ${tidy(r.p) || '(not filled in)'}. How it ends: ${tidy(r.e)}`).join('\n')}
${full(p.next) ? `\nThe next one ends like this: ${tidy(p.next)}\n` : ''}
1. Which of these are the same story with a new name on it? Be strict, and say why.
2. Give me ten endings I haven't used. Keep the same kind of characters and place. Something different has to happen on the way there, too.
3. Tell me which one you'd make next, and what I'd have to change in the middle of the story.

If my videos are about real events, don't make anything up. Give me a different part of the true story to end on.
Don't tell me this keeps me monetized. Nobody can promise that.`;

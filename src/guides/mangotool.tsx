import type { Block } from './types';
import { Rich } from './rich';
import { CopyBtn, useSaved } from './sheets';
import { clean, S, type Say } from './follow';
import { Go, Out, Pick } from './followtools';

/** MANGO: four boxes in, the same title at five levels out. */
type Five = { name: string; date: string; thing: string; num: string; src: string; got: '' | 'yes' | 'no' };
const NONE: Five = { name: '', date: '', thing: '', num: '', src: '', got: '' };
const cap = (t: string) => t.charAt(0).toUpperCase() + t.slice(1);
const SMALL = new Set(['the', 'and', 'for', 'with', 'from', 'that', 'this', 'war', 'was', 'its', 'how', 'why', 'who', 'what', 'into', 'over', 'most', 'have', 'has']);
const words = (t: string) => clean(t).toLowerCase().split(/[^a-z0-9']+/).filter((w) => w.length > 2 && !SMALL.has(w));
export const levels = (f: Five) => {
  const name = clean(f.name); const thing = clean(f.thing).replace(/^why\s+/i, '').replace(/[.?!]+$/, ''); const num = clean(f.num).replace(/[.?!]+$/, '');
  return [cap(name), name && clean(f.date) && `${cap(name)}, ${clean(f.date)}`, cap(thing), thing && num && `${cap(thing)} ${num}`, thing && `Why ${thing}${num ? ` ${num}` : ''}`];
};
export function readTitle(f: Five): Say {
  if (!clean(f.name)) return S('wait', "What's it about?", "Just the name. It's meant to be boring.");
  if (!clean(f.thing)) return S('wait', 'Now the strange bit', "What would you tell a friend about it? **Leave the name out.**");
  const same = words(f.name).filter((w) => words(f.thing).includes(w));
  if (words(f.name).length && same.length === words(f.name).length) return S('mind', "The name's still in there", "Say it so somebody who's never heard of it would get it.");
  if (!clean(f.num)) return S('wait', 'Finish the sentence', 'With a number if there is one. "Lasted 38 minutes."');
  if (!clean(f.src)) return S('bad', 'Where did you read that?', "**If you can't say, don't use it.** Go and find it first.");
  const last = levels(f)[4];
  if (last.length > 60) return S('mind', `It's a bit long: ${last.length} letters`, 'Try to get it under 60. Cut any word that isn\'t doing anything.');
  if (!f.got) return S('wait', 'Read it to somebody', "Then ask them what they think it's about.");
  if (f.got === 'no') return S('bad', "They didn't get it", "**Change the strange bit, not the number.** Use a word they'd use.");
  return S('ok', "That's your title", /\d/.test(f.num) || /\d/.test(f.thing) ? 'Now search it. **If somebody\'s just made it, change the subject.**' : "There's no number, and that's fine if it's still strange. **Now search it.**");
}
const NAMES = ['Just the name', 'Add the date', 'The strangest true thing', 'Add the number', 'Ask why'];
export function FiveLevels({ b }: { b: Extract<Block, { type: 'fivelevels' }> }) {
  const [f, save] = useSaved<Five>('gd-mango', NONE, (x) => !!x && typeof x === 'object' && Object.keys(NONE).every((k) => typeof (x as Record<string, unknown>)[k] === 'string'));
  const put = (p: Partial<Five>) => save({ ...f, ...p, ...('got' in p ? {} : { got: '' as const }) });
  const e = b.example;
  const typed = Object.values(f).some((x) => clean(x));
  const L = typed ? levels(f) : levels({ ...NONE, ...e });
  const box = (k: 'name' | 'date' | 'thing' | 'num' | 'src', l: string, ph: string) => (
    <label><span>{l}</span><input type="text" maxLength={k === 'src' ? 200 : 90} value={f[k]} placeholder={ph} onChange={(x) => put({ [k]: x.target.value })} /></label>
  );
  return (
    <div className="gd-end gd-mango">
      <b className="gd-end__title">{b.title}</b>
      {box('name', "What's it called?", `like: ${e.name}`)}
      {box('date', 'When? You can skip this', `like: ${e.date}`)}
      {box('thing', 'The strangest true thing, without the name', `like: ${e.thing}`)}
      {box('num', 'Finish the sentence, with a number', `like: ${e.num}`)}
      {box('src', 'Where did you read it?', e.where)}
      <ol className={`gd-mango__levels${typed ? '' : ' is-example'}`} aria-label={typed ? 'Your title, five ways' : 'An example'}>
        {NAMES.map((n, i) => (
          <li key={n} className={i === 4 && L[4] ? 'is-top' : undefined}><small>{i + 1}. {n}</small><b>{L[i] || '...'}</b></li>
        ))}
      </ol>
      {typed && clean(f.thing) && clean(f.num) && clean(f.src) && (
        <Pick ask="Did they know what it's about?" v={f.got} opts={[['yes', 'Yes'], ['no', 'Not really']]} onPick={(got) => put({ got })} />
      )}
      <Out r={readTitle(f)} />
      <div className="gd-end__foot">
        {typed && L[4] && <Go rel q={L[4]} label="Search it, this month" />}
        {typed && L[4] && <CopyBtn label="Copy all five" text={() => `${NAMES.map((n, i) => `${n}: ${L[i] || '-'}`).join('\n')}\n\nWhere I read it: ${clean(f.src) || '?'}`} />}
        {typed && <button type="button" onClick={() => save(NONE)}>Start again</button>}
      </div>
      {b.note && <p className="gd-end__note"><Rich text={b.note} /></p>}
    </div>
  );
}

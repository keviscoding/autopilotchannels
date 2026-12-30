import type { Block } from './types';
import { Rich } from './rich';
import { CopyBtn, useSaved } from './sheets';
import { clean, monthRel, S, type Say } from './follow';
import { Go, Out, Pick } from './followtools';

/** POSTCARD: one old job, five first titles, one search, what came up, and who they'll ask. */
type Old = { job: string; when: string; pick: string; found: '' | 'small' | 'low' | 'big' | 'none'; who: string };
const NO_OLD: Old = { job: '', when: '1970s', pick: '', found: '', who: '' };
const WHEN = ['1950s', '1960s', '1970s', '1980s'];
export const jobOf = (t: string) => clean(t).replace(/^(a|an|the|my)\s+/i, '').replace(/[.!?,]+$/, '');
const caps = (t: string) => t.replace(/(^|[\s-])(\p{Ll})/gu, (_, a, b) => a + b.toUpperCase());
/** "postman" typed for "postmen": the titles need more than one. */
export const justOne = (t: string) => !!jobOf(t) && !/(s|men|people|women|folk)$/i.test(jobOf(t));
export const OLD: { title: (x: string, d: string) => string; q: (x: string, d: string) => string }[] = [
  { title: (x, d) => `20 Things ${d} ${x} Never Told the Boss`, q: (x, d) => `${d} ${x}` },
  { title: (x, d) => `A Whole Day With ${d} ${x}, Hour by Hour`, q: (x, d) => `day in the life ${d} ${x}` },
  { title: (x) => `What Happened to All the ${x}?`, q: (x) => `what happened to ${x}` },
  { title: (x, d) => `15 Things ${x} Used in the ${d} That You Won't Recognize`, q: (x, d) => `old tools ${x} used ${d}` },
  { title: (x, d) => `10 Rules ${x} Had to Follow in the ${d}`, q: (x, d) => `rules for ${d} ${x}` },
];
const made = (o: Old, i: number) => ({ title: OLD[i].title(caps(jobOf(o.job)), o.when), q: OLD[i].q(jobOf(o.job).toLowerCase(), o.when) });
export function readOld(o: Old): Say {
  if (o.found === 'small') return S('ok', 'People want that job', "**So don't make the same video.** Read that channel's titles, and pick a part of the job it hasn't done.");
  if (o.found === 'low') return S('mind', "That's normal", "Most videos like this stay small. **Try the other four searches.** If they're all small, try another job.");
  if (o.found === 'big') return S('mind', 'Keep scrolling', 'Big channels get views on nearly anything. **You want a small one that did well.**');
  if (o.found === 'none') return S('mind', "You didn't find one", "You could be early, or people might not be looking for it. **Search another word for the same job first.** Like postman, mailman, mail carrier.");
  return S('wait', 'Search it before you make it', "It only shows this month. Look for a small channel that's done well.");
}
export const oldNotes = (o: Old) => {
  const t = o.pick === '' ? null : made(o, Number(o.pick));
  return [`THE JOB: ${jobOf(o.job)}, ${o.when}`, t && `FIRST TITLE: ${t.title}`, t && `SEARCH: ${monthRel(t.q)}`, o.found && `THIS MONTH: ${readOld(o).head}`, clean(o.who) && `I'M ASKING: ${clean(o.who)}`].filter(Boolean).join('\n');
};
export function OldJob({ b }: { b: Extract<Block, { type: 'oldjob' }> }) {
  const [o, save] = useSaved<Old>('gd-oldjob', NO_OLD, (x) => {
    const v = x as Old;
    return !!v && ['job', 'when', 'pick', 'found', 'who'].every((k) => typeof (v as Record<string, unknown>)[k] === 'string') && WHEN.includes(v.when) && ['', '0', '1', '2', '3', '4'].includes(v.pick);
  });
  const t = jobOf(o.job) && o.pick !== '' ? made(o, Number(o.pick)) : null;
  return (
    <div className="gd-end gd-oldjob">
      <b className="gd-end__title">{b.title}</b>
      <label><span>One old job</span><input type="text" maxLength={40} value={o.job} placeholder="like: postmen" onChange={(e) => save({ ...o, job: e.target.value, found: '' })} /></label>
      {justOne(o.job) && <p className="gd-end__note">Is that just one person? Write it like "postmen", so the titles read right.</p>}
      <Pick ask="When?" v={o.when} opts={WHEN.map((w): [string, string] => [w, w])} onPick={(when) => save({ ...o, when, found: '' })} />
      {jobOf(o.job) && (
        <ol className="gd-ends gd-oldjob__list">
          {OLD.map((_, i) => {
            const m = made(o, i);
            return <li key={i}><i>{i + 1}</i><b>{m.title}</b><div><Go rel q={m.q} label={`Search "${m.q}"`} /></div></li>;
          })}
        </ol>
      )}
      {jobOf(o.job) && <Pick ask="Which one's first?" v={o.pick} opts={OLD.map((_, i): [string, string] => [String(i), `Title ${i + 1}`])} onPick={(pick) => save({ ...o, pick, found: '' })} />}
      {t && (
        <>
          <Pick ask="What came up this month?" v={o.found} opts={[['small', 'A small channel did well'], ['low', 'A few, hardly any views'], ['big', 'Only big channels'], ['none', 'Nothing like it']]} onPick={(found) => save({ ...o, found })} />
          <Out r={readOld(o)} />
          <label><span>Who did this job? Who'll you ask?</span><input type="text" maxLength={80} value={o.who} placeholder="like: Uncle Ray, on Monday" onChange={(e) => save({ ...o, who: e.target.value })} /></label>
        </>
      )}
      <div className="gd-end__foot">
        {t && <CopyBtn label="Copy it" text={() => oldNotes(o)} />}
        {o.job && <button type="button" onClick={() => save(NO_OLD)}>Start again</button>}
      </div>
      {b.note && <p className="gd-end__note"><Rich text={b.note} /></p>}
    </div>
  );
}

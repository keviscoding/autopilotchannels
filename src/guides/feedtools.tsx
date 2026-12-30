/** SAILOR and RAILROAD tools. Rules and words live in feed.ts; they share the paper look of the same-ending sheet. */
import type { Block } from './types';
import { Rich } from './rich';
import { CopyBtn, useSaved } from './sheets';
import { fiveNotes, keepNotes, keepSearch, NO_FIVE, NO_KEEP, NO_SMALL, readClick, readCopies, readFive, readKeep, readSmall, readTwo, searchUrl, type Keep, type Small, type Subject } from './feed';

const texts = (x: unknown, keys: string[]) => !!x && keys.every((k) => typeof (x as Record<string, unknown>)[k] === 'string');
const Out = ({ r }: { r: { state: string; head: string; say: string } }) => (
  <div className={`gd-end__out is-${r.state}`} aria-live="polite">
    {r.head && <strong>{r.head}</strong>}
    {r.say && <p><Rich text={r.say} /></p>}
  </div>
);
type Two = { c: Small[]; why: string };
const NO_TWO: Two = { c: [NO_SMALL, NO_SMALL], why: '' };
const isTwo = (x: unknown) => {
  const t = x as Two;
  return !!t && typeof t.why === 'string' && Array.isArray(t.c) && t.c.length === 2 && t.c.every((s) => texts(s, Object.keys(NO_SMALL)) && ['', 'new', 'mid', 'old'].includes(s.when));
};

export function TwoSmall({ b }: { b: Extract<Block, { type: 'twosmall' }> }) {
  const [p, save] = useSaved<Two>(`gd-two-${b.id}`, NO_TWO, isTwo);
  const put = (i: number, k: keyof Small, v: string) => save({ ...p, c: p.c.map((x, j) => (j === i ? { ...x, [k]: v } : x)) });
  const all = readTwo(p.c);
  const why = readClick(p.why);
  return (
    <div className="gd-end gd-two">
      <b className="gd-end__title">{b.title}</b>
      {p.c.map((c, i) => {
        const r = readSmall(c);
        return (
          <fieldset key={i} className="gd-two__c">
            <legend>Channel {i + 1}</legend>
            <label className="gd-two__w"><span>Name</span><input type="text" maxLength={60} value={c.name} placeholder={b.example.c[i].name} onChange={(e) => put(i, 'name', e.target.value)} /></label>
            <label><span>Videos</span><input type="text" inputMode="numeric" maxLength={9} value={c.vids} placeholder={b.example.c[i].vids} onChange={(e) => put(i, 'vids', e.target.value)} /></label>
            <label><span>Subscribers</span><input type="text" maxLength={12} value={c.subs} placeholder={b.example.c[i].subs} onChange={(e) => put(i, 'subs', e.target.value)} /></label>
            <label><span>Views on the biggest</span><input type="text" maxLength={14} value={c.best} placeholder={b.example.c[i].best} onChange={(e) => put(i, 'best', e.target.value)} /></label>
            <label><span>How long ago</span>
              <select value={c.when} onChange={(e) => put(i, 'when', e.target.value)}>
                <option value="">Pick one</option><option value="new">Under a month</option><option value="mid">1 to 3 months</option><option value="old">Longer</option>
              </select>
            </label>
            {r.head && <p className={`gd-two__say is-${r.state}`} aria-live="polite"><b>{r.head}{r.head.endsWith('?') ? '' : '.'}</b> <Rich text={r.say} /></p>}
          </fieldset>
        );
      })}
      <Out r={all} />
      {all.state === 'ok' && (
        <div className="gd-end__next">
          <b>What are they clicking on?</b>
          <label><span>In one line</span><input type="text" maxLength={120} value={p.why} placeholder={b.example.why} onChange={(e) => save({ ...p, why: e.target.value })} /></label>
          <p className={`gd-end__say${why.state === 'ok' ? ' is-ok' : ''}`} aria-live="polite"><Rich text={why.say} /></p>
        </div>
      )}
      <div className="gd-end__foot">
        <button type="button" onClick={() => save(b.example)}>Show me the two from the reel</button>
        <button type="button" onClick={() => save(NO_TWO)}>Clear</button>
      </div>
      {b.note && <p className="gd-end__note"><Rich text={b.note} /></p>}
    </div>
  );
}

const isFive = (x: unknown) => Array.isArray(x) && x.length === 5 && x.every((r) => texts(r, ['s', 'n']));
export function FiveSubjects({ b }: { b: Extract<Block, { type: 'fivesubjects' }> }) {
  const [rows, save] = useSaved<Subject[]>('gd-five-subjects', NO_FIVE, isFive);
  const put = (i: number, k: keyof Subject, v: string) => save(rows.map((x, j) => (j === i ? { ...x, [k]: v } : x)));
  const r = readFive(rows);
  return (
    <div className="gd-end gd-subj">
      <b className="gd-end__title">{b.title}</b>
      <ol className="gd-end__rows">
        {rows.map((x, i) => (
          <li key={i} className={r.pick.includes(i) ? 'is-pick' : ''}>
            <i aria-hidden="true">{i + 1}</i>
            <label className="gd-subj__s"><span>Subject</span><input type="text" maxLength={90} value={x.s} placeholder={i ? '' : b.example[0].s} onChange={(e) => put(i, 's', e.target.value)} /></label>
            {x.s.trim() ? <a className="gd-subj__go" href={searchUrl(x.s)} target="_blank" rel="noreferrer" aria-label={`Search YouTube for ${x.s}`}>Search it</a> : <span className="gd-subj__go is-off">Search it</span>}
            <label className="gd-subj__n"><span>Out of 10</span><input type="text" inputMode="numeric" maxLength={2} value={x.n} onChange={(e) => put(i, 'n', e.target.value)} /></label>
          </li>
        ))}
      </ol>
      <Out r={r} />
      <div className="gd-end__foot">
        {r.pick.length > 0 && <CopyBtn label="Copy for my notes" text={() => fiveNotes(rows)} />}
        <button type="button" onClick={() => save(b.example)}>Show me our five</button>
        <button type="button" onClick={() => save(NO_FIVE)}>Clear</button>
      </div>
      {b.note && <p className="gd-end__note"><Rich text={b.note} /></p>}
    </div>
  );
}

export function KeepChange({ b }: { b: Extract<Block, { type: 'keepchange' }> }) {
  const [k, save] = useSaved<Keep>('gd-keepchange', NO_KEEP, (x) => texts(x, Object.keys(NO_KEEP)));
  const put = (f: keyof Keep) => (e: { target: { value: string } }) => save({ ...k, [f]: e.target.value });
  const c = readCopies(k);
  const r = readKeep(k);
  const both = !!k.keep.trim() && !!k.story.trim();
  return (
    <div className="gd-end gd-keep">
      <b className="gd-end__title">{b.title}</b>
      <label><span>How many others make this kind of video?</span><input type="text" inputMode="numeric" maxLength={4} value={k.copies} placeholder={b.example.copies} onChange={put('copies')} /></label>
      {c.say && <p className={`gd-two__say is-${c.state}`} aria-live="polite"><Rich text={c.say} /></p>}
      <label><span>What I keep</span><input type="text" maxLength={80} value={k.keep} placeholder={b.example.keep} onChange={put('keep')} /></label>
      <label><span>What I change</span><input type="text" maxLength={90} value={k.story} placeholder={b.example.story} onChange={put('story')} /></label>
      <div className="gd-keep__two">
        {both ? <a className="gd-subj__go" href={searchUrl(keepSearch(k))} target="_blank" rel="noreferrer" aria-label={`Search YouTube for ${keepSearch(k)}`}>Search the two together</a> : <span className="gd-subj__go is-off">Search the two together</span>}
        <label><span>Out of 10</span><input type="text" inputMode="numeric" maxLength={2} value={k.found} onChange={put('found')} /></label>
      </div>
      <label><span>My title</span><textarea rows={2} maxLength={120} value={k.title} placeholder={b.example.title} onChange={put('title')} /></label>
      <Out r={r} />
      <div className="gd-end__foot">
        {r.state === 'ok' && <CopyBtn label="Copy for my notes" text={() => keepNotes(k)} />}
        <button type="button" onClick={() => save(b.example)}>Show me the train</button>
        <button type="button" onClick={() => save(NO_KEEP)}>Clear</button>
      </div>
      {b.note && <p className="gd-end__note"><Rich text={b.note} /></p>}
    </div>
  );
}

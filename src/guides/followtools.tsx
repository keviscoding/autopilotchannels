import type { Block } from './types';
import { Rich } from './rich';
import { CopyBtn, useSaved } from './sheets';
import { clean, findNotes, napDm, napDone, napNotes, napTitles, readNap, readAllSix, readSix, sixRows, fiveRows, kettleNotes, monthRel, monthUrl, NO_FIND, NO_FIVE5, NO_KETTLE, NO_NAP, NO_OWN, NO_SIX, oneOnly, ownNotes, readFind, readFive5, readFound, readKettle, readRow, shape, SHAPES, thing, type Find, type Five, type Kettle, type Nap, type Own, type Say, type Six } from './follow';

const texts = (x: unknown, keys: string[]) => !!x && typeof x === 'object' && keys.every((k) => typeof (x as Record<string, unknown>)[k] === 'string');
export const Out = ({ r }: { r: Say }) => (
  <div className={`gd-end__out is-${r.state}`} aria-live="polite"><strong>{r.head}</strong>{r.say && <p><Rich text={r.say} /></p>}</div>
);
export const Go = ({ q, label = 'Search YouTube', rel }: { q: string; label?: string; rel?: boolean }) => (
  <a className="gd-go" href={rel ? monthRel(q) : monthUrl(q)} target="_blank" rel="noopener noreferrer">{label}</a>
);
export function Pick<T extends string>({ ask, v, opts, onPick }: { ask: string; v: T | ''; opts: [T, string][]; onPick: (x: T) => void }) {
  return (
    <div className="gd-pick" role="group" aria-label={ask}>
      <b>{ask}</b>
      <div>{opts.map(([k, l]) => <button key={k} type="button" aria-pressed={v === k} className={v === k ? 'is-on' : undefined} onClick={() => onPick(k)}>{l}</button>)}</div>
    </div>
  );
}

/** TURBO: one thing people own, five titles, one search, what came up. */
export function OwnTitles({ b }: { b: Extract<Block, { type: 'owntitles' }> }) {
  const [o, save] = useSaved<Own>('gd-owntitles', NO_OWN, (x) => texts(x, ['x', 'pick', 'found', 'miss']) && ['', '0', '1', '2', '3', '4'].includes((x as Own).pick));
  const x = thing(o.x);
  const t = x && o.pick !== '' ? shape(Number(o.pick), o.x) : null;
  return (
    <div className="gd-end gd-own">
      <b className="gd-end__title">{b.title}</b>
      <label><span>Something people already own</span><input type="text" maxLength={40} value={o.x} placeholder="like: fridges" onChange={(e) => save({ ...NO_OWN, x: e.target.value })} /></label>
      {oneOnly(o.x) && <p className="gd-end__note">Is that just one? Write it like "fridges", so the titles read right.</p>}
      {x && (
        <div className="gd-pick gd-pick--col" role="group" aria-label="Pick a title">
          <b>Pick a title</b>
          <div>{SHAPES.map((_, i) => <button key={i} type="button" aria-pressed={o.pick === String(i)} className={o.pick === String(i) ? 'is-on' : undefined} onClick={() => save({ ...o, pick: String(i), found: '' })}>{shape(i, o.x).title}</button>)}</div>
        </div>
      )}
      {t && (
        <>
          {t.bad && <p className="gd-end__idea"><b>This one says a product is bad.</b> You need a real test that found that, and you need to show it in the video. Can't find one? Pick another title.</p>}
          <Go q={t.q} label={`Search "${t.q}"`} />
          <Pick ask="What came up this month?" v={o.found} opts={[['small', 'A small channel did well'], ['big', 'Only big channels'], ['none', 'Nothing got views']]} onPick={(found) => save({ ...o, found })} />
          <Out r={readFound(o)} />
          {o.found === 'small' && <label><span>The one they missed</span><input type="text" maxLength={120} value={o.miss} placeholder="like: 10 Pillows That Go Flat First" onChange={(e) => save({ ...o, miss: e.target.value })} /></label>}
        </>
      )}
      <div className="gd-end__foot">
        {t && <CopyBtn label="Copy it" text={() => ownNotes(o)} />}
        {(o.x || o.pick) && <button type="button" onClick={() => save(NO_OWN)}>Start again</button>}
      </div>
      {b.note && <p className="gd-end__note"><Rich text={b.note} /></p>}
    </div>
  );
}

/** Finished titles or questions, each with its own search. `flag` = the short line under one that needs proof. */
export function GoList({ b }: { b: Extract<Block, { type: 'golist' }> }) {
  return (
    <ol className="gd-ends gd-golist">
      {b.items.map((i, n) => (
        <li key={i.title}><i>{n + 1}</i><b>{i.title}</b><div>{i.text && <p><Rich text={i.text} /></p>}{i.flag && <p className="gd-golist__flag">{i.flag}</p>}<Go q={clean(i.q)} label={b.button} rel={b.rel} /></div></li>
      ))}
    </ol>
  );
}

/** CROCODILE: tap the niche you were going to start, get the swap, then write the real thing you could go and find. */
export function SwapPick({ b }: { b: Extract<Block, { type: 'swappick' }> }) {
  const [f, save] = useSaved<Find>('gd-swappick', NO_FIND, (x) => texts(x, ['pick', 'own', 'what', 'got']) && ((x as Find).pick === '' || (x as Find).pick === 'own' || !!b.swaps[Number((x as Find).pick)]));
  const s = f.pick === '' || f.pick === 'own' ? null : b.swaps[Number(f.pick)];
  const r = readFind(f);
  return (
    <div className="gd-end gd-swap">
      <b className="gd-end__title">{b.title}</b>
      <Pick ask="What were you going to start?" v={f.pick} opts={[...b.swaps.map((x, i): [string, string] => [String(i), x.not]), ['own', 'Something else']]} onPick={(pick) => save({ ...f, pick })} />
      {f.pick === 'own' && <label><span>What is it?</span><input type="text" maxLength={80} value={f.own} placeholder="like: old ship videos" onChange={(e) => save({ ...f, own: e.target.value })} /></label>}
      {f.pick === 'own' && <p className="gd-end__idea">Then ask yourself this. <b>What's in it that only you went and found?</b> If it's nothing, that's what to change.</p>}
      {s && (
        <div className="gd-end__next">
          <b>{s.make}</b>
          <p>{s.like}</p>
          <p className="gd-end__say"><b>YouTube's page:</b> {s.line}</p>
          <p className="gd-end__say"><b>Where to look:</b> {s.look}</p>
        </div>
      )}
      {f.pick !== '' && (
        <>
          <label><span>The real thing I could go and find</span><textarea rows={2} maxLength={200} value={f.what} placeholder="like: the letter he wrote the week before it closed" onChange={(e) => save({ ...f, what: e.target.value })} /></label>
          <Pick ask="Have you got it?" v={f.got} opts={[['yes', "Yes, I've found it"], ['know', 'I know where to look'], ['no', 'No idea']]} onPick={(got) => save({ ...f, got })} />
          <Out r={r} />
        </>
      )}
      <div className="gd-end__foot">
        {r.state !== 'wait' && f.pick !== '' && <CopyBtn label="Copy it" text={() => findNotes(f, b.swaps)} />}
        {f.pick !== '' && <button type="button" onClick={() => save(NO_FIND)}>Start again</button>}
      </div>
      {b.note && <p className="gd-end__note"><Rich text={b.note} /></p>}
    </div>
  );
}

/** KETTLE: three questions, one search each, the small channel it turned up, then the bigger question. */
export function KettleSheet({ b }: { b: Extract<Block, { type: 'kettle' }> }) {
  const [k, save] = useSaved<Kettle>('gd-kettle', NO_KETTLE, (x) => texts(x, ['job', 'hit', 'chan', 'subs', 'best', 'big', 'ten']) && Array.isArray((x as Kettle).q) && (x as Kettle).q.length === 3 && (x as Kettle).q.every((t) => typeof t === 'string'));
  const put = (p: Partial<Kettle>) => save({ ...k, ...p });
  const all = k.q.every((x) => clean(x));
  const found = k.hit !== '' && k.hit !== 'none';
  const r = readKettle(k);
  return (
    <div className="gd-end gd-kettle">
      <b className="gd-end__title">{b.title}</b>
      <label><span>My job</span><input type="text" maxLength={40} value={k.job} placeholder="like: nurse" onChange={(e) => put({ job: e.target.value })} /></label>
      {k.q.map((x, i) => (
        <div key={i}>
          <label className="gd-kettle__q"><span>Question {i + 1}</span><input type="text" maxLength={100} value={x} placeholder={b.example[i]} onChange={(e) => put({ q: k.q.map((y, j) => (j === i ? e.target.value : y)) })} /></label>
          {clean(x) && <Go rel q={x} label="Search this month" />}
        </div>
      ))}
      {all && <Pick ask="Which one had a small channel with a big video?" v={k.hit} opts={[['0', 'Question 1'], ['1', 'Question 2'], ['2', 'Question 3'], ['none', 'None of them']]} onPick={(hit) => put({ hit })} />}
      {all && found && (
        <>
          <label><span>The channel</span><input type="text" maxLength={60} value={k.chan} placeholder="like: Hidden Host" onChange={(e) => put({ chan: e.target.value })} /></label>
          <div className="gd-two2">
            <label><span>Subscribers</span><input type="text" maxLength={12} value={k.subs} placeholder="318" onChange={(e) => put({ subs: e.target.value })} /></label>
            <label><span>Views on its best</span><input type="text" maxLength={12} value={k.best} placeholder="164K" onChange={(e) => put({ best: e.target.value })} /></label>
          </div>
          <label><span>The bigger question</span><textarea rows={2} maxLength={160} value={k.big} placeholder="like: What's living inside you?" onChange={(e) => put({ big: e.target.value })} /></label>
          {clean(k.big) && <Pick ask="Could you get ten videos out of it?" v={k.ten} opts={[['yes', 'Yes, easily'], ['no', 'Not really']]} onPick={(ten) => put({ ten })} />}
        </>
      )}
      <Out r={r} />
      <div className="gd-end__foot">
        {all && <CopyBtn label="Copy it" text={() => kettleNotes(k)} />}
        <button type="button" onClick={() => save(NO_KETTLE)}>Start again</button>
      </div>
      {b.note && <p className="gd-end__note"><Rich text={b.note} /></p>}
    </div>
  );
}

/** STOPWATCH: five niches, one row each. The boxes open up as they get further. */
export function FiveRows({ b }: { b: Extract<Block, { type: 'fiverows' }> }) {
  const none = [0, 1, 2, 3, 4].map(() => NO_FIVE5);
  const [p, save] = useSaved<Five[]>('gd-fiverows', none, (x) => Array.isArray(x) && x.length === 5 && x.every((f) => texts(f, ['niche', 'after', 'q', 'chan', 'views', 'when'])));
  const put = (i: number, o: Partial<Five>) => save(p.map((f, j) => (j === i ? { ...f, ...o } : f)));
  const all = readFive5(p);
  return (
    <div className="gd-end gd-five5">
      <b className="gd-end__title">{b.title}</b>
      {p.map((f, i) => {
        const r = readRow(f);
        return (
          <fieldset key={i} className="gd-row5">
            <legend>Niche {i + 1}</legend>
            <label><span>What is it?</span><input type="text" maxLength={80} value={f.niche} placeholder={b.example[i]} onChange={(e) => put(i, { niche: e.target.value })} /></label>
            {clean(f.niche) && <Pick ask="Could you make it after work?" v={f.after} opts={[['yes', 'Yes'], ['no', 'No']]} onPick={(after) => put(i, { after })} />}
            {clean(f.niche) && f.after === 'yes' && (
              <>
                <label><span>One small question from it</span><input type="text" maxLength={100} value={f.q} placeholder="like: how can restaurants afford unlimited food" onChange={(e) => put(i, { q: e.target.value })} /></label>
                {clean(f.q) && <Go q={f.q} label="Search this month, most views first" />}
                <label><span>The small channel I found</span><input type="text" maxLength={60} value={f.chan} placeholder="under 10,000 subscribers" onChange={(e) => put(i, { chan: e.target.value })} /></label>
                <label><span>Views on that video</span><input type="text" maxLength={12} value={f.views} placeholder="161K" onChange={(e) => put(i, { views: e.target.value })} /></label>
                <Pick ask="When did it go up?" v={f.when} opts={[['new', 'This month'], ['mid', '1 to 2 months'], ['old', 'Longer']]} onPick={(when) => put(i, { when })} />
              </>
            )}
            {r.head && <p className={`gd-row5__say is-${r.state}`} aria-live="polite"><b>{r.head}{/\?$/.test(r.head) ? '' : '.'}</b> {r.say}</p>}
          </fieldset>
        );
      })}
      <Out r={all} />
      <div className="gd-end__foot">
        {p.some((f) => clean(f.niche)) && <CopyBtn label="Copy all five" text={() => fiveRows(p)} />}
        <button type="button" onClick={() => save(none)}>Start again</button>
      </div>
      {b.note && <p className="gd-end__note"><Rich text={b.note} /></p>}
    </div>
  );
}

/** KITTEN: the three biggest and the three newest videos, each with the same three questions. */
export function SixVideos({ b }: { b: Extract<Block, { type: 'sixvideos' }> }) {
  const none = [0, 1, 2, 3, 4, 5].map(() => NO_SIX);
  const [p, save] = useSaved<Six[]>('gd-sixvideos', none, (x) => Array.isArray(x) && x.length === 6 && x.every((v) => texts(v, ['t', 'same', 'mine', 'told'])));
  const put = (i: number, o: Partial<Six>) => save(p.map((v, j) => (j === i ? { ...v, ...o } : v)));
  return (
    <div className="gd-end gd-six">
      <b className="gd-end__title">{b.title}</b>
      {p.map((v, i) => {
        const r = readSix(v);
        return (
          <fieldset key={i} className="gd-row5">
            <legend>{i < 3 ? 'Biggest' : 'Newest'} {(i % 3) + 1}</legend>
            <label><span>Which video is it?</span><input type="text" maxLength={100} value={v.t} placeholder="the title, or just a few words" onChange={(e) => put(i, { t: e.target.value })} /></label>
            {clean(v.t) && (
              <>
                <Pick ask="Is it the same thing happening again?" v={v.same} opts={[['yes', 'Yes'], ['no', 'No']]} onPick={(same) => put(i, { same })} />
                <Pick ask="Are the clips yours?" v={v.mine} opts={[['yes', 'Yes'], ['no', 'No']]} onPick={(mine) => put(i, { mine })} />
                <Pick ask="Is somebody telling a story?" v={v.told} opts={[['yes', 'Yes'], ['no', 'No']]} onPick={(told) => put(i, { told })} />
              </>
            )}
            {r.head && <p className={`gd-row5__say is-${r.state}`} aria-live="polite"><b>{r.head}.</b> {r.say}</p>}
          </fieldset>
        );
      })}
      <Out r={readAllSix(p)} />
      <div className="gd-end__foot">
        {p.some((v) => clean(v.t)) && <CopyBtn label="Copy my list" text={() => sixRows(p)} />}
        <button type="button" onClick={() => save(none)}>Start again</button>
      </div>
      {b.note && <p className="gd-end__note"><Rich text={b.note} /></p>}
    </div>
  );
}

/** NAPKIN: the one sheet. No mention of a call until all three parts are done. */
export function NapkinSheet({ b }: { b: Extract<Block, { type: 'napkin' }> }) {
  const [n, save] = useSaved<Nap>('gd-napkin', NO_NAP, (x) => texts(x, ['chan', 'link', 'subs', 'best', 'rec']) && Array.isArray((x as Nap).t) && (x as Nap).t.length === 10 && (x as Nap).t.every((v) => typeof v === 'string'));
  const done = napDone(n);
  const head = (i: number, title: string) => <b className={`gd-nap__h${done[i] ? ' is-done' : ''}`}><i>{done[i] ? '✓' : i + 1}</i>{title}</b>;
  const box = (k: 'chan' | 'link' | 'subs' | 'best', label: string, ph: string, max: number) => (
    <label><span>{label}</span><input type="text" inputMode={k === 'link' ? 'url' : undefined} maxLength={max} value={n[k]} placeholder={ph} onChange={(e) => save({ ...n, [k]: e.target.value })} /></label>
  );
  return (
    <div className="gd-end gd-nap">
      <b className="gd-end__title">{b.title}</b>
      {head(0, 'One channel')}
      {box('chan', 'Its name', 'like: Break Theory', 60)}
      {box('link', 'Its link', 'youtube.com/@...', 200)}
      {box('subs', 'Subscribers', 'like: 1,730', 12)}
      {box('best', 'Its biggest video, and the views', 'like: How Pool Balls Are Made, 127K', 140)}
      {head(1, "Ten videos it hasn't made")}
      {n.t.map((t, i) => (
        <div key={i} className="gd-nap__t">
          <label><span>Title {i + 1}</span><input type="text" maxLength={100} value={t} placeholder={i === 0 ? "like: How a Dartboard Is Made" : ''} onChange={(e) => save({ ...n, t: n.t.map((x, j) => (j === i ? e.target.value : x)) })} /></label>
          {clean(t) && <Go q={clean(t)} label="Has somebody made it this month?" rel />}
        </div>
      ))}
      {head(2, 'One minute')}
      <label className="gd-nap__tick"><input type="checkbox" checked={n.rec === 'yes'} onChange={(e) => save({ ...n, rec: e.target.checked ? 'yes' : '' })} /><span>I recorded a minute</span></label>
      <Out r={readNap(n)} />
      {done.every(Boolean) && (
        <div className="gd-nap__dm">
          <p>Want one with us? <b>Message {b.dm.handle} on Instagram.</b> Send this:</p>
          <blockquote>{napDm(n)}</blockquote>
          <CopyBtn label="Copy the message" text={() => napDm(n)} done="Copied. Paste it in the chat." />
          <a className="gd-go gd-nap__call" href={b.dm.href} target="_blank" rel="noopener noreferrer">{b.dm.label}</a>
        </div>
      )}
      <div className="gd-end__foot">
        {(clean(n.chan) || napTitles(n) > 0) && <CopyBtn label="Copy my sheet" text={() => napNotes(n)} />}
        <button type="button" onClick={() => save(NO_NAP)}>Start again</button>
      </div>
      {b.note && <p className="gd-end__note"><Rich text={b.note} /></p>}
    </div>
  );
}

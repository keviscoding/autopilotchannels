import type { Block } from './types';
import { Rich } from './rich';
import { CopyBtn, useSaved } from './sheets';
import { clean, findNotes, monthUrl, NO_FIND, NO_OWN, oneOnly, ownNotes, readFind, readFound, shape, SHAPES, thing, type Find, type Own, type Say } from './follow';

const texts = (x: unknown, keys: string[]) => !!x && typeof x === 'object' && keys.every((k) => typeof (x as Record<string, unknown>)[k] === 'string');
export const Out = ({ r }: { r: Say }) => (
  <div className={`gd-end__out is-${r.state}`} aria-live="polite"><strong>{r.head}</strong>{r.say && <p><Rich text={r.say} /></p>}</div>
);
export const Go = ({ q, label = 'Search YouTube' }: { q: string; label?: string }) => (
  <a className="gd-go" href={monthUrl(q)} target="_blank" rel="noopener noreferrer">{label}</a>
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
      <label><span>Something people already own</span><input type="text" maxLength={40} value={o.x} placeholder="like: mattresses" onChange={(e) => save({ ...NO_OWN, x: e.target.value })} /></label>
      {oneOnly(o.x) && <p className="gd-end__note">Is that just one? Write it like "mattresses", so the titles read right.</p>}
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
        <li key={i.title}><i>{n + 1}</i><b>{i.title}</b><div>{i.text && <p><Rich text={i.text} /></p>}{i.flag && <p className="gd-golist__flag">{i.flag}</p>}<Go q={clean(i.q)} label={b.button} /></div></li>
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

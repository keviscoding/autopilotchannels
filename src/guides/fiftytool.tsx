import type { Block } from './types';
import { Rich } from './rich';
import { CopyBtn, useSaved } from './sheets';
import { clean } from './follow';
import { Go, Out } from './followtools';
import { answered, bornQ, chapters, CHAPTERS, FIFTY, fiftyPrompt, goodYear, NO_FIFTY, readFifty, type Fifty } from './fifty';

/** RADIATOR: a year and a street, then fifty questions one at a time. The answers come back grouped into chapters. */
export function FiftyAsk({ b }: { b: Extract<Block, { type: 'fifty' }> }) {
  const [f, save] = useSaved<Fifty>('gd-fifty', NO_FIFTY, (x) => {
    const v = x as Fifty;
    return !!v && [v.year, v.street, v.land].every((s) => typeof s === 'string') && Number.isInteger(v.at) && v.at >= 0 && v.at < 50 && Array.isArray(v.a) && v.a.length === 50 && v.a.every((s) => typeof s === 'string');
  });
  const n = answered(f);
  const c = Math.floor(f.at / 5);
  const go = (at: number) => save({ ...f, at: Math.max(0, Math.min(49, at)) });
  const ready = goodYear(f.year) && !!clean(f.street);
  const mine = chapters(f);
  return (
    <div className="gd-end gd-fifty">
      <b className="gd-end__title">{b.title}</b>
      <label><span>The year you were born</span><input type="text" inputMode="numeric" maxLength={4} value={f.year} placeholder="like: 1968" onChange={(e) => save({ ...f, year: e.target.value.replace(/\D/g, '') })} /></label>
      <label><span>The street you grew up on</span><input type="text" maxLength={60} value={f.street} placeholder="just the name, no number" onChange={(e) => save({ ...f, street: e.target.value })} /></label>
      {!ready && <p className="gd-end__note">Fill in both and the questions start.</p>}
      {ready && (
        <>
          <div className="gd-fifty__q">
            <small>{CHAPTERS[c][0]}, {f.at + 1} of 50</small>
            <label><b>{FIFTY[f.at]}</b><textarea rows={3} maxLength={400} value={f.a[f.at]} placeholder="Write it how you'd say it" onChange={(e) => save({ ...f, a: f.a.map((x, i) => (i === f.at ? e.target.value : x)) })} /></label>
            <div className="gd-fifty__nav">
              <button type="button" disabled={f.at === 0} onClick={() => go(f.at - 1)}>Back</button>
              <button type="button" className="is-next" disabled={f.at === 49} onClick={() => go(f.at + 1)}>{f.a[f.at].trim() ? 'Next' : 'Skip'}</button>
            </div>
          </div>
          <div className="gd-fifty__jump" role="group" aria-label="Jump to a chapter">
            {CHAPTERS.map(([name], i) => {
              const k = f.a.slice(i * 5, i * 5 + 5).filter((x) => x.trim()).length;
              return <button key={name} type="button" aria-pressed={i === c} className={i === c ? 'is-on' : undefined} onClick={() => go(i * 5)}>{name}{k ? ` (${k})` : ''}</button>;
            })}
          </div>
          <Out r={readFifty(f)} />
          {mine.length > 0 && (
            <ol className="gd-fifty__ch">
              {mine.map((x) => <li key={x.name}><b>{x.name}</b><ul>{x.got.map((g) => <li key={g.ask}>{g.said}</li>)}</ul></li>)}
            </ol>
          )}
          <label><span>Which country was it?</span><input type="text" maxLength={40} value={f.land} placeholder="like: Canada" onChange={(e) => save({ ...f, land: e.target.value })} /></label>
          {clean(f.land) && <Go q={bornQ(f)} label="See if your year's taken" rel />}
        </>
      )}
      <div className="gd-end__foot">
        {ready && n > 0 && <CopyBtn label="Copy it for Claude" text={() => fiftyPrompt(f)} />}
        {(f.year || f.street) && <button type="button" onClick={() => { if (!n || window.confirm('Clear all your answers?')) save(NO_FIFTY); }}>Start again</button>}
      </div>
      {b.note && <p className="gd-end__note"><Rich text={b.note} /></p>}
    </div>
  );
}

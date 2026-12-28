/** STRICT page's flop doctor. Sums in strict.ts. */
import type { Block } from './types';
import { Rich } from './rich';
import { useSaved } from './sheets';
import { flop, NO_FLOP, NO_SIDE, type Flop, type Side } from './strict';

const KEYS = Object.keys(NO_SIDE) as (keyof Side)[];
const isSide = (x: unknown) => !!x && KEYS.every((k) => typeof (x as Side)[k] === 'string');
const ROWS: { k: keyof Side; label: string; v: string; n: string }[] = [
  { k: 'seen', label: 'Impressions', v: 'like 900', n: 'like 5,000' },
  { k: 'click', label: 'Click rate, %', v: 'like 4.1', n: 'like 4.5' },
  { k: 'watch', label: 'How long they watched', v: '3:20 or 28%', n: '4:00 or 33%' },
  { k: 'len', label: 'Video length', v: 'like 12', n: 'like 12' },
];
export function FlopDoctor({ b }: { b: Extract<Block, { type: 'flopdoctor' }> }) {
  const [f, save] = useSaved<Flop>('gd-strict-flop', NO_FLOP, (x) => !!x && isSide((x as Flop).v) && isSide((x as Flop).n));
  const r = flop(f);
  const cell = (side: 'v' | 'n', k: keyof Side, label: string, ph: string) => <input aria-label={`${label}, ${side === 'v' ? 'this video' : 'your normal'}`} inputMode={k === 'seen' || k === 'click' ? 'decimal' : 'text'} maxLength={14} value={f[side][k]} placeholder={ph} onChange={(e) => save({ ...f, [side]: { ...f[side], [k]: e.target.value } })} />;
  return (
    <div className="gd-calc gd-bar gd-flop">
      <b className="gd-calc__title">{b.title}</b>
      <div className="gd-ck__two gd-flop__head"><b>This video</b><b>Your normal</b></div>
      {ROWS.map((x) => (
        <div className="gd-calc__one" key={x.k}>
          <span>{x.label}</span>
          <div className="gd-ck__two">{cell('v', x.k, x.label, x.v)}{cell('n', x.k, x.label, x.n)}</div>
        </div>
      ))}
      <div className="gd-calc__out gd-ck__out" aria-live="polite">
        {r.word ? <><strong className="gd-ck__h">{r.word}</strong><p>{r.why}</p><p><Rich text={r.next} /></p></> : <p>{r.why}</p>}
      </div>
      <div className="gd-calc__presets gd-world__eg">
        <button type="button" onClick={() => save(b.example)}>Try an example</button>
        <button type="button" onClick={() => save(NO_FLOP)}>Clear</button>
      </div>
      {b.note && <p className="gd-calc__note"><Rich text={b.note} /></p>}
    </div>
  );
}

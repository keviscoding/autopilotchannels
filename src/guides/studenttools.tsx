/** One sheet, checked as they type. Rules and words for each page live in student.ts. */
import type { Block } from './types';
import { Rich } from './rich';
import { CopyBtn, useSaved } from './sheets';
import { blank, SHEETS, type Vals } from './student';

export function FillSheet({ b }: { b: Extract<Block, { type: 'fillsheet' }> }) {
  const s = SHEETS[b.sheet];
  const [v, save] = useSaved<Vals>(`gd-student-${b.sheet}`, blank(b.sheet), (x) => !!x && s.fields.every((f) => typeof (x as Vals)[f.k] === 'string'));
  const r = s.run(v);
  return (
    <div className="gd-calc gd-bar gd-world gd-fill">
      <b className="gd-calc__title">{b.title}</b>
      {s.fields.map((f) => (
        <label className="gd-calc__one" key={f.k}>
          <span>{f.label}</span>
          {f.big ? <textarea rows={b.sheet === 'first' ? 4 : 2} maxLength={600} value={v[f.k]} placeholder={f.ph} onChange={(e) => save({ ...v, [f.k]: e.target.value })} /> : <input type="text" maxLength={120} value={v[f.k]} placeholder={f.ph} onChange={(e) => save({ ...v, [f.k]: e.target.value })} />}
        </label>
      ))}
      <div className="gd-calc__out gd-ck__out" aria-live="polite">
        {r.head && <strong className="gd-ck__h">{r.head}</strong>}
        <p><Rich text={r.say} /></p>
        {r.outs && <ol className="gd-fill__outs">{r.outs.map((o) => <li key={o.label + o.text} className={o.cut ? 'is-cut' : ''}><span>{o.label}</span><b>{o.text}</b></li>)}</ol>}
        {r.copy && <div className="gd-ck__btns"><CopyBtn label={r.copy.label} done={r.copy.done} text={() => r.copy?.text || ''} /></div>}
      </div>
      <div className="gd-calc__presets gd-world__eg">
        <button type="button" onClick={() => save(s.example)}>Try our example</button>
        <button type="button" onClick={() => save(blank(b.sheet))}>Clear</button>
      </div>
      {b.note && <p className="gd-calc__note"><Rich text={b.note} /></p>}
    </div>
  );
}

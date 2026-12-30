/** The "same ending" sheet, drawn as the piece of paper from the reel. Rules and words live in endings.ts. */
import { useState } from 'react';
import type { Block } from './types';
import { Rich } from './rich';
import { CopyBtn, useSaved } from './sheets';
import { claudeText, ENDS, groups, HOUSE, NO_PAPER, readNext, readPaper, type Paper, type Row } from './endings';

const isPaper = (x: unknown) => {
  const p = x as Paper;
  return !!p && typeof p.next === 'string' && Array.isArray(p.rows) && p.rows.length === 5 && p.rows.every((r) => !!r && [r.w, r.p, r.e].every((s) => typeof s === 'string'));
};

export function EndSheet({ b }: { b: Extract<Block, { type: 'endsheet' }> }) {
  const [p, save] = useSaved<Paper>('gd-endsheet', NO_PAPER, isPaper);
  const [idea, setIdea] = useState(-1);
  const r = readPaper(p);
  const g = groups(p.rows);
  const n = readNext(p);
  const put = (i: number, k: keyof Row, v: string) => save({ ...p, rows: p.rows.map((x, j) => (j === i ? { ...x, [k]: v } : x)) });
  const kept = p.rows[r.keep];
  return (
    <div className="gd-end">
      <b className="gd-end__title">{b.title}</b>
      <ol className="gd-end__rows">
        {p.rows.map((row, i) => {
          const ring = r.ring.includes(i);
          const twin = ring && g[i] !== i ? `Same as ${g[i] + 1}` : '';
          return (
            <li key={i}>
              <i aria-hidden="true">{i + 1}</i>
              <label><span>Who</span><input type="text" maxLength={80} value={row.w} placeholder={i ? '' : HOUSE.rows[0].w} onChange={(e) => put(i, 'w', e.target.value)} /></label>
              <label><span>What goes wrong</span><input type="text" maxLength={80} value={row.p} placeholder={i ? '' : HOUSE.rows[0].p} onChange={(e) => put(i, 'p', e.target.value)} /></label>
              <label className={`gd-end__e${ring ? ' is-ring' : ''}`}><span>How it ends{twin && <em>{twin}</em>}</span><input type="text" maxLength={140} value={row.e} placeholder={i ? '' : HOUSE.rows[0].e} onChange={(e) => put(i, 'e', e.target.value)} /></label>
            </li>
          );
        })}
      </ol>
      <div className={`gd-end__out is-${r.state}`} aria-live="polite">
        <strong>{r.head}</strong>
        <p><Rich text={r.say} /></p>
      </div>
      {r.state !== 'wait' && (
        <div className="gd-end__next">
          <b>Your next one</b>
          {(kept.w.trim() || kept.p.trim()) && <p>Keep this: {[kept.w, kept.p].map((s) => s.trim().replace(/[.]+$/, '')).filter(Boolean).join('. ')}.</p>}
          <label><span>How does it end this time?</span><textarea rows={2} maxLength={300} value={p.next} placeholder="like: They find somebody" onChange={(e) => save({ ...p, next: e.target.value })} /></label>
          <p className={`gd-end__say${n.ok ? ' is-ok' : ''}`} aria-live="polite"><Rich text={n.say} /></p>
          <div className="gd-end__btns">
            <button type="button" onClick={() => setIdea((idea + 1) % ENDS.length)}>{idea < 0 ? 'Give me an idea' : 'Another one'}</button>
            <CopyBtn label="Copy it all for Claude" done="Copied. Paste it into Claude." text={() => claudeText(p)} />
          </div>
          {idea >= 0 && <p className="gd-end__idea" aria-live="polite"><b>{ENDS[idea].way}.</b> In our haunted house: {ENDS[idea].house}</p>}
        </div>
      )}
      <div className="gd-end__foot">
        <button type="button" onClick={() => save(HOUSE)}>Try our haunted house</button>
        <button type="button" onClick={() => { save(NO_PAPER); setIdea(-1); }}>Clear</button>
      </div>
      {b.note && <p className="gd-end__note"><Rich text={b.note} /></p>}
    </div>
  );
}

export function TenEnds() {
  return (
    <ol className="gd-ends">
      {ENDS.map((x, i) => <li key={x.way}><i aria-hidden="true">{i + 1}</i><b>{x.way}</b><p>{x.house}</p></li>)}
    </ol>
  );
}

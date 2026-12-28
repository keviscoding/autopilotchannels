/** MARKER page's niche board: fill in one niche at a time, see up to three side by side. Rules in marker.ts. */
import { useState } from 'react';
import type { Block } from './types';
import { Rich } from './rich';
import { CopyBtn, useSaved } from './sheets';
import { cell, nameOf, NO_NICHE, pick, ROWS, started, type Key, type Niche, type Tone } from './marker';

const KEYS = Object.keys(NO_NICHE) as (keyof Niche)[];
const isBoard = (x: unknown) => Array.isArray(x) && x.length === 3 && x.every((n) => !!n && KEYS.every((k) => typeof n[k] === 'string'));
const MARK: Record<Tone, string> = { good: '✓', ok: '~', bad: '✕', none: '', err: '' };
const PAINT: Record<Tone, [string, string]> = { good: ['#dcefe4', '#0f5a3c'], ok: ['#fdf0cf', '#7a5200'], bad: ['#f9dcd8', '#96231b'], none: ['#ffffff', '#6b7671'], err: ['#ffffff', '#6b7671'] };
const TEXT: { k: Key; ask: string; ph: string; mode: 'numeric' | 'decimal' | 'text' }[] = [
  { k: 'vids', ask: 'How many videos on the channel?', ph: 'like 23', mode: 'numeric' }, { k: 'over', ask: 'How many of its last ten passed 30,000?', ph: 'like 7', mode: 'numeric' }, { k: 'like', ask: 'How many others like it are getting views?', ph: 'like 5', mode: 'numeric' },
];
const TEXT2: typeof TEXT = [{ k: 'mins', ask: 'How long are its videos?', ph: 'like 12:30', mode: 'text' }];
const TAPS: { k: Key; ask: string; opts: [string, string][] }[] = [
  { k: 'who', ask: "Who's watching?", opts: [['older', 'Over 35, in America'], ['mix', 'A mix'], ['young', 'Young, or not America'], ['dk', 'Not sure']] },
  { k: 'last', ask: 'Will it still work in two years?', opts: [['yes', 'Yes'], ['some', 'Some of it'], ['no', 'No']] },
];

function draw(all: Niche[], ids: number[], head: string): string {
  const el = document.createElement('canvas');
  const g = el.getContext('2d');
  if (!g) return '';
  const font = (n: number, w: number) => { g.font = `${w} ${n}px "Hanken Grotesk", system-ui, sans-serif`; };
  const wrap = (s: string, max: number, most: number) => {
    const out: string[] = ['']; 
    for (const ch of s.split(/(?<=\s)/)) { const l = out[out.length - 1]; if (l && g.measureText(l + ch.trimEnd()).width > max) out.push(ch); else out[out.length - 1] = l + ch; }
    return out.slice(0, most).map((l, i) => { let t = l.trimEnd(); const cut = i === most - 1 && out.length > most; while (t.length > 1 && g.measureText(cut ? `${t}…` : t).width > max) t = t.slice(0, -1); return cut ? `${t}…` : t; });
  };
  const L = 270; const W = (1080 - 60 - L - 40) / ids.length; const H = 112;
  font(40, 700); const top = wrap(head, 960, 3);
  el.width = 1080; el.height = 270 + ROWS.length * (H + 10) + top.length * 50 + 110;
  g.fillStyle = '#faf8f3'; g.fillRect(0, 0, el.width, el.height);
  g.fillStyle = '#11201b'; font(62, 800); g.fillText('My niche board', 60, 100);
  font(28, 700); ids.forEach((i, x) => wrap(nameOf(all[i], i), W - 24, 2).forEach((s, k) => g.fillText(s, 60 + L + x * W + 8, 166 + k * 34)));
  ROWS.forEach((r, y) => {
    const Y = 226 + y * (H + 10);
    g.fillStyle = '#11201b'; font(29, 700); wrap(r.label, L - 20, 2).forEach((s, k, a) => g.fillText(s, 60, Y + H / 2 + 10 + (k - (a.length - 1) / 2) * 36));
    ids.forEach((i, x) => {
      const v = cell(all[i], r.k); const [bg, ink] = PAINT[v.tone];
      g.fillStyle = bg; g.fillRect(60 + L + x * W, Y, W - 10, H); g.strokeStyle = '#ddd8cc'; g.lineWidth = 2; g.strokeRect(60 + L + x * W, Y, W - 10, H);
      g.fillStyle = ink; font(29, 700); wrap(v.val ? `${MARK[v.tone]} ${v.val}`.trim() : '...', W - 34, 2).forEach((s, k, a) => g.fillText(s, 60 + L + x * W + 12, Y + H / 2 + 10 + (k - (a.length - 1) / 2) * 36));
    });
  });
  const Y = 226 + ROWS.length * (H + 10) + 60;
  g.fillStyle = '#17704f'; font(40, 700); top.forEach((s, k) => g.fillText(s, 60, Y + k * 50));
  return el.toDataURL('image/png');
}

export function NicheBoard({ b }: { b: Extract<Block, { type: 'nicheboard' }> }) {
  const [all, save] = useSaved<Niche[]>('gd-marker-board', [NO_NICHE, NO_NICHE, NO_NICHE], isBoard);
  const [at, setAt] = useState(0);
  const [pic, setPic] = useState('');
  const [said, setSaid] = useState('');
  const put = (n: Niche[]) => { save(n); setPic(''); setSaid(''); };
  const n = all[at];
  const set = (k: keyof Niche, v: string) => put(all.map((x, i) => (i === at ? { ...x, [k]: v } : x)));
  const on = all.map((_, i) => i).filter((i) => started(all[i]) || all[i].name.trim());
  const p = pick(all);
  const why = (k: Key) => { const v = cell(n, k); return v.why && <p className={`gd-mk__why is-${v.tone}`} aria-live="polite">{MARK[v.tone] && <b>{MARK[v.tone]} </b>}{k === 'rpm' && v.tone !== 'err' && <b>{v.val} a month. </b>}{v.why}</p>; };
  const input = (f: (typeof TEXT)[0]) => <div key={f.k}><label><span>{f.ask}</span><input type="text" inputMode={f.mode} maxLength={14} value={n[f.k]} placeholder={f.ph} onChange={(e) => set(f.k, e.target.value)} /></label>{why(f.k)}</div>;
  const tap = (f: (typeof TAPS)[0]) => (
    <div key={f.k}>
      <p className="gd-eight__ask">{f.ask}</p>
      <div className="gd-map__chips" role="group" aria-label={f.ask}>{f.opts.map(([k, l]) => <button type="button" key={k} aria-pressed={n[f.k] === k} className={n[f.k] === k ? 'is-on' : ''} onClick={() => set(f.k, k)}>{l}</button>)}</div>
      {why(f.k)}
    </div>
  );
  const text = () => ['My niche board', ...on.map((i) => `${nameOf(all[i], i)}\n${ROWS.map((r) => { const v = cell(all[i], r.k); return `${r.label}: ${v.val || '?'}${v.tone === 'good' ? ' (green)' : v.tone === 'ok' ? ' (amber)' : v.tone === 'bad' ? ' (red)' : ''}`; }).join('\n')}`), `${p.head}\n${p.say}${p.check ? `\nCheck first: ${p.check}` : ''}`].join('\n\n');
  const make = () => { const u = draw(all, on.length ? on : [0], p.head); setPic(u); setSaid(u ? '' : "Your browser wouldn't make the picture. A screenshot works too."); };
  return (
    <div className="gd-check gd-sheet gd-eight gd-mk">
      <div className="gd-check__top"><b>{b.title}</b></div>
      {!on.length && <button type="button" className="gd-sheet__eg" onClick={() => put(b.example)}>Show me three real ones</button>}
      <div className="gd-map__chips gd-mk__tabs" role="group" aria-label="Which niche are you filling in?">
        {all.map((x, i) => <button type="button" key={i} aria-pressed={at === i} className={at === i ? 'is-on' : ''} onClick={() => setAt(i)}>{nameOf(x, i).slice(0, 18)}</button>)}
      </div>
      <fieldset>
        <legend>Niche {at + 1}</legend>
        <label><span>What do you call it?</span><input type="text" maxLength={40} value={n.name} placeholder="like old machines" onChange={(e) => set('name', e.target.value)} /></label>
        {TEXT.map(input)}{tap(TAPS[0])}{TEXT2.map(input)}{tap(TAPS[1])}
        <div><label><span>Dollars for every 1,000 views (use 3 if you don't know)</span><input type="text" inputMode="decimal" maxLength={14} value={n.rpm} placeholder="like 3" onChange={(e) => set('rpm', e.target.value)} /></label>{why('rpm')}</div>
      </fieldset>
      {at < 2 && started(n) && <button type="button" className="gd-sheet__eg gd-mk__next" onClick={() => setAt(at + 1)}>Fill in niche {at + 2}</button>}
      <table className="gd-mk__grid">
        <thead><tr><th scope="col"><span className="gd-mk__sr">Question</span></th>{all.map((x, i) => <th scope="col" key={i} className={p.best === i ? 'is-best' : ''}>{nameOf(x, i)}</th>)}</tr></thead>
        <tbody>{ROWS.map((r) => <tr key={r.k}><th scope="row">{r.label}</th>{all.map((x, i) => { const v = cell(x, r.k); return <td key={i} className={`is-${v.tone}`}>{MARK[v.tone] && <b aria-label={v.tone === 'good' ? 'green' : v.tone === 'ok' ? 'amber' : 'red'}>{MARK[v.tone]}</b>}{v.val}</td>; })}</tr>)}</tbody>
      </table>
      <div className="gd-eight__stop" aria-live="polite"><b>{p.head}</b><p>{p.say}</p>{p.check && <p><strong>Check this first:</strong> {p.check}</p>}</div>
      <div className="gd-ck__btns">
        <CopyBtn label="Copy my board" text={text} />
        <button type="button" className="gd-days__copy" onClick={make}>Make it a picture</button>
        {on.length > 0 && <button type="button" className="gd-days__copy" onClick={() => { put([NO_NICHE, NO_NICHE, NO_NICHE]); setAt(0); }}>Clear it all</button>}
      </div>
      {said && <p className="gd-check__note" aria-live="polite">{said}</p>}
      {pic && <figure className="gd-ck__pic"><img src={pic} alt="Your niche board" /><figcaption>Press and hold to save it.</figcaption></figure>}
      {b.note && <p className="gd-check__note"><Rich text={b.note} /></p>}
    </div>
  );
}

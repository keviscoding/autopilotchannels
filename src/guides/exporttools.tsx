/** EXPORT page's tools: a switch the whole page follows, and the file reader. Sums in exportfile.ts. The file never leaves the browser and is never saved. */
import { useEffect, useState, type ReactNode } from 'react';
import type { Block } from './types';
import { Rich } from './rich';
import { CopyBtn, useSaved } from './sheets';
import { asText, guess, hasBoth, one, rank, readFile, toRows, type Cols, type Kind, type Rank, type Read, type Row } from './exportfile';

const KEY = 'gd-export-who';
const EVT = 'gd-export-who';
type Who = 'yes' | 'no';
const isWho = (x: unknown) => x === 'yes' || x === 'no';

/** The page shows the "I've got a channel" side until they tap. */
export function WhoSwitch({ b }: { b: Extract<Block, { type: 'whoswitch' }> }) {
  const [w, save] = useSaved<Who>(KEY, 'yes', isWho);
  const go = (x: Who) => { save(x); window.dispatchEvent(new CustomEvent(EVT, { detail: x })); };
  return (
    <div className="gd-calc gd-bar gd-world">
      <b className="gd-calc__title">{b.title}</b>
      <div className="gd-calc__presets" role="group" aria-label={b.title}>
        <button type="button" aria-pressed={w === 'yes'} className={w === 'yes' ? 'is-on' : ''} onClick={() => go('yes')}>{b.yes.label}</button>
        <button type="button" aria-pressed={w === 'no'} className={w === 'no' ? 'is-on' : ''} onClick={() => go('no')}>{b.no.label}</button>
      </div>
      <div className="gd-calc__out gd-ck__out" aria-live="polite"><p><Rich text={b[w].text} /></p></div>
    </div>
  );
}
export function IfWho({ who, children }: { who: Who; children: ReactNode }) {
  const [w, , ] = useSaved<Who>(KEY, 'yes', isWho);
  const [now, setNow] = useState<Who | ''>('');
  useEffect(() => {
    const on = (e: Event) => setNow((e as CustomEvent).detail);
    window.addEventListener(EVT, on);
    return () => window.removeEventListener(EVT, on);
  }, []);
  return (now || w) === who ? <>{children}</> : null;
}

const List = ({ head, v }: { head: string; v: Row[] }) => (
  <div className="gd-xp__list">
    <b>{head}</b>
    <ol>{v.map((x, i) => <li key={i}><span>{x.title}</span><strong>{one(x.rate)}</strong><em>{x.subs.toLocaleString('en-US')} from {x.views.toLocaleString('en-US')} views</em></li>)}</ol>
  </div>
);
const Out = ({ r }: { r: Rank }) => (r.say ? <p className="gd-sheet__out is-leave" aria-live="polite"><Rich text={r.say} /></p> : (
  <div aria-live="polite">
    <p className="gd-xp__big"><Rich text={r.bigAt === 1 ? '**Your most viewed video is also your best one for subscribers.** Make more like it.' : `**Your most viewed video is number ${r.bigAt} of ${r.used}** for subscribers.`} /></p>
    <p className="gd-check__note">Subscribers for every 1,000 views:</p>
    <List head="Top three" v={r.top} />
    <List head="Bottom three" v={r.low} />
    {r.small > 0 && <p className="gd-check__note">{r.small} left out, with under 500 views.</p>}
    <div className="gd-ck__btns"><CopyBtn label="Copy this for Claude" done="Copied. Paste it into Claude." text={() => asText(r)} /></div>
  </div>
));

const MAX = 5e6;
export function FileRank({ b }: { b: Extract<Block, { type: 'filerank' }> }) {
  const [f, setF] = useState<Read | null>(null);
  const [cols, setCols] = useState<Cols | null>(null);
  const [kind, setKind] = useState<Kind>('all');
  const [eg, setEg] = useState(false);
  const [paste, setPaste] = useState('');
  const [over, setOver] = useState(false);
  const load = (text: string, example = false) => {
    const x = readFile(text);
    setF(x); setEg(example); setCols(x.cols);
    const v = x.cols ? toRows(x.rows, x.cols) : [];
    setKind(hasBoth(v) ? 'long' : 'all');
  };
  const bad = (say: string) => { setF({ say, head: [], rows: [], cols: null }); setCols(null); setEg(false); };
  const take = async (file?: File) => {
    if (!file) return;
    if (/\.(zip|xlsx?|numbers)$/i.test(file.name)) return bad(/zip$/i.test(file.name) ? "**That's still zipped.** Open it on your computer first, then pick the file called **Table data**." : "**That's a spreadsheet file.** Save it as CSV first, then try again.");
    if (file.size > MAX) return bad('That file is too big. Pick the one called **Table data**.');
    try { load(await file.text()); } catch { bad("Your browser couldn't open that file. Try pasting the rows instead."); }
  };
  const v = f && cols ? toRows(f.rows, cols) : [];
  const pick = cols || (f?.head.length ? guess(f.head) : null);
  const [hand, setHand] = useState<Partial<Cols>>({});
  const set = (k: keyof Cols, n: number) => {
    const next = { ...(pick as Cols), ...hand, [k]: n };
    setHand({ ...hand, [k]: n });
    if (next.title >= 0 && next.views >= 0 && next.subs >= 0) { setCols(next); setKind(hasBoth(toRows(f?.rows || [], next)) ? 'long' : 'all'); }
  };
  const clear = () => { setF(null); setCols(null); setPaste(''); setEg(false); setHand({}); };
  const sel = (k: 'title' | 'views' | 'subs', label: string) => {
    const at = hand[k] ?? (pick ? pick[k] : -1);
    return <label><span>{label}</span><select value={at} onChange={(e) => set(k, Number(e.target.value))}><option value={-1}>Pick one</option>{f?.head.map((h, i) => <option key={i} value={i}>{h || `Column ${i + 1}`}</option>)}</select></label>;
  };
  return (
    <div className="gd-check gd-sheet gd-eight gd-xp">
      <div className="gd-check__top"><b>{b.title}</b></div>
      <p className="gd-check__note"><Rich text="**Your file stays on this device.** It isn't uploaded or saved, and it's gone when you close the page." /></p>
      {!f && <button type="button" className="gd-sheet__eg" onClick={() => load(b.example, true)}>No file yet? Try a made-up channel</button>}
      <label className={`gd-xp__drop${over ? ' is-over' : ''}`} onDragOver={(e) => { e.preventDefault(); setOver(true); }} onDragLeave={() => setOver(false)} onDrop={(e) => { e.preventDefault(); setOver(false); setHand({}); void take(e.dataTransfer.files[0]); }}>
        <b>Choose your file</b>
        <span>The one called Table data</span>
        <input type="file" accept=".csv,.tsv,.txt,.zip,.xlsx,text/csv" onChange={(e) => { setHand({}); void take(e.target.files?.[0]); e.target.value = ''; }} />
      </label>
      <details className="gd-xp__paste">
        <summary>Or paste it</summary>
        <label><span>Copy the rows, with the headings on top</span><textarea rows={3} value={paste} onChange={(e) => setPaste(e.target.value)} /></label>
        <div className="gd-ck__btns"><button type="button" className="gd-days__copy" onClick={() => { setHand({}); load(paste); }}>Read it</button></div>
      </details>
      {f && (
        <div className="gd-xp__res">
          {eg && <p className="gd-xp__tag">Example. We made this channel up.</p>}
          {!cols && <p className="gd-sheet__out is-leave" aria-live="polite"><Rich text={f.say} /></p>}
          {!cols && f.head.length > 0 && <div className="gd-xp__cols">{sel('title', 'Title')}{sel('views', 'Views')}{sel('subs', 'Subscribers')}</div>}
          {cols && hasBoth(v) && (
            <div className="gd-map__chips" role="group" aria-label="Which videos?">
              {([['long', 'Over 3 minutes'], ['short', '3 minutes or less'], ['all', 'All']] as [Kind, string][]).map(([k, l]) => <button type="button" key={k} aria-pressed={kind === k} className={kind === k ? 'is-on' : ''} onClick={() => setKind(k)}>{l}</button>)}
            </div>
          )}
          {cols && <Out r={rank(v, kind)} />}
          <div className="gd-ck__btns"><button type="button" className="gd-days__copy" onClick={clear}>Start again</button></div>
        </div>
      )}
      {b.note && <p className="gd-check__note"><Rich text={b.note} /></p>}
    </div>
  );
}

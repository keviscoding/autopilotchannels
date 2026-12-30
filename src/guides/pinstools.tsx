import type { Block } from './types';
import { Rich } from './rich';
import { CopyBtn, useSaved } from './sheets';
import { clean, count, S, type Say } from './follow';
import { Go, Out } from './followtools';

const strs = (x: unknown, keys: string[]) => !!x && typeof x === 'object' && keys.every((k) => typeof (x as Record<string, unknown>)[k] === 'string');

/** ZEBRA: write 20 niches, search each one, cross out, get to ten, pick one. */
type Twenty = { text: string; keep: string; cut: string; pick: string };
const NO20: Twenty = { text: '', keep: '', cut: '', pick: '' };
const lines = (t: string) => [...new Set(t.split('\n').map((x) => clean(x.replace(/^\s*(?:\d+[.)]|[-*•])\s*/, ''))).filter(Boolean))].slice(0, 30);
export function read20(f: Twenty): Say {
  const all = lines(f.text); const kept = all.filter((x) => lines(f.keep).includes(x)); const cut = all.filter((x) => lines(f.cut).includes(x));
  const left = all.length - kept.length - cut.length;
  if (!all.length) return S('wait', 'Write down 20', "One on each line. Don't judge them yet.");
  if (f.pick && kept.includes(f.pick)) return S('ok', `You're making ${f.pick}`, "**Don't look at the list again for a month.** Go and write the first one.");
  if (left) return S('wait', `${left} left to check`, 'Search it. **Are small channels getting views this month?**');
  if (all.length < 20) return S('wait', `${20 - all.length} more to write down`, "The first few are the ones everybody thinks of. Keep going.");
  if (!kept.length) return S('bad', 'None of them made it', 'It happens. Write 20 more, and make them smaller. Not "history", but "old lighthouses".');
  if (kept.length > 10) return S('mind', `Cut ${kept.length - 10} more`, 'Which ones could you make 20 videos about? Cross out the rest.');
  return S('wait', 'Now pick one', "The one you'd still want to read about in March.");
}
export function TwentyList({ b }: { b: Extract<Block, { type: 'twenty' }> }) {
  const [f, save] = useSaved<Twenty>('gd-zebra-20', NO20, (x) => strs(x, Object.keys(NO20)));
  const all = lines(f.text); const keep = lines(f.keep); const cut = lines(f.cut);
  const mark = (n: string, to: 'keep' | 'cut') => {
    const on = (to === 'keep' ? keep : cut).includes(n);
    const k = keep.filter((x) => x !== n); const c = cut.filter((x) => x !== n);
    if (!on) (to === 'keep' ? k : c).push(n);
    save({ ...f, keep: k.join('\n'), cut: c.join('\n'), pick: f.pick === n ? '' : f.pick });
  };
  return (
    <div className="gd-end gd-twenty">
      <b className="gd-end__title">{b.title}</b>
      <label><span>One niche on each line<em>{all.length} of 20</em></span><textarea rows={6} maxLength={2000} value={f.text} placeholder={b.example} onChange={(e) => save({ ...f, text: e.target.value })} /></label>
      {!!all.length && (
        <ol className="gd-twenty__list">
          {all.map((n) => (
            <li key={n} className={cut.includes(n) ? 'is-cut' : keep.includes(n) ? 'is-keep' : undefined}>
              <b>{n}</b>
              <div>
                <Go q={n} label="Search" />
                <button type="button" aria-pressed={keep.includes(n)} onClick={() => mark(n, 'keep')}>Keep</button>
                <button type="button" aria-pressed={cut.includes(n)} onClick={() => mark(n, 'cut')}>Cross out</button>
                {keep.includes(n) && all.every((x) => keep.includes(x) || cut.includes(x)) && <button type="button" aria-pressed={f.pick === n} onClick={() => save({ ...f, pick: n })}>This one</button>}
              </div>
            </li>
          ))}
        </ol>
      )}
      <Out r={read20(f)} />
      {!!all.length && (
        <div className="gd-end__foot">
          <CopyBtn label="Copy my list" text={() => `${f.pick ? `MY NICHE: ${f.pick}\n\n` : ''}KEPT\n${all.filter((x) => keep.includes(x)).join('\n') || '-'}\n\nCROSSED OUT\n${all.filter((x) => cut.includes(x)).join('\n') || '-'}`} />
          <button type="button" onClick={() => save(NO20)}>Start again</button>
        </div>
      )}
      {b.note && <p className="gd-end__note"><Rich text={b.note} /></p>}
    </div>
  );
}

/** ZEBRA: the Sunday call, alone. Four videos, three numbers each, one job for next week. */
type Vid = { t: string; seen: string; click: string; stay: string };
const NOV: Vid = { t: '', seen: '', click: '', stay: '' };
const FOUR = [NOV, NOV, NOV, NOV];
const pct = (t: string) => { const n = Number(t.replace(/[%\s]/g, '').replace(',', '.')); return t.trim() && n >= 0 && n <= 100 ? n : NaN; };
type Fault = '' | 'odd' | 'early' | 'click' | 'stay' | 'good';
export const fault = (v: Vid): Fault => {
  if (![v.seen, v.click, v.stay].every((x) => clean(x))) return '';
  const seen = count(v.seen); const c = pct(v.click); const s = pct(v.stay);
  if ([seen, c, s].some((x) => Number.isNaN(x))) return 'odd';
  return seen < 500 ? 'early' : c < 2 ? 'click' : s < 60 ? 'stay' : 'good';
};
const SAY: Record<Exclude<Fault, ''>, [Say['state'], string]> = {
  odd: ['mind', 'Numbers only. Like 1,200, then 3.4, then 61.'],
  early: ['wait', "YouTube's hardly shown it yet. Leave it alone."],
  click: ['bad', "People saw it and didn't click. Fix the title and the thumbnail."],
  stay: ['mind', 'They clicked, then left. Fix the first 30 seconds of the next one.'],
  good: ['ok', 'Good. Make another one like it.'],
};
export function readSunday(v: Vid[]): Say {
  const got = v.map((x) => ({ x, f: fault(x) })).filter((y) => y.f && y.f !== 'odd');
  if (!got.length) return S('wait', 'Put one video in', "It's all in YouTube Studio. Wait two days after you post, so the numbers are there.");
  const good = got.filter((y) => y.f === 'good').sort((a, b) => count(b.x.seen) * pct(b.x.click) - count(a.x.seen) * pct(a.x.click))[0];
  if (good) return S('ok', `Next week: more like ${clean(good.x.t) || 'that one'}`, 'Same idea, new place, person or year. **Not a new niche.**');
  const n = (f: Fault) => got.filter((y) => y.f === f).length;
  if (!n('click') && !n('stay')) return S('wait', 'Too early to tell', "**Don't change anything.** Post the next one and come back on Sunday.");
  return n('click') >= n('stay')
    ? S('bad', 'Next week: the title and the thumbnail', 'Do those two first, before you write a word. **Leave everything else the same.**')
    : S('mind', 'Next week: the first 30 seconds', 'Your first line gives them what the title promised. **Leave everything else the same.**');
}
export function SundaySheet({ b }: { b: Extract<Block, { type: 'sunday' }> }) {
  const [v, save] = useSaved<Vid[]>('gd-zebra-sun', FOUR, (x) => Array.isArray(x) && x.length === 4 && x.every((y) => strs(y, Object.keys(NOV))));
  const set = (i: number, p: Partial<Vid>) => save(v.map((x, j) => (j === i ? { ...x, ...p } : x)));
  const shown = Math.min(4, v.reduce((a, x, i) => (Object.values(x).some((y) => clean(y)) ? i + 2 : a), 1));
  return (
    <div className="gd-end gd-sunday">
      <b className="gd-end__title">{b.title}</b>
      {v.slice(0, shown).map((x, i) => {
        const f = fault(x);
        return (
          <div className="gd-night__chan" key={i}>
            <label><span>Video {i + 1}</span><input type="text" maxLength={100} value={x.t} placeholder="like: Every Type of Dump Truck Explained" onChange={(e) => set(i, { t: e.target.value })} /></label>
            <div className="gd-sunday__three">
              <label><span>Shown</span><input type="text" maxLength={12} value={x.seen} placeholder="1,200" onChange={(e) => set(i, { seen: e.target.value })} /></label>
              <label><span>Clicked %</span><input type="text" inputMode="decimal" maxLength={6} value={x.click} placeholder="3.4" onChange={(e) => set(i, { click: e.target.value })} /></label>
              <label><span>At 30 sec %</span><input type="text" inputMode="decimal" maxLength={6} value={x.stay} placeholder="61" onChange={(e) => set(i, { stay: e.target.value })} /></label>
            </div>
            {f && <p className={`gd-night__say is-${SAY[f][0]}`}>{SAY[f][1]}</p>}
          </div>
        );
      })}
      <Out r={readSunday(v)} />
      {shown > 1 && (
        <div className="gd-end__foot">
          <CopyBtn label="Copy it" text={() => [...v.filter((x) => fault(x)).map((x) => { const f = fault(x); return `${clean(x.t) || 'Untitled'}: shown ${x.seen}, clicked ${x.click}%, at 30 seconds ${x.stay}%. ${f ? SAY[f][1] : ''}`; }), '', readSunday(v).head].join('\n')} />
          <button type="button" onClick={() => save(FOUR)}>Clear for next Sunday</button>
        </div>
      )}
      {b.note && <p className="gd-end__note"><Rich text={b.note} /></p>}
    </div>
  );
}

/** TOMATO: is one video five times better than the rest? Then change one thing in its title. */
type FiveX = { views: string; old: string; mine: string };
const NOX: FiveX = { views: '', old: '', mine: '' };
export const viewList = (t: string) => t.replace(/(\d),(?=\d{3}(?!\d))/g, '$1').split(/[\n,;/|]+|\s+(?=[\d.])/).map((x) => clean(x.replace(/views?/gi, ''))).filter(Boolean).map((x) => count(x));
const short = (n: number) => (n >= 1e6 ? `${+(n / 1e6).toFixed(1)}M` : n >= 1000 ? `${+(n / 1000).toFixed(n < 1e4 ? 1 : 0)}K` : String(Math.round(n)));
export function readX(f: FiveX): Say {
  if (!clean(f.views)) return S('wait', 'Open a small channel', "Type in the views on its last videos. Ten's good, five will do.");
  const n = viewList(f.views);
  if (n.some((x) => Number.isNaN(x))) return S('mind', 'Numbers only', 'Like 12K, 9K, 340K, 8K, 15K.');
  if (n.length < 5) return S('wait', `${5 - n.length} more`, "You need at least five to know what's normal for them.");
  const s = [...n].sort((a, b) => a - b); const best = s[s.length - 1]; const rest = s.slice(0, -1);
  const mid = rest.length % 2 ? rest[(rest.length - 1) / 2] : (rest[rest.length / 2 - 1] + rest[rest.length / 2]) / 2;
  const x = best / Math.max(1, mid);
  if (x < 5) return S('bad', `Only ${+x.toFixed(1)} times`, `Its best got ${short(best)}, and it normally gets about ${short(mid)}. **Try another channel.**`);
  if (!clean(f.old)) return S('ok', `${Math.floor(x).toLocaleString('en-US')} times better`, `${short(best)}, when it normally gets about ${short(mid)}. **Now type its title in.**`);
  if (!clean(f.mine)) return S('wait', 'Change one thing', 'The place, the person or the year. Leave the rest of the sentence.');
  if (clean(f.mine).toLowerCase() === clean(f.old).toLowerCase()) return S('bad', "That's their title", 'Change one thing in it.');
  return S('ok', 'Now search yours', "**If nobody's made it this month, that's your next video.** If they have, change the place, the person or the year again.");
}
export function FiveTimes({ b }: { b: Extract<Block, { type: 'fivex' }> }) {
  const [f, save] = useSaved<FiveX>('gd-tomato', NOX, (x) => strs(x, Object.keys(NOX)));
  const r = readX(f); const on = clean(f.old) || r.state === 'ok';
  return (
    <div className="gd-end gd-fivex">
      <b className="gd-end__title">{b.title}</b>
      <label><span>Views on their last videos</span><textarea rows={2} maxLength={300} value={f.views} placeholder={`like: ${b.example.views}`} onChange={(e) => save({ ...f, views: e.target.value })} /></label>
      {on && <label><span>The title of the big one</span><input type="text" maxLength={100} value={f.old} placeholder={`like: ${b.example.old}`} onChange={(e) => save({ ...f, old: e.target.value })} /></label>}
      {on && clean(f.old) && <label><span>Yours, with one thing changed</span><input type="text" maxLength={100} value={f.mine} placeholder={`like: ${b.example.mine}`} onChange={(e) => save({ ...f, mine: e.target.value })} /></label>}
      <Out r={r} />
      {clean(f.views) && (
        <div className="gd-end__foot">
          {clean(f.mine) && r.state === 'ok' && <Go rel q={f.mine} label="Search it, this month" />}
          {clean(f.mine) && <CopyBtn label="Copy it" text={() => `THEIRS: ${clean(f.old)}\nTHEIR VIEWS: ${clean(f.views)}\nMINE: ${clean(f.mine)}`} />}
          <button type="button" onClick={() => save(NOX)}>Start again</button>
        </div>
      )}
      {b.note && <p className="gd-end__note"><Rich text={b.note} /></p>}
    </div>
  );
}

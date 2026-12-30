import type { Block } from './types';
import { CopyBtn, useSaved } from './sheets';
import { clean, count, monthRel, S, type Say } from './follow';
import { Go, Out, Pick } from './followtools';

/** HELMET: one person, two small channels, the same question for somebody new, one search. */
type Chan = { n: string; s: string; b: string };
type Night = { who: string; c: Chan[]; q: string; to: string; t: string; saw: '' | 'none' | 'old' | 'new' };
const NO_CHAN: Chan = { n: '', s: '', b: '' };
const NONE: Night = { who: '', c: [NO_CHAN, NO_CHAN], q: '', to: '', t: '', saw: '' };
export function readChan(c: Chan): Say {
  if (!clean(c.s) || !clean(c.b)) return S('wait', '', '');
  const s = count(c.s); const b = count(c.b);
  if (Number.isNaN(s) || Number.isNaN(b)) return S('mind', 'Numbers only', 'Like 417, or 157K.');
  if (s >= 20000) return S('bad', 'Too big', 'Find one under 20,000 subscribers.');
  if (b < 20000) return S('bad', 'Not yet', "Its best video hasn't reached 20,000 views.");
  return S('ok', 'Keep it', 'Small, with a big video.');
}
export function readNight(n: Night): Say {
  if (!clean(n.who)) return S('wait', 'Start with a person', 'Somebody you know. What would they watch on a long evening?');
  const ok = n.c.filter((c) => readChan(c).state === 'ok').length;
  if (ok === 2 && clean(n.c[0].n) && clean(n.c[0].n).toLowerCase() === clean(n.c[1].n).toLowerCase()) return S('mind', "That's the same channel twice", 'You need two different ones.');
  if (ok < 2) return S('wait', ok ? 'One down, one to go' : 'Find two small channels', ok ? "One could be luck. **Two's worth a go.**" : 'Under 20,000 subscribers, with a video over 20,000 views.');
  if (!clean(n.q)) return S('wait', 'Copy one of their titles', 'The question that got the views.');
  if (!clean(n.to) || !clean(n.t)) return S('wait', 'Now change the person', 'Same kind of question, somebody new.');
  if (!n.saw) return S('wait', 'Search your title', "Look for the same video, not just the same subject.");
  if (n.saw === 'new') return S('bad', "Somebody's just made it", 'Take the next question on your list, and search again.');
  return S('ok', "That's your first video", n.saw === 'old' ? "**An old one's fine.** It shows somebody wanted to know. Don't copy it, make your own." : "Nobody's made it this month. **It might be a gap, or people might not care.** One video will tell you.");
}
const notes = (n: Night) => [`MY PERSON: ${clean(n.who)}`, ...n.c.map((c, i) => `CHANNEL ${i + 1}: ${clean(c.n) || '?'}, ${clean(c.s) || '?'} subscribers, best video ${clean(c.b) || '?'}`), `THEIR TITLE: ${clean(n.q) || '?'}`, `MY NEW PERSON: ${clean(n.to) || '?'}`, `MY TITLE: ${clean(n.t) || '?'}`, readNight(n).head].join('\n');
export function NightSheet({ b }: { b: Extract<Block, { type: 'nightone' }> }) {
  const [n, save] = useSaved<Night>('gd-night', NONE, (x) => {
    const v = x as Night;
    return !!v && ['who', 'q', 'to', 't', 'saw'].every((k) => typeof v[k as 'who'] === 'string') && Array.isArray(v.c) && v.c.length === 2 && v.c.every((c) => !!c && ['n', 's', 'b'].every((k) => typeof c[k as 'n'] === 'string'));
  });
  const put = (p: Partial<Night>) => save({ ...n, ...p });
  const two = n.c.every((c) => readChan(c).state === 'ok');
  const text = (k: 'who' | 'q' | 'to' | 't', l: string, ph: string) => (
    <label><span>{l}</span><input type="text" maxLength={100} value={n[k]} placeholder={ph} onChange={(e) => put({ [k]: e.target.value, ...(k === 't' ? { saw: '' as const } : {}) })} /></label>
  );
  return (
    <div className="gd-end gd-night">
      <b className="gd-end__title">{b.title}</b>
      {text('who', 'My person', 'like: a retired biker')}
      {n.c.map((c, i) => {
        const r = readChan(c);
        const set = (p: Partial<Chan>) => put({ c: n.c.map((x, j) => (j === i ? { ...x, ...p } : x)) });
        return (
          <div className="gd-night__chan" key={i}>
            <label><span>Small channel {i + 1}</span><input type="text" maxLength={60} value={c.n} placeholder={b.example[i].n} onChange={(e) => set({ n: e.target.value })} /></label>
            <div className="gd-two2">
              <label><span>Subscribers</span><input type="text" maxLength={12} value={c.s} placeholder={b.example[i].s} onChange={(e) => set({ s: e.target.value })} /></label>
              <label><span>Views on its best</span><input type="text" maxLength={12} value={c.b} placeholder={b.example[i].b} onChange={(e) => set({ b: e.target.value })} /></label>
            </div>
            {r.head && <p className={`gd-night__say is-${r.state}`}><b>{r.head}.</b> {r.say}</p>}
          </div>
        );
      })}
      {two && (
        <>
          {text('q', 'Their title that did well', 'like: Why Neutral Is Between 1st and 2nd')}
          {text('to', 'My new person', 'like: a farmer')}
          {text('t', 'The same question for them', "like: Why's a tractor got two brake pedals?")}
          {clean(n.t) && (
            <>
              <Go rel q={n.t} label="Search this month" />
              <p className="gd-end__note"><a href={monthRel(n.t).split('&sp=')[0]} target="_blank" rel="noopener noreferrer">Then search any time</a></p>
              <Pick ask="Has anybody made that video?" v={n.saw} opts={[['none', "I can't find one"], ['old', 'Yes, but an old one'], ['new', 'Yes, this month']]} onPick={(saw) => put({ saw })} />
            </>
          )}
        </>
      )}
      <Out r={readNight(n)} />
      <div className="gd-end__foot">
        {two && <CopyBtn label="Copy it" text={() => notes(n)} />}
        <button type="button" onClick={() => save(NONE)}>Start again</button>
      </div>
      {b.note && <p className="gd-end__note">{b.note}</p>}
    </div>
  );
}

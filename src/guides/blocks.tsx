import { useEffect, useRef, useState, type InputHTMLAttributes, type MouseEvent } from 'react';
import type { Block, Img, Link } from './types';
import { DayPlan, Deadline, Diagnose, Repeats } from './planners';
import { WeekPlan } from './weekplan';
import { Channels, Ideas } from './sheets';
import { HowLong, HowOften, TwoWeeks } from './clocktools';
import { FromFeb, FiveParts, HoursLeft, RuleSwitch } from './twicetools';
import { FlopDoctor } from './stricttools';
import { FiveChecks, MyFive, NextDoor, StuckCheck, TitleSwap } from './escapetools';
import { FileRank, IfWho, WhoSwitch } from './exporttools';
import { MashDone, MashMix, MashPairs } from './mashuptools';
import { FillSheet } from './studenttools';
import { GuessPairs, LastThree } from './guesstool';
import { OldJob } from './oldjobtool';
import { FiveTimes, SundaySheet, TwentyList } from './pinstools';
import { TenPick } from './tentool';
import { PerVideo, ThreeShorts } from './toasttool';
import { FiveLevels } from './mangotool';
import { PostCheck } from './parrottool';
import { NightSheet } from './nighttool';
import { MonthPlan } from './monthtool';
import { FiftyAsk } from './fiftytool';
import { FiveRows, GoList, NapkinSheet, SixVideos, KettleSheet, OwnTitles, SwapPick } from './followtools';
import { EndSheet, TenEnds } from './endingtool';
import { DeadCount, DropCheck, FeedPerson, ShownCheck } from './firsttools';
import { NicheBoard } from './markertool';
import { EightPlan, IsFull, PickOne, ViewsNeed } from './seedtools';
import { Mover, Plants, StoryMap, TooLate } from './movietools';
import { Rich, jump, hrefOf } from './rich';
import { PROOF, PROOF_NOTE } from './proof';

/** Lucide icon (the site loads lucide's UMD build in index.html). */
export function Icon({ name }: { name: string }) {
  const ref = useRef<HTMLSpanElement>(null);
  useEffect(() => {
    const el = ref.current;
    const lucide = (window as unknown as { lucide?: { createIcons: () => void } }).lucide;
    if (el && lucide) {
      el.innerHTML = '';
      const i = document.createElement('i');
      i.setAttribute('data-lucide', name);
      el.appendChild(i);
      lucide.createIcons();
    }
  }, [name]);
  return <span ref={ref} className="gd-ic" aria-hidden="true" />;
}

function ext(href: string) {
  if (/^#[a-z]/.test(href)) return { onClick: (e: MouseEvent<HTMLAnchorElement>) => jump(e, href.slice(1)) }; // the router owns the hash
  return /^https?:\/\//.test(href) ? { target: '_blank', rel: 'noreferrer' } : {};
}

/** A block of text to paste somewhere, with a Copy button that says when it worked. */
export function CopyBox({ text, label }: { text: string; label?: string }) {
  const [done, setDone] = useState(false);
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(text);
      setDone(true);
      window.setTimeout(() => setDone(false), 1800);
    } catch {
      setDone(false); // in-app browsers without clipboard access: the text is still selectable
    }
  };
  return (
    <div className="gd-copy">
      <div className="gd-copy__bar">
        <span>{label || 'Copy this'}</span>
        <button type="button" onClick={copy} className="gd-copy__btn">
          <Icon name={done ? 'check' : 'copy'} /> {done ? 'Copied' : 'Copy'}
        </button>
      </div>
      <pre>{text}</pre>
    </div>
  );
}

/** A real screenshot, framed as a phone, a browser window, or plain. */
export function Shot({ img, eager }: { img: Img; eager?: boolean }) {
  const frame = img.frame || 'plain';
  const pic = <img src={img.src} alt={img.alt} loading={eager ? 'eager' : 'lazy'} decoding="async" />;
  const body = (
    <div className={`gd-shot gd-shot--${frame}`}>
      {frame === 'browser' && (
        <div className="gd-shot__bar" aria-hidden="true">
          <i /><i /><i />
        </div>
      )}
      {pic}
    </div>
  );
  return (
    <figure className="gd-fig">
      {img.href ? (
        <a href={hrefOf(img.href)} {...ext(img.href)} className="gd-fig__link">
          {body}
        </a>
      ) : (
        body
      )}
      {img.caption && (
        <figcaption>
          <Rich text={img.caption} />
        </figcaption>
      )}
    </figure>
  );
}

function LinkBtn({ l, slim }: { l: Link; slim?: boolean }) {
  return (
    <a className={'gd-btn' + (slim ? ' gd-btn--slim' : '')} href={hrefOf(l.href)} {...ext(l.href)}>
      {l.icon && <Icon name={l.icon} />} {l.label}
    </a>
  );
}

/** The video's command grid, rebuilt live: tap a command to see what it does. */
function Board({ b }: { b: Extract<Block, { type: 'board' }> }) {
  const first = b.items.findIndex((x) => x.star);
  const [sel, setSel] = useState(first >= 0 ? first : 0);
  const cur = b.items[sel];
  return (
    <div className="gd-board">
      <div className="gd-board__top">
        <span className="gd-board__dots" aria-hidden="true"><i /><i /><i /></span>
        <span>{b.title}</span>
      </div>
      <div className="gd-board__grid" role="group" aria-label={b.title}>
        {b.items.map((x, i) => (
          <button
            type="button"
            key={x.cmd}
            className={'gd-board__cmd' + (x.star ? ' is-star' : '') + (i === sel ? ' is-on' : '')}
            aria-pressed={i === sel}
            onClick={() => setSel(i)}
          >
            {x.cmd}
          </button>
        ))}
      </div>
      <div className="gd-board__out" aria-live="polite">
        <span className="gd-board__prompt">&gt; {cur.cmd}</span>
        <p><Rich text={cur.text} /></p>
      </div>
      {b.note && <p className="gd-board__note"><Rich text={b.note} /></p>}
    </div>
  );
}

/** All the prompts from a reel: pick a group or search, open one, copy it with your own words filled in. */
function Prompts({ b }: { b: Extract<Block, { type: 'prompts' }> }) {
  const [vals, setVals] = useState<Record<string, string>>({});
  const [tab, setTab] = useState(0); // the last tab is the starred ones
  const [q, setQ] = useState('');
  const fill = (t: string) =>
    t.replace(/\{(\w+)\}/g, (m, k: string) => {
      const f = b.fields.find((x) => x.key === k);
      return f ? (vals[k] || '').trim() || `[${f.placeholder}]` : m;
    });
  const all = b.groups.flatMap((g) => g.items.map((it, i) => ({ ...it, n: i + 1, group: g.name })));
  const find = q.trim().toLowerCase();
  const starred = tab === b.groups.length;
  const list = find
    ? all.filter((x) => (x.title + ' ' + x.text).toLowerCase().includes(find))
    : starred ? all.filter((x) => x.star) : all.filter((x) => x.group === b.groups[tab].name);
  const note = !find && !starred ? b.groups[tab].note : undefined;
  return (
    <div className="gd-kit gd-prompts">
      <div className="gd-board__top"><span>{b.title}</span></div>
      <div className="gd-kit__fields">
        {b.fields.map((f) => (
          <label className="gd-kit__field" key={f.key}>
            <span>{f.label}</span>
            <input type="text" placeholder={f.placeholder} value={vals[f.key] || ''} onChange={(e) => setVals((v) => ({ ...v, [f.key]: e.target.value }))} />
          </label>
        ))}
      </div>
      {b.note && <p className="gd-board__note"><Rich text={b.note} /></p>}
      <label className="gd-kit__field gd-prompts__find">
        <span>Search all {all.length}</span>
        <input type="search" placeholder="thumbnail" value={q} onChange={(e) => setQ(e.target.value)} />
      </label>
      <div className="gd-calc__presets" role="group" aria-label="Groups">
        {[...b.groups.map((g) => g.name), '★ Start here'].map((name, i) => (
          <button type="button" key={name} aria-pressed={!find && i === tab} className={!find && i === tab ? 'is-on' : ''} onClick={() => { setQ(''); setTab(i); }}>{name}</button>
        ))}
      </div>
      {note && <p className="gd-prompts__note"><Rich text={note} /></p>}
      <p className="gd-prompts__count" aria-live="polite">{find ? `${list.length} found` : 'Tap one to open it'}</p>
      <ol className="gd-prompts__list">
        {list.map((x) => (
          <li key={x.group + x.n}>
            <details>
              <summary>
                <span className="gd-kit__n">{x.n}</span>
                <span>{x.title}{x.star && <i aria-label="start here"> ★</i>}{(find || starred) && <small>{x.group}</small>}</span>
              </summary>
              <CopyBox label="Copy the prompt" text={fill(x.text)} />
            </details>
          </li>
        ))}
      </ol>
    </div>
  );
}

/** A tier board (S to D): every card opens its own notes under the board. */
function Tiers({ b }: { b: Extract<Block, { type: 'tiers' }> }) {
  const [sel, setSel] = useState(0);
  const cur = b.items[sel];
  return (
    <div className="gd-board gd-tiers">
      <div className="gd-board__top"><span>{b.title}</span></div>
      <div role="group" aria-label={b.title}>
        {b.tiers.map((t) => (
          <div className="gd-tiers__row" key={t}>
            <span className={`gd-tiers__l gd-tiers__l--${t.toLowerCase()}`}>{t}</span>
            <div className="gd-tiers__cards">
              {b.items.map((x, i) => x.tier === t && (
                <button type="button" key={x.name} aria-pressed={i === sel} className={i === sel ? 'is-on' : ''} onClick={() => setSel(i)}>
                  <b>{x.name}</b>
                  <small>{x.price}</small>
                </button>
              ))}
            </div>
          </div>
        ))}
      </div>
      <div className="gd-board__out" aria-live="polite">
        <b className="gd-tiers__name">{cur.name}: {cur.tier} tier</b>
        {cur.rows.map((r) => (
          <p key={r.label}><strong>{r.label}</strong> <Rich text={r.text} /></p>
        ))}
        {cur.link && <a className="gd-tiers__link" href={hrefOf(cur.link.href)} {...ext(cur.link.href)}>{cur.link.label}</a>}
      </div>
      {b.note && <p className="gd-board__note"><Rich text={b.note} /></p>}
    </div>
  );
}

/** The video's prompts, filled in with the reader's own channel link and idea as they type. */
function Kit({ b }: { b: Extract<Block, { type: 'kit' }> }) {
  const [vals, setVals] = useState<Record<string, string>>({});
  const fill = (t: string) =>
    t.replace(/\{(\w+)\}/g, (m, k: string) => {
      const f = b.fields.find((x) => x.key === k);
      if (!f) return m;
      const v = (vals[k] || '').trim();
      return v || `[${f.placeholder}]`;
    });
  return (
    <div className="gd-kit">
      <div className="gd-board__top">
        <span className="gd-board__dots" aria-hidden="true"><i /><i /><i /></span>
        <span>{b.title}</span>
      </div>
      <div className="gd-kit__fields">
        {b.fields.map((f) => (
          <label className="gd-kit__field" key={f.key}>
            <span>{f.label}</span>
            <input
              type="text"
              inputMode={f.key === 'link' ? 'url' : 'text'}
              autoCapitalize="off"
              autoCorrect="off"
              spellCheck={false}
              placeholder={f.placeholder}
              value={vals[f.key] || ''}
              onChange={(e) => setVals((v) => ({ ...v, [f.key]: e.target.value }))}
            />
          </label>
        ))}
      </div>
      {b.note && <p className="gd-board__note"><Rich text={b.note} /></p>}
      <ol className="gd-kit__list">
        {b.items.map((it, i) => (
          <li className="gd-kit__item" key={i}>
            <div className="gd-kit__head">
              <span className="gd-kit__n">{i + 1}</span>
              <div>
                <h3><Rich text={it.title} /></h3>
                <p className="gd-kit__where"><Rich text={it.where} /></p>
              </div>
            </div>
            <CopyBox label={it.copyLabel || 'Copy the prompt'} text={fill(it.text)} />
            {it.href && (
              <a className="gd-kit__watch" href={it.href} target="_blank" rel="noreferrer">
                <Icon name="play" /> Watch me run it in the course{it.at ? ` at ${it.at}` : ''}
              </a>
            )}
            {it.img && <Shot img={it.img} />}
          </li>
        ))}
      </ol>
    </div>
  );
}

function useStored(key: string): [Record<number, boolean>, (v: Record<number, boolean>) => void] {
  const [v, setV] = useState<Record<number, boolean>>({});
  useEffect(() => {
    try {
      const raw = window.localStorage.getItem(key);
      if (raw) setV(JSON.parse(raw));
    } catch {
      /* private mode or blocked storage: ticks just don't persist */
    }
  }, [key]);
  const save = (next: Record<number, boolean>) => {
    setV(next);
    try {
      window.localStorage.setItem(key, JSON.stringify(next));
    } catch {
      /* ignore */
    }
  };
  return [v, save];
}

/** A plan the reader ticks off as they go. */
function Checklist({ b }: { b: Extract<Block, { type: 'checklist' }> }) {
  const [done, setDone] = useStored(`gd-check-${b.id}`);
  const n = b.items.filter((_, i) => done[i]).length;
  return (
    <div className="gd-check">
      <div className="gd-check__top">
        <b>{b.title}</b>
        <span className="gd-check__count">{n} of {b.items.length} done</span>
      </div>
      <div className="gd-check__bar" aria-hidden="true"><i style={{ width: `${(100 * n) / b.items.length}%` }} /></div>
      <ul>
        {b.items.map((it, i) => (
          <li key={i} className={done[i] ? 'is-done' : ''}>
            <label>
              <input type="checkbox" checked={!!done[i]} onChange={() => setDone({ ...done, [i]: !done[i] })} />
              <span className="gd-check__box" aria-hidden="true"><Icon name="check" /></span>
              <span className="gd-check__txt">
                <b><Rich text={it.title} /></b>
                {it.text && <span><Rich text={it.text} /></span>}
              </span>
            </label>
          </li>
        ))}
      </ul>
      {b.note && <p className="gd-check__note"><Rich text={b.note} /></p>}
    </div>
  );
}

type GradeSide = { name?: string; s?: Record<number, number> };

/** A grading sheet for two niches: tap an answer for each question, and it adds up the points and names the grade. */
function Grader({ b }: { b: Extract<Block, { type: 'grader' }> }) {
  const key = `gd-grade-${b.id}`;
  const [sides, setSides] = useState<GradeSide[]>([{}, {}]);
  const [cur, setCur] = useState(0);
  useEffect(() => {
    try {
      const raw = JSON.parse(window.localStorage.getItem(key) || 'null');
      if (Array.isArray(raw) && raw.length === 2) setSides(raw.map((x) => x || {}));
    } catch {
      /* private mode or blocked storage: it just isn't saved */
    }
  }, [key]);
  const save = (next: GradeSide) => {
    const all = sides.map((x, i) => (i === cur ? next : x));
    setSides(all);
    try {
      window.localStorage.setItem(key, JSON.stringify(all));
    } catch {
      /* ignore */
    }
  };
  const n = b.items.length;
  const max = n * 2;
  const read = (x: GradeSide, i: number) => {
    const picks = b.items.map((_, k) => x.s?.[k]).filter((v): v is number => typeof v === 'number');
    const total = picks.reduce((a, v) => a + v, 0);
    return { name: x.name?.trim() || `Niche ${i + 1}`, answered: picks.length, total, full: picks.length === n, band: b.bands.find((z) => total >= z.min) };
  };
  const all = sides.map(read);
  const me = all[cur];
  const side = sides[cur];
  const [p, q] = all;
  return (
    <div className="gd-check gd-grade">
      <div className="gd-check__top"><b>{b.title}</b></div>
      <div className="gd-grade__tabs">
        {all.map((x, i) => (
          <button key={i} type="button" aria-pressed={cur === i} className={cur === i ? 'is-on' : ''} onClick={() => setCur(i)}>
            <span>{x.name}</span>
            <small>{x.answered ? `${x.total} of ${max}` : 'Not graded'}</small>
          </button>
        ))}
      </div>
      <input
        className="gd-grade__name"
        type="text"
        maxLength={40}
        aria-label={`Name of niche ${cur + 1}`}
        placeholder={cur ? 'Name the second niche' : 'Name your niche'}
        value={side.name || ''}
        onChange={(e) => save({ ...side, name: e.target.value })}
      />
      {b.items.map((it, i) => (
        <div key={i} className="gd-grade__q" role="group" aria-label={it.q}>
          <b>{it.q}</b>
          {it.how && <p><Rich text={it.how} /></p>}
          {it.options.map((o, v) => (
            <button key={v} type="button" aria-pressed={side.s?.[i] === v} className={side.s?.[i] === v ? 'is-on' : ''} onClick={() => save({ ...side, s: { ...side.s, [i]: v } })}>
              <i>{v}</i><span>{o}</span>
            </button>
          ))}
        </div>
      ))}
      <div className="gd-grade__out" aria-live="polite">
        {me.full && me.band ? (
          <>
            <b>{me.name}: {me.total} of {max}. {me.band.label}.</b>
            <span><Rich text={me.band.text} /></span>
          </>
        ) : (
          <>
            <b>{me.total} of {max} so far</b>
            <span>{n - me.answered} {n - me.answered === 1 ? 'question' : 'questions'} left.</span>
          </>
        )}
        {p.full && q.full && (
          <span>{p.total === q.total ? `Both got ${p.total}. Pick the one you could make ten videos about.` : `${p.total > q.total ? p.name : q.name} grades higher, ${Math.max(p.total, q.total)} to ${Math.min(p.total, q.total)}.`}</span>
        )}
      </div>
      <button type="button" className="gd-grade__clear" onClick={() => save({})}>Clear {me.name}</button>
      {b.note && <p className="gd-check__note"><Rich text={b.note} /></p>}
    </div>
  );
}

type TrackRow = { date?: string; title?: string; better?: string; week?: string; end?: string };
const views = (s?: string) => {
  const m = (s || '').replace(/[,\s]/g, '').match(/^(\d+(?:\.\d+)?)([km]?)$/i);
  return m ? Number(m[1]) * ({ k: 1e3, m: 1e6 }[m[2].toLowerCase()] || 1) : null;
};

/** One box per video: what it was, the one thing made better, and its views. Then the boxes sorted by views. */
function Tracker({ b }: { b: Extract<Block, { type: 'tracker' }> }) {
  const key = `gd-track-${b.id}`;
  const [rows, setRows] = useState<Record<number, TrackRow>>({});
  useEffect(() => {
    try {
      const raw = window.localStorage.getItem(key);
      if (raw) setRows(JSON.parse(raw) || {});
    } catch {
      /* private mode or blocked storage: it just isn't saved */
    }
  }, [key]);
  const set = (i: number, k: keyof TrackRow, v: string) => {
    const next = { ...rows, [i]: { ...rows[i], [k]: v } };
    setRows(next);
    try {
      window.localStorage.setItem(key, JSON.stringify(next));
    } catch {
      /* ignore */
    }
  };
  const all = Array.from({ length: b.videos }, (_, i) => ({ i, r: rows[i] || {} }));
  const named = all.filter(({ r }) => (r.title || '').trim()).length;
  const sorted = all
    .map(({ i, r }) => ({ i, title: (r.title || '').trim() || `Video ${i + 1}`, v: views(r.end) }))
    .filter((x): x is { i: number; title: string; v: number } => x.v !== null)
    .sort((x, y) => y.v - x.v);
  const text = all
    .map(({ i, r }) => `Video ${i + 1} | posted: ${r.date || ''} | title: ${r.title || ''}\n  made better: ${r.better || ''} | after 7 days: ${r.week || ''} | ${b.end.toLowerCase()}: ${r.end || ''}`)
    .join('\n');
  const input = (i: number, k: keyof TrackRow, label: string, extra: InputHTMLAttributes<HTMLInputElement> = {}) => (
    <label className={`gd-track__f gd-track__f--${k}`}>
      <span>{label}</span>
      <input type="text" autoComplete="off" value={rows[i]?.[k] || ''} onChange={(e) => set(i, k, e.target.value)} {...extra} />
    </label>
  );
  return (
    <div className="gd-check gd-track">
      <div className="gd-check__top">
        <b>{b.title}</b>
        <span className="gd-check__count">{named} of {b.videos} filled in</span>
      </div>
      {all.map(({ i, r }) => (
        <div key={i}>
          {i % b.perWeek === 0 && <p className="gd-track__week">Week {i / b.perWeek + 1}</p>}
          <details className="gd-track__box" open={i === 0 || undefined}>
            <summary><i>{i + 1}</i><span>{(r.title || '').trim() || 'Empty'}</span></summary>
            <div className="gd-track__fields">
              {input(i, 'title', 'Title')}
              {input(i, 'date', 'Posted', { type: 'date' })}
              <label className="gd-track__f gd-track__f--better">
                <span>The one thing I made better</span>
                <select value={r.better || ''} onChange={(e) => set(i, 'better', e.target.value)}>
                  <option value="">Pick one</option>
                  {b.better.map((o) => <option key={o}>{o}</option>)}
                </select>
              </label>
              {input(i, 'week', 'Views after 7 days', { inputMode: 'numeric' })}
              {input(i, 'end', `Views, ${b.end.toLowerCase()}`, { inputMode: 'numeric' })}
            </div>
          </details>
        </div>
      ))}
      <div className="gd-track__sort" aria-live="polite">
        <b>Sorted by views</b>
        {sorted.length ? (
          <ol>{sorted.map((x) => <li key={x.i}><span>{x.title}</span><b>{x.v.toLocaleString('en-US')}</b></li>)}</ol>
        ) : (
          <p>Fill in the last box for each video and they'll line up here, biggest first.</p>
        )}
      </div>
      {b.note && <p className="gd-check__note"><Rich text={b.note} /></p>}
      <details className="gd-track__copy"><summary>Copy it into your notes</summary><CopyBox label="My videos" text={text} /></details>
    </div>
  );
}

const money = (x: number) =>
  '$' + (x >= 100 ? Math.round(x).toLocaleString('en-US') : x.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 }));

/** The video's maths, with the reader's own numbers. */
function Calc({ b }: { b: Extract<Block, { type: 'calc' }> }) {
  const [views, setViews] = useState(b.views.toLocaleString('en-US'));
  const [rpm, setRpm] = useState(String(b.rpm));
  const v = Math.max(0, Number(views.replace(/[^0-9.]/g, '')) || 0);
  const r = Math.max(0, Number(rpm.replace(/[^0-9.]/g, '')) || 0);
  return (
    <div className="gd-calc">
      <b className="gd-calc__title">{b.title}</b>
      <div className="gd-calc__row">
        <label>
          <span>Views</span>
          <input type="text" inputMode="numeric" value={views} onChange={(e) => setViews(e.target.value)} />
        </label>
        <span className="gd-calc__x" aria-hidden="true">×</span>
        <label>
          <span>$ per 1,000 views</span>
          <input type="text" inputMode="decimal" value={rpm} onChange={(e) => setRpm(e.target.value)} />
        </label>
      </div>
      {b.presets && (
        <div className="gd-calc__presets">
          {b.presets.map((p) => (
            <button type="button" key={p.label} onClick={() => setViews(p.views.toLocaleString('en-US'))} className={v === p.views ? 'is-on' : ''}>
              {p.label}
            </button>
          ))}
        </div>
      )}
      <div className="gd-calc__out" aria-live="polite">
        <span>{v.toLocaleString('en-US')} views ÷ 1,000 × ${r} =</span>
        <strong>{money((v / 1000) * r)}</strong>
      </div>
      {b.note && <p className="gd-calc__note"><Rich text={b.note} /></p>}
    </div>
  );
}

function Costs({ b }: { b: Extract<Block, { type: 'costs' }> }) {
  const [on, setOn] = useState(b.items.map((i) => i.on));
  const [videos, setVideos] = useState(String(b.videos));
  const [pay, setPay] = useState(String(b.pay ?? 0));
  const [rpm, setRpm] = useState(String(b.rpm ?? 0));
  const bill = b.rpm === undefined;
  const read = (x: string) => Math.max(0, Number(x.replace(/[^0-9.]/g, '')) || 0);
  const n = read(videos);
  const r = read(rpm);
  const self = b.items.reduce((sum, it, i) => sum + (on[i] ? it.cost * (it.per === 'video' ? n : 1) : 0), 0);
  const paid = n * read(pay);
  const cover = (x: number) => (r > 0 ? Math.ceil((x / r) * 1000).toLocaleString('en-US') + ' views' : 'type a rate');
  const field = (label: string, val: string, set: (x: string) => void) => (
    <label className="gd-calc__one">
      <span>{label}</span>
      <input type="text" inputMode="decimal" value={val} onChange={(e) => set(e.target.value)} />
    </label>
  );
  const col = (label: string, total: number, small: string) => (
    <div className="gd-bar__col">
      <b>{label}</b>
      <strong className="gd-bar__big">{money(total)}</strong>
      <small>{small}</small>
      <ul>
        <li><span>Per video</span><em>{n > 0 ? money(total / n) : '-'}</em></li>
        {!bill && <li><span>Covered by</span><em>{cover(total)}</em></li>}
      </ul>
    </div>
  );
  return (
    <div className="gd-calc gd-bar">
      <b className="gd-calc__title">{b.title}</b>
      <p className="gd-bar__q">Tap what you'd pay for</p>
      <div className="gd-calc__presets">
        {b.items.map((it, i) => (
          <button type="button" key={it.label} aria-pressed={on[i]} className={on[i] ? 'is-on' : ''} onClick={() => setOn(on.map((x, j) => (j === i ? !x : x)))}>
            {it.label}
          </button>
        ))}
      </div>
      <p className="gd-bar__q">Your numbers</p>
      <div className="gd-bar__fields">
        {bill ? (
          <label className="gd-calc__one gd-bar__slide">
            <span>Videos a month: <b>{videos}</b></span>
            <input type="range" min="1" max="60" value={videos} onChange={(e) => setVideos(e.target.value)} />
          </label>
        ) : field('Videos a month', videos, setVideos)}
        {b.payTitle && field(b.payField ?? b.payTitle, pay, setPay)}
        {!bill && field('Example rate, $ per 1,000 views', rpm, setRpm)}
      </div>
      <div className="gd-bar__cols" aria-live="polite" style={b.payTitle ? undefined : { gridTemplateColumns: '1fr' }}>
        {col(b.total ?? 'Yourself, with AI', self, bill ? 'a month' : 'a month in tools')}
        {b.payTitle && col(b.payTitle, paid, 'a month for the videos')}
      </div>
      {b.cap && n > b.cap.videos && <p className="gd-calc__vs"><Rich text={b.cap.text} /></p>}
      {b.note && <p className="gd-calc__note"><Rich text={b.note} /></p>}
    </div>
  );
}

function Hours({ b }: { b: Extract<Block, { type: 'hours' }> }) {
  const [mins, setMins] = useState(String(b.minutes));
  const m = Math.max(0, Number(mins.replace(/[^0-9.]/g, '')) || 0);
  const views = (h: number) => (m > 0 ? Math.ceil((h * 60) / m) : 0);
  return (
    <div className="gd-calc">
      <b className="gd-calc__title">{b.title}</b>
      <label className="gd-calc__one">
        <span>Minutes watched per view, on average</span>
        <input type="text" inputMode="decimal" value={mins} onChange={(e) => setMins(e.target.value)} />
      </label>
      {b.presets && (
        <div className="gd-calc__presets">
          {b.presets.map((p) => (
            <button type="button" key={p} onClick={() => setMins(String(p))} className={m === p ? 'is-on' : ''}>
              {p} min
            </button>
          ))}
        </div>
      )}
      {b.bars.map((bar) => (
        <div className="gd-calc__out" aria-live="polite" key={bar.label}>
          <span>{bar.label}: {bar.hours.toLocaleString('en-US')} hours × 60 ÷ {m || 0} min =</span>
          <strong>{m > 0 ? views(bar.hours).toLocaleString('en-US') + ' views' : 'type your minutes'}</strong>
        </div>
      ))}
      {b.versus && <p className="gd-calc__vs"><Rich text={b.versus} /></p>}
      {b.note && <p className="gd-calc__note"><Rich text={b.note} /></p>}
    </div>
  );
}

const num = (s: string) => Math.max(0, Math.floor(Number(s.replace(/[^0-9.]/g, '')) || 0));
const fmt = (n: number) => n.toLocaleString('en-US');
/** Millions as "9.76M" so Shorts numbers fit a phone column. */
const big = (n: number) => (n >= 1e6 ? `${Number((n / 1e6).toFixed(2))}M` : fmt(n));

/** "Does this hit me?": in the Partner Program already, or which bar applies and what is left. */
function BarCheck({ b }: { b: Extract<Block, { type: 'barcheck' }> }) {
  const [state, setState] = useState<'' | 'in' | 'out' | 'none'>('');
  const [subs, setSubs] = useState('');
  const [hours, setHours] = useState('');
  const [shorts, setShorts] = useState('');
  const s = num(subs);
  const h = num(hours);
  const v = num(shorts);
  const pick = (k: 'in' | 'out' | 'none') => {
    setState(k);
    if (k === 'none') { setSubs('0'); setHours('0'); setShorts('0'); }
  };
  const left = (bar: { subs: number; hours: number; shorts: number }) => ({
    subs: Math.max(0, bar.subs - s),
    hours: Math.max(0, bar.hours - h),
    shorts: Math.max(0, bar.shorts - v),
  });
  const gaps = b.bars.map(left);
  const meets = gaps.map((g) => g.subs === 0 && (g.hours === 0 || g.shorts === 0));
  const [first, later] = gaps;
  const addHours = later && first ? later.hours - first.hours : 0;
  const addShorts = later && first ? later.shorts - first.shorts : 0;
  const views = (hrs: number) => (b.minutes ? Math.ceil((hrs * 60) / b.minutes) : 0);
  const field = (label: string, val: string, set: (x: string) => void, ph: string) => (
    <label className="gd-calc__one">
      <span>{label}</span>
      <input type="text" inputMode="numeric" value={val} placeholder={ph} onChange={(e) => { set(e.target.value); if (state === 'none') setState('out'); }} />
    </label>
  );
  const choices: [typeof state, string][] = [['in', "Yes, I'm in"], ['out', 'No, not yet'], ['none', 'No channel yet']];
  return (
    <div className="gd-calc gd-bar">
      <b className="gd-calc__title">{b.title}</b>
      <p className="gd-bar__q">1. Is your channel already in the YouTube Partner Program?</p>
      <div className="gd-calc__presets" role="group" aria-label="Already in the Partner Program?">
        {choices.map(([k, label]) => (
          <button type="button" key={k} onClick={() => pick(k as 'in' | 'out' | 'none')} className={state === k ? 'is-on' : ''} aria-pressed={state === k}>
            {label}
          </button>
        ))}
      </div>
      {state === 'in' && (
        <div className="gd-calc__out gd-bar__in" aria-live="polite">
          <strong>February 1st doesn't change your bar.</strong>
          <span><Rich text={b.inAlready} /></span>
        </div>
      )}
      {(state === 'out' || state === 'none') && (
        <>
          <p className="gd-bar__q">2. Your numbers today{state === 'none' ? ' (a new channel starts at zero)' : ''}</p>
          <div className="gd-bar__fields">
            {field('Subscribers', subs, setSubs, 'e.g. 240')}
            {field('Public watch hours, last 12 months', hours, setHours, 'e.g. 600')}
            {field('Shorts views, last 90 days', shorts, setShorts, 'e.g. 150000')}
          </div>
          <div className="gd-bar__cols" aria-live="polite">
            {b.bars.map((bar, i) => {
              const g = gaps[i];
              return (
                <div className={'gd-bar__col' + (meets[i] ? ' is-met' : '')} key={bar.label}>
                  <b>{bar.label}</b>
                  <small>{fmt(bar.subs)} subs + {fmt(bar.hours)} hours, or {big(bar.shorts)} Shorts views</small>
                  {meets[i] ? (
                    <strong className="gd-bar__big">You meet it</strong>
                  ) : (
                    <ul>
                      <li><span>Subscribers</span><em>{g.subs ? fmt(g.subs) + ' to go' : 'met'}</em></li>
                      <li><span>Watch hours</span><em>{g.hours ? fmt(g.hours) + ' to go' : 'met'}</em></li>
                      {b.minutes && g.hours > 0 && (
                        <li className="gd-bar__views"><span>≈ {fmt(views(g.hours))} views at {b.minutes} min a view</span></li>
                      )}
                      <li><span>or Shorts views</span><em>{g.shorts ? big(g.shorts) + ' to go' : 'met'}</em></li>
                    </ul>
                  )}
                </div>
              );
            })}
          </div>
          {meets[0] ? (
            <p className="gd-calc__vs"><Rich text={b.met} /></p>
          ) : (
            later && (addHours > 0 || addShorts > 0) && (
              <p className="gd-calc__vs">
                <Rich text={b.wait} /> <span className="gd-bar__hl">{fmt(addHours)} watch hours</span> (or {big(addShorts)} Shorts views).
              </p>
            )
          )}
        </>
      )}
      {b.note && <p className="gd-calc__note"><Rich text={b.note} /></p>}
    </div>
  );
}

function ProofCards({ ids }: { ids: string[] }) {
  const items = ids.map((id) => PROOF[id]).filter(Boolean);
  return (
    <>
      <div className={'gd-proof' + (items.length === 1 ? ' gd-proof--one' : '')}>
        {items.map((p) => (
          <article className="gd-proof__card" key={p.id}>
            <div className="gd-proof__media">
              {p.video ? (
                <video src={p.video.src} poster={p.video.poster} controls playsInline preload="none" aria-label={p.alt} />
              ) : (
                <img src={p.img} alt={p.alt} loading="lazy" decoding="async" />
              )}
            </div>
            <div className="gd-proof__body">
              <span className="gd-proof__label"><Icon name="badge-check" /> Client result</span>
              <h4>{p.who}</h4>
              <p>{p.line}</p>
              {p.interview && (
                <a className="gd-proof__more" href={p.interview} target="_blank" rel="noreferrer">
                  <Icon name="play" /> Hear it from him
                </a>
              )}
            </div>
          </article>
        ))}
      </div>
      <p className="gd-proof__note">{PROOF_NOTE}</p>
    </>
  );
}

export function Blocks({ blocks }: { blocks: Block[] }) {
  return (
    <>
      {blocks.map((b, i) => (
        <BlockView b={b} key={i} />
      ))}
    </>
  );
}

function BlockView({ b }: { b: Block }) {
  switch (b.type) {
    case 'p':
      return (
        <p className={'gd-p' + (b.size ? ` gd-p--${b.size}` : '')}>
          {b.after ? <FromFeb before={b.text} after={b.after} /> : <Rich text={b.text} />}
        </p>
      );
    case 'steps':
      return (
        <ol className="gd-steps">
          {b.items.map((s, i) => (
            <li key={i}>
              <span className="gd-steps__n" aria-hidden="true">{i + 1}</span>
              <div className="gd-steps__body">
                <h3><Rich text={s.title} /></h3>
                {s.text && <p><Rich text={s.text} /></p>}
                {s.copy && <CopyBox label={s.copy.label} text={s.copy.text} />}
                {s.img && <Shot img={s.img} />}
              </div>
            </li>
          ))}
        </ol>
      );
    case 'copy':
      return <CopyBox label={b.label} text={b.text} />;
    case 'details':
      return (
        <details className="gd-more">
          <summary><Rich text={b.summary} /></summary>
          <div className="gd-more__body"><Blocks blocks={b.blocks} /></div>
        </details>
      );
    case 'figure':
      return <Shot img={b.img} />;
    case 'gallery':
      return (
        <div className="gd-gallery">
          {b.items.map((img) => (
            <Shot img={img} key={img.src} />
          ))}
        </div>
      );
    case 'split':
      return (
        <div className={'gd-split' + (b.flip ? ' gd-split--flip' : '')}>
          <div className="gd-split__img"><Shot img={b.img} /></div>
          <div className="gd-split__body"><Blocks blocks={b.blocks} /></div>
        </div>
      );
    case 'cards':
      return (
        <div className="gd-cards">
          {b.items.map((c, i) => (
            <div className="gd-card" key={i}>
              {b.numbered && <span className="gd-card__n">{String(i + 1).padStart(2, '0')}</span>}
              <div className="gd-card__body">
                <h3>
                  {c.icon && <Icon name={c.icon} />}
                  <span><Rich text={c.title} /></span>
                  {c.code && <code className="gd-code">{c.code}</code>}
                </h3>
                <p><Rich text={c.text} /></p>
              </div>
            </div>
          ))}
        </div>
      );
    case 'table':
      return (
        <div className={'gd-table' + (b.mono ? ' gd-table--mono' : '')}>
          {b.head && (
            <div className="gd-row gd-row--head">
              <span>{b.head[0]}</span>
              <span>{b.head[1]}</span>
            </div>
          )}
          {b.rows.map(([a, c]) => (
            <div className="gd-row" key={a}>
              <span className="gd-row__a">{b.mono ? <code className="gd-code">{a}</code> : <Rich text={a} />}</span>
              <span><Rich text={c} /></span>
            </div>
          ))}
        </div>
      );
    case 'board':
      return <Board b={b} />;
    case 'deadline':
      return <Deadline b={b} />;
    case 'channels':
      return <Channels b={b} />;
    case 'ideas':
      return <Ideas b={b} />;
    case 'howoften':
      return <HowOften b={b} />;
    case 'howlong':
      return <HowLong b={b} />;
    case 'twoweeks':
      return <TwoWeeks b={b} />;
    case 'storymap':
      return <StoryMap b={b} />;
    case 'plants':
      return <Plants b={b} />;
    case 'mover':
      return <Mover b={b} />;
    case 'toolate':
      return <TooLate b={b} />;
    case 'eightplan':
      return <EightPlan b={b} />;
    case 'isfull':
      return <IsFull b={b} />;
    case 'pickone':
      return <PickOne b={b} />;
    case 'ruleswitch':
      return <RuleSwitch b={b} />;
    case 'hoursleft':
      return <HoursLeft b={b} />;
    case 'fiveparts':
      return <FiveParts b={b} />;
    case 'flopdoctor':
      return <FlopDoctor b={b} />;
    case 'stuckcheck':
      return <StuckCheck b={b} />;
    case 'nextdoor':
      return <NextDoor b={b} />;
    case 'fivechecks':
      return <FiveChecks b={b} />;
    case 'titleswap':
      return <TitleSwap b={b} />;
    case 'myfive':
      return <MyFive b={b} />;
    case 'whoswitch':
      return <WhoSwitch b={b} />;
    case 'ifwho':
      return <IfWho who={b.who}><Blocks blocks={b.blocks} /></IfWho>;
    case 'filerank':
      return <FileRank b={b} />;
    case 'mashmix':
      return <MashMix b={b} />;
    case 'mashdone':
      return <MashDone b={b} />;
    case 'mashpairs':
      return <MashPairs b={b} />;
    case 'fillsheet':
      return <FillSheet b={b} />;
    case 'endsheet':
      return <EndSheet b={b} />;
    case 'owntitles':
      return <OwnTitles b={b} />;
    case 'guesspairs':
      return <GuessPairs b={b} />;
    case 'lastthree':
      return <LastThree b={b} />;
    case 'oldjob':
      return <OldJob b={b} />;
    case 'twenty':
      return <TwentyList b={b} />;
    case 'sunday':
      return <SundaySheet b={b} />;
    case 'fivex':
      return <FiveTimes b={b} />;
    case 'clip':
      return (
        <figure className={'gd-clip' + (b.tall ? ' is-tall' : '')}>
          <video src={b.src} poster={b.poster} controls playsInline preload="none" aria-label={b.alt} />
          <figcaption><Rich text={b.caption} /></figcaption>
        </figure>
      );
    case 'pervideo':
      return <PerVideo b={b} />;
    case 'threeshorts':
      return <ThreeShorts b={b} />;
    case 'tenpick':
      return <TenPick b={b} />;
    case 'fivelevels':
      return <FiveLevels b={b} />;
    case 'postcheck':
      return <PostCheck b={b} />;
    case 'nightone':
      return <NightSheet b={b} />;
    case 'month':
      return <MonthPlan b={b} />;
    case 'fifty':
      return <FiftyAsk b={b} />;
    case 'napkin':
      return <NapkinSheet b={b} />;
    case 'sixvideos':
      return <SixVideos b={b} />;
    case 'fiverows':
      return <FiveRows b={b} />;
    case 'kettle':
      return <KettleSheet b={b} />;
    case 'swappick':
      return <SwapPick b={b} />;
    case 'golist':
      return <GoList b={b} />;
    case 'tenends':
      return <TenEnds />;
    case 'feedperson':
      return <FeedPerson b={b} />;
    case 'deadcount':
      return <DeadCount b={b} />;
    case 'dropcheck':
      return <DropCheck b={b} />;
    case 'showncheck':
      return <ShownCheck b={b} />;
    case 'nicheboard':
      return <NicheBoard b={b} />;
    case 'viewsneed':
      return <ViewsNeed b={b} />;
    case 'week':
      return <WeekPlan b={b} />;
    case 'dayplan':
      return <DayPlan b={b} />;
    case 'diagnose':
      return <Diagnose b={b} />;
    case 'repeats':
      return <Repeats b={b} />;
    case 'prompts':
      return <Prompts b={b} />;
    case 'tiers':
      return <Tiers b={b} />;
    case 'kit':
      return <Kit b={b} />;
    case 'checklist':
      return <Checklist b={b} />;
    case 'grader':
      return <Grader b={b} />;
    case 'tracker':
      return <Tracker b={b} />;
    case 'calc':
      return <Calc b={b} />;
    case 'hours':
      return <Hours b={b} />;
    case 'costs':
      return <Costs b={b} />;
    case 'barcheck':
      return <BarCheck b={b} />;
    case 'callout':
      return (
        <div className={'gd-callout' + (b.tone === 'sand' ? ' gd-callout--sand' : '')}>
          <h3>{b.icon && <Icon name={b.icon} />} {b.title}</h3>
          {b.paras.map((p, i) => (
            <p key={i}><Rich text={p} /></p>
          ))}
        </div>
      );
    case 'links':
      return (
        <div className="gd-links">
          {b.items.map((l) => (
            <LinkBtn l={l} key={l.label} />
          ))}
        </div>
      );
    case 'entries':
      return (
        <div className="gd-entries">
          {b.items.map((e, i) => (
            <article className={'gd-entry' + (e.img ? ' gd-entry--img' : '')} key={i} id={typeof e.n === 'number' ? `n${e.n}` : undefined}>
              <header className="gd-entry__head">
                {e.n !== undefined && <span className="gd-entry__n">{typeof e.n === 'number' ? `#${e.n}` : e.n}</span>}
                <h3>
                  {e.icon && <Icon name={e.icon} />}
                  <span><Rich text={e.title} /></span>
                </h3>
              </header>
              {e.chips && (
                <div className="gd-chips">
                  {e.chips.map((c) => (
                    <span className="gd-chip" key={c}>{c}</span>
                  ))}
                </div>
              )}
              <div className="gd-entry__grid">
                {e.img && <div className="gd-entry__img"><Shot img={e.img} /></div>}
                <div className="gd-entry__body">
                  {e.rows?.map((r, j) => (
                    <p className={'gd-entry__row' + (r.accent ? ' is-accent' : '')} key={j}>
                      <b>{r.label}</b> <Rich text={r.text} />
                    </p>
                  ))}
                  {e.links && (
                    <div className="gd-links">
                      {e.links.map((l) => (
                        <LinkBtn l={l} key={l.href} />
                      ))}
                    </div>
                  )}
                  {e.more && (
                    <p className="gd-entry__more">
                      {e.more.label}:{' '}
                      {e.more.links.map((l, j) => (
                        <span key={l.href}>
                          {j > 0 && ', '}
                          <a href={hrefOf(l.href)} {...ext(l.href)}>{l.label}</a>
                        </span>
                      ))}
                    </p>
                  )}
                </div>
              </div>
            </article>
          ))}
        </div>
      );
    case 'proof':
      return (
        <div className="gd-proofblock">
          {b.title && <h3 className="gd-h3">{b.title}</h3>}
          {b.lead && <p className="gd-p"><Rich text={b.lead} /></p>}
          <ProofCards ids={b.ids} />
        </div>
      );
  }
}

export { ProofCards };

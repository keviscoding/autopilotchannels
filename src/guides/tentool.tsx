import type { Block } from './types';
import { Rich } from './rich';
import { CopyBtn, useSaved } from './sheets';
import { clean, S, type Say } from './follow';
import { Go, Out, Pick } from './followtools';

/** WALNUT: pick one of ten niches, check its first title, change it if somebody's just made it, copy the prompt. */
type Ten = { pick: string; title: string; made: '' | 'no' | 'yes'; read: string };
const NONE: Ten = { pick: '', title: '', made: '', read: '' };
type Niche = Extract<Block, { type: 'tenpick' }>['niches'][number];
export function readTen(f: Ten): Say {
  if (!f.pick) return S('wait', 'Pick one', "The one you'd happily read about for an evening.");
  if (!clean(f.title)) return S('wait', 'It needs a title', 'Tap one of ours, or type your own.');
  if (!f.made) return S('wait', 'Search it first', "It opens on this month. **Look for a video that's nearly the same.**");
  if (f.made === 'yes') return S('mind', 'Change one thing', "Tap another one, or type your own. **Then search that.**");
  if (!clean(f.read)) return S('wait', 'Now find two places to read about it', "Put them in the box. If you can't find two, change the title.");
  return S('ok', "That's your first video", 'Copy the prompt, and paste in what you read. **Check every fact it gives you back.**');
}
export const tenPrompt = (f: Ten, n: Niche) => `I'm making my first YouTube video. Nobody's on camera, just a voice and pictures.

Title: ${clean(f.title)}
Niche: ${n.name}
Where I read about it: ${clean(f.read) || '[two places]'}
What I read: [paste it here]

Do these in order:
1. List the strangest true things in what I pasted, with the sentence each one came from.
2. Write the first 20 seconds. Start with the strangest one. Don't say hello, and don't say what the video's about to do.
3. Split the rest into six to eight parts. Give each part one thing people won't know.
4. For each part, tell me what's on screen, and what I should search to find a picture I'm allowed to use.

Plain words, short sentences. Only use what I pasted. If something's missing, ask me. Don't guess.
This is the hard part of this niche, so watch for it: ${n.hard}`;
export function TenPick({ b }: { b: Extract<Block, { type: 'tenpick' }> }) {
  const [f, save] = useSaved<Ten>('gd-walnut', NONE, (x) => !!x && typeof x === 'object' && Object.keys(NONE).every((k) => typeof (x as Record<string, unknown>)[k] === 'string'));
  const n = b.niches.find((x) => x.name === f.pick);
  const title = (t: string) => save({ ...f, title: t, made: '' });
  return (
    <div className="gd-end gd-ten">
      <b className="gd-end__title">{b.title}</b>
      <div className="gd-ten__pick" role="group" aria-label="Pick a niche">
        {b.niches.map((x) => (
          <button key={x.name} type="button" aria-pressed={f.pick === x.name} className={f.pick === x.name ? 'is-on' : undefined} onClick={() => save({ ...NONE, pick: x.name, title: x.titles[0] })}>{x.name}</button>
        ))}
      </div>
      {n && (
        <>
          <label><span>Your first video</span><textarea rows={2} maxLength={100} value={f.title} onChange={(e) => title(e.target.value)} /></label>
          {f.made === 'yes' && (
            <div className="gd-ten__swap">
              {n.titles.filter((t) => t !== f.title).map((t) => <button key={t} type="button" onClick={() => title(t)}>{t}</button>)}
            </div>
          )}
          {clean(f.title) && <div className="gd-end__foot"><Go rel q={f.title} label="Search it, this month" /></div>}
          {clean(f.title) && <Pick ask="Has somebody just made it?" v={f.made} opts={[['no', 'No'], ['yes', 'Yes, nearly the same']]} onPick={(made) => save({ ...f, made })} />}
          {f.made === 'no' && <label><span>Two places you'll read about it</span><input type="text" maxLength={200} value={f.read} placeholder={`like: ${n.read}`} onChange={(e) => save({ ...f, read: e.target.value })} /></label>}
        </>
      )}
      <Out r={readTen(n ? f : { ...f, pick: '' })} />
      {n && (
        <div className="gd-end__foot">
          {f.made === 'no' && clean(f.title) && <CopyBtn label="Copy the prompt" text={() => tenPrompt(f, n)} />}
          <button type="button" onClick={() => save(NONE)}>Start again</button>
        </div>
      )}
      {b.note && <p className="gd-end__note"><Rich text={b.note} /></p>}
    </div>
  );
}

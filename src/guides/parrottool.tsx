import type { Block } from './types';
import { Rich } from './rich';
import { CopyBtn, useSaved } from './sheets';
import { clean } from './follow';
import { Out, Pick } from './followtools';
import { NO_POST, postAsk, postNotes, readLines, readPost, type Post } from './parrot';

/** PARROT: the check before you post. */
export function PostCheck({ b }: { b: Extract<Block, { type: 'postcheck' }> }) {
  const [p, save] = useSaved<Post>('gd-parrot', NO_POST, (x) => !!x && typeof x === 'object' && Object.keys(NO_POST).every((k) => typeof (x as Record<string, unknown>)[k] === 'string'));
  const put = (n: Partial<Post>) => save({ ...p, ...n });
  const lines = readLines(p.script);
  const bad = lines.filter((l) => l.why === 'worn');
  const plain = lines.filter((l) => l.why === 'plain');
  return (
    <div className="gd-end gd-post">
      <b className="gd-end__title">{b.title}</b>
      <Pick ask="1. Eyes shut, 30 seconds. What did they say?" v={p.ear} opts={[['person', 'Sounds like a person'], ['robot', 'Robot']]} onPick={(ear) => put({ ear })} />
      <label><span>2. One real thing I found</span><textarea rows={3} maxLength={300} value={p.thing} placeholder={b.example.thing} onChange={(e) => put({ thing: e.target.value })} /></label>
      <label><span>3. My script</span><textarea rows={7} maxLength={20000} value={p.script} placeholder="Paste it here. It stays on your phone." onChange={(e) => put({ script: e.target.value })} /></label>
      {!clean(p.script) && <div className="gd-end__foot"><button type="button" onClick={() => put({ script: b.example.script })}>Try it with a lazy one</button></div>}
      {lines.length > 0 && (
        <div className="gd-post__lines" aria-live="polite">
          <b>{bad.length ? `${bad.length} worn-out ${bad.length === 1 ? 'line' : 'lines'}` : 'No worn-out lines found'}</b>
          {bad.slice(0, 12).map((l, i) => <p key={i} className="is-bad">{l.t}</p>)}
          {plain.length > 0 && (
            <details>
              <summary>{plain.length} with no number or name in {plain.length === 1 ? 'it' : 'them'}</summary>
              <p className="gd-end__note">Some of these will be fine. Read each one and ask: could it be in anybody's video?</p>
              {plain.slice(0, 20).map((l, i) => <p key={i}>{l.t}</p>)}
            </details>
          )}
          <CopyBtn label="Copy the prompt that fixes it" text={() => postAsk(p)} done="Copied. Paste it into Claude." />
        </div>
      )}
      <Pick ask="4. My last three videos. Same pictures, same music, same story?" v={p.same} opts={[['no', "No, they're different"], ['yes', 'Pretty much']]} onPick={(same) => put({ same })} />
      <label><span>What they'll only find out in this one</span><textarea rows={2} maxLength={200} value={p.only} placeholder={b.example.only} onChange={(e) => put({ only: e.target.value })} /></label>
      <Out r={readPost(p)} />
      <div className="gd-end__foot">
        <CopyBtn label="Copy my notes" text={() => postNotes(p)} />
        <button type="button" onClick={() => save(NO_POST)}>Next video</button>
      </div>
      {b.note && <p className="gd-end__note"><Rich text={b.note} /></p>}
    </div>
  );
}

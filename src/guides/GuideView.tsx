import { useEffect } from 'react';
import type { GuideSpec } from './types';
import { Blocks, Icon, ProofCards, Shot } from './blocks';
import { CallVideo } from './firsttools';
import { Rich, scrollToId } from './rich';
import { captureAttribution } from '../attribution';
import './guides.css';

/** "START HERE" -> ig-starthere: a word said as two is shown with its space, and tagged without it. */
const tagOf = (word: string) => `ig-${word.toLowerCase().replaceAll(' ', '')}`;

/** The tag that follows the reader to the free training: whatever ?source= the DM link carried, else ig-<keyword>. */
export function guideSource(spec: GuideSpec): string {
  const q = new URLSearchParams(
    [window.location.search.replace(/^\?/, ''), window.location.hash.split('?')[1] || ''].filter(Boolean).join('&'),
  );
  const incoming = (q.get('source') || '').trim();
  if (/^[a-z0-9][a-z0-9_-]{0,60}$/i.test(incoming)) return incoming;
  return spec.source || tagOf(spec.keyword);
}

/** The word this reader commented: ?source=ig-<word> when it is one of this page's own words, else the page's keyword.
 *  It always returns a string from the spec, so nothing typed into the URL can reach the page. */
export function commentedWord(spec: GuideSpec, source: string): string {
  const said = source.toLowerCase();
  return [spec.keyword, ...(spec.alsoWords || [])].find((w) => said === tagOf(w)) || spec.keyword;
}

function Logo() {
  return (
    <a href="#/" className="logo" aria-label="HeadStart Channels home" style={{ textDecoration: 'none' }}>
      <svg className="logo__mark" viewBox="0 0 64 64" fill="none" aria-hidden="true">
        <path d="M16 22 L28 32 L16 42" stroke="#8FCFAE" strokeWidth="8" strokeLinecap="round" strokeLinejoin="round" />
        <path d="M32 18 L48 32 L32 46" stroke="#15875B" strokeWidth="9" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
      <span className="logo__word"><b>HeadStart</b> <span>Channels</span></span>
    </a>
  );
}

/** Title with *emphasis* in brand green. */
function Title({ text }: { text: string }) {
  return <Rich text={text} />;
}

export default function GuideView({ spec }: { spec: GuideSpec }) {
  const source = guideSource(spec);
  const word = commentedWord(spec, source);
  const training = `/free-training?source=${encodeURIComponent(source)}`;
  const toc = spec.sections.filter((s) => s.title);

  useEffect(() => {
    document.title = spec.meta.title;
    captureAttribution(); // first/latest touch now records this guide and its ?source=
    window.scrollTo(0, 0);
    // A link from another guide to one part of this one: ?part=<section id>.
    const part = new URLSearchParams(window.location.hash.split('?')[1] || window.location.search).get('part');
    if (!part) return;
    const wait = window.setTimeout(() => scrollToId(part), 300);
    return () => window.clearTimeout(wait);
  }, [spec]);

  const goto = (id: string) => (e: React.MouseEvent) => {
    // Hash routing owns location.hash, so anchors scroll by hand.
    e.preventDefault();
    scrollToId(id);
  };

  return (
    <main className="gd">
      <nav className="nav gd-nav">
        <div className="container nav__inner">
          <Logo />
          <span className="gd-nav__tag">Free guide</span>
        </div>
      </nav>

      <header className="gd-hero">
        <div className="container gd-hero__in">
          <div className="gd-hero__copy">
            <div className="gd-by">
              <img src="/guide/_shared/kevis.jpg" alt="" width={44} height={44} />
              <div>
                <b>Kevis Marr</b> <span className="gd-by__h">@kevis.marr</span>
                <span className="gd-by__v">
                  You commented <b>{word}</b> on {spec.video.ref || `“${spec.video.title}”`}. {spec.video.here || 'Here is all of it.'}
                </span>
              </div>
            </div>
            <span className="pill-tag gd-hero__kicker">{spec.hero.kicker}</span>
            <h1><Title text={spec.hero.title} /></h1>
            <p className="gd-hero__sub"><Rich text={spec.hero.sub} /></p>
            {spec.hero.training && (
              <div className="gd-hero__training">
                <a className="btn btn--primary btn--lg" href={training}>
                  <Icon name="play" /> Watch the free training
                </a>
                <p><Rich text={spec.hero.training} /></p>
              </div>
            )}
            {spec.hero.facts && (
              <ul className="gd-facts">
                {spec.hero.facts.map((f) => (
                  <li key={f}><Icon name="check" /> <Rich text={f} /></li>
                ))}
              </ul>
            )}
          </div>
          {spec.hero.call && <div className="gd-hero__media gd-hero__media--call"><CallVideo c={spec.hero.call} /></div>}
          {(spec.hero.img || spec.hero.fan) && (
            <div className="gd-hero__media">
              {spec.hero.fan ? (
                <div className="gd-fan">
                  {spec.hero.fan.map((img, i) => (
                    <div className={`gd-fan__i gd-fan__i--${i}`} key={img.src}>
                      <Shot img={{ ...img, caption: undefined }} eager />
                    </div>
                  ))}
                </div>
              ) : (
                spec.hero.img && <Shot img={spec.hero.img} eager />
              )}
            </div>
          )}
        </div>
        {toc.length > 2 && (
          <div className="container gd-toc-wrap">
            <nav className="gd-toc" aria-label="Inside this guide">
              <span className="gd-toc__h">Inside this guide</span>
              <ol>
                {toc.map((s) => (
                  <li key={s.id}>
                    <a href={`#${s.id}`} onClick={goto(s.id)}>{s.nav || s.title}</a>
                  </li>
                ))}
                {!spec.noPitch && (
                  <>
                    <li>
                      <a href="#results" onClick={goto('results')}>Real results</a>
                    </li>
                    <li>
                      <a href="#training" onClick={goto('training')}>The free training</a>
                    </li>
                  </>
                )}
              </ol>
            </nav>
          </div>
        )}
      </header>

      {spec.sections.map((s) => (
        <section className={'gd-sec' + (s.tone === 'sand' ? ' gd-sec--sand' : '')} id={s.id} key={s.id}>
          <div className="container gd-sec__in">
            {s.kicker && <span className="gd-sec__kicker">{s.kicker}</span>}
            <h2 className="gd-h2"><Rich text={s.title} /></h2>
            {s.lead && <p className="gd-lead"><Rich text={s.lead} /></p>}
            <Blocks blocks={s.blocks} />
          </div>
        </section>
      ))}

      {!spec.noPitch && (<>
      <section className="gd-sec gd-sec--sand" id="results">
        <div className="container gd-sec__in">
          <span className="gd-sec__kicker">Skin in the game</span>
          <h2 className="gd-h2"><Rich text={spec.proof.title} /></h2>
          {spec.proof.lead && <p className="gd-lead"><Rich text={spec.proof.lead} /></p>}
          <ProofCards ids={spec.proof.ids} />
        </div>
      </section>

      <section className="gd-vsl-sec" id="training">
        <div className="container gd-vsl-sec__in">
          <span className="gd-vsl-sec__kicker">Free 22-minute training</span>
          <h2><Rich text={spec.vsl.title} /></h2>
          {spec.vsl.body.map((p, i) => (
            <p className="gd-vsl-sec__p" key={i}><Rich text={p.replaceAll('{{WORD}}', word)} /></p>
          ))}
          <a className="gd-vsl" href={training} aria-label="Play the free 22-minute training">
            <span className="gd-vsl__screen">
              <img src="/guide/_shared/vsl-training.jpg" alt="" loading="lazy" decoding="async" />
              <span className="gd-vsl__play" aria-hidden="true">
                <svg viewBox="0 0 24 24"><path d="M8 5.5v13l11-6.5z" fill="currentColor" /></svg>
              </span>
            </span>
            <span className="gd-vsl__bar" aria-hidden="true">
              <svg viewBox="0 0 24 24"><path d="M8 5.5v13l11-6.5z" fill="currentColor" /></svg>
              <span className="gd-vsl__label">{spec.ad ? 'How to build a faceless channel beside your job' : 'How to build YouTube income beside your job'}</span>
              <span className="gd-vsl__dur">22:01</span>
            </span>
          </a>
          <a className="btn btn--primary btn--lg gd-vsl-sec__btn" href={training}>
            {spec.vsl.button || 'Watch the free training'} <Icon name="arrow-right" />
          </a>
          <p className="gd-vsl-sec__small">On demand, free. Scroll past the video and you will see what clients did with it.</p>
        </div>
      </section>

      </>)}

      <footer className="footer gd-foot">
        <div className="container">
          <p className="gd-foot__asof">
            {spec.asOf === 'undated' ? 'Screenshots and figures on this page are from the day we took them. They move every day, so go and look for yourself.' : <>Screenshots and figures on this page are from {spec.asOf}. Channels move every day: go and look rather than take our word for it.</>}
          </p>
          <div className="footer__legal" style={{ borderTop: 'none', marginTop: 0, paddingTop: 0 }}>
            <p>
              Everything on this page is educational. Channel figures are snapshots, not promises, and plenty of people who
              try this never earn from it. We make no claim of income and nothing here is financial advice. Third-party
              channels and tools are shown as public examples; we are not affiliated with them.{' '}
              <a href="#/privacy">Privacy</a>. &copy; 2026 HeadStart
              Channels, CREATIVETUBE LTD.
            </p>
          </div>
        </div>
      </footer>
    </main>
  );
}

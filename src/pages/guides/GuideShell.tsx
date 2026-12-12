import { useEffect, useRef, useState, type ReactNode } from 'react';

/** Shared frame for the lead-magnet pages a bespoke Instagram video sends people to
 *  (comment the keyword -> ManyChat DM -> this page). Each page delivers the whole
 *  thing the video promised, then opens one loop to the free training, never the VSL. */

export function Icon({ name }: { name: string }) {
  const ref = useRef<HTMLSpanElement>(null);
  useEffect(() => {
    const el = ref.current;
    if (el && (window as any).lucide) {
      el.innerHTML = '';
      const i = document.createElement('i');
      i.setAttribute('data-lucide', name);
      el.appendChild(i);
      (window as any).lucide.createIcons();
    }
  }, [name]);
  return <span ref={ref} style={{ display: 'inline-flex', lineHeight: 0 }} />;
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

/** A block of text to paste somewhere, with a Copy button that says when it worked. */
export function CopyBox({ text, label }: { text: string; label?: string }) {
  const [done, setDone] = useState(false);
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(text);
      setDone(true);
      window.setTimeout(() => setDone(false), 1800);
    } catch {
      setDone(false); // no clipboard (old browser, in-app webview): the text is still selectable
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

/** Where the free training lives, tagged with the guide it came from. */
export function trainingHref(source: string) {
  return `/free-training?source=${encodeURIComponent(source)}`;
}

/** The one loop at the end of every guide: the free training (testimonials under it), never the VSL. */
export function TrainingLoop({ source, lead, children }: { source: string; lead: string; children: ReactNode }) {
  return (
    <section className="section section--sand">
      <div className="container container--narrow gd-loop">
        <span className="pill-tag">Free 22-minute training</span>
        <h2 className="section-title">{lead}</h2>
        <div className="gd-loop__body">{children}</div>
        <div className="tk-cta__act">
          <a className="btn btn--primary btn--lg" href={trainingHref(source)}>
            Watch the free training <Icon name="arrow-right" />
          </a>
          <span className="tk-cta__alt">On demand. Scroll past the video and you will see what clients did with it.</span>
        </div>
      </div>
    </section>
  );
}

export function GuidePage({ source, children }: { source: string; children: ReactNode }) {
  useEffect(() => {
    window.scrollTo(0, 0);
  }, []);
  return (
    <main className="wb gd">
      <nav className="nav">
        <div className="container nav__inner">
          <Logo />
          <div className="nav__cta">
            <a className="btn btn--secondary" href={trainingHref(source)}>
              Free training
            </a>
          </div>
        </div>
      </nav>
      {children}
      <footer className="footer">
        <div className="container">
          <div className="footer__legal" style={{ borderTop: 'none', marginTop: 0, paddingTop: 0 }}>
            <p>
              Everything on this page is educational. Channel figures are snapshots from when the video was made, not
              promises, and plenty of people who try this never earn from it. We make no claim of income and nothing
              here is financial advice. &copy; 2026 HeadStart Channels, CREATIVETUBE LTD.
            </p>
          </div>
        </div>
      </footer>
    </main>
  );
}

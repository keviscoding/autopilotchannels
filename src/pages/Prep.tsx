import { useEffect, useRef, useState } from 'react';
import YtClip from '../components/YtClip';
import WinsCarousel from '../components/WinsCarousel';

function Icon({ name }: { name: string }) {
  const ref = useRef<HTMLSpanElement>(null);
  useEffect(() => {
    const el = ref.current;
    const lucide = (window as Window & { lucide?: { createIcons: () => void } }).lucide;
    if (el && lucide) {
      el.innerHTML = '';
      const i = document.createElement('i');
      i.setAttribute('data-lucide', name);
      el.appendChild(i);
      lucide.createIcons();
    }
  }, [name]);
  return <span ref={ref} style={{ display: 'inline-flex', lineHeight: 0 }} />;
}

/** `now`: on screen from the start. Video cards use it, because a half-faded card looks like a blank white one. */
function Reveal({ children, className = '', delay = 0, style, now = false }: { children: React.ReactNode; className?: string; delay?: number; style?: React.CSSProperties; now?: boolean }) {
  const ref = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(now);
  useEffect(() => {
    const el = ref.current;
    if (!el || visible) return;
    let done = false;
    const check = () => {
      if (done || !el) return;
      if (el.getBoundingClientRect().top < window.innerHeight * 0.92) {
        done = true;
        setTimeout(() => setVisible(true), delay);
        window.removeEventListener('scroll', check);
      }
    };
    check();
    window.addEventListener('scroll', check, { passive: true });
    return () => window.removeEventListener('scroll', check);
  }, [delay, visible]);
  return <div ref={ref} className={('reveal ' + (visible ? 'in ' : '') + className).trim()} style={style}>{children}</div>;
}

function Logo() {
  return (
    <a
      href="#top"
      onClick={(e) => { e.preventDefault(); window.scrollTo({ top: 0, behavior: 'smooth' }); }}
      className="logo"
      aria-label="HeadStart Channels"
    >
      <svg className="logo__mark" viewBox="0 0 64 64" fill="none" aria-hidden="true">
        <path d="M16 22 L28 32 L16 42" stroke="#8FCFAE" strokeWidth="8" strokeLinecap="round" strokeLinejoin="round" />
        <path d="M32 18 L48 32 L32 46" stroke="#15875B" strokeWidth="9" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
      <span className="logo__word"><b>HeadStart</b> <span>Channels</span></span>
    </a>
  );
}

/* Captions and files are the homepage #results section (LandingPage.tsx).
   Do not add figures that are not already on that page. */
const proofCards = [
  { name: 'Theo', result: 'Went from nothing to $43,000 in a month', src: '/theo-dashboard.jpeg' },
  { name: 'Fahad', result: 'Monetised in 29 days', src: '/fahad-29days.jpeg' },
  { name: 'Anton', result: '100K subscribers in 30 days', src: '/anton-100k.jpeg' },
  { name: 'Pluto', result: '149M views and 38.7K new subscribers in 28 days', src: '/pluto-149m.jpeg' },
];

const videoStories = [
  { id: 'YOALp81wuhU', name: 'Sasha', caption: '53, new to YouTube, monetised in 17 days' },
  { id: 'JKAP6p9nnh8', name: 'Fahad', caption: 'From a few hundred views to 15 million' },
  { id: 'PmCeZxdI2nI', name: 'Anton', caption: '100K subscribers in 30 days' },
  { id: 'q9mYCUKB5Vk', name: 'Pluto', caption: 'A job, a family, and a channel that pays' },
  { id: 'nMcltSa9_vw', name: 'Rich', caption: '$329 a day from 30-second videos' },
  { id: 'mcns8yAYJU8', name: 'Guilherme', caption: 'From flatlined uploads to $7K a month' },
];

const moreResults = [
  { name: 'Sasha', result: '1.4M views and $2,151 in 20 days', src: '/sasha-revenue.jpeg', aspect: 'landscape' },
  { name: 'Pinoxy', result: '67M views and $7,573 in 28 days', src: '/pinoxy-revenue.png', aspect: 'landscape' },
  { name: 'Theo', result: '$43,000 in a month', src: '/theo-43k.png', aspect: 'portrait' },
  { name: 'Bara', result: 'Silver play button on the wall', src: '/bara-playbutton.jpeg', aspect: 'portrait' },
];

const HOME_VSL_ID = 'FsUeuMprk2STLfto';

export default function Prep() {
  useEffect(() => {
    const script = document.createElement('script');
    script.type = 'text/javascript';
    script.textContent = `
      (function (v, i, d, a, l, y, t, c, s) {
        y='_'+d.toLowerCase();c=d+'L';if(!v[d]){v[d]={};}if(!v[c]){v[c]={};}if(!v[y]){v[y]={};}var vl='Loader',vli=v[y][vl],vsl=v[c][vl+'Script'],vlf=v[c][vl+'Loaded'],ve='Embed';
        if(!vsl){vsl=function(u,cb){if(t){cb();return;}s=i.createElement("script");s.type="text/javascript";s.async=1;s.src=u;if(s.readyState){s.onreadystatechange=function(){if(s.readyState==="loaded"||s.readyState=="complete"){s.onreadystatechange=null;vlf=1;cb();}};}else{s.onload=function(){vlf=1;cb();};}i.getElementsByTagName("head")[0].appendChild(s);};}
        vsl(l+'loader.min.js',function(){if(!vli){var vlc=v[c][vl];vli=new vlc();}vli.loadScript(l+'player.min.js',function(){var vec=v[d][ve];t=new vec();t.run(a);});});
      })(window, document, 'Vidalytics', 'vidalytics_embed_${HOME_VSL_ID}', 'https://fast.vidalytics.com/embeds/tlH3XS0p/${HOME_VSL_ID}/');
    `;
    document.head.appendChild(script);
    return () => { if (script.parentNode) script.parentNode.removeChild(script); };
  }, []);

  return (
    <>
      <header id="top" style={{ padding: '32px 20px 8px', textAlign: 'center' }}>
        <div style={{ display: 'flex', justifyContent: 'center', marginBottom: 28 }}>
          <Logo />
        </div>
        <h1 style={{
          fontFamily: 'var(--font-display)', fontWeight: 800,
          fontSize: 'clamp(2.05rem, 1.35rem + 3vw, 3.15rem)', lineHeight: 1.08, letterSpacing: '-0.02em',
          color: 'var(--ink-900)', margin: '0 auto', maxWidth: '18ch',
        }}>
          You're booked. Watch this before your call.
        </h1>
        <p style={{
          fontSize: 'var(--fs-lead)', lineHeight: 1.5, color: 'var(--fg-muted)',
          margin: '18px auto 0', maxWidth: '36ch',
        }}>
          We'll cover your biggest struggle, your biggest goal, and a game plan. Bring a pen and paper.
        </p>
        <div className="frame" style={{ maxWidth: 760, margin: '28px auto 0' }}>
          <div
            id={`vidalytics_embed_${HOME_VSL_ID}`}
            style={{ width: '100%', position: 'relative', paddingTop: '56.25%' }}
          />
        </div>
      </header>

      <section className="section section--sand" id="results">
        <div className="container">
          <Reveal className="center" style={{ maxWidth: 720, margin: '0 auto' }}>
            <h2 className="section-title">This is what happened for people who got on the same call you just booked.</h2>
            <p className="section-lead">
              Noah kept his job the entire time. He works in IT in the States. Seven weeks or so after his
              channel was installed, this is what the last 28 days looked like.
            </p>
          </Reveal>

          <Reveal now className="case">
            <div className="case__meta">
              <span className="case__who">Noah · United States · works in IT</span>
              <span className="case__keep">Still in the 9 to 5</span>
            </div>
            <div className="frame" style={{ borderRadius: 16, margin: '0 0 22px' }}>
              <YtClip id="0lMNtHqY3fU" title="Noah on his channel" />
            </div>
            <p>
              $6,727.73 and 698.6K views in his last 28 days, on about fifteen to twenty minutes a day.
              He posts and does the thumbnails, the team makes the videos, and the channel belongs to him.
              That's the whole point of the install, and it's a very different thing from a hundred
              thousand subscribers in a month or somebody getting lucky once.
            </p>
          </Reveal>

          <Reveal className="center" style={{ marginTop: 64 }}>
            <h3 style={{ fontFamily: 'var(--font-display)', fontWeight: 700, fontSize: 26, color: 'var(--ink-900)', margin: '0 auto 10px', maxWidth: '22ch' }}>
              Other channels we've been behind
            </h3>
            <p style={{ fontSize: 16, color: 'var(--fg-muted)', margin: '0 auto', maxWidth: '46ch', lineHeight: 1.6 }}>
              Different niches, different people, same approach. Have a look through them.
            </p>
          </Reveal>

          <Reveal now className="proof-card" style={{ maxWidth: 380, margin: '32px auto 0' }}>
            <div style={{ borderBottom: '1px solid var(--line)' }}>
              <video
                src="/ryan-story.mp4"
                poster="/ryan-poster.jpg"
                controls
                playsInline
                preload="none"
                aria-label="Ryan talks about the first weeks on YouTube"
                style={{ width: '100%', height: 'auto', aspectRatio: '9 / 16', display: 'block', background: '#111' }}
              />
            </div>
            <div className="proof-card__body">
              <span className="proof-card__label"><Icon name="badge-check" /> Client result</span>
              <h4>Ryan, Australia</h4>
              <p>First three videos got 92 impressions. Then one got 335,000 views.</p>
              <p style={{ fontSize: 13, marginTop: 8 }}>Not typical. Most people take longer, and some never earn anything.</p>
            </div>
          </Reveal>

          <div className="yt-grid">
            {videoStories.map((v) => (
              <Reveal now className="proof-card" key={v.id}>
                <YtClip id={v.id} title={`${v.name} on his channel`} />
                <div className="proof-card__body">
                  <span className="proof-card__label"><Icon name="badge-check" /> Client result</span>
                  <h4>{v.name}</h4>
                  <p>{v.caption}</p>
                </div>
              </Reveal>
            ))}
          </div>

          <Reveal now className="proof-card" style={{ maxWidth: 380, margin: '32px auto 0' }}>
            <div style={{ borderBottom: '1px solid var(--line)' }}>
              <video
                src="/mike-stats.mp4"
                poster="/mike-revenue.png"
                controls
                playsInline
                preload="metadata"
                style={{ width: '100%', height: 'auto', display: 'block', background: '#111' }}
              />
            </div>
            <div className="proof-card__body">
              <span className="proof-card__label"><Icon name="badge-check" /> Client result</span>
              <h4>Mike, in the UK</h4>
              <p>85.5M views and $16,427 in 28 days</p>
            </div>
          </Reveal>

          <Reveal now className="proof-card" style={{ maxWidth: 560, margin: '24px auto 0' }}>
            <div style={{ borderBottom: '1px solid var(--line)' }}>
              <video
                src="/pamela-stats.mp4"
                poster="/pamela-poster.jpg"
                controls
                playsInline
                preload="metadata"
                style={{ width: '100%', height: 'auto', display: 'block', background: '#111' }}
              />
            </div>
            <div className="proof-card__body">
              <span className="proof-card__label"><Icon name="badge-check" /> Client result</span>
              <h4>Pamela, in Australia</h4>
              <p>Past $10k a month, working on the channel once her kids are in bed</p>
            </div>
          </Reveal>

          <div className="proof-grid">
            {proofCards.map((t, i) => (
              <Reveal className="proof-card" key={t.name + i} delay={(i % 2) * 90}>
                <div style={{ borderBottom: '1px solid var(--line)' }}>
                  <img src={t.src} alt={`${t.name} results`} style={{ width: '100%', height: 'auto', display: 'block' }} loading="lazy" />
                </div>
                <div className="proof-card__body">
                  <span className="proof-card__label"><Icon name="badge-check" /> Client result</span>
                  <h4>{t.name}</h4>
                  <p>{t.result}</p>
                </div>
              </Reveal>
            ))}
          </div>

          <div className="yt-grid">
            {moreResults.filter((r) => r.aspect === 'landscape').map((item, i) => (
              <Reveal key={item.src} delay={i * 60} className="proof-card">
                <div style={{ borderBottom: '1px solid var(--line)' }}>
                  <img src={item.src} alt={`${item.name} results`} style={{ width: '100%', height: 'auto', display: 'block' }} loading="lazy" />
                </div>
                <div className="proof-card__body">
                  <span className="proof-card__label"><Icon name="badge-check" /> Client result</span>
                  <h4>{item.name}</h4>
                  <p>{item.result}</p>
                </div>
              </Reveal>
            ))}
          </div>
          <div className="yt-grid" style={{ marginTop: 22 }}>
            {moreResults.filter((r) => r.aspect === 'portrait').map((item, i) => (
              <Reveal key={item.src} delay={i * 60} className="proof-card">
                <div style={{ borderBottom: '1px solid var(--line)' }}>
                  <img src={item.src} alt={`${item.name} results`} style={{ width: '100%', height: 'auto', display: 'block' }} loading="lazy" />
                </div>
                <div className="proof-card__body">
                  <span className="proof-card__label"><Icon name="badge-check" /> Client result</span>
                  <h4>{item.name}</h4>
                  <p>{item.result}</p>
                </div>
              </Reveal>
            ))}
          </div>

          <Reveal className="disclaimer">
            <Icon name="info" />
            <span>
              These are real client results and they're examples, not averages, and not a promise of
              income. What any channel earns comes down to the niche, the work that goes in, and plenty
              of things nobody controls.
            </span>
          </Reveal>
        </div>
      </section>

      <section className="section" id="wins">
        <div className="container">
          <Reveal className="center" style={{ maxWidth: 720, margin: '0 auto' }}>
            <h2 className="section-title">Flip through more of them</h2>
            <p className="section-lead">More results from people who got on this call.</p>
          </Reveal>
          <WinsCarousel />
        </div>
      </section>

      <p style={{
        textAlign: 'center', fontSize: 16, color: 'var(--fg-muted)',
        margin: 0, padding: '8px 20px 64px',
      }}>
        See you on the call.
      </p>
    </>
  );
}

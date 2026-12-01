import { useEffect } from 'react';

// Same pre-call player as /booked. One embed only: the transfer
// walkthrough (Xs9145qvedPuS6ij) stays on the post-booking page.
const CALL_EMBED_ID = 'v3szB3EcYEolP8BX';
const PAGE_TITLE = 'How Ryan hit 335k views 13 days after joining – LIVE COACHING CALL';

function Logo() {
  return (
    <a href="/" className="logo" aria-label="HeadStart Channels home" style={{ textDecoration: 'none' }}>
      <svg className="logo__mark" viewBox="0 0 64 64" fill="none" aria-hidden="true">
        <path d="M16 22 L28 32 L16 42" stroke="#8FCFAE" strokeWidth="8" strokeLinecap="round" strokeLinejoin="round" />
        <path d="M32 18 L48 32 L32 46" stroke="#15875B" strokeWidth="9" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
      <span className="logo__word"><b>HeadStart</b> <span>Channels</span></span>
    </a>
  );
}

export default function WeeklyCall() {
  useEffect(() => {
    const previous = document.title;
    document.title = PAGE_TITLE;
    return () => {
      document.title = previous;
    };
  }, []);

  // Single-embed loader, the same snippet the homepage and the booked
  // page's walkthrough use. This page has one player, so it does not need
  // the two-embed startup the booked page uses to keep its players apart.
  useEffect(() => {
    const id = CALL_EMBED_ID;
    const script = document.createElement('script');
    script.type = 'text/javascript';
    script.textContent = `
      (function (v, i, d, a, l, y, t, c, s) {
        y='_'+d.toLowerCase();c=d+'L';if(!v[d]){v[d]={};}if(!v[c]){v[c]={};}if(!v[y]){v[y]={};}var vl='Loader',vli=v[y][vl],vsl=v[c][vl+'Script'],vlf=v[c][vl+'Loaded'],ve='Embed';
        if(!vsl){vsl=function(u,cb){if(t){cb();return;}s=i.createElement("script");s.type="text/javascript";s.async=1;s.src=u;if(s.readyState){s.onreadystatechange=function(){if(s.readyState==="loaded"||s.readyState=="complete"){s.onreadystatechange=null;vlf=1;cb();}};}else{s.onload=function(){vlf=1;cb();};}i.getElementsByTagName("head")[0].appendChild(s);};}
        vsl(l+'loader.min.js',function(){if(!vli){var vlc=v[c][vl];vli=new vlc();}vli.loadScript(l+'player.min.js',function(){var vec=v[d][ve];t=new vec();t.run(a);});});
      })(window, document, 'Vidalytics', 'vidalytics_embed_${id}', 'https://fast.vidalytics.com/embeds/tlH3XS0p/${id}/');
    `;
    document.head.appendChild(script);
    return () => { if (script.parentNode) script.parentNode.removeChild(script); };
  }, []);

  return (
    <main style={{ minHeight: '100vh', background: 'var(--paper)', padding: '40px 20px 80px' }}>
      <div style={{ maxWidth: 760, margin: '0 auto', textAlign: 'center' }}>
        <div style={{ display: 'flex', justifyContent: 'center', marginTop: 12, marginBottom: 40 }}>
          <Logo />
        </div>

        <h1 style={{
          fontFamily: 'var(--font-display)', fontWeight: 800,
          fontSize: 'clamp(1.85rem, 1.2rem + 2.2vw, 2.7rem)', lineHeight: 1.12, letterSpacing: '-0.02em',
          color: 'var(--ink-900)', margin: '0', textWrap: 'balance',
        }}>
          {PAGE_TITLE}
        </h1>

        <p style={{ fontSize: 'var(--fs-lead)', lineHeight: 1.5, color: 'var(--fg-muted)', margin: '18px auto 28px', maxWidth: '36ch' }}>
          The 29 November weekly call. About nine minutes.
        </p>

        <div className="frame" style={{ maxWidth: 720, margin: '0 auto', borderRadius: 20, overflow: 'hidden' }}>
          <div
            id={`vidalytics_embed_${CALL_EMBED_ID}`}
            style={{ width: '100%', position: 'relative', paddingTop: '56.25%' }}
          />
        </div>
      </div>
    </main>
  );
}

import { useEffect, useRef, useState } from 'react';

/* Copy of the homepage "Flip through more of them" carousel (LandingPage.tsx) so the
   free-training pages can reuse the same /wins images without touching the homepage. */

function Icon({ name }: { name: string }) {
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

const WIN_COUNT = 21;
const wins = Array.from({ length: WIN_COUNT }, (_, i) => `/wins/win-${i + 1}.jpg`);

export default function WinsCarousel() {
  const [idx, setIdx] = useState(0);
  const touchX = useRef<number | null>(null);

  const go = (n: number) => setIdx(((n % WIN_COUNT) + WIN_COUNT) % WIN_COUNT);

  const onTouchStart = (e: React.TouchEvent) => { touchX.current = e.touches[0].clientX; };
  const onTouchEnd = (e: React.TouchEvent) => {
    if (touchX.current == null) return;
    const dx = e.changedTouches[0].clientX - touchX.current;
    if (dx > 40) go(idx - 1);
    else if (dx < -40) go(idx + 1);
    touchX.current = null;
  };

  const arrowStyle = (side: 'left' | 'right'): React.CSSProperties => ({
    position: 'absolute', top: '50%', [side]: 10, transform: 'translateY(-50%)',
    width: 44, height: 44, borderRadius: 999, border: 'none', cursor: 'pointer',
    background: 'rgba(255,255,255,.92)', color: 'var(--ink-900)',
    display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 2,
    boxShadow: '0 4px 14px rgba(0,0,0,.25)',
  });

  return (
    <div style={{ maxWidth: 920, margin: '44px auto 0' }}>
      <div style={{ position: 'relative' }}>
        <button aria-label="Previous" onClick={() => go(idx - 1)} style={arrowStyle('left')}>
          <Icon name="chevron-left" />
        </button>
        <button aria-label="Next" onClick={() => go(idx + 1)} style={arrowStyle('right')}>
          <Icon name="chevron-right" />
        </button>
        <div
          onTouchStart={onTouchStart}
          onTouchEnd={onTouchEnd}
          style={{
            position: 'relative',
            height: 'clamp(380px, 58vh, 520px)',
            background: 'var(--dark-bg)',
            borderRadius: 24,
            border: '1px solid var(--line)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            overflow: 'hidden',
            boxShadow: '0 2px 6px rgba(22,34,31,.05), 0 24px 60px rgba(22,34,31,.10)',
          }}
        >
          <div
            style={{
              position: 'absolute', top: 14, left: 16, zIndex: 2,
              display: 'flex', alignItems: 'center', gap: 8,
              padding: '7px 12px 7px 10px', borderRadius: 999,
              background: 'rgba(17,32,27,.55)', backdropFilter: 'blur(6px)',
              WebkitBackdropFilter: 'blur(6px)',
            }}
          >
            <svg width="22" height="22" viewBox="0 0 64 64" fill="none" aria-hidden="true">
              <path d="M16 22 L28 32 L16 42" stroke="#2A9E6E" strokeWidth="8" strokeLinecap="round" strokeLinejoin="round" />
              <path d="M32 18 L48 32 L32 46" stroke="#5FD49E" strokeWidth="9" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
            <span style={{ fontFamily: 'var(--font-display)', fontSize: 14, letterSpacing: '-0.02em', whiteSpace: 'nowrap' }}>
              <b style={{ color: '#fff', fontWeight: 800 }}>HeadStart</b>
              <span style={{ color: 'var(--dark-dim)', fontWeight: 500 }}> Channels</span>
            </span>
          </div>
          <img
            src={wins[idx]}
            alt={`Client result ${idx + 1}`}
            loading="lazy"
            style={{ maxWidth: '94%', maxHeight: '90%', objectFit: 'contain', borderRadius: 10 }}
          />
        </div>
      </div>
      <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'center', gap: 6, marginTop: 22 }}>
        {wins.map((_, i) => (
          <button
            key={i}
            aria-label={`Go to result ${i + 1}`}
            onClick={() => setIdx(i)}
            style={{
              width: i === idx ? 22 : 8,
              height: 8,
              borderRadius: 999,
              border: 'none',
              padding: 0,
              cursor: 'pointer',
              background: i === idx ? 'var(--green-600)' : 'var(--line-strong)',
              transition: 'width .2s ease, background .2s ease',
            }}
          />
        ))}
      </div>
    </div>
  );
}

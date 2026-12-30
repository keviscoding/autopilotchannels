import { Fragment, type MouseEvent, type ReactNode } from 'react';

/** Inline markup for guide specs, rendered without innerHTML:
 *  **bold**   *green emphasis*   `code`   [label](https://link or /path or #anchor) */
const TOKEN = /(\*\*[^*]+\*\*|\*[^*]+\*|`[^`]+`|\[[^\]]+\]\([^)\s]+\))/g;

function isExternal(href: string) {
  return /^https?:\/\//.test(href);
}

/** The way into a guide drops the #part, so a link to one part of another guide carries it as &part= instead. */
export function hrefOf(href: string) {
  return href.replace(/^(\/guide\/[\w-]+)\/?(\?[^#]*)?#([\w-]+)$/, (_, page: string, q: string | undefined, part: string) => `${page}${q ? `${q}&` : '?'}part=${part}`);
}

/** Hash routing owns location.hash, so a #anchor link scrolls by hand instead of leaving the page. */
export function jump(e: MouseEvent<HTMLAnchorElement>, id: string) {
  e.preventDefault();
  scrollToId(id);
}

/** Pictures load on the way down and push the section along, so check again once it has settled. A touch or a wheel
 *  means the reader has taken over: leave them alone. */
export function scrollToId(id: string) {
  const el = document.getElementById(id);
  if (!el) return;
  let on = true;
  const stop = () => { on = false; };
  window.addEventListener('touchstart', stop, { once: true, passive: true });
  window.addEventListener('wheel', stop, { once: true, passive: true });
  el.scrollIntoView({ behavior: 'smooth', block: 'start' });
  let last = NaN;
  let tries = 0;
  const tick = () => {
    if (!on || ++tries > 25) return;
    const top = el.getBoundingClientRect().top;
    if (Math.abs(top - last) < 1 && Math.abs(top) > 120) el.scrollIntoView({ block: 'start' });
    last = top;
    window.setTimeout(tick, 120);
  };
  window.setTimeout(tick, 200);
}

export function Rich({ text }: { text: string }) {
  const parts = text.split(TOKEN).filter((s) => s !== '');
  return (
    <>
      {parts.map((p, i) => {
        let node: ReactNode = p;
        if (p.startsWith('**') && p.endsWith('**') && p.length > 4) node = <b>{p.slice(2, -2)}</b>;
        else if (p.startsWith('`') && p.endsWith('`') && p.length > 2) node = <code className="gd-code">{p.slice(1, -1)}</code>;
        else if (p.startsWith('*') && p.endsWith('*') && p.length > 2) node = <em>{p.slice(1, -1)}</em>;
        else if (p.startsWith('[')) {
          const m = p.match(/^\[([^\]]+)\]\(([^)\s]+)\)$/);
          if (m) {
            const ext = isExternal(m[2]);
            node = (
              <a
                href={hrefOf(m[2])}
                target={ext ? '_blank' : undefined}
                rel={ext ? 'noreferrer' : undefined}
                onClick={m[2].startsWith('#') ? (e) => jump(e, m[2].slice(1)) : undefined}
              >
                {m[1]}
              </a>
            );
          }
        }
        return <Fragment key={i}>{node}</Fragment>;
      })}
    </>
  );
}

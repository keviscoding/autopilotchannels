import { Fragment, type ReactNode } from 'react';

/** Inline markup for guide specs, rendered without innerHTML:
 *  **bold**   *green emphasis*   `code`   [label](https://link or /path or #anchor) */
const TOKEN = /(\*\*[^*]+\*\*|\*[^*]+\*|`[^`]+`|\[[^\]]+\]\([^)\s]+\))/g;

function isExternal(href: string) {
  return /^https?:\/\//.test(href);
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
              <a href={m[2]} target={ext ? '_blank' : undefined} rel={ext ? 'noreferrer' : undefined}>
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

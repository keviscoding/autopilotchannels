/** Draws a plan as one tall picture to press and hold. Rows wrap, so long titles are never cut. '' when the browser can't. */
export type PicRow = { head: string; text: string; bg?: string; ink?: string };
export function sheetPic(title: string, sub: string, rows: PicRow[], foot = ''): string {
  const c = document.createElement('canvas');
  const g = c.getContext('2d');
  if (!g) return '';
  const f = (n: number, w: number) => { g.font = `${w} ${n}px "Hanken Grotesk", system-ui, sans-serif`; };
  const wrap = (s: string, max: number) => {
    const out: string[] = [];
    let line = '';
    for (const word of s.split(/\s+/)) {
      let w = word;
      if (line && g.measureText(`${line} ${w}`).width > max) { out.push(line); line = ''; }
      while (g.measureText(w).width > max && w.length > 1) { let k = w.length; while (k > 1 && g.measureText(w.slice(0, k)).width > max) k--; out.push(w.slice(0, k)); w = w.slice(k); }
      line = line ? `${line} ${w}` : w;
    }
    return line ? [...out, line] : out;
  };
  f(34, 500); const subs = sub ? wrap(sub, 960) : [];
  f(36, 700); const lines = rows.map((r) => wrap(r.text || '...', 900));
  f(28, 500); const foots = foot ? wrap(foot, 960) : [];
  const top = 150 + subs.length * 44;
  c.width = 1080;
  c.height = top + lines.reduce((a, l) => a + 84 + l.length * 46 + 16, 0) + foots.length * 38 + 70;
  g.fillStyle = '#faf8f3'; g.fillRect(0, 0, c.width, c.height);
  g.fillStyle = '#11201b'; f(62, 800); g.fillText(title, 60, 110);
  g.fillStyle = '#17704f'; f(34, 500); subs.forEach((s, i) => g.fillText(s, 60, 164 + i * 44));
  let y = top;
  rows.forEach((r, i) => {
    const h = 84 + lines[i].length * 46;
    g.fillStyle = r.bg || '#fff'; g.strokeStyle = '#ddd8cc'; g.lineWidth = 2; g.beginPath(); g.rect(60, y, 960, h); g.fill(); g.stroke();
    g.fillStyle = r.ink || '#17704f'; f(28, 700); g.fillText(r.head, 90, y + 46);
    g.fillStyle = r.ink || '#11201b'; f(36, 700); lines[i].forEach((s, k) => g.fillText(s, 90, y + 94 + k * 46));
    y += h + 16;
  });
  g.fillStyle = '#6b7671'; f(28, 500); foots.forEach((s, i) => g.fillText(s, 60, y + 34 + i * 38));
  return c.toDataURL('image/png');
}

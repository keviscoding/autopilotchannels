/** EXPORT page: reads a YouTube Studio "Table data" file in the browser and ranks videos by subscribers per 1,000 views. No React here.
 *  Nothing is sent or kept: the caller holds the rows in memory only. */
export type Row = { title: string; views: number; subs: number; secs: number; rate: number };
export type Cols = { title: number; views: number; subs: number; secs: number };
export type Read = { say: string; head: string[]; rows: string[][]; cols: Cols | null };
/** Our own lines: under 500 views a single subscriber swings it too much, and under six videos there's nothing to compare. */
export const MIN_VIEWS = 500;
export const MIN_VIDS = 6;
/** YouTube allows Shorts up to three minutes. */
export const SHORT = 180;

/** Quotes, commas and line breaks inside titles, and comma, semicolon or tab between columns. */
export function parse(text: string): string[][] {
  const t = text.replace(/^\uFEFF/, '');
  const first = t.split(/\r?\n/, 1)[0];
  const bare = first.replace(/"[^"]*"/g, '');
  const sep = ['\t', ';', ','].map((s) => [s, bare.split(s).length] as const).sort((a, b) => b[1] - a[1])[0][0];
  const out: string[][] = [];
  let row: string[] = [];
  let cell = '';
  let q = false;
  for (let i = 0; i < t.length; i++) {
    const c = t[i];
    if (q) {
      if (c === '"' && t[i + 1] === '"') { cell += '"'; i++; } else if (c === '"') q = false; else cell += c;
    } else if (c === '"' && !cell) q = true;
    else if (c === sep) { row.push(cell); cell = ''; } else if (c === '\n' || c === '\r') {
      if (c === '\r' && t[i + 1] === '\n') i++;
      row.push(cell); out.push(row); row = []; cell = '';
    } else cell += c;
  }
  if (cell || row.length) { row.push(cell); out.push(row); }
  return out.map((r) => r.map((x) => x.trim())).filter((r) => r.some(Boolean));
}

const plain = (s: string) => s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').trim();
const VIEWS = /^(views|visualizaciones|vistas|vues|aufrufe|visualizacoes|visualizzazioni|weergaven|wyswietlenia|goruntulemeler|goruntuleme sayisi|penayangan|просмотры|視聴回数|조회수|مشاهدات)$/;
const SUBS = /^(subscribers|suscriptores|abonnes|abonnenten|inscritos|subscritores|iscritti|abonnees|subskrybenci|aboneler|abone sayisi|subscriber|подписчики|チャンネル登録者|구독자|المشتركون)$/;
const TITLE = /^(video title|title|titulo del video|titre de la video|videotitel|titulo do video|titolo del? video|titolo video|titel van video|tytul filmu|video basligi|judul video)$/;
const SECS = /^(duration|duracion|duree|dauer|videolange|duracao|durata|duur)$/;
const DATE = /^(date|fecha|datum|data|tarih|tanggal)$/;

/** "1,234", "1.234", "1 234" and "-3" as whole numbers. "12.0" stays 12. */
export function int(s: string): number {
  const t = s.replace(/[\s\u00a0\u202f']/g, '').replace(/^−/, '-');
  if (/^-?\d{1,3}([.,]\d{3})+$/.test(t)) return Number(t.replace(/[.,]/g, ''));
  if (/^-?\d+([.,]\d+)?$/.test(t)) return Math.round(Number(t.replace(',', '.')));
  return NaN;
}

export function readFile(text: string): Read {
  const no = (say: string): Read => ({ say, head: [], rows: [], cols: null });
  if (!text.trim()) return no("There's nothing in it.");
  if (text.startsWith('PK')) return no("That's still zipped, or it's an Excel file. Unzip it, then pick the file called **Table data**. From a spreadsheet, save it as CSV.");
  const r = parse(text);
  const head = r[0] || [];
  if (r.length < 2 || head.length < 2) return no("I can't see a table in that. Pick the file called **Table data**, or copy the rows with the headings on top.");
  const h = head.map(plain);
  if (DATE.test(h[0])) return no("That's one of the other two files. The one you want is called **Table data**.");
  const at = (x: RegExp) => h.findIndex((c) => x.test(c));
  const cols = { title: at(TITLE), views: at(VIEWS), subs: at(SUBS), secs: at(SECS) };
  const rows = r.slice(1);
  if (cols.views >= 0 && cols.subs >= 0 && cols.title >= 0) return { say: '', head, rows, cols };
  const known = [cols.views, cols.subs, cols.title].filter((x) => x >= 0).length;
  if (known === 2 && cols.subs < 0) return { say: "**There's no Subscribers column.** In Studio, add Subscribers under Metrics, then export it again. If it's there under another name, pick it below.", head, rows, cols: null };
  return { say: "I don't know these headings. Tell me which is which.", head, rows, cols: null };
}
export const guess = (head: string[]): Cols => {
  const h = head.map(plain);
  const at = (x: RegExp) => h.findIndex((c) => x.test(c));
  return { title: at(TITLE), views: at(VIEWS), subs: at(SUBS), secs: at(SECS) };
};

export type Kind = 'all' | 'long' | 'short';
export type Rank = { say: string; used: number; small: number; top: Row[]; low: Row[]; bigAt: number; big: Row | null };
export function toRows(rows: string[][], c: Cols): Row[] {
  return rows.flatMap((r) => {
    const title = (r[c.title] || '').trim();
    const views = int(r[c.views] || '');
    const subs = int(r[c.subs] || '');
    // The Total row has no title. A row with no number in it isn't a video.
    if (!title || /^total$/i.test(title) || Number.isNaN(views) || views < 0 || Number.isNaN(subs)) return [];
    return [{ title, views, subs, secs: c.secs >= 0 ? int(r[c.secs] || '') : NaN, rate: views ? (subs / views) * 1000 : 0 }];
  });
}
export const hasBoth = (v: Row[]) => v.some((x) => x.secs > SHORT) && v.some((x) => x.secs <= SHORT);
export function rank(all: Row[], kind: Kind): Rank {
  const mine = kind === 'all' ? all : all.filter((x) => (kind === 'long' ? x.secs > SHORT : x.secs <= SHORT));
  const ok = mine.filter((x) => x.views >= MIN_VIEWS).sort((a, b) => b.rate - a.rate || b.views - a.views);
  const small = mine.length - ok.length;
  const base = { used: ok.length, small, top: [], low: [], bigAt: 0, big: null };
  if (!mine.length) return { ...base, say: "I couldn't find any videos in there. Check you picked **Table data**, and that the columns are right." };
  if (ok.length < MIN_VIDS) return { ...base, say: `**Not enough yet.** ${!ok.length ? `None of your videos has` : ok.length === mine.length ? `You've only got ${ok.length} ${ok.length === 1 ? 'video' : 'videos'} with` : `Only ${ok.length} of your ${mine.length} videos ${ok.length === 1 ? 'has' : 'have'}`} 500 views or more, and I need six. Try a longer date range, or come back later.` };
  if (ok.every((x) => x.subs <= 0)) return { ...base, say: "**None of these brought in subscribers.** Check the Subscribers column has numbers in it. If it does, there's nothing to compare yet." };
  const big = [...ok].sort((a, b) => b.views - a.views)[0];
  return { say: '', used: ok.length, small, top: ok.slice(0, 3), low: ok.slice(-3).reverse(), bigAt: ok.indexOf(big) + 1, big };
}
export const one = (n: number) => (Math.abs(n) >= 100 ? Math.round(n).toLocaleString('en-US') : (Math.round(n * 10) / 10).toFixed(1));
export const asText = (r: Rank) => [
  'My videos by subscribers per 1,000 views (videos with 500+ views only)',
  'TOP THREE', ...r.top.map((x) => `- ${x.title} | ${one(x.rate)} per 1,000 | ${x.views.toLocaleString('en-US')} views | ${x.subs.toLocaleString('en-US')} subscribers`),
  'BOTTOM THREE', ...r.low.map((x) => `- ${x.title} | ${one(x.rate)} per 1,000 | ${x.views.toLocaleString('en-US')} views | ${x.subs.toLocaleString('en-US')} subscribers`),
].join('\n');

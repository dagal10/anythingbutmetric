// Pure functions: no DOM, no network.
const RAD = Math.PI / 180;

/** Great-circle distance in metres. */
export function metresBetween(a, b) {
  const dLat = (b.lat - a.lat) * RAD, dLon = (b.lon - a.lon) * RAD;
  const h = Math.sin(dLat / 2) ** 2 + Math.cos(a.lat * RAD) * Math.cos(b.lat * RAD) * Math.sin(dLon / 2) ** 2;
  return 2 * 6371008.8 * Math.asin(Math.min(1, Math.sqrt(h)));
}

const WORDS = ['', 'thousand', 'million', 'billion', 'trillion', 'quadrillion', 'quintillion', 'sextillion',
  'septillion', 'octillion', 'nonillion', 'decillion'];

/** 1234567 -> "1.23 million"; 12345 -> "12,345"; 4.27 -> "4.3" */
export function niceNumber(n) {
  if (n < 10) return String(+n.toFixed(n < 1 ? 2 : 1));
  if (n < 999999.5) return Math.round(n).toLocaleString('en-US');
  let i = Math.floor(Math.log10(n) / 3);
  let v = +(n / 1000 ** i).toPrecision(3);
  if (v >= 1000) { v /= 1000; i++; }
  return i < WORDS.length ? `${v} ${WORDS[i]}` : n.toExponential(2);
}

/** How many of `unit` make up `amount`, as { n, count, noun } ready to print. */
export function measure(amount, unit) {
  const n = amount / unit.size;
  if (n >= 0.95) {
    const count = niceNumber(n);
    return { n, count, noun: count === '1' ? unit.one : unit.many };
  }
  if (n <= 0) return { n: 0, count: 'Zero', noun: unit.many };
  const article = /^[aeiou]/i.test(unit.one) ? 'an' : 'a';
  if (n >= 0.4) return { n, count: `${Math.round(n * 100)}%`, noun: `of ${article} ${unit.one}` };
  const d = 1 / n;
  return { n, count: `1/${niceNumber(d < 10 ? Math.round(d) : d)}`, noun: `of ${article} ${unit.one}` };
}

/** The boring answer, for people who insist. */
export function realAnswer(cat, v) {
  const f = niceNumber;
  if (cat === 'distance' || cat === 'height') {
    return v >= 1609 && cat === 'distance' ? `${f(v / 1609.344)} miles (${f(v / 1000)} km)` : `${f(v / 0.3048)} feet (${f(v)} m)`;
  }
  if (cat === 'weight') return `${f(v / 0.45359237)} pounds (${f(v)} kg)`;
  if (cat === 'volume') return `${f(v / 3.785411784)} gallons (${f(v)} liters)`;
  if (cat === 'speed') return `${f(v / 0.44704)} mph (${f(v * 3.6)} km/h)`;
  for (const [s, w] of [[31557600, 'years'], [86400, 'days'], [3600, 'hours'], [60, 'minutes']]) {
    if (v >= s * 2) return `${f(v / s)} ${w}`;
  }
  return `${f(v)} seconds`;
}

/** What someone typed -> a positive number, or null. Takes "7,000", "7 000" and a decimal comma as in "1,5". */
export function parseAmount(text) {
  let s = String(text).replace(/\s/g, '');
  s = /^\d*,\d{1,2}$/.test(s) ? s.replace(',', '.') : s.replace(/,/g, '');
  const n = s ? Number(s) : NaN;
  return n > 0 && Number.isFinite(n) ? n : null;
}

const fold = (s) => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[’']/g, '').toLowerCase();

/** "How far away is Chicago from me?" -> "Chicago" */
export function cleanQuery(q) {
  return q.trim().replace(/^how\s+far(\s+away)?\s+(is|am i from|to)\s+(it\s+to\s+)?/i, '')
    .replace(/\s*(\s(away\s+)?from\s+(me|here)|\saway)?\s*\?*$/i, '').trim();
}

/** Places whose name or tags contain every typed word; names that start with the query first. */
export function findPlaces(places, q, max = 6) {
  const words = fold(q).split(/\s+/).filter(Boolean);
  if (!words.length) return [];
  const rank = (p) => (fold(p.name).replace(/^the /, '').startsWith(words.filter((w) => w !== 'the').join(' ')) ? 0 : 1);
  return places.filter((p) => { const hay = fold(`${p.name} ${p.tags}`); return words.every((w) => hay.includes(w)); })
    .sort((a, b) => rank(a) - rank(b)).slice(0, max);
}

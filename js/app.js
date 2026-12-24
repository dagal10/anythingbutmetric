import { CATEGORIES, PLACES } from './data.js';
import { ICONS } from './icons.js';
import { metresBetween, niceNumber, measure, realAnswer, cleanQuery, findPlaces, parseAmount } from './convert.js';

const $ = (id) => document.getElementById(id);
const esc = (s) => String(s).replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
const svg = (id) => `<svg viewBox="0 0 64 64" aria-hidden="true">${ICONS[id]}</svg>`;
const KEY = 'anythingbutmetric';

const state = {
  cat: 'distance',
  unit: {},                       // category -> chosen object id
  to: PLACES.find((p) => p.name === 'The Eiffel Tower'),
  from: PLACES[0],                // a place, or { here: true, lat, lon }
  subject: {},                    // category -> index into subjects
  own: {},                        // category -> true when measuring a typed-in amount
  custom: {},                     // category -> { name, amount, unit }
};
const okPlace = (p) => p && typeof p.name === 'string' && (p.away > 0 || (Number.isFinite(p.lat) && Number.isFinite(p.lon)));
let wantHere = false;
try {
  const s = JSON.parse(localStorage.getItem(KEY)) ?? {};
  if (CATEGORIES[s.cat]) state.cat = s.cat;
  for (const k of ['unit', 'subject', 'custom', 'own']) if (s[k] && typeof s[k] === 'object') state[k] = s[k];
  // Older saves marked a typed-in amount as subject 'custom'.
  for (const k in state.subject) if (state.subject[k] === 'custom') { state.own[k] = true; delete state.subject[k]; }
  if (okPlace(s.to)) state.to = s.to;
  if (okPlace(s.from) && !s.from.away) state.from = s.from;
  wantHere = s.here === true;
} catch { /* storage is a convenience only */ }

function save() {
  // Coordinates from GPS are never written to storage, only the fact that it was used.
  const { from, ...rest } = state;
  try {
    localStorage.setItem(KEY, JSON.stringify({ ...rest, here: !!from.here, from: from.here ? undefined : from }));
  } catch { /* ignore */ }
}

const cat = () => CATEGORIES[state.cat];
const unit = () => cat().units.find((u) => u.id === state.unit[state.cat]) ?? cat().units.find((u) => u.id === cat().first);
const customOf = (id) => state.custom[id] ??= { name: '', amount: '', unit: Object.keys(CATEGORIES[id].inputs)[0] };

const capital = (s) => s[0].toUpperCase() + s.slice(1);

/** Current amount in SI plus a sentence introducing it. amount is null when there is nothing to measure yet. */
function question() {
  const own = state.own[state.cat] && customOf(state.cat);
  const typed = own && parseAmount(own.amount);
  const amount = typed && typed * (cat().inputs[own.unit] ?? 1);
  if (own && (amount === null || !own.name.trim())) {
    const same = `${typed?.toLocaleString('en-US', { maximumSignificantDigits: 15 })} ${own.unit} is the same as`;
    return { amount, lead: same, say: (r) => `${same} ${r}` };
  }
  if (own && state.cat === 'distance') {
    const name = capital(own.name.trim());
    return { amount, lead: `${name} is this far away:`, say: (r) => `${name} is ${r} away` };
  }
  if (state.cat === 'distance') {
    const { to, from } = state;
    return {
      amount: to.away ?? metresBetween(from, to),
      lead: `${to.name} is this far from ${from.here ? 'you' : from.name}:`,
      say: (r) => `${to.name} is ${r} away from ${from.here ? 'me' : from.name}`,
    };
  }
  const verb = { weight: 'weighs', height: 'is as tall as', volume: 'holds', time: 'lasts', speed: 'goes as fast as' }[state.cat];
  const preset = cat().subjects?.[state.subject[state.cat]] ?? cat().subjects[0];
  const name = capital(own ? own.name.trim() : preset[0]);
  return { amount: own ? amount : preset[1], lead: `${name} ${verb}`, say: (r) => `${name} ${verb} ${r}` };
}

let shown;
function renderResult() {
  const q = question(), u = unit();
  $('real').hidden = $('share').disabled = q.amount === null;
  if (q.amount === null) {
    $('lead').textContent = 'Type a number above';
    $('count').textContent = '?';
    $('noun').textContent = u.many;
    $('note').textContent = u.note;
    parade(1, u);
    return;
  }
  const r = measure(q.amount, u);
  $('lead').textContent = q.lead;
  $('count').textContent = r.count;
  $('noun').textContent = r.noun;
  $('note').textContent = u.note;
  $('boring').textContent = realAnswer(state.cat, q.amount);
  shown = q.say(`${r.count} ${r.noun}`);
  parade(r.n, u);
}

/** Line the objects up: an exact row (with a sliced last one) if they fit, else a row running off the edge. */
function parade(n, u) {
  const fit = Math.floor(($('hero').clientWidth - 24) / 96);
  const many = n > fit;
  const sizes = many ? Array(fit + 2).fill(1) : [...Array(Math.floor(n)).fill(1), n % 1].filter((x) => x > 0.04);
  if (!sizes.length) sizes.push(n > 0 ? 0.1 : 0);
  $('parade').className = many ? 'many' : '';
  $('parade').innerHTML = sizes.map((w, i) => `<i style="width:${96 * w}px;--i:${i}">${svg(u.icon)}</i>`).join('');
}

function renderUnits() {
  const now = unit().id;
  $('units').innerHTML = cat().units.map((u) =>
    `<button type="button" data-unit="${u.id}" aria-pressed="${u.id === now}">${svg(u.icon)}${esc(u.many[0].toUpperCase() + u.many.slice(1))}</button>`).join('');
}

function choose(id) {
  state.unit[state.cat] = id;
  for (const b of $('units').children) b.setAttribute('aria-pressed', b.dataset.unit === id);
  save();
  renderResult();
}

/* ---------- the question ---------- */

const OWN_HINT = { distance: 'Grandma’s house', weight: 'My truck', height: 'My brother', volume: 'My fish tank', time: 'My commute', speed: 'My bike' };

function renderAsk() {
  const own = !!state.own[state.cat];
  $('ask').innerHTML = `<div class="mode" role="group" aria-label="What to measure">
    <button type="button" id="m-pick" aria-pressed="${!own}">${state.cat === 'distance' ? 'Find a place' : 'Pick something'}</button>
    <button type="button" id="m-own" aria-pressed="${own}">Enter my own</button></div><div id="fields"></div>`;
  const mode = (on) => { state.own[state.cat] = on; save(); renderAsk(); renderResult(); $(on ? 'c-amount' : 'm-pick').focus(); };
  $('m-pick').onclick = () => mode(false);
  $('m-own').onclick = () => mode(true);
  if (own) return renderOwn();
  if (state.cat === 'distance') {
    $('fields').innerHTML = `<div class="fields">
      <div class="combo"><label for="to">How far is</label>
        <input id="to" type="search" role="combobox" aria-expanded="false" aria-controls="to-list" autocomplete="off" enterkeyhint="search" placeholder="A city, address or landmark"><ul id="to-list" class="list" role="listbox"></ul></div>
      <div class="combo"><label for="from">from</label><div class="from">
        <input id="from" type="search" role="combobox" aria-expanded="false" aria-controls="from-list" autocomplete="off" enterkeyhint="search" placeholder="Where are you?">
        <button id="locate" type="button">Use my location</button></div><ul id="from-list" class="list" role="listbox"></ul></div>
      <p id="status" class="status" role="status"></p></div>`;
    combo('to', () => state.to.name, (p) => { state.to = p; });
    combo('from', () => (state.from.here ? 'My location' : state.from.name), (p) => { state.from = p; });
    $('locate').onclick = () => locate(true);
    return;
  }
  const c = cat(), i = state.subject[state.cat] ?? 0;
  $('fields').innerHTML = `<label for="subject">${c.ask}</label>
    <select id="subject">${c.subjects.map(([n], j) => `<option value="${j}"${j === i ? ' selected' : ''}>${esc(n)}</option>`).join('')}</select>`;
  $('subject').onchange = (e) => { state.subject[state.cat] = +e.target.value; save(); renderResult(); };
}

function renderOwn() {
  const c = cat(), v = customOf(state.cat);
  $('fields').innerHTML = `<div class="custom">
    <div><label for="c-amount">Amount</label><input id="c-amount" inputmode="decimal" autocomplete="off" placeholder="Type a number" maxlength="20" value="${esc(v.amount)}"></div>
    <div><label for="c-unit">Unit</label><select id="c-unit">${Object.keys(c.inputs).map((k) => `<option${k === v.unit ? ' selected' : ''}>${k}</option>`).join('')}</select></div>
    <div class="wide"><label for="c-name">What is it? (optional)</label><input id="c-name" autocomplete="off" placeholder="${OWN_HINT[state.cat]}" maxlength="40" value="${esc(v.name)}"></div></div>`;
  for (const k of ['name', 'amount', 'unit']) $(`c-${k}`).oninput = (e) => { v[k] = e.target.value; save(); renderResult(); };
}

/** Online place search. The current position is rounded to about 10 km before it is sent, to favour nearby matches. */
async function searchOnline(q, signal) {
  const url = new URL('https://photon.komoot.io/api/');
  url.search = new URLSearchParams({ q, limit: 6, lang: 'en', lat: state.from.lat.toFixed(1), lon: state.from.lon.toFixed(1) });
  const res = await fetch(url, { signal });
  if (!res.ok) throw new Error(res.status);
  return (await res.json()).features.map(({ geometry, properties: p }) => {
    const street = [p.housenumber, p.street].filter(Boolean).join(' ');
    const name = p.name || street;
    return {
      name, lon: geometry.coordinates[0], lat: geometry.coordinates[1],
      where: [...new Set([p.name && street, p.city, p.state, p.country])].filter((x) => x && x !== name).join(', '),
    };
  }).filter(okPlace);
}

function combo(id, label, pick) {
  const input = $(id), list = $(`${id}-list`);
  let items = [], active = -1, timer, ctl;
  input.value = label();

  const stop = () => { clearTimeout(timer); ctl?.abort(); };
  const close = () => { stop(); list.innerHTML = ''; items = []; active = -1; input.setAttribute('aria-expanded', 'false'); input.removeAttribute('aria-activedescendant'); };
  const show = (info) => {
    list.innerHTML = items.map((p, i) => {
      const where = p.where ?? '';
      const away = state.from.lat !== undefined && id === 'to' ? `${niceNumber((p.away ?? metresBetween(state.from, p)) / unit().size)} ${unit().many}` : '';
      return `<li id="${id}-${i}" role="option" data-i="${i}" aria-selected="${i === active}">${esc(p.name)}<small>${esc([where, away].filter(Boolean).join(' · '))}</small></li>`;
    }).join('') + (info ? `<li class="info" role="presentation">${info}</li>` : '');
    input.setAttribute('aria-expanded', String(!!items.length));
  };
  const take = (p) => { pick(p); close(); input.value = label(); if (id === 'from') $('status').textContent = ''; input.blur(); save(); renderResult(); };

  input.onfocus = () => input.select();
  input.oninput = () => {
    stop();
    active = -1;
    const q = cleanQuery(input.value);
    if (!q) return close();
    // You cannot stand on the Moon for the "from" side.
    const local = findPlaces(PLACES, q).filter((p) => id === 'to' || !p.away);
    items = local;
    if (q.length < 3) return show(local.length ? '' : 'Keep typing…');
    show('Searching everywhere…');
    const mine = ctl = new AbortController();
    timer = setTimeout(async () => {
      let info = '';
      try {
        const found = await searchOnline(q, mine.signal);
        const dupe = (f) => local.some((p) => p.lat !== undefined && p.name.replace(/^The /, '') === f.name.replace(/^The /, '') && metresBetween(p, f) < 50000);
        items = [...local.slice(0, 3), ...found.filter((f) => !dupe(f))];
        if (!items.length) info = 'No place by that name. Try adding a city.';
      } catch {
        if (mine.signal.aborted) return;
        info = local.length ? '' : 'Online search isn’t available, so only big cities and landmarks work right now.';
      }
      if (!mine.signal.aborted) show(info);
    }, 350);
  };
  input.onkeydown = (e) => {
    if (e.key === 'Escape') { close(); input.value = label(); return; }
    if (!items.length) return;
    if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
      e.preventDefault();
      active = (active + (e.key === 'ArrowDown' ? 1 : active < 0 ? 0 : -1) + items.length) % items.length;
      [...list.querySelectorAll('[role=option]')].forEach((li, i) => li.setAttribute('aria-selected', i === active));
      input.setAttribute('aria-activedescendant', `${id}-${active}`);
      $(`${id}-${active}`).scrollIntoView({ block: 'nearest' });
    } else if (e.key === 'Enter') { e.preventDefault(); take(items[Math.max(active, 0)]); }
  };
  list.onpointerdown = (e) => e.preventDefault(); // keep focus so blur doesn't close the list first
  list.onclick = (e) => { const li = e.target.closest('[data-i]'); if (li) take(items[li.dataset.i]); };
  input.onblur = () => { close(); input.value = label(); };
}

/** iOS refuses without asking again once location is off, so say exactly where the switch is. */
function blockedHelp() {
  const ua = navigator.userAgent;
  const apple = /iPhone|iPad|iPod/.test(ua) || (/Macintosh/.test(ua) && navigator.maxTouchPoints > 1); // iPads claim to be Macs
  if (!apple) return 'Location is blocked here. Type your city instead, or allow location in your browser settings.';
  const app = /CriOS/.test(ua) ? 'Chrome' : /FxiOS/.test(ua) ? 'Firefox' : /EdgiOS/.test(ua) ? 'Edge' : 'Safari Websites';
  return `Your device is blocking location. Open Settings › Privacy & Security › Location Services, turn it on, then tap ${app} and choose “While Using the App”. Come back and try again, or just type your city.`;
}

function locate(asked) {
  const say = (t) => { if ($('status')) $('status').textContent = t; };
  if (!navigator.geolocation) return say('This browser can’t share your location. Type your city instead.');
  say('Finding you…');
  navigator.geolocation.getCurrentPosition(({ coords }) => {
    state.from = { here: true, lat: coords.latitude, lon: coords.longitude };
    say('');
    if ($('from')) $('from').value = 'My location';
    save();
    if (state.cat === 'distance') renderResult();
  }, (err) => {
    say(!asked ? '' : err.code === 1 ? blockedHelp()
      : 'Couldn’t find you. Try again, or type your city.');
  }, { timeout: 15000, maximumAge: 60000 });
}

/* ---------- everything else ---------- */

function renderTabs() {
  $('tabs').innerHTML = Object.entries(CATEGORIES).map(([id, c]) =>
    `<button type="button" data-cat="${id}"${id === state.cat ? ' aria-current="page"' : ''}>${svg(c.icon)}${c.tab}</button>`).join('');
}
function render() {
  document.body.dataset.cat = state.cat;
  renderAsk(); renderUnits(); renderTabs(); renderResult();
  document.querySelector('meta[name=theme-color]').content = getComputedStyle(document.body).backgroundColor;
}

$('tabs').onclick = (e) => {
  const b = e.target.closest('[data-cat]');
  if (!b) return;
  state.cat = b.dataset.cat;
  save(); render(); scrollTo(0, 0);
};
$('units').onclick = (e) => {
  const b = e.target.closest('[data-unit]');
  if (!b) return;
  choose(b.dataset.unit);
  if ($('hero').getBoundingClientRect().top < 0) $('hero').scrollIntoView({ block: 'start' });
};
$('random').onclick = () => {
  const others = cat().units.filter((u) => u !== unit());
  choose(others[Math.floor(Math.random() * others.length)].id);
};
let shareTimer;
$('share').onclick = async () => {
  const text = `${shown}. Anything but metric.`;
  let done = 'Copied';
  try {
    if (navigator.share) { await navigator.share({ text }); return; }
    await navigator.clipboard.writeText(text);
  } catch (e) {
    if (e.name === 'AbortError') return;
    try { await navigator.clipboard.writeText(text); } catch { done = 'Couldn’t copy'; }
  }
  $('share').textContent = done;
  clearTimeout(shareTimer);
  shareTimer = setTimeout(() => { $('share').textContent = 'Share this fact'; }, 1600);
};
let width = innerWidth;
addEventListener('resize', () => { if (innerWidth !== width) { width = innerWidth; renderResult(); } });

render();
if (wantHere) navigator.permissions?.query({ name: 'geolocation' }).then((p) => { if (p.state === 'granted') locate(false); }).catch(() => {});
if ('serviceWorker' in navigator && self === top) navigator.serviceWorker.register('sw.js').catch(() => {});

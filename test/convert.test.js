import test from 'node:test';
import assert from 'node:assert/strict';
import { metresBetween, niceNumber, measure, cleanQuery, findPlaces, realAnswer, parseAmount } from '../js/convert.js';
import { CATEGORIES, PLACES } from '../js/data.js';
import { ICONS } from '../js/icons.js';

const place = (n) => PLACES.find((p) => p.name === n);

test('great-circle distance matches known routes', () => {
  assert.ok(Math.abs(metresBetween(place('New York City'), place('Los Angeles')) / 1000 - 3936) < 10);
  assert.ok(Math.abs(metresBetween(place('The North Pole'), place('The South Pole')) / 1000 - 20015) < 5);
  assert.equal(metresBetween(place('Paris'), place('Paris')), 0);
});

test('numbers read naturally, including at rounding edges', () => {
  assert.equal(niceNumber(4.27), '4.3');
  assert.equal(niceNumber(12345), '12,345');
  assert.equal(niceNumber(1234567), '1.23 million');
  assert.equal(niceNumber(999999.7), '1 million');
  assert.equal(niceNumber(999999999), '1 billion');
});

test('measure picks singular, plural and fractions', () => {
  const llama = CATEGORIES.weight.units.find((u) => u.id === 'llama');
  assert.deepEqual(measure(14000, llama), { n: 100, count: '100', noun: 'llamas' });
  assert.equal(measure(140, llama).noun, 'llama');
  assert.equal(measure(70, llama).count, '50%');
  assert.equal(measure(14, llama).count, '1/10');
  assert.equal(measure(0, llama).count, 'Zero');
  assert.equal(measure(1e6, { one: 'elephant', many: 'elephants', size: 1e7 }).noun, 'of an elephant');
});

test('typed amounts are read the way people write them', () => {
  assert.equal(parseAmount('7,000'), 7000);
  assert.equal(parseAmount('1,234,567.5'), 1234567.5);
  assert.equal(parseAmount('1,5'), 1.5);
  assert.equal(parseAmount(' .5 '), 0.5);
  for (const bad of ['', '0', '-3', 'abc', '12abc', 'Infinity']) assert.equal(parseAmount(bad), null, bad);
});

test('questions are reduced to the place', () => {
  assert.equal(cleanQuery('How far away is Chicago from me?'), 'Chicago');
  assert.equal(cleanQuery('how far is the moon?'), 'the moon');
  assert.equal(cleanQuery('Broadway'), 'Broadway');
  assert.equal(cleanQuery('  Boston '), 'Boston');
});

test('built-in search ignores accents and prefers names', () => {
  assert.equal(findPlaces(PLACES, 'cancun')[0].name, 'Cancún');
  assert.equal(findPlaces(PLACES, 'paris')[0].name, 'Paris');
  assert.equal(findPlaces(PLACES, 'the moon')[0].name, 'The Moon');
  assert.equal(findPlaces(PLACES, 'zzzz').length, 0);
});

test('data is complete', () => {
  for (const [id, c] of Object.entries(CATEGORIES)) {
    assert.ok(ICONS[c.icon], id);
    assert.ok(c.units.some((u) => u.id === c.first), id);
    assert.equal(new Set(c.units.map((u) => u.id)).size, c.units.length, id);
    for (const u of c.units) assert.ok(ICONS[u.icon] && u.size > 0 && u.many, `${id}/${u.id}`);
    assert.ok(Object.values(c.inputs).every((v) => v > 0), id);
    for (const [name, v] of c.subjects ?? []) { assert.ok(v > 0, name); assert.ok(realAnswer(id, v)); }
  }
  for (const p of PLACES) assert.ok(p.away || (Math.abs(p.lat) <= 90 && Math.abs(p.lon) <= 180), p.name);
});

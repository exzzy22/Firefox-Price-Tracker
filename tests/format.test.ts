import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  allTimeLow,
  changeSinceAdded,
  cleanTitle,
  formatAlert,
  formatPrice,
  isNewLow,
  lastChange,
  lowInfo,
  parsePriceInput,
  priceInputValue,
  priceRange,
  unseenSummary
} from '../src/lib/format.ts';

test('formatPrice uses the currency code when known', () => {
  const s = formatPrice(1299.5, 'USD', 'USD 1299.50');
  assert.match(s, /1,?299\.50|1[.\s  ]?299,50/);
  assert.match(s, /\$|US/);
});

test('formatPrice falls back to the site text, then a bare number', () => {
  assert.equal(formatPrice(19.99, null, '$19.99'), '$19.99');
  assert.match(formatPrice(449, null, '449.0'), /^449$/);
  assert.equal(formatPrice(null, null, ''), '—');
});

test('cleanTitle drops site suffixes and domain prefixes only', () => {
  assert.equal(cleanTitle('Apple iPhone 12 Mini, 64GB - Unlocked- Refurbished | eBay', 'www.ebay.com'), 'Apple iPhone 12 Mini, 64GB - Unlocked- Refurbished');
  assert.equal(cleanTitle('Amazon.com: Anker USB C Cable', 'www.amazon.com'), 'Anker USB C Cable');
  assert.equal(cleanTitle('Google TV Streamer 4K - JB Hi-Fi', 'www.jbhifi.com.au'), 'Google TV Streamer 4K');
  assert.equal(cleanTitle('Spider-Man 2 - PlayStation 5', 'www.shop.test'), 'Spider-Man 2 - PlayStation 5');
  assert.equal(cleanTitle('Nike Air Max: The Classic', 'www.nike.com'), 'Nike Air Max: The Classic');
});

test('lastChange compares with the previous distinct price', () => {
  const item = { lastPrice: 80, history: [{ ts: 1, price: 100, raw: '' }, { ts: 2, price: 100, raw: '' }, { ts: 3, price: 80, raw: '' }] };
  const ch = lastChange(item)!;
  assert.equal(ch.from, 100);
  assert.equal(Math.round(ch.pct), -20);
  assert.equal(lastChange({ lastPrice: 5, history: [{ ts: 1, price: 5, raw: '' }] }), null);
});

test('changeSinceAdded and priceRange', () => {
  const history = [{ ts: 1, price: 50, raw: '' }, { ts: 2, price: 70, raw: '' }, { ts: 3, price: 60, raw: '' }];
  assert.equal(Math.round(changeSinceAdded({ lastPrice: 60, history })!.pct), 20);
  assert.deepEqual(priceRange(history), { min: 50, max: 70 });
});

test('parsePriceInput reads typed prices in either decimal style', () => {
  assert.equal(parsePriceInput(''), null);
  assert.equal(parsePriceInput('   '), null);
  assert.equal(parsePriceInput('89.99'), 89.99);
  assert.equal(parsePriceInput('89,99'), 89.99);
  assert.equal(parsePriceInput('1 299'), 1299);
  assert.equal(parsePriceInput('1.299,50'), 1299.5);
  assert.equal(parsePriceInput('€ 89'), 89);
  assert.equal(parsePriceInput('89 zł'), 89);
  assert.equal(parsePriceInput('abc'), 'invalid');
  assert.equal(parsePriceInput('-5'), 'invalid');
  assert.equal(parsePriceInput('0'), 'invalid');
  assert.equal(parsePriceInput('cheap 12 please'), 'invalid');
});

test('priceInputValue round-trips through parsePriceInput', () => {
  for (const v of [89.99, 1299, 1299.5, 0.5, 12.345]) {
    assert.equal(parsePriceInput(priceInputValue(v)), Math.round(v * 100) / 100);
  }
  assert.equal(priceInputValue(null), '');
});

test('formatAlert describes the alert bounds', () => {
  assert.equal(formatAlert({ currency: null, alert: null }), null);
  assert.equal(formatAlert({ currency: null, alert: { below: 99, above: null } }), 'below 99');
  assert.equal(formatAlert({ currency: null, alert: { below: 80, above: 120 } }), 'below 80 or above 120');
  assert.match(formatAlert({ currency: 'EUR', alert: { below: null, above: 150 } })!, /^above .*150/);
});

// --- All-time low --------------------------------------------------------

const entry = (ts: number, price: number | null, raw = price == null ? '' : `€${price}`) => ({ ts, price, raw });

test('allTimeLow finds the lowest price; ties go to the earliest entry', () => {
  assert.equal(allTimeLow([]), null);
  assert.equal(allTimeLow(undefined), null);
  assert.equal(allTimeLow([entry(1, null)]), null);
  assert.deepEqual(allTimeLow([entry(1, 20)]), { price: 20, ts: 1 });
  assert.deepEqual(allTimeLow([entry(1, 20), entry(2, 15), entry(3, 18), entry(4, 15)]), { price: 15, ts: 2 });
  assert.deepEqual(allTimeLow([entry(1, 15.001), entry(2, 15)]), { price: 15.001, ts: 1 }, 'same price at cent precision');
  assert.deepEqual(allTimeLow([entry(3, 10), entry(1, 10), entry(2, 12)]), { price: 10, ts: 1 }, 'unsorted history');
});

test('allTimeLow skips items whose history mixes currencies', () => {
  assert.equal(allTimeLow([entry(1, 20, '€20'), entry(2, 18, '£18')]), null);
  assert.deepEqual(allTimeLow([entry(1, 20, '€20'), entry(2, 18, '18.00')]), { price: 18, ts: 2 }, 'bare numbers name no currency');
});

test('lowInfo needs two different prices and says whether the price is at the low', () => {
  assert.equal(lowInfo({ lastPrice: 20, history: [entry(1, 20), entry(2, 20)] }), null);
  assert.deepEqual(lowInfo({ lastPrice: 15, history: [entry(1, 20), entry(2, 15)] }), { price: 15, ts: 2, current: true });
  assert.deepEqual(lowInfo({ lastPrice: 18, history: [entry(1, 20), entry(2, 15), entry(3, 18)] }), { price: 15, ts: 2, current: false });
});

test('isNewLow is true only when the newest price beats every earlier one', () => {
  assert.equal(isNewLow({ history: [entry(1, 20)] }), false, 'first price');
  assert.equal(isNewLow({ history: [entry(1, 20), entry(2, 15)] }), true);
  assert.equal(isNewLow({ history: [entry(1, 15), entry(2, 20), entry(3, 15)] }), false, 'ties the old low');
  assert.equal(isNewLow({ history: [entry(1, 15), entry(2, 20), entry(3, 17)] }), false);
  assert.equal(isNewLow({ history: [] }), false);
});

test('unseenSummary compares with the price the user last saw', () => {
  const base = { lastPrice: 88, lastRaw: '€88', currency: null };
  const from100 = { at: 1, from: 100, fromRaw: '€100' };
  assert.equal(unseenSummary({ ...base, unseenChange: null }), null);
  assert.deepEqual(unseenSummary({ ...base, unseenChange: from100 }), { text: '▼ 12% · was €100', trend: 'down' });
  assert.deepEqual(unseenSummary({ ...base, lastPrice: 110, lastRaw: '€110', unseenChange: from100 }), { text: '▲ 10% · was €100', trend: 'up' });
  assert.deepEqual(unseenSummary({ ...base, lastPrice: 100, lastRaw: '€100', unseenChange: from100 }), { text: 'Back to €100', trend: 'flat' });
});

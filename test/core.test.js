// Run with: node --test
const test = require('node:test'), assert = require('node:assert/strict');
const C = require('../core.js'), D = require('../data.js'), Ph = require('../photos.js'), fs = require('node:fs'), path = require('node:path');
// Seeded random numbers, so every run checks the same cases.
function rng(seed) {
  let t = 0; for (const c of String(seed)) t = (t * 31 + c.charCodeAt(0)) >>> 0;
  return () => { t = (t + 0x6d2b79f5) >>> 0; let x = Math.imul(t ^ (t >>> 15), 1 | t); x = (x + Math.imul(x ^ (x >>> 7), 61 | x)) ^ x; return ((x ^ (x >>> 14)) >>> 0) / 4294967296; };
}
const from = D.AREAS['Tanjong Pagar'], get = id => D.PLACES.find(p => p.id === id);

test('GST is charged on food plus service, as on a Singapore receipt', () => {
  const b = C.bill({ people: ['A'], items: [{ c: 10000 }], svc: 10, gst: 9 });
  assert.deepEqual([b.svc, b.gst, b.total], [1000, 990, 11990]);
});
test('shares always add up to the receipt, for 3,000 random bills', () => {
  const r = rng('bills');
  for (let i = 0; i < 3000; i++) {
    const n = 1 + Math.floor(r() * 9), people = Array.from({ length: n }, (_, k) => 'p' + k);
    const items = Array.from({ length: 1 + Math.floor(r() * 8) }, () => ({ c: Math.floor(r() * 9000), who: people.map((_, k) => k).filter(() => r() > .5) }));
    const b = C.bill({ people, items, svc: Math.floor(r() * 16), gst: Math.floor(r() * 12), disc: Math.floor(r() * 2000), extra: Math.floor(r() * 700), mode: r() > .7 ? 'even' : 'item', payer: 0 });
    assert.equal(b.share.reduce((a, c) => a + c, 0), b.total);
    assert.equal(b.back, b.total - b.share[0]);
    assert.ok(b.share.every(s => s >= 0));
  }
});
test('each person pays only for what they had', () => {
  const b = C.bill({ people: ['A', 'B', 'C'], items: [{ c: 3000, who: [0] }, { c: 1000, who: [1, 2] }], svc: 0, gst: 0, payer: 0 });
  assert.deepEqual(b.share, [3000, 500, 500]); assert.deepEqual(b.owes, [0, 500, 500]);
});
test('a discount cannot make the bill negative', () => assert.equal(C.bill({ people: ['A'], items: [{ c: 500 }], disc: 900, svc: 10, gst: 9 }).total, 0));
test('a bill with no items, or no people, does not break', () => {
  assert.equal(C.bill({ people: ['A', 'B'], items: [], svc: 10, gst: 9 }).total, 0);
  assert.deepEqual(C.bill({ people: [], items: [{ c: 100 }], svc: 0, gst: 0 }).share, []);
});

test('liking a cuisine brings more of it, and of that area', () => {
  let w = {};
  for (const n of ['tonshou', 'cheongdamchae', 'hansik']) w = C.learn(w, get(n), 'yes');
  for (const n of ['lavitaco', 'dirtysupper', 'alforno']) w = C.learn(w, get(n), 'no');
  const count = weights => { const r = rng('deck'); let k = 0; for (let i = 0; i < 400; i++) k += C.deal(D.PLACES, weights, { from }, 8, r).filter(o => get(o.id).c === 'Korean').length; return k; };
  assert.ok(count(w) > count({}) * 1.25, `${count(w)} against ${count({})}`);
});
test('one card in four is a wildcard, however strong the taste', () => {
  let w = {}; for (let i = 0; i < 40; i++) w = C.learn(w, get('herbivore'), 'yes');
  const d = C.deal(D.PLACES, w, { from }, 8, rng('w'));
  assert.deepEqual(d.map(o => o.wild), [false, false, false, true, false, false, false, true]);
});
test('dietary needs are never broken', () => {
  for (const need of Object.keys(D.NEEDS)) for (const o of C.deal(D.PLACES, {}, { from, needs: [need] }, 70)) assert.ok(get(o.id).ok.includes(need));
});
test('a budget is checked against the price with service and GST', () => {
  assert.equal(C.allin(get('kinleaw')), 22); assert.equal(C.allin(get('cohai')), 13); assert.equal(C.allin(get('mtr')), 9);
  assert.ok(!C.fits(get('kinleaw'), { budget: 20 })); assert.ok(C.fits(get('kinleaw'), { budget: 25 }));
});
test('a dessert shop is never offered as a meal, and only sweet places come up for dessert', () => {
  const cs = x => new Set(C.deal(D.PLACES, {}, { from, ...x }, 70).map(o => get(o.id).c));
  assert.ok(!cs({ sweet: false }).has('Dessert')); assert.deepEqual([...cs({ sweet: true })].sort(), ['Cafe', 'Dessert']);
});
test('a deck has no repeats', () => { const n = D.PLACES.length, d = C.deal(D.PLACES, {}, { from }, n); assert.equal(new Set(d.map(o => o.id)).size, n); });
test('undoing a swipe restores the taste exactly', () => {
  const w = C.learn({}, get('mtr'), 'yes'), back = C.learn(C.learn(w, get('cohai'), 'no'), get('cohai'), 'no', -1);
  for (const k in w) assert.deepEqual(back[k], w[k]);
});
test('a yes tonight beats a learned taste', () => {
  let w = {}; for (let i = 0; i < 20; i++) w = C.learn(w, get('herbivore'), 'star');
  assert.equal(C.decide(D.PLACES, w, { from }, ['cohai'])[0].id, 'cohai');
});

const SUN = 0, MON = 1, TUE = 2, WED = 3, FRI = 5, SAT = 6;
test('opening hours follow the day of the week and the break after lunch', () => {
  assert.equal(C.openAt(get('mtr'), 10, TUE), 15); assert.equal(C.openAt(get('mtr'), 16, TUE), 0); assert.equal(C.openAt(get('mtr'), 18, TUE), 21.5);
  assert.equal(C.openAt(get('mtr'), 10, MON), 0); assert.equal(C.openAt(get('hjhmaimunah'), 12, SUN), 0);
  assert.equal(C.openAt(get('risebakehouse'), 21, FRI), 22); assert.equal(C.openAt(get('risebakehouse'), 21, SUN), 0);
});
test('places that close after midnight count as open in the small hours of the next day', () => {
  assert.equal(C.openAt(get('superstark'), 1, MON), 2); assert.equal(C.openAt(get('superstark'), 3, MON), 0); assert.equal(C.openAt(get('rk'), 4, SAT), 24);
  assert.equal(C.openAt(get('waffl'), .25, TUE), .5); assert.equal(C.openAt(get('waffl'), .25, WED), 0);
});
test('a deck for a day skips places that are shut that day', () => {
  for (const o of C.deal(D.PLACES, {}, { from, hour: 19, day: MON }, 70)) assert.ok(C.openAt(get(o.id), 19, MON));
  assert.ok(!C.fits(get('mtr'), { hour: 19, day: MON }));
});
test('a veto beats a majority in a group vote', () => {
  const [a, b] = D.PLACES, t = C.tally([a, b], { x: { [a.id]: 1, [b.id]: 1 }, y: { [a.id]: 1 }, z: { [a.id]: -1, [b.id]: 1 } }, from);
  assert.equal(t[0].p.id, b.id);
});
test('if everything is vetoed the group still gets an answer', () => {
  const [a, b] = D.PLACES; assert.equal(C.tally([a, b], { x: { [a.id]: -1, [b.id]: -1 } }).length, 2);
});
test('only Instagram and TikTok links are accepted in posts', () => {
  assert.deepEqual(C.social('www.tiktok.com/@a/video/1?x=2'), { k: 'tt', u: 'https://www.tiktok.com/@a/video/1' });
  assert.equal(C.social('https://instagram.com/p/abc/').k, 'ig'); assert.equal(C.social('http://vt.tiktok.com/Zabc/').u, 'https://vt.tiktok.com/Zabc/');
  for (const bad of ['javascript:alert(1)', 'https://tiktok.com.evil.io/@a', 'https://evil.io/tiktok.com', 'https://nottiktok.com/a', 'https://a@tiktok.com/b', 'https://tiktok.com', '', null]) assert.equal(C.social(bad), null, String(bad));
});

test('every restaurant has its details, its source and working links', () => {
  assert.ok(D.PLACES.length >= 60); for (const k of ['id', 'n']) assert.equal(new Set(D.PLACES.map(p => p[k])).size, D.PLACES.length);
  for (const p of D.PLACES) {
    assert.ok(p.line && p.diet, p.n); assert.ok(p.menu.length && p.menu.every(m => m.n && m.c > 0), p.n);
    assert.ok(p.ok.every(o => D.NEEDS[o]) && p.tags.every(t => D.TAGS[t]) && D.AREAS[p.a], p.n); assert.ok(['', '+', '++'].includes(p.plus), p.n);
    assert.ok(C.km(p, D.AREAS[p.a]) < 3, p.n + ' is far from ' + p.a); assert.match(p.addr, /S\d{6}$/, p.n);
    assert.equal(p.week.length, 7); assert.ok(p.week.flat().length && p.week.flat().every(([a, b]) => a >= 0 && b > a && b <= 30), p.n);
    assert.match(p.src.at, /^202[4-6]-\d\d-\d\d$/); assert.match(p.src.u, /^https:\/\//);
    for (const l of p.links) { assert.match(l.u, l.k === 'ig' ? /^https:\/\/www\.instagram\.com\/[\w./]+$/ : /^https:\/\/www\.tiktok\.com\/@[\w.]+(\/video\/\d+)?$/, p.n); }
  }
});
test('food rules are only claimed where the source supports them', () => {
  for (const p of D.PLACES) {
    if (p.ok.includes('halal')) { assert.match(p.diet, /^Halal-certified/, p.n); assert.ok(p.ok.includes('nopork'), p.n); assert.ok(!p.menu.some(m => /pork|char siew/i.test(m.n)), p.n); }
    if (p.ok.includes('nopork')) assert.match(p.diet, /^(Halal-certified|Vegetarian|Vegan|No pork or lard)/, p.n);
    if (p.ok.includes('veg')) assert.match(p.diet, /Vegetarian|Vegan|plant-based/, p.n);
    if (p.ok.includes('vegan')) assert.ok(p.ok.includes('veg'), p.n);
  }
});
test('no real restaurant is attached to an example deal', () => {
  for (const d of D.DEALS) assert.ok(!get(d.place) && D.DEMO.some(x => x.id === d.place)); for (const x of D.SETS) assert.ok(get(x.place));
});

test('a restaurant shows a photo from its own website or none, and made-up shops credit the photographer', () => {
  // Some restaurants are listed on the site of the group that runs them.
  const GROUP = { goang: 'minorfoodsingapore.com' }, host = u => new URL(u).hostname.replace(/^www\./, '');
  for (const id of Object.keys(Ph.of)) {
    const f = Ph.of[id], p = get(id); assert.ok(f.dish, id);
    if (p) { assert.ok(f.own, id); assert.equal(host(f.page), GROUP[id] || host(p.web), id); }
    else { assert.ok(!f.own && D.DEMO.some(x => x.id === id) && f.by && f.title, id); assert.match(f.page, /^https:\/\/www\.flickr\.com\/photo/, id); }
  }
  for (const x of D.DEMO) assert.ok(Ph.of[x.id], x.id);
  // The public repo carries only the example shops' photos. A full copy carries every one. Nothing in between, and nothing left over.
  const all = Object.keys(Ph.of), example = D.DEMO.map(x => x.id);
  for (const dir of ['food', 'food/s']) {
    const at = path.join(__dirname, '..', dir), files = fs.readdirSync(at).filter(f => f.endsWith('.jpg')).map(f => f.slice(0, -4));
    assert.deepEqual(files.sort(), (files.length === example.length ? example : all).sort());
    for (const id of files) { const b = fs.readFileSync(path.join(at, id + '.jpg')); assert.ok(b.length > 2000 && b[0] === 0xff && b[1] === 0xd8, dir + id); }
  }
});

test('a newly rated place lands inside its own tier of the ranking', () => {
  const ate = { a: 'shiok', b: 'shiok', c: 'ok', d: 'no' }, rank = ['a', 'b', 'c', 'd'];
  assert.deepEqual(C.slotRange(rank, ate, 'shiok'), { lo: 0, hi: 2 });
  assert.deepEqual(C.slotRange(rank, ate, 'ok'), { lo: 2, hi: 3 });
  assert.deepEqual(C.slotRange(rank, ate, 'no'), { lo: 3, hi: 4 });
  assert.deepEqual(C.slotRange([], {}, 'ok'), { lo: 0, hi: 0 });
});

test('a location counts only inside Singapore', () => {
  for (const [lat, lng] of [[1.4491, 103.8185], [1.3404, 103.637], [1.3644, 103.9915], [1.2494, 103.8303]]) assert.ok(C.inSG({ lat, lng }));   // Sembawang, Tuas, Changi, Sentosa
  for (const [lat, lng] of [[1.4927, 103.7414], [3.139, 101.6869], [1.1301, 104.0529], [51.5, -.12]]) assert.ok(!C.inSG({ lat, lng }));   // Johor Bahru, KL, Batam, London
  for (const p of [...D.PLACES, ...Object.values(D.AREAS)]) assert.ok(C.inSG(p), p.n);
});

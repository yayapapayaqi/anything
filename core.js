// The rules of the app, with no screen code: taste learning, picking, group votes, bills, deals.
// Runs in the browser (window.Core) and in Node for the tests.
(function (root) {
  // ---------- Money. Everything is whole cents. ----------
  const money = c => (c < 0 ? '-' : '') + 'S$' + (Math.abs(Math.round(c)) / 100).toFixed(2);
  const cents = v => { const n = Math.round(parseFloat(String(v).replace(/[^0-9.]/g, '')) * 100); return Number.isFinite(n) ? n : 0; };

  // Share out a whole number of cents by weight so that the parts always add up to the total.
  function allocate(total, weights) {
    const sum = weights.reduce((a, b) => a + b, 0);
    if (!weights.length) return [];
    const w = sum > 0 ? weights : weights.map(() => 1), s = sum > 0 ? sum : weights.length;
    const raw = w.map(x => total * x / s), out = raw.map(Math.floor);
    let left = total - out.reduce((a, b) => a + b, 0);
    const order = raw.map((x, i) => [x - Math.floor(x), i]).sort((a, b) => b[0] - a[0] || a[1] - b[1]);
    for (let k = 0; left > 0; k++, left--) out[order[k % order.length][1]]++;
    return out;
  }

  // bill = { people:[name], items:[{n, c, who:[index]}], svc, gst, disc, extra, mode:'item'|'even', payer }
  // Service is charged on food after any discount. GST is charged on food plus service.
  function bill(b) {
    const n = b.people.length, base = Array(n).fill(0);
    const sub = b.items.reduce((a, i) => a + i.c, 0);
    if (b.mode === 'even') base.fill(1);
    else for (const it of b.items) {
      const who = (it.who || []).filter(i => i < n);
      const list = who.length ? who : base.map((_, i) => i);
      const parts = allocate(it.c, list.map(() => 1));
      list.forEach((p, k) => { base[p] += parts[k]; });
    }
    const disc = Math.min(Math.max(0, b.disc || 0), sub), net = sub - disc;
    const svc = Math.round(net * (b.svc || 0) / 100);
    const gst = Math.round((net + svc) * (b.gst || 0) / 100);
    const extra = Math.max(0, b.extra || 0), food = net + svc + gst;
    const f = n ? allocate(food, base) : [], e = n ? allocate(extra, base.map(() => 1)) : [];
    const share = f.map((x, i) => x + e[i]);
    const owes = share.map((x, i) => i === b.payer ? 0 : x);
    return { sub, disc, svc, gst, extra, total: food + extra, share, owes, back: owes.reduce((a, c) => a + c, 0) };
  }

  // ---------- Place helpers ----------
  function km(a, b) {
    const r = Math.PI / 180, x = (b.lng - a.lng) * r * Math.cos((a.lat + b.lat) / 2 * r), y = (b.lat - a.lat) * r;
    return Math.sqrt(x * x + y * y) * 6371;
  }
  // Singapore as a box that stops short of Johor Bahru. Every place on the list is inside it.
  const inSG = p => p.lat > 1.15 && p.lat < 1.475 && p.lng > 103.59 && p.lng < 104.1;
  // p.week holds seven lists of [open, close] in hours, Sunday first. A close past 24 means after midnight, so the day before counts too.
  // Returns the closing time in today's hours, or 0 when it is shut.
  function openAt(p, h, day) {
    const now = p.week[day].find(s => h >= s[0] && h < s[1]); if (now) return now[1];
    const late = p.week[(day + 6) % 7].find(s => h + 24 >= s[0] && h + 24 < s[1]); return late ? late[1] - 24 : 0;
  }
  // What a person really pays. "++" adds 10% service and 9% GST. A single "+" is one of the two, and we allow for the larger.
  const rate = p => p.plus === '++' ? 1.1 * 1.09 : p.plus === '+' ? 1.1 : 1;
  const allin = p => Math.round(p.p * rate(p));
  const SWEET = ['Dessert', 'Cafe'];
  const band = price => price <= 10 ? 1 : price <= 22 ? 2 : price <= 45 ? 3 : 4;
  const feats = p => ['c:' + p.c, 'a:' + p.a, 'p:' + band(allin(p)), ...p.tags.map(t => 't:' + t)];

  // ---------- Taste ----------
  // Each cuisine, area, price band and vibe keeps a running score s and a count n.
  // A skip counts for much less than a yes, because most skips mean "not today".
  const SIGNAL = { yes: 1, star: 1.5, went: 2, no: -0.35, meh: -1.5 };
  function learn(w, place, act, times = 1) {
    const v = SIGNAL[act]; if (v === undefined) return w;
    const out = { ...w };
    for (const k of feats(place)) { const o = out[k] || { s: 0, n: 0 }; out[k] = { s: +(o.s + v * times).toFixed(3), n: Math.max(0, o.n + times) }; }
    return out;
  }
  const taste = (w, k) => w[k] ? w[k].s / (w[k].n + 2) : 0;
  const PULL = { c: 1.5, a: .7, p: .6, t: .4 };

  function score(p, w, from) {
    let s = p.bib ? .25 : 0, best = null;
    for (const k of feats(p)) {
      const v = taste(w, k) * PULL[k[0]]; s += v;
      if (v > .12 && (!best || v > best.v)) best = { k, v };
    }
    if (from) s -= Math.min(1.2, km(from, p) * .11);
    return { s, best };
  }

  // Hard rules first. Taste never overrides a dietary need, a budget or closing time.
  function fits(p, x) {
    return (x.needs || []).every(n => p.ok.includes(n)) &&
      (!x.budget || allin(p) <= x.budget) && (x.hour == null || !!openAt(p, x.hour, x.day)) &&
      (x.sweet == null || (x.sweet ? SWEET.includes(p.c) : p.c !== 'Dessert')) &&
      (!x.radius || km(x.from, p) <= x.radius) && !(x.blocked || []).includes(p.id);
  }

  // Deal a short deck. Three in four cards follow taste; every fourth is a wildcard from a cuisine the person has seen least.
  function deal(places, w, x, n, rand = Math.random) {
    const pool = places.filter(p => fits(p, x)), out = [], used = {};
    const total = Object.entries(w).filter(([k]) => k[0] === 'c').reduce((a, [, v]) => a + v.n, 0);
    const heat = total < 6 ? 2.5 : total < 25 ? .8 : .45;      // starts random, sharpens as it learns
    const recent = new Set(x.recent || []);
    while (out.length < n && pool.length) {
      const wild = out.length % 4 === 3;
      const sc = pool.map(p => {
        const seen = (w['c:' + p.c] || { n: 0 }).n;
        const base = wild ? -seen * .5 : score(p, w, x.from).s;
        return base - (used[p.c] || 0) * .7 - (recent.has(p.id) ? 1.4 : 0);
      });
      const top = Math.max(...sc), ex = sc.map(s => Math.exp((s - top) / heat)), sum = ex.reduce((a, b) => a + b, 0);
      let r = rand() * sum, i = 0; while (i < ex.length - 1 && (r -= ex[i]) > 0) i++;
      const p = pool.splice(i, 1)[0]; used[p.c] = (used[p.c] || 0) + 1;
      out.push({ id: p.id, wild });
    }
    return out;
  }

  // Order the finalists for one person: a yes tonight outranks any learned taste.
  function decide(places, w, x, yes) {
    const set = new Set(yes);
    return places.filter(p => fits(p, x)).map(p => ({ p, s: score(p, w, x.from).s + (set.has(p.id) ? 10 : 0) })).sort((a, b) => b.s - a.s).map(o => o.p);
  }

  // Group vote. votes = { person: { placeId: 1 yes | 0 no | -1 veto } }
  // Vetoed places drop out unless everything was vetoed. Most yeses wins; a Bib Gourmand listing, then distance, breaks ties.
  function tally(places, votes, from) {
    const rows = places.map(p => {
      const v = Object.values(votes).map(o => o[p.id] ?? 0);
      return { p, yes: v.filter(n => n === 1).length, veto: v.filter(n => n === -1).length };
    });
    const clear = rows.filter(r => !r.veto), use = clear.length ? clear : rows;
    const sort = (a, b) => b.yes - a.yes || a.veto - b.veto || (b.p.bib ? 1 : 0) - (a.p.bib ? 1 : 0) || (from ? km(from, a.p) - km(from, b.p) : 0);
    return [...use.sort(sort), ...rows.filter(r => !use.includes(r)).sort(sort)];
  }

  // A personal ranking keeps every "shiok" above every "ok", and those above every "no".
  // Returns the stretch [lo, hi] a newly rated place can land in; this-or-that questions then halve it.
  const TIERS = ['shiok', 'ok', 'no'];
  function slotRange(rank, ate, tier) {
    const at = i => TIERS.indexOf(ate[i] || 'ok'), me = TIERS.indexOf(tier);
    return { lo: rank.filter(i => at(i) < me).length, hi: rank.filter(i => at(i) <= me).length };
  }

  const FEE = { bag: 160 };

  // Links that people paste into posts. Only Instagram and TikTok, only https, and always rebuilt so nothing odd gets through.
  function social(text) {
    let u; try { u = new URL(String(text).trim().replace(/^(?!https?:)/i, 'https://')); } catch (e) { return null; }
    const h = u.hostname.toLowerCase(), k = /(^|\.)instagram\.com$/.test(h) ? 'ig' : /(^|\.)tiktok\.com$/.test(h) ? 'tt' : '';
    if (!k || u.pathname.length < 2 || u.username || u.port) return null;
    return { k, u: 'https://' + h + u.pathname };
  }
  const payout = d => ({ gross: d.price * d.qty, fee: FEE.bag * d.qty, net: (d.price - FEE.bag) * d.qty });

  root.Core = { allin, money, cents, allocate, bill, km, inSG, openAt, band, feats, learn, taste, score, fits, deal, decide, tally, social, payout, slotRange, FEE, SIGNAL };
  if (typeof module !== 'undefined') module.exports = root.Core;
})(typeof window !== 'undefined' ? window : globalThis);

// Screens. Each view is a function that returns HTML; one click handler routes every [data-a] action.
{
  const { money, cents, km, inSG, openAt, deal, decide, tally, learn, fits, score, taste, allin, social, slotRange, FEE } = Core;
  const { AREAS, NEEDS, TAGS, PLACES, DEALS, DEMO, SETS } = Data;
  const S = Store.load();
  const $ = q => document.querySelector(q), $$ = q => [...document.querySelectorAll(q)];
  const e = v => String(v ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
  const P = id => PLACES.find(p => p.id === id);
  const shop = id => P(id) || DEMO.find(p => p.id === id);   // deals may belong to an example shop
  const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
  const plural = (n, w) => `${n} ${w}${n === 1 ? '' : 's'}`;
  const opened = Date.now(), MIN = 60000, DAY = 1440 * MIN;
  const calm = matchMedia('(prefers-reduced-motion: reduce)');

  // Screen state that is worth keeping through a page update, but not worth saving.
  const fresh = () => ({
    tab: 'decide', solo: true, when: '', deck: null, group: null, wide: '', stack: [], q: '', sort: 'near', only: [], view: 'map',
    cart: null, book: null, post: null, list: null, talk: '', feed: 'you', more: 10, editBill: false, dealSafe: true,
  });
  let U = fresh();
  const media = {};   // photos and videos picked in this visit: id -> object URL

  // ---------- Icons ----------
  const PATHS = {
    decide: 'M7 3v7a3 3 0 0 0 3 3v8M4 3v6M10 3v6M17 21v-7M17 14c-2.5 0-3-2.5-3-5.500S15.500 3 17 3z', search: 'M11 4a7 7 0 1 0 0 14a7 7 0 0 0 0-14zM16.500 16.500L21 21',
    discover: 'M4 8h3l2-3h6l2 3h3v11H4zM12 10a3.500 3.500 0 1 0 0 7a3.500 3.500 0 0 0 0-7z', me: 'M12 4a4 4 0 1 0 0 8a4 4 0 0 0 0-8zM4.500 20.500c.8-4 3.700-6 7.500-6s6.700 2 7.500 6', deals: 'M13 2L5 13h6l-1 9l8-12h-6z', split: 'M6 3h12v18l-3-2l-3 2l-3-2l-3 2zM9 8h6M9 12h6',
    no: 'M6 6l12 12M18 6L6 18', yes: 'M12 20.500C5 15.500 3 12 3 8.800A4.600 4.600 0 0 1 12 7a4.600 4.600 0 0 1 9 1.800c0 3.200-2 6.700-9 11.700z', star: 'M12 3l2.700 5.800l6.300.8l-4.600 4.300l1.200 6.300L12 17.100l-5.600 3.100l1.200-6.300L3 9.600l6.300-.8z',
    undo: 'M8 5L3.500 9.500L8 14M4 9.500h10a6 6 0 0 1 0 12h-3', pin: 'M12 21c5-5.500 7-8.700 7-11.500a7 7 0 0 0-14 0C5 12.300 7 15.500 12 21zM12 7a2.500 2.500 0 1 0 0 5a2.500 2.500 0 0 0 0-5z', clock: 'M12 3a9 9 0 1 0 0 18a9 9 0 0 0 0-18zM12 7v5l3.500 2',
    bag: 'M5 8h14l1 13H4zM9 10V7a3 3 0 0 1 6 0v3', bike: 'M6 13a4 4 0 1 0 0 8a4 4 0 0 0 0-8zM18 13a4 4 0 1 0 0 8a4 4 0 0 0 0-8zM6 17l4-8h5l3 8M10 9L8.500 6H6M15 9l-1-4h3', table: 'M3 9h18M5 9l1 12M19 9l-1 12M7 9V5h10v4', back: 'M15 5l-7 7l7 7',
    chat: 'M4 5h16v12H10l-5 4v-4H4z', share: 'M12 15V3M8 7l4-4l4 4M5 12v9h14v-9', plus: 'M12 5v14M5 12h14', minus: 'M5 12h14', check: 'M5 12.500l4.500 4.500L19 7', filter: 'M4 7h16M7 12h10M10 17h4', ban: 'M12 3a9 9 0 1 0 0 18a9 9 0 0 0 0-18zM6 6l12 12', down: 'M6 9l6 6l6-6',
    play: 'M7 4.500v15l12-7.500z', out: 'M9 5H5v14h14v-4M13 4h7v7M20 4l-9 9', call: 'M5 4h4l2 5l-2.500 1.500a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2z',
  };
  const ic = (n, fill) => `<svg class="ic" viewBox="0 0 24 24" fill="${fill ? 'currentColor' : 'none'}" stroke="currentColor" stroke-width="1.700" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${PATHS[n]}"/></svg>`;
  const stars = r => `<span class="rate" aria-label="${r} out of 5">${[1, 2, 3, 4, 5].map(i => `<i class="${i <= Math.round(r) ? 'on' : ''}">${ic('star', 1)}</i>`).join('')}</span>`;
  const FACE = ['#e9ded3', '#d9e3dc', '#dde2eb', '#ecdedd', '#e8e4d2', '#e2dde8'];   // quiet tints, so the photos stay the only strong colour
  const hash = s => [...String(s)].reduce((a, c) => (a * 31 + c.charCodeAt(0)) >>> 0, 7);
  const face = (n, i) => `<span class="face" style="--c:${FACE[(i ?? hash(n)) % FACE.length]}" aria-hidden="true">${e((n || '?').trim().slice(0, 1).toUpperCase())}</span>`;
  // A place shows a photo from its own website, or none. Without one, its menu is printed in the photo's place.
  const shot = p => Photos.of[p.id];
  const site = u => new URL(u).hostname.replace(/^www\./, '');
  const short = n => n.replace(/, .*/, '');
  const dollars = c => '$' + (c % 100 ? (c / 100).toFixed(2) : c / 100);   // menus drop the S
  const board = p => `<div class="art board"><div><small>From the menu</small>${(p.menu || []).slice(0, 3).map(m => `<p><span>${e(short(m.n))}</span><b>${dollars(m.c)}</b></p>`).join('')}</div></div>`;
  function pic(p, small) {
    const f = shot(p);
    if (f) return `<img class="art" src="food/${small ? 's/' : ''}${p.id}.jpg" alt="${small ? '' : e(f.dish)}" ${f.at && !small ? `style="object-position:${f.at}" ` : ''}draggable="false" ${small ? 'loading="lazy" ' : ''}decoding="async">`;
    return small ? `<span class="art bare" aria-hidden="true">${e(p.n.slice(0, 1))}</span>` : board(p);
  }
  // A photo file that is missing counts as no photo, so a copy of the app without the restaurants' photos still works.
  let gone;
  document.addEventListener('error', ev => {
    const id = ev.target.matches?.('img.art') && (ev.target.src.match(/food\/(?:s\/)?([\w-]+)\.jpg/) || [])[1];
    if (!id || !shot({ id })) return;
    delete Photos.of[id]; clearTimeout(gone);
    gone = setTimeout(() => { if (U.stack.length) paintSheet(); render(); }, 60);
  }, true);
  const cap = p => { const f = shot(p); return f ? `<span class="cap">${e(f.dish)}. Photo: ${e(f.own ? site(f.page) : f.by)}</span>` : ''; };
  const big = p => pic(p) + cap(p);
  const ext = (u, t) => `<a href="${e(u)}" target="_blank" rel="noopener noreferrer">${e(t)}</a>`;
  const credit = f => f.own ? ext(f.page, site(f.page)) : `${ext(f.page, f.by)}, ${ext(Photos.LICENCE[1], Photos.LICENCE[0])}`;

  // ---------- Time ----------
  const now = () => { const d = new Date(); return d.getHours() + d.getMinutes() / 60; };
  const hh = h => { const m = Math.round((h % 1) * 60), x = Math.floor(h) % 24; return (x % 12 || 12) + (m ? ':' + String(m).padStart(2, '0') : '') + (x < 12 ? 'am' : 'pm'); };
  const clock = t => { const d = new Date(t); return hh(d.getHours() + d.getMinutes() / 60); };
  const day0 = (n = 0) => { const d = new Date(); d.setHours(0, 0, 0, 0); d.setDate(d.getDate() + n); return d; };
  const dayName = t => { const d = Math.round((new Date(t).setHours(0, 0, 0, 0) - day0()) / DAY); return d === 0 ? 'Today' : d === 1 ? 'Tomorrow' : new Date(t).toLocaleDateString('en-SG', { weekday: 'short', day: 'numeric', month: 'short' }); };
  const dayLow = t => dayName(t).replace(/^T(?=oday|omorrow)/, 't');
  const ago = t => { const m = Math.max(0, (Date.now() - t) / MIN); return m < 1 ? 'just now' : m < 60 ? Math.floor(m) + ' min ago' : m < 1440 ? Math.floor(m / 60) + ' h ago' : Math.floor(m / 1440) + ' d ago'; };
  const left = ms => { const m = Math.max(0, Math.ceil(ms / MIN)); return m >= 60 ? `${Math.floor(m / 60)} h ${m % 60} min` : `${m} min`; };
  const dow = (n = 0) => (new Date().getDay() + n) % 7;
  const openNow = p => openAt(p, now(), dow());
  // The next time the doors open: { n: days from today, h: hour }.
  function nextOpen(p) { for (let n = 0; n < 8; n++) { const s = p.week[dow(n)].find(x => n || x[0] > now()); if (s) return { n, h: s[0] }; } return null; }
  function hours(p) {
    const c = openNow(p); if (c) return p.week.every(d => d[0] && d[0][1] - d[0][0] >= 24) ? 'Open all day and night' : 'Open until ' + hh(c);
    const o = nextOpen(p); return o.n ? `Closed, opens ${o.n === 1 ? 'tomorrow' : dayName(+day0(o.n)).split(',')[0]} ${hh(o.h)}` : 'Opens at ' + hh(o.h);
  }
  // Monday to Sunday, with neighbouring days that match joined up.
  function weekHTML(p) {
    const N = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'], rows = [];
    for (const d of [1, 2, 3, 4, 5, 6, 0]) { const t = p.week[d].map(s => s[1] - s[0] >= 24 ? 'All day and night' : hh(s[0]) + ' to ' + hh(s[1])).join(', ') || 'Not listed as open', r = rows.at(-1); if (r && r.t === t) r.b = d; else rows.push({ a: d, b: d, t }); }
    return `<ul class="week">${rows.map(r => `<li><span>${r.a === r.b ? N[r.a] : N[r.a] + ' to ' + N[r.b]}</span><span>${r.t}</span></li>`).join('')}</ul>`;
  }
  const WHEN = { now: ['Right now', null], lunch: ['Lunch', 12.5], dinner: ['Dinner', 19], supper: ['Supper', 23] };
  // A meal time that has already passed today means tomorrow.
  const mealTime = w => w === 'now' ? { hour: now(), day: dow() } : { hour: WHEN[w][1], day: dow(WHEN[w][1] < now() ? 1 : 0) };
  function defaultWhen() {
    if (PLACES.filter(openNow).length > 24) return 'now';
    return now() < 12 ? 'lunch' : now() < 19 ? 'dinner' : 'supper';
  }
  U.when = defaultWhen();

  // ---------- Where and what is allowed ----------
  // The person's own position. It lives in this variable only: never saved, never sent, gone when the page closes.
  let spot = null, seeking = 0;
  const here = () => spot || AREAS[S.area], hereName = () => spot ? 'you' : S.area;
  const PUBLIC = 'https://yayapapayaqi.github.io/anything/';
  const ask1 = opts => new Promise((ok, no) => navigator.geolocation ? navigator.geolocation.getCurrentPosition(g => ok({ lat: g.coords.latitude, lng: g.coords.longitude, acc: g.coords.accuracy, at: Date.now() }), no, opts) : no({ code: 1 }));
  // Asked for with a tap. Every way it can fail ends at the list of stations, so nobody is stuck.
  async function locate() {
    if (seeking) return;
    const my = seeking = Date.now(), paint = () => { if (U.stack.length) paintSheet(); render(); };
    paint();
    let got = null, why = '';
    try { got = await ask1({ enableHighAccuracy: true, timeout: 12000, maximumAge: 60000 }); } catch (err) { why = err.code !== 1 ? 'lost' : window.claude ? 'claude' : 'no'; }
    if (my !== seeking) return;   // a station was picked while we waited
    seeking = 0;
    if (got && got.acc > 8000) why = 'rough'; else if (got && !inSG(got)) why = 'abroad';
    if (why) { S.nearMe = false; Store.save(); render(); return openSheet({ n: 'where', why }); }
    spot = got; S.nearMe = true; redeal(); Store.save(); paint();
    toast(got.acc > 1000 ? `Showing places near you, give or take ${Math.round(got.acc / 1000)} km` : 'Showing places near you');
  }
  // On a later visit, and after a while away, look again without asking, but only where the browser already said yes.
  async function relocate() {
    if (!S.nearMe || seeking || (spot && Date.now() - spot.at < 10 * MIN)) return;
    try {
      if ((await navigator.permissions.query({ name: 'geolocation' })).state !== 'granted') return;
      const got = await ask1({ timeout: 12000, maximumAge: 300000 });
      if (!S.nearMe || got.acc > 8000 || !inSG(got)) return;
      const moved = !spot || km(spot, got) > .3, d = U.deck, started = U.group || (d && (d.i || d.rank));
      if (moved && started) return;   // never swap the cards under someone who is choosing
      spot = got; if (moved && !U.stack.length && !drag) { redeal(); render(); }
    } catch (err) { /* stay with the station */ }
  }
  const setArea = a => { spot = null; seeking = 0; S.nearMe = false; S.area = a; };
  const dist = p => km(here(), p);
  const walk = p => { const d = dist(p), m = Math.max(1, Math.round(d / 4.8 * 60)); return m <= 25 ? `${m} min walk` : `${d.toFixed(1)} km`; };
  const context = (needs = S.needs) => ({ needs, budget: S.budget, ...mealTime(U.when), from: here(), radius: S.radius, sweet: S.sweet, blocked: S.blocked, recent: S.recent });
  // Too few matches? Loosen distance, then budget. Never dietary needs or opening hours.
  function roomy(x, want) {
    const enough = y => PLACES.filter(p => fits(p, y)).length >= want;
    if (enough(x)) return [x, ''];
    for (const [ch, msg] of [[{ radius: x.radius * 2 }, `Not much within ${x.radius} km, so we looked a little further.`], [{ radius: 0 }, `Not much within ${x.radius} km, so we looked across the island.`], [{ radius: 0, budget: 0 }, 'Few places fit that budget, so some of these cost more.']])
      if (enough({ ...x, ...ch })) return [{ ...x, ...ch }, msg];
    return [{ ...x, radius: 0, budget: 0 }, 'These are the only places that fit right now.'];
  }
  const BIB = 'Michelin Bib Gourmand 2026', plainTag = p => p.bib ? BIB : TAGS[p.tags[0]];
  const each = p => 'about S$' + allin(p);
  const link = (u, text, icon, cls = 'soc') => `<a class="${cls}" href="${e(u)}" target="_blank" rel="noopener noreferrer">${icon ? ic(icon, icon === 'play') : ''}${text}</a>`;
  const LOOK = { ig: ['Instagram', 'discover'], tt: ['TikTok', 'play'] };
  // One Instagram and one TikTok link at most, then the map. With no TikTok on file, offer a search instead.
  function socials(p) {   // plain text links in one line
    const ig = p.links.find(l => l.k === 'ig'), tt = p.links.find(l => l.k === 'tt' && l.review) || p.links.find(l => l.k === 'tt');
    return `<div class="socs">${ig ? link(ig.u, 'Instagram') : ''}${tt ? link(tt.u, tt.review ? 'TikTok video' : 'TikTok') : link(p.find, 'Search TikTok')}${link(p.map, 'Google Maps')}${p.web ? link(p.web, /facebook\.com/.test(p.web) ? 'Facebook' : 'Website') : ''}</div>`;
  }
  function why(p, wild) {
    if (wild) return 'Wildcard: something different';
    const b = score(p, S.w).best;
    if (b) { const [k, v] = [b.k[0], b.k.slice(2)]; return k === 'c' ? `Because you like ${v} food` : k === 'a' ? `You often pick ${v}` : k === 'p' ? 'Your usual price' : `You tend to like: ${(TAGS[v] || v).toLowerCase()}`; }
    return plainTag(p);
  }

  const CHECKED = new Date(Data.CHECKED + 'T12:00').toLocaleDateString('en-SG', { day: 'numeric', month: 'long', year: 'numeric' });

  // ---------- Decide ----------
  const SIZE = 8, YES = 3;
  // People choose food with their eyes, so cards come from places with a photo whenever enough of those fit.
  const pool = (x, n) => { const l = PLACES.filter(shot); return l.filter(p => fits(p, x)).length >= n ? l : PLACES; };
  function dealDeck() {
    const [x, msg] = roomy(context(), 5);
    const cards = deal(pool(x, SIZE), S.w, x, SIZE), k = cards.findIndex(c => shot(P(c.id)));
    if (k > 0) cards.unshift(...cards.splice(k, 1));   // open on a photo
    U.wide = msg; U.deck = { cards, i: 0, yes: [], acts: [], rank: null, final: null, at: 0 };
  }
  // Every setting in one sentence. Tapping it opens them all.
  function askHTML() {
    const w = { now: 'Eating now', lunch: 'Lunch', dinner: 'Dinner', supper: 'Supper' }[U.when];
    const bits = [S.sweet && 'something sweet', S.budget && `up to S$${S.budget}`, ...S.needs.map(k => NEEDS[k].toLowerCase())].filter(Boolean);
    return `<div class="topline"><b class="mark">anything</b><button class="link" data-a="${U.solo ? 'group' : 'solo'}">${U.solo ? 'With friends' : 'Just me'}</button></div>
      <div class="asks"><button class="ask" data-a="filters"><span>${w} near ${e(hereName())}${bits.length ? ', ' + bits.join(', ') : ''}</span>${ic('down')}<span class="sr">Change</span></button>${spot ? '' : `<button class="nearme" data-a="locate" aria-label="Near me, use my location" ${seeking ? 'disabled' : ''}>${ic('pin')}${seeking ? 'Finding you' : 'Near me'}</button>`}</div>`;
  }
  const factsHTML = p => `<p class="facts">${[e(p.c), each(p), walk(p)].join(', ')}</p>`;
  function cardHTML(p, cls, wild) {
    const b = !wild && U.solo && score(p, S.w).best;
    return `<article class="card ${cls}" data-id="${p.id}" ><div class="ph">${big(p)}<div class="stamp yes">Yes</div><div class="stamp no">Skip</div></div>
     
      <div class="info"><h2>${e(p.n)}</h2><p class="say">${e(p.line)}</p>${factsHTML(p)}${b || (wild && U.solo) || p.bib ? `<p class="because">${e(wild && U.solo ? 'Something different for you' : b ? why(p) : BIB)}</p>` : ''}</div></article>`;
  }
  function deckHTML(cards, i) {
    return `<div class="deck" id="deck" role="group" aria-label="Restaurant ${i + 1} of ${cards.length}. Swipe right for yes, left to skip. Tap for the menu."><div class="pile">${cards.slice(i, i + 2).map((c, k) => cardHTML(P(c.id), 'c' + k, c.wild)).reverse().join('')}</div></div>`;
  }
  const actsHTML = `<div class="acts"><button class="btn quiet cannot" data-a="swipe" data-v="no">Skip</button><button class="btn can" data-a="swipe" data-v="yes">I'd eat this</button></div>`;
  function viewDecide() {
    if (!U.solo) return viewGroup();
    if (!U.deck) dealDeck();
    const d = U.deck, h1 = '<h1 class="sr">Where are we eating?</h1>';
    if (d.final) return `${h1}${finalHTML(d)}`;
    if (d.rank) return `${h1}${verdictHTML(P(d.rank[d.at]), d)}`;
    if (!d.cards.length) return `<section class="stage">${h1}${askHTML()}<div class="empty"><h2>Nothing is open that fits</h2><p>Try another time of day, or loosen a food rule.</p><button class="btn" data-a="filters">Change the settings</button></div></section>`;
    return `<section class="stage">${h1}${askHTML()}${U.wide ? `<p class="hint">${U.wide}</p>` : ''}${deckHTML(d.cards, d.i)}${actsHTML}
      <div class="under"><button class="link" data-a="undo" ${d.acts.length ? '' : 'disabled'}>Undo</button><span>${d.i + 1} of ${d.cards.length}</span><button class="link" data-a="justpick">Just pick for me</button></div></section>`;
  }
  // Two is the easiest number to choose from, so the deck always ends in a pair.
  function finalHTML(d) {
    return `<section class="final"><h2>Which one?</h2><div class="pair">${d.final.map(P).map(p => `<button data-a="pick" data-id="${p.id}"><span class="ph">${pic(p)}</span><span class="info"><strong>${e(p.n)}</strong>${factsHTML(p).replace(/^<p/, '<span').replace(/p>$/, 'span>')}</span></button>`).join('')}</div><div class="under"><button class="link" data-a="undo">Back to the cards</button><button class="link" data-a="coin">Just pick for me</button></div></section>`;
  }
  function topTaste(n) {
    return Object.keys(S.w).map(k => ({ k, v: taste(S.w, k) })).filter(o => o.k[0] !== 'p' && label(o.k) && Math.abs(o.v) > .08).sort((a, b) => b.v - a.v).slice(0, n);
  }
  const label = k => k[0] === 't' ? TAGS[k.slice(2)] : k.slice(2);

  function act(kind) {
    if (!U.solo) return vote(kind);
    const d = U.deck, c = d && d.cards[d.i]; if (!c || d.rank) return;
    const p = P(c.id);
    S.w = learn(S.w, p, kind); S.swipes++; S.recent = [...S.recent, p.id];
    const starred = kind === 'star' && !S.stars.includes(p.id);
    if (starred) S.stars = [...S.stars, p.id];
    d.acts.push({ id: p.id, kind, starred }); d.i++;
    if (kind !== 'no') d.yes.push(p.id);
    if (d.yes.length >= YES || d.i >= d.cards.length) settle();
    Store.save();
  }
  function settle() {
    const d = U.deck, [x] = roomy(context(), 5), seen = new Set(d.acts.filter(a => a.kind === 'no').map(a => a.id));
    const r = decide(pool(x, SIZE), S.w, x, d.yes).map(p => p.id);
    // Never name something that was just turned down while there is anything else.
    d.rank = [...r.filter(i => !seen.has(i)), ...r.filter(i => seen.has(i))].slice(0, 5); d.at = 0;
    d.final = d.yes.length > 1 ? d.rank.slice(0, 2) : null; if (!d.final) U.reveal = true;
  }
  // The answer eases in once, when it is new.
  const fresh1 = () => { const r = U.reveal; U.reveal = false; return r ? 'new' : ''; };
  function answerHTML(p, kicker, line, foot) {
    return `<section class="verdict ${fresh1()}"><div class="plate">${big(p)}</div><div class="call"><p class="kick">${kicker}</p><h2>${e(p.n)}</h2><p>${line}</p><p class="facts">${[e(p.c), each(p), walk(p), hours(p).replace(/^(Open|Close)/, x => x.toLowerCase())].join(', ')}</p>${goHTML(p)}${foot}</div></section>`;
  }
  function verdictHTML(p, d) {
    const said = d.yes.includes(p.id), w = score(p, S.w).best;
    const line = d.won === p.id ? 'You picked it over the other one.' : said ? 'You said yes to it, and it suits you best of the ones you liked.' : d.yes.length || d.quick ? (w ? why(p) + '.' : 'It fits everything you set.') : 'You skipped everything, so this is the best match left.';
    return answerHTML(p, "You're eating at", e(line), `<div class="under"><button class="link" data-a="next">${d.at + 1 < d.rank.length ? 'Show me another' : 'Start again with new places'}</button><button class="link" data-a="again">Start over</button></div>`);
  }
  const goHTML = p => `<div class="go"><button class="btn wide" data-a="place" data-id="${p.id}" data-mode="dine">${p.stall ? 'Plan to go' : 'Book a table'}</button><p class="or"><button class="link" data-a="place" data-id="${p.id}" data-mode="collect">Take away</button><button class="link" data-a="place" data-id="${p.id}" data-mode="deliver">Delivery</button>${link(p.map, 'Map', '', 'link')}${U.solo ? `<button class="link" data-a="tell" data-id="${p.id}">Tell the group</button>` : ''}</p></div>`;

  // ---------- Swiping. While the finger is down the card is the finger; on release it flies or returns. ----------
  let drag = null;
  function mountDeck() {
    const top = $('#deck .c0'); if (!top) return;
    top.addEventListener('pointerdown', ev => {
      if (ev.button) return;
      drag = { x: ev.clientX, y: ev.clientY, t: performance.now(), dx: 0, el: top, v: 0, lx: ev.clientX, lt: performance.now() };
      top.setPointerCapture(ev.pointerId); top.style.transition = 'none';
    });
    top.addEventListener('pointermove', ev => {
      if (!drag) return;
      drag.dx = ev.clientX - drag.x; drag.dy = ev.clientY - drag.y;
      const t = performance.now(); if (t - drag.lt > 8) { drag.v = (ev.clientX - drag.lx) / (t - drag.lt); drag.lx = ev.clientX; drag.lt = t; }
      top.style.transform = `translate(${drag.dx}px,${drag.dy * .25}px) rotate(${drag.dx * .055}deg)`;
      stamp(top, drag.dx / 90);
    });
    const end = ev => {
      if (!drag) return; const g = drag; drag = null;
      if (ev.type === 'pointercancel') return home(top);
      if (Math.abs(g.dx) < 6 && Math.abs(g.dy || 0) < 6) { home(top); return openSheet({ n: 'place', id: top.dataset.id, mode: 'dine' }); }
      if (Math.abs(g.dx) > 95 || (Math.abs(g.v) > .55 && Math.abs(g.dx) > 24 && g.v * g.dx > 0)) fling(g.dx > 0 ? 'yes' : 'no', g.dx, Math.abs(g.v)); else home(top);
    };
    top.addEventListener('pointerup', end); top.addEventListener('pointercancel', end);
  }
  const stamp = (el, k) => { el.querySelector('.stamp.yes').style.opacity = Math.max(0, Math.min(1, k)); el.querySelector('.stamp.no').style.opacity = Math.max(0, Math.min(1, -k)); };
  function home(el) { el.style.transition = 'transform .32s cubic-bezier(.2,1.250,.4,1)'; el.style.transform = ''; stamp(el, 0); }
  function fling(kind, dx = 0, v = 0) {
    const el = $('#deck .c0'); if (!el) return;
    const dir = kind === 'no' || kind === 'veto' ? -1 : 1, box = el.getBoundingClientRect(), ghost = el.cloneNode(true), from = el.style.transform || 'none';
    ghost.className = 'card ghost'; ghost.setAttribute('aria-hidden', 'true');
    Object.assign(ghost.style, { left: $('#deck .pile').getBoundingClientRect().left + 'px', top: $('#deck .pile').getBoundingClientRect().top + 'px', width: el.offsetWidth + 'px', height: el.offsetHeight + 'px', transition: 'none' });
    stamp(ghost, dir); document.body.append(ghost);
    const ms = calm.matches ? 120 : Math.max(180, 340 - v * 90);
    ghost.animate(calm.matches ? [{ opacity: 1 }, { opacity: 0 }] : [{ transform: from }, { transform: `translate(${dir * (innerWidth * .6 + box.width)}px,${40}px) rotate(${dir * 24}deg)` }], { duration: ms, easing: 'cubic-bezier(.3,.5,.6,1)', fill: 'forwards' }).finished.finally(() => ghost.remove());
    act(kind); render(); if (!$('#deck')) scrollTo0();
  }

  // ---------- Group vote: one phone, passed round ----------
  const VOTE = 6;
  const crew = () => ['You', ...S.friends.map(f => f.n)];
  function viewGroup() {
    const g = U.group, h1 = '<h1 class="sr">Where are we eating?</h1>', head = h1 + askHTML();
    if (!g) {
      return `<section class="stage crew">${head}<div class="crewin"><h2>Who is eating?</h2><p>Everyone votes on the same ${VOTE} places. Pass the phone round, and nobody sees the votes until the end.</p>
        <ul class="people"><li>${face('You', 0)}<div><b>You</b><span>${S.needs.length ? S.needs.map(k => NEEDS[k]).join(', ') : 'Eats anything'}</span></div><button class="link" data-a="filters">Food rules</button></li>
        ${S.friends.map((f, i) => `<li>${face(f.n, i + 1)}<div><b>${e(f.n)}</b><span class="mini">${Object.entries(NEEDS).map(([k, v]) => `<button data-a="fneed" data-i="${i}" data-k="${k}" aria-pressed="${f.needs.includes(k)}">${v}</button>`).join('')}</span></div><button class="icon" data-a="fdel" data-i="${i}" aria-label="Remove ${e(f.n)}">${ic('no')}</button></li>`).join('')}</ul>
        ${S.friends.length < 7 ? `<form class="add" data-f="friend"><input id="friend-name" name="n" maxlength="20" placeholder="Friend's name" aria-label="Friend's name" autocomplete="off"><button class="btn quiet">Add</button></form>` : '<p class="fine">Eight people is the most one table vote can take.</p>'}
        <button class="btn wide" data-a="gstart" ${S.friends.length ? '' : 'disabled'}>${S.friends.length ? `Start the vote for ${S.friends.length + 1}` : 'Add at least one friend'}</button></div></section>`;
    }
    const names = g.names, n = names[g.who];
    if (g.stage === 'pass') return `<section class="pass">${h1}<p>${plural(g.cards.length, 'place')}, one veto each</p><h2>${g.who ? 'Pass the phone to' : 'First up'}</h2><strong>${e(n)}</strong>${g.msg && !g.who ? `<p>${g.msg}</p>` : ''}<button class="btn wide" data-a="gready">${g.who ? `I'm ${e(n)}, let's go` : 'Start'}</button><button class="link" data-a="gquit">Stop the vote</button></section>`;
    if (g.stage === 'vote') {
      const v = g.votes[n], used = Object.values(v).includes(-1);
      return `<section class="stage">${h1}<p class="turn"><b>${e(n)}</b> is choosing</p>${deckHTML(g.cards, g.i)}${actsHTML}
        <div class="under"><button class="link" data-a="gquit">Stop the vote</button><button class="link" data-a="swipe" data-v="veto" ${used ? 'disabled' : ''}>${used ? 'Veto used' : 'Use my one veto'}</button></div></section>`;
    }
    const rows = tally(g.cards.map(c => P(c.id)), g.votes, here()), top = rows[g.at] || rows[0], p = top.p;
    const tied = rows.filter(r => r !== top && r.yes === top.yes && !r.veto && !top.veto).map(r => r.p.n), first = rows[0] === top;
    const line = top.yes === names.length ? 'Everyone said yes.' : top.yes ? `${top.yes} of ${names.length} said yes${top.veto ? ', though someone vetoed it' : ', and nobody vetoed it'}.${tied.length ? ` It tied with ${e(tied.join(' and '))}${first ? (p.bib && !rows[1].p.bib ? ', and this one is on the Bib Gourmand list' : ', and this one is closer') : ''}.` : ''}` : 'Nobody said yes to anything, so this is the closest good match without a veto.';
    return `${h1}${answerHTML(p, first ? "We're eating at" : 'Going with', line, `<button class="btn quiet wide" data-a="gshare">Copy the result for the group chat</button>`)}
      <section class="band"><h2>How everyone voted</h2><ol class="votes">${rows.map((r, i) => `<li class="${i === g.at ? 'win' : ''}"><button data-a="gchoose" data-i="${i}"><span class="thumb">${pic(r.p, 1)}</span><span class="grow"><b>${e(r.p.n)}</b><span class="tally">${Array.from({ length: names.length }, (_, k) => `<i class="${k < r.yes ? 'y' : ''}"></i>`).join('')}</span></span><span>${r.veto ? 'Vetoed' : `${r.yes} yes`}</span></button></li>`).join('')}</ol><p class="or"><button class="link" data-a="gstart">Vote again</button><button class="link" data-a="gquit">Change who is eating</button></p></section>`;
  }
  function startVote() {
    const needs = [...new Set([...S.needs, ...S.friends.flatMap(f => f.needs)])], [x, msg] = roomy(context(needs), VOTE);
    const cards = deal(pool(x, VOTE), {}, { ...x, recent: [] }, VOTE);
    if (cards.length < 2) return toast('Too few places fit everyone right now. Try another time of day.');
    const names = crew();
    U.group = { names, needs, cards, stage: 'pass', who: 0, i: 0, votes: Object.fromEntries(names.map(n => [n, {}])), at: 0 };
    U.group.msg = msg;
  }
  function vote(kind) {
    const g = U.group, n = g.names[g.who], id = g.cards[g.i].id;
    if (kind === 'star') kind = 'yes';
    g.votes[n][id] = kind === 'yes' ? 1 : kind === 'veto' ? -1 : 0;
    if (g.who === 0) { S.w = learn(S.w, P(id), kind === 'veto' ? 'meh' : kind); Store.save(); }
    if (++g.i >= g.cards.length) { g.i = 0; g.who++; g.stage = g.who >= g.names.length ? 'result' : 'pass'; if (g.stage === 'result') U.reveal = true; }
  }

  // ---------- Search ----------
  const FILT = { open: ['Open now', p => !!openNow(p)], star: ['Starred', p => S.stars.includes(p.id)], safe: ['Fits my food rules', p => S.needs.every(n => p.ok.includes(n))], halal: ['Halal', p => p.ok.includes('halal')], veg: ['Vegetarian', p => p.ok.includes('veg')], cheap: ['Under S$15', p => allin(p) < 15], group: ['Good for groups', p => p.tags.includes('group')], late: ['Open late', p => p.tags.includes('late')], classic: ['Local classics', p => p.tags.includes('classic')], date: ['Date night', p => p.tags.includes('date')], been: ['Eaten there', p => S.rank.includes(p.id)], bib: ['Bib Gourmand', p => p.bib], vid: ['On TikTok', p => p.links.some(l => l.k === 'tt')] };
  function found() {
    const q = U.q.trim().toLowerCase().split(/\s+/).filter(Boolean);
    const hay = p => [p.n, p.c, p.a, p.addr, p.line, p.bib ? BIB : '', ...p.tags.map(t => TAGS[t]), ...p.ok.map(k => NEEDS[k]), ...p.menu.map(m => m.n)].join(' ').toLowerCase();
    return PLACES.filter(p => !S.blocked.includes(p.id) && U.only.every(k => FILT[k][1](p)) && q.every(t => hay(p).includes(t)))
      .sort((a, b) => U.sort === 'near' ? dist(a) - dist(b) : U.sort === 'price' ? allin(a) - allin(b) : score(b, S.w).s - score(a, S.w).s || dist(a) - dist(b));
  }
  const openLow = p => hours(p).replace(/^(Open|Close)/, x => x.toLowerCase());
  const rowHTML = p => `<li class="place"><button class="hit" data-a="place" data-id="${p.id}"><span class="thumb">${pic(p, 1)}</span><span class="grow"><b>${e(p.n)}</b><span>${e(p.c)}, ${walk(p)}, ${openLow(p)}</span></span></button>${starBtn(p)}</li>`;
  // A wall of dishes, like the lit menu above a stall.
  const tileHTML = p => `<li class="tile"><button class="hit" data-a="place" data-id="${p.id}"><span class="ph">${pic(p).replace('<img ', '<img loading="lazy" ')}${S.rank.includes(p.id) ? '<span class="done">Eaten</span>' : ''}</span><b>${e(p.n)}</b><span>${e(p.c)}, ${each(p)}</span><span>${walk(p)}, ${openLow(p)}</span></button>${starBtn(p)}</li>`;
  const starBtn = p => `<button class="icon star ${S.stars.includes(p.id) ? 'on' : ''}" data-a="star" data-id="${p.id}" aria-pressed="${S.stars.includes(p.id)}" aria-label="Star ${e(p.n)}">${ic('star', S.stars.includes(p.id))}</button>`;
  function viewSearch() {
    const pickArea = `<label class="inpick"><span class="sr">Near where?</span><select id="area2" data-s="area"><option value="@me" ${spot ? 'selected' : ''}>${spot ? 'you' : 'My location'}</option>${Object.keys(AREAS).map(a => `<option ${!spot && a === S.area ? 'selected' : ''}>${a}</option>`).join('')}</select></label>`;
    return `<section class="field"><h1>What's near ${pickArea}</h1><div class="find">${ic('search')}<input id="q" type="search" value="${e(U.q)}" placeholder="A dish, a place, a cuisine" aria-label="Search restaurants, dishes or areas" autocomplete="off"></div>
      <div class="picks">${Object.entries(FILT).map(([k, f]) => (k === 'safe' && !S.needs.length) || (k === 'been' && !S.rank.length) ? '' : `<button data-a="only" data-k="${k}" aria-pressed="${U.only.includes(k)}">${f[0]}</button>`).join('')}</div></section>
      <section class="band" id="hits"></section>`;
  }
  const RANGE = [[2, 'A walk away'], [6, 'A short ride'], [99, 'Further out']];
  function paintHits() {
    const el = $('#hits'); if (!el) return; const l = found();
    const sort = `<label class="sortby">Sort by <select id="sort" data-s="sort">${[['near', 'distance'], ['taste', 'your taste'], ['price', 'lowest price']].map(([k, v]) => `<option value="${k}" ${k === U.sort ? 'selected' : ''}>${v}</option>`).join('')}</select></label>`;
    const wall = (t, x, s = '') => x.length ? `<div class="lead"><h2>${t} <span>${x.length}</span></h2>${s}</div><ul class="wall">${x.map(tileHTML).join('')}</ul>` : '';
    if (!l.length) return el.innerHTML = `<div class="empty"><h2>No match</h2><p>${U.only.includes('star') && !S.stars.length ? 'Star a place and it will wait for you here.' : 'Try a dish, a cuisine or a neighbourhood, or remove a filter.'}</p><button class="btn dark" data-a="clearq">Clear search</button></div>`;
    if (U.sort !== 'near') return el.innerHTML = wall(U.sort === 'price' ? 'Cheapest first' : 'Best for your taste', l, sort);
    let a = 0, first = sort; el.innerHTML = RANGE.map(([km, t]) => { const x = l.filter(p => dist(p) > a && dist(p) <= km).sort((p, q) => !!shot(q) - !!shot(p)); a = km; const h = wall(t, x, first); if (h) first = ''; return h; }).join('');
  }

  // ---------- Discover ----------
  function allPosts() {
    const own = S.posts.filter(p => P(p.place)).map(p => ({ ...p, by: 'You', mine: true })), out = [];
    for (const [id, f] of Object.entries(Store.feed)) for (const p of f.posts || []) if (P(p.place)) out.push({ ...p, by: nameOf(id) });
    return [...own, ...out].sort((a, b) => b.at - a.at);
  }
  const nameOf = id => (Store.names[id] && Store.names[id].name) || 'Someone';
  function commentsOf(p) {
    const out = [...S.comments.filter(c => c.post === p.id).map(c => ({ ...c, by: 'You', mine: true }))];
    for (const [id, f] of Object.entries(Store.feed)) for (const c of f.comments || []) if (c.post === p.id) out.push({ ...c, by: nameOf(id) });
    return out.sort((a, b) => a.at - b.at);
  }
  const likesOf = p => (S.likes.includes(p.id) ? 1 : 0) + Object.values(Store.feed).filter(f => (f.likes || []).includes(p.id)).length;
  function shotHTML(p, pl, small) {
    const src = p.media && (media[p.media.id] || (p.media.stored ? '/_blob/' + encodeURIComponent(p.media.id) : ''));
    if (src) return p.media.type === 'video' ? `<video src="${e(src)}" controls playsinline preload="metadata"></video>` : `<img src="${e(src)}" alt="Photo of the food at ${e(pl.n)}">`;
    return small ? pic(pl, 1) : big(pl);
  }
  // One card for each place that has an Instagram or TikTok link. The link opens there: a claude.ai page cannot play their videos inside itself.
  function webCards() {
    const near = U.feed === 'near';
    return PLACES.filter(p => p.links.length && !S.blocked.includes(p.id) && S.needs.every(n => p.ok.includes(n)))
      .sort((a, b) => near ? dist(a) - dist(b) : score(b, S.w, here()).s + !!shot(b) * .7 - score(a, S.w, here()).s - !!shot(a) * .7).map(p => ({ id: 'w-' + p.id, place: p.id, web: true }));
  }
  const tools = (p, more = '') => {
    const liked = S.likes.includes(p.id), com = commentsOf(p), open = U.talk === p.id, n = likesOf(p);
    return `<div class="tools"><button data-a="like" data-id="${e(p.id)}" aria-pressed="${liked}">${ic('yes', liked)}${n ? plural(n, 'like') : 'Like'}</button><button data-a="talk" data-id="${e(p.id)}" aria-expanded="${open}">${com.length ? plural(com.length, 'comment') : 'Comment'}</button><button data-a="sharepost" data-id="${e(p.id)}">Share</button>${more}</div>
      ${open ? `<div class="talk">${com.length ? `<ul>${com.map(c => `<li><b>${e(c.by)}</b> ${e(c.t)}${c.mine ? ` <button class="link" data-a="delcom" data-id="${e(c.id)}">Delete</button>` : ''}</li>`).join('')}</ul>` : ''}<form class="add" data-f="comment" data-id="${e(p.id)}"><input id="say-${e(p.id)}" name="t" maxlength="300" placeholder="Say something" aria-label="Add a comment" autocomplete="off"><button class="btn dark">Send</button></form></div>` : ''}`;
  };
  const whereHTML = pl => `<button class="link" data-a="place" data-id="${pl.id}">${pl.stall ? 'See the menu' : 'Reserve'}</button>`;
  function watchHTML(l) { return link(l.u, `<span><b>${l.k === 'tt' ? (l.review ? 'Watch on TikTok' : 'See their TikTok') : 'See photos on Instagram'}</b><span>${e(l.by)}</span></span>`, LOOK[l.k][1], 'watch'); }
  function webHTML(c) {
    const p = P(c.place), ls = [...p.links].sort((a, b) => !!b.review - !!a.review).slice(0, 2);
    return `<article class="post" id="post-${c.id}"><button class="shot ${shot(p) ? '' : 'flat'}" data-a="place" data-id="${p.id}" aria-label="${e(p.n)}, menu and booking">${big(p)}</button><div class="say"><h2>${e(p.n)}</h2><p>${e(p.line)}</p>${factsHTML(p)}
      <p class="or">${ls.map(l => link(l.u, l.k === 'tt' ? (l.review ? `Watch ${e(l.by.split(',')[0])} on TikTok` : 'Their TikTok') : 'Their Instagram', '', 'link')).join('')}${whereHTML(p)}</p></div>${tools(c)}</article>`;
  }
  function postHTML(p) {
    if (p.web) return webHTML(p);
    const pl = P(p.place), l = p.link && social(p.link);
    return `<article class="post mine" id="post-${e(p.id)}"><header>${face(p.by)}<div><b>${e(p.by)}</b><span>${ago(p.at)}, at ${e(pl.n)}</span></div>${p.mine ? `<button class="link" data-a="delpost" data-id="${e(p.id)}">Delete</button>` : ''}</header>
      <div class="shot ${p.media || shot(pl) ? '' : 'flat'}">${shotHTML(p, pl)}</div><div class="say">${stars(p.r)}<p class="words">${e(p.text)}</p><p class="or">${l ? link(l.u, l.k === 'tt' ? 'Watch on TikTok' : 'See it on Instagram', '', 'link') : ''}${whereHTML(pl)}</p></div>${tools(p)}</article>`;
  }
  // Lists worth finishing. The count is places on your own ranking.
  const LISTS = [['bib', 'Bib Gourmand 2026'], ['classic', 'Local classics'], ['cheap', 'Under S$15'], ['halal', 'Halal'], ['late', 'Open late'], ['date', 'Date night'], ['veg', 'Vegetarian']];
  function viewDiscover() {
    const used = new Set(), posts = allPosts(), web = webCards(), show = web.slice(0, U.more);
    return `<section class="field"><h1>What people are eating</h1><button class="tellus" data-a="compose">${ic('discover')}<span>What did you eat today?</span></button></section>
      <section class="lists" aria-label="Lists to eat through">${LISTS.map(([k, t]) => { const l = PLACES.filter(FILT[k][1]), n = l.filter(p => S.rank.includes(p.id)).length; const face = l.find(p => shot(p) && !used.has(p.id)) || l.find(shot); if (!face) return ''; used.add(face.id); return `<button data-a="list" data-k="${k}"><span class="ph">${pic(face)}</span><b>${t}</b><span>${n ? `${n} of ${l.length} eaten` : plural(l.length, 'place')}</span></button>`; }).join('')}</section>
      <section class="band">${posts.length ? `<h2>From you and your friends</h2><div class="feed">${posts.map(postHTML).join('')}</div>` : ''}
      <div class="lead"><h2>From the restaurants</h2><div class="flip" role="tablist"><button role="tab" data-a="feed" data-v="you" aria-selected="${U.feed !== 'near'}">For you</button><button role="tab" data-a="feed" data-v="near" aria-selected="${U.feed === 'near'}">Near ${e(hereName())}</button></div></div>
      ${show.length ? `<div class="feed">${show.map(postHTML).join('')}</div>` : '<div class="empty"><p>No linked places fit your food rules.</p></div>'}
      ${web.length > show.length ? `<button class="btn quiet wide" data-a="more">Show more</button>` : ''}<p class="fine">Videos open in TikTok or Instagram and belong to the people who made them. The food photos come from each restaurant's own website.</p></section>`;
  }

  // ---------- Deals ----------
  // Sample deals run from the hour the app was opened. Outside shop hours they move to the next late morning.
  const base = (() => { const h = now(); if (h >= 9.5 && h < 21) return Math.ceil(opened / (5 * MIN)) * 5 * MIN; const d = day0(h >= 21 ? 1 : 0); d.setHours(11); return +d; })();
  function deals() {
    const mine = S.deals.map(d => ({ ...d, mine: true })), others = Object.values(Store.feed).flatMap(f => f.deals || []);
    return [...mine, ...others, ...DEALS.map(d => ({ ...d, from: base + d.start * MIN, to: base + (d.start + d.len) * MIN }))]
      .filter(d => DEMO.includes(shop(d.place)) && d.to > Date.now()).map(d => ({ ...d, left: d.qty - (S.taken[d.id] || 0) })).sort((a, b) => a.to - b.to);
  }
  const dealOk = d => S.needs.every(n => shop(d.place).ok.includes(n));
  function dealHTML(d) {
    const p = shop(d.place), out = d.left <= 0;
    return `<li class="deal ${out ? 'out' : ''}"><div class="ph">${pic(p)}<span class="made">Example</span></div>
      <div class="dtext"><p class="tick"><b data-to="${d.to}">${left(d.to - Date.now())}</b> to collect</p><h3>${e(d.t)}</h3><p>${e(d.what)}</p><p class="fine">${e(p.n)}, ${clock(d.from)} to ${clock(d.to)} ${dayName(d.from).toLowerCase()}. ${out ? 'Sold out' : `${d.left} left`}</p>
      <p class="price"><b>${dollars(d.price)}</b><s>${dollars(d.was)}</s></p>
      ${d.mine ? `<button class="btn dark" data-a="undeal" data-id="${e(d.id)}">Take it down</button>` : `<button class="btn quiet" data-a="deal" data-id="${e(d.id)}" ${out ? 'disabled' : ''}>${out ? 'Gone' : 'Save me one'}</button>`}</div></li>`;
  }
  // Prices the restaurants publish for everyone. Not flash deals, but real.
  function setHTML(x) {
    const p = P(x.place), on = x.when[0].includes(dow()) && now() >= x.when[1] && now() < x.when[2];
    return `<li><button data-a="place" data-id="${p.id}"><span class="ph">${pic(p)}</span><span class="info"><b class="cost">${dollars(x.price)}${x.plus}</b><strong>${e(x.t)}</strong><span>${e(p.n)}, ${walk(p)}</span><span>${on ? 'On right now. ' : ''}${e(x.say)}</span></span></button></li>`;
  }
  function viewDeals() {
    const l = deals(), hide = S.needs.length && U.dealSafe, show = hide ? l.filter(dealOk) : l, sets = SETS.filter(x => !hide || S.needs.every(n => P(x.place).ok.includes(n)));
    const next = show.filter(d => d.left > 0)[0];
    return `<section class="field"><h1>Deals before closing</h1>${next ? `<p>The next bag goes in <b data-to="${next.to}">${left(next.to - Date.now())}</b>.</p>` : ''}${S.needs.length ? `<label class="check"><input type="checkbox" id="dealsafe" data-s="dealsafe" ${U.dealSafe ? 'checked' : ''}> Only what fits my food rules (${S.needs.map(k => NEEDS[k].toLowerCase()).join(', ')})</label>` : ''}</section>
      <section class="band"><h2>Mystery bags</h2><p class="fine">Examples from made-up shops, so you can try it. No restaurant has signed up yet, and we will not invent a deal for a real one.</p>
      ${show.length ? `<ul class="deals">${show.map(dealHTML).join('')}</ul>` : `<div class="empty"><h2>No deals fit right now</h2><p>${hide ? 'Some are hidden by your food rules.' : 'New ones appear through the day.'}</p></div>`}
      ${sets.length ? `<h2>Real set prices</h2><ul class="sets">${sets.map(setHTML).join('')}</ul><p class="fine">Published by Eatbook and checked on ${CHECKED}. ++ means service charge and GST are added.</p>` : ''}</section>
      <section class="owner"><h2>Run a restaurant?</h2><p>Try listing tonight's surplus. The plan is ${money(FEE.bag)} for each bag that sells, and nothing if none do.</p><button class="btn dark" data-a="merchant">List a deal</button></section>`;
  }

  // ---------- Split ----------
  const sampleBill = () => ({ sample: true, title: 'Example dinner', people: ['You', 'Priya', 'Marcus'], mode: 'item', svc: 10, gst: 9, disc: 0, extra: 0, payer: 0, items: [['Marinated short rib', 3600, []], ['Seafood pancake', 1800, []], ['Mushroom bibimbap', 1500, [1]], ['Kimchi stew', 1600, [0, 2]]].map(([n, c, who]) => ({ id: uid(), n, c, who })) });
  const newBill = (o = {}) => ({ title: '', people: crew(), mode: 'item', svc: 10, gst: 9, disc: 0, extra: 0, payer: 0, items: [{ id: uid(), n: '', c: 0, who: [] }], ...o });
  const theBill = () => S.bill || (S.bill = sampleBill());
  function viewSplit() {
    const b = theBill(), item = b.mode === 'item', out = k => `<output data-o="${k}"></output>`;
    const who = (it, k) => `<div class="eaters" role="group" aria-label="Who had ${e(it.n || 'this')}">${b.people.map((n, i) => { const on = !it.who.length || it.who.includes(i); return `<button data-a="iwho" data-i="${k}" data-p="${i}" aria-pressed="${on}" aria-label="${e(n)}" title="${e(n)}" style="--c:${FACE[i % FACE.length]}">${e(n.slice(0, 1).toUpperCase())}</button>`; }).join('')}</div>`;
    return `<section class="field"><div class="lead"><h1>Who pays what</h1><button class="link" data-a="newbill">New bill</button></div>${b.sample ? '<p>This is an example. Change it, or start a new bill.</p>' : ''}</section>
      <div class="counter"><section class="receipt">
        <input id="bill-title" class="title" data-b="title" value="${e(b.title)}" maxlength="40" placeholder="Where did you eat?" aria-label="Restaurant or occasion">
        <ul class="party">${b.people.map((n, i) => `<li>${face(n, i)}<span>${e(n)}</span>${b.people.length > 1 ? `<button data-a="pdel" data-i="${i}" aria-label="Remove ${e(n)}">${ic('no')}</button>` : ''}</li>`).join('')}</ul>
        ${b.people.length < 12 ? `<form class="add" data-f="person"><input id="person-name" name="n" maxlength="20" placeholder="Add someone" aria-label="Add someone" autocomplete="off"><button class="btn quiet">Add</button></form>` : ''}
        <div class="flip" role="tablist"><button role="tab" data-a="bmode" data-v="item" aria-selected="${item}">By dish</button><button role="tab" data-a="bmode" data-v="even" aria-selected="${!item}">Evenly</button></div>
        ${item ? '<p class="fine">Tap an initial to take that person off a dish.</p>' : ''}
        <ul class="items">${b.items.map((it, k) => `<li><input id="n-${it.id}" data-i="${k}" data-b="n" value="${e(it.n)}" maxlength="40" placeholder="${item ? 'Dish' : 'Bill before service and GST'}" aria-label="Dish name"><input id="c-${it.id}" class="amount" data-i="${k}" data-b="c" inputmode="decimal" value="${it.c ? (it.c / 100).toFixed(2) : ''}" placeholder="0.00" aria-label="Price of ${e(it.n || 'this dish')}">${item ? who(it, k) : ''}<button class="drop1" data-a="idel" data-i="${k}" aria-label="Remove ${e(it.n || 'dish')}">${ic('no')}</button></li>`).join('')}</ul>
        <button class="link" data-a="iadd">Add a dish</button>
        <div class="lines"><p><span>Food and drink</span>${out('sub')}</p>
          <p><label for="svc">Service charge</label><span class="pct"><input id="svc" data-b="svc" inputmode="decimal" value="${b.svc}">%</span>${out('svc')}</p>
          <p><label for="gst">GST</label><span class="pct"><input id="gst" data-b="gst" inputmode="decimal" value="${b.gst}">%</span>${out('gst')}</p>
          <p><label for="disc">Discount</label><input id="disc" class="amount" data-b="disc" inputmode="decimal" value="${b.disc ? (b.disc / 100).toFixed(2) : ''}" placeholder="0.00"></p>
          <p><label for="extra">Delivery or other</label><input id="extra" class="amount" data-b="extra" inputmode="decimal" value="${b.extra ? (b.extra / 100).toFixed(2) : ''}" placeholder="0.00"></p></div>
        <div class="picks rates">${[['10% and 9%', 10, 9], ['Only GST', 0, 9], ['No charges', 0, 0]].map(([t, s, g]) => `<button data-a="rate" data-svc="${s}" data-gst="${g}" aria-pressed="${b.svc === s && b.gst === g}">${t}</button>`).join('')}</div>
        <p class="total"><span>Total</span>${out('total')}</p></section>
      <section class="settle"><label class="paid">Paid by <select id="payer" data-b="payer">${b.people.map((n, i) => `<option value="${i}" ${i === b.payer ? 'selected' : ''}>${e(n)}</option>`).join('')}</select></label><ul class="owe" id="sum"></ul>
        <button class="btn wide" data-a="bcopy">Copy for the group chat</button><button class="btn quiet wide" data-a="bsave">Save and track who paid</button><div id="billhist">${billsHTML()}</div></section></div>`;
  }
  // Only the numbers change while someone types, so the fields never lose their place.
  function paintSum() {
    const el = $('#sum'); if (!el) return; const b = theBill(), r = Core.bill(b);
    $$('[data-o]').forEach(o => { o.textContent = money(r[o.dataset.o]).replace('S$', '$'); });
    $$('[data-a=bcopy],[data-a=bsave]').forEach(x => { x.disabled = !r.total; });
    el.innerHTML = b.people.length < 2 ? '<li class="fine">Add the people you are splitting with.</li>' : b.people.map((n, i) => `<li>${face(n, i)}<span class="grow"><b>${e(n)}</b>${i === b.payer ? (r.back ? ` paid, gets back ${money(r.back)}` : ' paid') : ` ${n === 'You' ? 'owe' : 'owes'} ${e(b.people[b.payer]).replace(/^You$/, 'you')}`}</span><b class="amt">${money(r.share[i]).slice(1)}</b></li>`).join('');
  }
  function billsHTML() {
    if (!S.bills.length) return '';
    return `<h2>Who still owes</h2><ul class="hist">${[...S.bills].reverse().map(b => { const r = Core.bill(b), open = b.people.filter((n, i) => i !== b.payer && !(b.paid || []).includes(i) && r.share[i]); return `<li><div class="head"><div><b>${e(b.title || 'Bill')}</b><span>${dayName(b.at)}, ${money(r.total)}, paid by ${e(b.people[b.payer])}</span></div><span class="${open.length ? 'due' : 'ok'}">${open.length ? `${open.length} to pay` : 'Settled'}</span></div><div class="who">${b.people.map((n, i) => i === b.payer || !r.share[i] ? '' : `<button data-a="settle" data-id="${b.id}" data-p="${i}" aria-pressed="${(b.paid || []).includes(i)}">${(b.paid || []).includes(i) ? ic('check') : ''}${e(n)} ${money(r.share[i])}</button>`).join('')}<button class="link" data-a="delbill" data-id="${b.id}">Delete</button></div></li>`; }).join('')}</ul>`;
  }
  function billText(b) {
    const r = Core.bill(b), to = b.people[b.payer];
    return [`${b.title || 'Dinner'}: ${money(r.total)} (service ${b.svc}%, GST ${b.gst}%)`, ...b.people.map((n, i) => i === b.payer || !r.share[i] ? '' : `${n} pays ${to} ${money(r.share[i])}`).filter(Boolean)].join('\n').replace(/pays You /g, 'pays me ').replace(/^You pays/gm, 'I pay');
  }

  // ---------- Me ----------
  const KIND = { book: 'Table', order: 'Pick-up', ride: 'Delivery', bag: 'Example deal' };
  const loose = p => p.status === 'on' && !p.sure && p.kind !== 'bag' && !shop(p.place).stall && !p.ate && p.at > Date.now();   // still to be booked or ordered
  function planHTML(p) {
    const pl = shop(p.place), gone = p.ate || p.at < Date.now(), off = p.status === 'off';
    return `<li class="plan ${off ? 'offed' : ''}"><span class="thumb">${pic(pl, 1)}</span><div class="grow"><b>${e(pl.n)}</b><span>${off ? 'Cancelled' : `${KIND[p.kind]}, ${dayName(p.at).replace(/^T/, 't')} ${clock(p.at)}${p.pax ? `, ${plural(p.pax, 'person').replace('persons', 'people')}` : ''}${p.total ? `, ${money(p.total)}` : ''}`}</span>${loose(p) ? `<span class="due">${p.kind === 'book' ? 'Not booked yet' : 'Not ordered yet'}</span>` : p.sure && !off ? `<span class="ok">${p.kind === 'book' ? 'Booked' : 'Ordered'}</span>` : ''}
      ${off ? '' : `<div class="who">${loose(p) ? `<button data-a="howto" data-id="${p.id}">${p.kind === 'book' ? 'How to book' : 'How to order'}</button><button data-a="sure" data-id="${p.id}">${p.kind === 'book' ? 'I have booked it' : 'I have ordered it'}</button>` : ''}<button data-a="plansplit" data-id="${p.id}">Split the bill</button>${gone
        ? (pl.demo ? '' : `${S.ate[pl.id] ? '' : `<button data-a="ate1" data-id="${pl.id}">How was it?</button>`}<button data-a="compose" data-id="${pl.id}">Post it</button>`)
        : `<button data-a="ate" data-id="${p.id}">We ate</button><button class="link" data-a="cancel" data-id="${p.id}">Cancel</button>`}</div>`}</div></li>`;
  }
  const list = a => a.length > 1 ? a.slice(0, -1).join(', ') + ' and ' + a.at(-1) : a[0] || '';
  const FELT = { shiok: 'Loved it', ok: 'It was okay', no: "Wouldn't go back" };
  // Taste shown as food: the cuisines this person likes most, biggest first.
  function plateHTML() {
    const c = Object.keys(S.w).filter(k => k[0] === 'c').map(k => ({ n: k.slice(2), v: taste(S.w, k) })).filter(o => o.v > .05 && PLACES.some(p => p.c === o.n)).sort((a, b) => b.v - a.v).slice(0, 5);
    if (!c.length) return `<div class="empty"><p>Swipe a few places on Decide and the food you like will show here.</p><a class="btn" href="#decide">Start swiping</a></div>`;
    return `<ol class="likes" data-n="${c.length}" aria-label="What you like, strongest first">${c.map(o => { const l = PLACES.filter(p => p.c === o.n), p = l.find(x => shot(x) && S.rank.includes(x.id)) || l.find(shot); return `<li>${p ? pic(p) : ''}<b>${e(o.n)}</b></li>`; }).join('')}</ol>`;
  }
  function tasteLine() {
    const t = topTaste(99), pick = (k, up) => t.filter(o => o.k[0] === k && (up ? o.v > .1 : o.v < -.1)), low = x => TAGS[x.k.slice(2)].toLowerCase();
    const c = pick('c', 1).slice(0, 2).map(o => o.k.slice(2)), v = pick('t', 1).slice(0, 2).map(low), a = pick('a', 1)[0], no = pick('c', 0).at(-1);
    if (!c.length) return '';
    return `You go for ${list(c.map(e))}${v.length ? `, often ${v.join(' or ')}` : ''}${a ? `, mostly in ${e(a.k.slice(2))}` : ''}.${no ? ` You usually skip ${e({ Cafe: 'cafes', Dessert: 'dessert' }[no.k.slice(2)] || no.k.slice(2))}.` : ''}`;
  }
  function viewMe() {
    const t = topTaste(99), plans = S.plans.filter(p => shop(p.place)).sort((a, b) => b.at - a.at), st = S.stars.map(P).filter(Boolean), rank = S.rank.map(P).filter(Boolean), line = tasteLine();
    return `<section class="field"><h1>Your taste</h1>${line ? `<p>${line}</p>` : ''}</section>
      <div class="mine"><section class="taste">${plateHTML()}${t.length ? `<details><summary>Change what it learned</summary><ul class="tastes">${t.map(o => `<li><span class="grow">${e(label(o.k))}<span>${o.v < 0 ? 'you skip it' : 'you like it'}</span></span><button class="link" data-a="forget" data-k="${e(o.k)}" aria-label="Forget ${e(label(o.k))}">Forget</button></li>`).join('')}</ul><p class="fine">From ${plural(S.swipes, 'swipe')}.</p></details>` : ''}</section>
      <section class="log">${plans.length ? `<h2>Plans</h2><ul class="plans">${plans.map(planHTML).join('')}</ul>` : ''}
        <div class="lead"><h2>Your best eats</h2>${rank.length > 1 ? '<button class="link" data-a="sharerank">Share the list</button>' : ''}</div>
        ${rank.length ? `<ol class="rank">${rank.map((p, i) => `<li><b>${i + 1}</b><button class="hit" data-a="place" data-id="${p.id}"><span class="thumb">${pic(p, 1)}</span><span class="grow"><b>${e(p.n)}</b><span>${FELT[S.ate[p.id]] || 'Eaten'}, ${e(p.c)}</span></span></button><button class="link" data-a="ate1" data-id="${p.id}">Move</button></li>`).join('')}</ol>` : '<p>Say how a place was after you eat there and it joins a ranking of your own. Start with one you already know.</p>'}
        <form class="add" data-f="ate"><select id="ateat" name="p" aria-label="A place you have eaten at" required><option value="">A place you have eaten at</option>${[...PLACES].filter(p => !S.rank.includes(p.id)).sort((a, b) => a.n.localeCompare(b.n)).map(p => `<option value="${p.id}">${e(p.n)}</option>`).join('')}</select><button class="btn quiet">Rank it</button></form>
        ${st.length ? `<h2>Starred</h2><ul class="list">${st.map(rowHTML).join('')}</ul>` : ''}</section>
      <section class="rules"><h2>Food rules</h2><div class="chips">${Object.entries(NEEDS).map(([k, v]) => `<button class="chip" data-a="need" data-k="${k}" aria-pressed="${S.needs.includes(k)}">${v}</button>`).join('')}</div>
        <label class="field1">Allergies or notes for the kitchen<input id="note" data-s="note" value="${e(S.note)}" maxlength="120" placeholder="Peanut allergy"></label><p class="fine">Added to every booking and order message you copy. Always confirm allergies with the restaurant too.</p>
        ${S.blocked.some(P) ? `<h2>Never show</h2><ul class="tastes">${S.blocked.map(P).filter(Boolean).map(p => `<li><span class="grow">${e(p.n)}</span><button class="link" data-a="unblock" data-id="${p.id}">Show again</button></li>`).join('')}</ul>` : ''}
        <details><summary>About this version</summary><p class="fine">The restaurants are real. Their addresses, hours, prices and halal notes were read from public pages on ${CHECKED}, and each place names its page. Hours and prices change, so check before you go. The app does not book, order or pay for you: it writes the message and opens the restaurant's own page. A restaurant's photo comes from its own website and belongs to the restaurant. Where we have none, we show its menu instead. Mystery bags are examples. If you tap Near me, your location is used on this page only and is never saved or sent to us. ${Store.online ? 'Your data is saved to your account.' : 'Your data is saved in this browser.'}</p></details>
        <p class="or"><button class="link" data-a="credits">Photo credits</button><button class="link" data-a="reset">Erase my data</button></p><claude-share></claude-share></section></div>`;
  }

  // ---------- Sheets ----------
  const sheet = $('#sheet'), veil = $('#veil'); let opener = null;
  function openSheet(o) { if (!U.stack.length) opener = document.activeElement; U.stack.push(o); prep(o); paintSheet(true); }
  function closeSheet(all) {
    U.stack = all ? [] : U.stack.slice(0, -1);
    if (U.stack.length) return paintSheet(true);
    sheet.classList.remove('in'); veil.classList.remove('in'); document.documentElement.classList.remove('locked');
    setTimeout(() => { if (!U.stack.length) { sheet.hidden = veil.hidden = true; sheet.innerHTML = ''; } }, calm.matches ? 0 : 260);
    render(); if (opener && opener.isConnected) opener.focus({ preventScroll: true });
  }
  function paintSheet(fresh) {
    const o = U.stack.at(-1); if (!o) return;
    const y = sheet.scrollTop, id = document.activeElement && document.activeElement.id;
    sheet.innerHTML = `<div class="sbar"><button class="icon" data-a="close" aria-label="${U.stack.length > 1 ? 'Back' : 'Close'}">${ic(U.stack.length > 1 ? 'back' : 'no')}</button></div>` + SHEETS[o.n](o);
    sheet.hidden = veil.hidden = false; document.documentElement.classList.add('locked');
    sheet.getBoundingClientRect(); sheet.classList.add('in'); veil.classList.add('in');
    sheet.scrollTop = fresh ? 0 : y;
    if (fresh) sheet.focus({ preventScroll: true }); else if (id && document.getElementById(id)) document.getElementById(id).focus({ preventScroll: true });
  }
  function slots(p, dayN) {
    const out = [], first = dayN ? 0 : now() + .5;
    for (const [a, b] of p.week[dow(dayN)]) for (let h = Math.ceil(a * 2) / 2; h <= Math.min(b, 24.5) - 1; h += .5) if (h >= first) out.push(h);
    return out;
  }
  function prep(o) {
    if (o.n === 'place') {
      const p = P(o.id); o.mode = o.mode || 'dine';
      if (!U.cart || U.cart.id !== o.id) U.cart = { id: o.id, qty: {} };
      let day = U.when !== 'now' && WHEN[U.when][1] < now() ? 1 : 0; while (day < 6 && !slots(p, day).length) day++;
      const want = WHEN[U.when][1] ?? now() + 1, sl = slots(p, day), pax = !U.solo && U.group ? U.group.names.length : 2;
      U.book = { day, h: sl.reduce((a, b) => Math.abs(b - want) < Math.abs(a - want) ? b : a, sl[0]), pax, note: S.note };
    }
    if (o.n === 'compose') U.post = { place: o.id || '', r: 5, text: '', link: '', media: null };
    if (o.n === 'merchant') U.list = { place: DEMO[0].id, kind: 'bag', t: 'Mystery bag', what: '', all: '', was: 1800, price: 600, qty: 5, len: 60 };
  }
  const step = (a, v, min, max, name, more = '') => `<span class="step"><button data-a="${a}" ${more} data-d="-1" aria-label="Fewer ${name}" ${v <= min ? 'disabled' : ''}>${ic('minus')}</button><b>${v}</b><button data-a="${a}" ${more} data-d="1" aria-label="More ${name}" ${v >= max ? 'disabled' : ''}>${ic('plus')}</button></span>`;
  const slotTime = (b) => { const d = day0(b.day); d.setMinutes(b.h * 60); return +d; };
  const cartOf = p => { const l = p.menu.map((m, i) => ({ ...m, i, q: U.cart.qty[i] || 0 })).filter(m => m.q); return { l, sub: l.reduce((a, m) => a + m.c * m.q, 0) }; };

  const nearHTML = me => `<div class="chips">${me ? `<button class="chip" data-a="locate" aria-pressed="${!!spot}" ${seeking ? 'disabled' : ''}>${ic('pin')}${seeking ? 'Finding you' : 'My location'}</button>` : ''}${Object.keys(AREAS).map(a => `<button class="chip" data-a="area" data-k="${a}" aria-pressed="${!spot && a === S.area}">${a}</button>`).join('')}</div>`;
  const LOST = {
    no: ['We can\'t see where you are', 'Location is off for this page. To turn it on, open your browser\'s settings for this site and allow location, then try again. Or pick the nearest station.'],
    lost: ['We couldn\'t find you', 'Your device did not give a location in time. Try again, or pick the nearest station.'],
    rough: ['We couldn\'t place you closely enough', 'Your device only knows roughly where you are, which is common on a computer. Pick the nearest station.'],
    abroad: ['You seem to be outside Singapore', 'Every place here is in Singapore. Pick a station to look around it.'],
    claude: ['Location is not available here', 'Claude does not let this page see where you are. Pick the nearest station, or use the public version, where it works.'],
  };
  const SHEETS = {
    where(o) {
      const [t, say] = LOST[o.why] || LOST.lost;
      return `<div class="pad"><h2 id="sheet-title">${t}</h2><p>${say}</p>${nearHTML()}<div class="foot"><button class="btn wide" data-a="close">Show me places near ${e(S.area)}</button>${o.why === 'claude' ? link(PUBLIC, 'Open the public version', '', 'btn quiet wide') : ['no', 'lost'].includes(o.why) ? '<button class="btn quiet wide" data-a="retry">Try again</button>' : ''}</div></div>`;
    },
    filters: () => `<div class="pad"><h2 id="sheet-title">What works for you?</h2>
      <h3>What for</h3><div class="chips">${[['', 'A proper meal'], ['1', 'Something sweet or coffee']].map(([k, v]) => `<button class="chip" data-a="sweet" data-k="${k}" aria-pressed="${!!k === S.sweet}">${v}</button>`).join('')}</div>
      <h3>Near</h3>${nearHTML(true)}
      <h3>When</h3><div class="chips">${Object.entries(WHEN).map(([k, v]) => `<button class="chip" data-a="when" data-k="${k}" aria-pressed="${k === U.when}">${v[0]}</button>`).join('')}</div>
      <h3>How far</h3><div class="chips">${[[1.5, 'Walkable'], [5, 'Within 5 km'], [0, 'Anywhere']].map(([k, v]) => `<button class="chip" data-a="radius" data-k="${k}" aria-pressed="${k === S.radius}">${v}</button>`).join('')}</div>
      <h3>Price a head, with service and GST</h3><div class="chips">${[[0, 'Any price'], [10, 'Up to S$10'], [20, 'Up to S$20'], [35, 'Up to S$35']].map(([k, v]) => `<button class="chip" data-a="budget" data-k="${k}" aria-pressed="${k === S.budget}">${v}</button>`).join('')}</div>
      <h3>Food rules</h3><p class="fine">These are never bent. Halal means the place is listed as halal-certified. No beef means it sells dishes without beef, so ask about stock and shared grills.</p><div class="chips">${Object.entries(NEEDS).map(([k, v]) => `<button class="chip" data-a="need" data-k="${k}" aria-pressed="${S.needs.includes(k)}">${v}</button>`).join('')}</div>
      <div class="foot"><button class="btn wide" data-a="close">Show me places</button></div></div>`,

    place(o) {
      const p = P(o.id), b = U.book, sl = slots(p, b.day), c = cartOf(p), posts = allPosts().filter(x => x.place === p.id), sets = SETS.filter(x => x.place === p.id), dine = o.mode === 'dine';
      const goes = p.menu.map((m, i) => ({ ...m, i })).filter(m => !/buffet|salad bar/i.test(m.n)), cost = m => (m.from ? '<small>from</small> ' : '') + dollars(m.c);
      const extra = p.plus === '++' ? 'Service charge and GST are added to these prices.' : p.plus === '+' ? 'Service charge or GST is added to these prices.' : 'The source lists these prices with nothing added.';
      const menu = dine
        ? `<h3 class="sr">Menu</h3><ul class="menu big">${p.menu.map(m => `<li><span>${e(m.n)}</span><b>${cost(m)}</b></li>`).join('')}</ul><p class="fine">${extra} Their full menu is longer.</p>`
        : goes.length ? `<h3>Your list</h3><ul class="menu">${goes.map(m => `<li><span>${e(m.n)}<b>${cost(m)}</b></span>${step('qty', U.cart.qty[m.i] || 0, 0, 20, e(m.n), `data-i="${m.i}"`)}</li>`).join('')}</ul><p class="fine">Dine-in prices, before GST${o.mode === 'deliver' ? ' and delivery fees' : ''}. We have not checked that they ${o.mode === 'deliver' ? 'deliver' : 'do takeaway'}, so ask first.</p>`
        : '<p class="hint">Only the buffet price is published here, and a buffet does not travel. Dine in instead.</p>';
      const form = dine ? `<h3>${p.stall ? 'When are you going?' : 'Plan a table'}</h3><div class="chips scroll">${[0, 1, 2, 3, 4, 5, 6].map(d => `<button class="chip" data-a="bday" data-k="${d}" aria-pressed="${d === b.day}" ${slots(p, d).length ? '' : 'disabled'}>${dayName(+day0(d))}</button>`).join('')}</div>
          <div class="chips scroll">${sl.map(h => `<button class="chip" data-a="bhour" data-k="${h}" aria-pressed="${h === b.h}">${hh(h)}</button>`).join('')}</div>
          <div class="row between"><b>People</b>${step('pax', b.pax, 1, 12, 'people')}</div>${p.stall ? '<p class="fine">This is a market stall, so there is no table to book.</p>' : `<label class="field">Note for the restaurant<input id="bnote" data-s="bnote" value="${e(b.note)}" maxlength="120" placeholder="Allergies, high chair, birthday"></label>`}
          <div class="foot"><button class="btn wide" data-a="dobook">${p.stall ? 'Save the plan' : 'Next: how to book'} for ${b.pax}, ${dayLow(+day0(b.day))} ${hh(b.h)}</button></div>`
        : goes.length ? `<div class="foot">${c.l.length ? `<p class="row between"><span>${plural(c.l.reduce((a, m) => a + m.q, 0), 'item')}</span><b>${money(c.sub)}</b></p>` : ''}<button class="btn wide" data-a="doorder" ${c.l.length ? '' : 'disabled'}>${c.l.length ? 'Next: how to order' : 'Add something to your list'}</button></div>` : '';
      return `<div class="shop"><div class="top">${big(p)}</div><div class="nameplate"><h2 id="sheet-title">${e(p.n)}</h2><p>${e(p.line)}</p><p class="facts">${[e(p.c), each(p), walk(p), openLow(p)].join(', ')}</p></div></div>
        <div class="pad"><div class="quick">${starBtn(p).replace('</button>', S.stars.includes(p.id) ? 'Starred</button>' : 'Star</button>')}<button data-a="ate1" data-id="${p.id}">${S.ate[p.id] ? `Your no. ${S.rank.indexOf(p.id) + 1}` : 'I ate here'}</button></div>
        ${socials(p)}<p class="fine">${p.bib ? `<b>${BIB}.</b> ` : ''}<b>${e(p.diet)}.</b> ${p.tags.map(t => TAGS[t]).join(', ')}.</p>
        ${sets.map(x => `<p class="promo"><b>${e(x.t)} ${money(x.price)}${x.plus}.</b> ${e(x.say)}.</p>`).join('')}
        <div class="flip" role="tablist">${[['dine', 'Dine in'], ['collect', 'Take away'], ['deliver', 'Delivery']].map(([k, v]) => `<button role="tab" data-a="mode" data-v="${k}" aria-selected="${o.mode === k}">${v}</button>`).join('')}</div>
        ${menu + form}
        <h3>Where and when</h3><p>${e(p.addr)}</p>${weekHTML(p)}
        <div class="head"><h3>From diners</h3><button class="link" data-a="compose" data-id="${p.id}">Post a photo</button></div>${posts.length ? `<ul class="quotes">${posts.map(x => `<li><span class="thumb">${shotHTML(x, p, 1)}</span><span><b>${e(x.by)}</b> ${e(x.text)}</span></li>`).join('')}</ul>` : '<p class="fine">Nobody has posted from here yet.</p>'}
        <p class="fine">Details from <a href="${e(p.src.u)}" target="_blank" rel="noopener noreferrer">${e(p.src.by)}</a>, ${new Date(p.src.at + 'T12:00').toLocaleDateString('en-SG', { day: 'numeric', month: 'short', year: 'numeric' })}. "About S$${allin(p)}" is our estimate for one person, with charges${p.est ? ', from only a few published prices' : ''}. Check hours and prices before you go.</p>
        <p class="fine">${shot(p) ? `Photo: ${e(shot(p).dish)}, from the restaurant's own site, ${credit(shot(p))}.` : `We found no photo on a website of their own, so we show their menu instead.${p.links.some(l => l.k === 'ig') ? ' Their food is on Instagram, linked above.' : ''}`}</p>
        <button class="link" data-a="block" data-id="${p.id}">Never show me this place</button></div>`;
    },

    // After saving a plan: the ways to reach the restaurant, and the words to send.
    done(o) {
      const p = S.plans.find(x => x.id === o.id), pl = shop(p.place), when = `${dayName(p.at)}, ${p.kind === 'bag' ? `${clock(p.at)} to ${clock(p.to)}` : clock(p.at)}${p.pax ? ` for ${p.pax}` : ''}`;
      const top = `<div class="top">${big(pl)}</div><div class="pad center">`;
      if (p.kind === 'bag') return `${top}<h2 id="sheet-title">It's saved for you</h2><p><b>${e(pl.n)}</b><br>${when}<br>${money(p.total)}, pay when you collect</p><p class="ticket">${p.code}</p><p class="fine">With a real shop you would show this code when you arrive. This one is an example, so there is nothing to collect.</p><div class="foot"><button class="btn wide" data-a="closeall">Done</button></div></div>`;
      const book = p.kind === 'book', ig = pl.links.find(l => l.k === 'ig' && l.by[0] === '@');
      if (pl.stall && book) return `${top}<h2 id="sheet-title">See you there</h2><p><b>${e(pl.n)}</b><br>${when}<br>${e(pl.addr)}</p>${socials(pl)}<div class="foot"><button class="btn wide" data-a="copyplan" data-id="${p.id}">Copy details for the group chat</button><button class="btn quiet wide" data-a="closeall">Done</button></div></div>`;
      const ways = [pl.book && ['Their booking page', 'Book online', pl.book, 'table'], pl.tel && ['Call ' + pl.tel, 'Quickest for today', 'tel:+65' + pl.tel.replace(/\D/g, ''), 'call'], pl.web && [/facebook\.com/.test(pl.web) ? 'Facebook page' : 'Their website', new URL(pl.web).hostname.replace(/^www\./, ''), pl.web, 'out'], ig && ['Message on Instagram', ig.by, ig.u, 'discover'], ['Google Maps', 'Phone number and directions', pl.map, 'pin'],
        !book && ['GrabFood', 'Search for them there', 'https://food.grab.com/sg/en/', 'bike'], !book && ['foodpanda', 'Search for them there', 'https://www.foodpanda.sg/', 'bike']].filter(Boolean);
      return `${top}<h2 id="sheet-title">${p.sure ? (book ? 'Table booked' : 'Order placed') : book ? 'Now book it' : 'Now order it'}</h2><p><b>${e(pl.n)}</b><br>${when}${p.total ? `<br>${money(p.total)} before GST and fees` : ''}</p>
        <p class="hint">${p.sure ? 'Marked as done by you.' : `We cannot ${book ? 'book' : 'order'} for you yet. Copy the message, then send it or read it out.`}</p>
        <p class="msg">${e(askText(p)).replace(/\n/g, '<br>')}</p><button class="btn wide" data-a="copyask" data-id="${p.id}">Copy the message</button>
        <div class="watches">${ways.map(([t, sub, u, i]) => link(u, `<span><b>${e(t)}</b><span>${e(sub)}</span></span>`, i, 'watch')).join('')}</div>${book ? '' : '<p class="fine">We have not checked which delivery apps they are on.</p>'}
        <div class="foot"><button class="btn dark wide" data-a="sure" data-id="${p.id}">${p.sure ? 'Undo: not done yet' : book ? 'I have booked it' : 'I have ordered it'}</button><button class="link" data-a="copyplan" data-id="${p.id}">Copy details for the group chat</button></div></div>`;
    },

    deal(o) {
      const d = deals().find(x => x.id === o.id); if (!d) return '<div class="pad"><h2 id="sheet-title">That deal has ended</h2></div>';
      const p = shop(d.place); o.q = Math.min(o.q || 1, Math.max(1, d.left)); const bad = S.needs.filter(n => !p.ok.includes(n));
      return `<div class="top">${big(p)}</div><div class="pad"><h2 id="sheet-title">${e(d.t)}</h2><p><span class="tag">Example</span> ${e(p.n)}, not a real shop</p><p>${e(d.what)}</p>
        <p class="warn"><b>May contain:</b> ${e(d.all || 'the restaurant has not said. Ask before you eat')}.${bad.length ? ` <b>${bad.map(k => NEEDS[k]).join(' and ')}</b> is one of your food rules, and this restaurant is not listed as suitable.` : ''}</p>
        <p class="when">${ic('clock')}Collect ${dayName(d.from).toLowerCase()}, ${clock(d.from)} to ${clock(d.to)}</p><div class="row between"><b>How many</b>${step('dq', o.q, 1, d.left, 'bags')}</div>
        <div class="foot"><p class="row between"><span>Pay when you collect</span><b>${money(d.price * o.q)}</b></p><button class="btn wide" data-a="dodeal" data-id="${e(d.id)}">Reserve ${o.q}</button></div></div>`;
    },

    // How was it, then a few this-or-that questions until it has a place in the ranking.
    ate(o) {
      const p = P(o.id), duel = q => `<button data-a="better" data-id="${q.id}"><span class="ph">${pic(q)}</span><span class="info"><strong>${e(q.n)}</strong></span></button>`;
      if (o.lo < o.hi) return `<div class="pad"><h2 id="sheet-title">Which one was better?</h2><div class="pair">${duel(p)}${duel(P(o.base[(o.lo + o.hi) >> 1]))}</div><button class="link" data-a="better" data-v="same">Too close to call</button></div>`;
      if (o.v) return `<div class="shop"><div class="top">${big(p)}</div><div class="nameplate"><p>${S.rank.length > 1 ? `Out of ${S.rank.length} places you have ranked` : 'The first place on your list'}</p><h2 id="sheet-title">${e('No. ' + (S.rank.indexOf(p.id) + 1))}</h2><p>${e(p.n)}</p></div></div><div class="pad"><div class="foot"><button class="btn wide" data-a="compose" data-id="${p.id}">Post a photo of it</button><button class="btn quiet wide" data-a="closeall">Done</button></div></div>`;
      return `<div class="pad"><h2 id="sheet-title">How was ${e(p.n)}?</h2><div class="felt">${Object.entries(FELT).map(([k, t], i) => `<button data-a="tier" data-v="${k}">${e(t)}</button>`).join('')}</div>${S.ate[p.id] ? `<button class="link" data-a="unrank" data-id="${p.id}">Take it off my list</button>` : ''}</div>`;
    },

    // Restaurants own their photos, so each one links to the page it is on. CC BY asks for the photographer, the title, the licence and a note of any change.
    credits() {
      const has = l => l.filter(shot).map(p => ({ p, f: shot(p) })), own = has(PLACES), made = has(DEMO), row = (p, text) => `<li><span class="thumb">${pic(p, 1)}</span><span>${text}</span></li>`;
      return `<div class="pad"><h2 id="sheet-title">Photo credits</h2>${own.length ? `<p>These ${own.length} photos come from the restaurants' own websites and belong to them. We resized them and trimmed some edges. The other ${PLACES.length - own.length} places show their menu instead.</p>
        <ul class="quotes credits">${own.map(({ p, f }) => row(p, `<b>${e(p.n)}</b><br>${e(f.dish)}, from ${credit(f)}`)).join('')}</ul>` : '<p>This copy has no photos of the real restaurants. They belong to the restaurants, so it shows their menus instead.</p>'}
        <h3>Example shops</h3><p>These shops are made up. Their photos were shared on Flickr under ${Photos.LICENCE[0]}, and we resized them.</p><ul class="quotes credits">${made.map(({ p, f }) => row(p, `<b>${e(f.dish)}</b><br>"${e(f.title)}" by ${credit(f)}<br><span class="fine">Shown for ${e(p.n)}</span>`)).join('')}</ul></div>`;
    },

    compose() {
      const x = U.post, m = x.media;
      return `<form class="pad" data-f="post"><h2 id="sheet-title">Post a meal</h2>
        <label class="drop">${m ? (m.type === 'video' ? `<video src="${media[m.id]}" muted playsinline controls></video>` : `<img src="${media[m.id]}" alt="Your photo">`) : `${ic('discover')}<b>Add a photo or video</b><span>Or post just your words and stars</span>`}<input type="file" id="shot" accept="image/*,video/*" class="sr" aria-label="Add a photo or video"></label>
        <label class="field">Where did you eat?<select id="pplace" data-p="place" required><option value="">Choose a restaurant</option>${[...PLACES].sort((a, b) => a.n.localeCompare(b.n)).map(p => `<option value="${p.id}" ${p.id === x.place ? 'selected' : ''}>${e(p.n)}, ${e(p.a)}</option>`).join('')}</select></label>
        <div class="field">How was it?<span class="rate big">${[1, 2, 3, 4, 5].map(i => `<button type="button" data-a="prate" data-v="${i}" class="${i <= x.r ? 'on' : ''}" aria-label="${plural(i, 'star')}" aria-pressed="${i === x.r}">${ic('star', 1)}</button>`).join('')}</span></div>
        <label class="field">What should people know?<textarea id="ptext" data-p="text" maxlength="400" rows="3" required placeholder="What to order, when to go">${e(x.text)}</textarea></label>
        <label class="field">Instagram or TikTok link, if you have one<input id="plink" data-p="link" inputmode="url" value="${e(x.link)}" maxlength="300" placeholder="https://www.tiktok.com/..." autocomplete="off"></label>
        <div class="foot"><button class="btn wide">Post it</button><p class="fine">${Store.online ? 'Everyone you share this app with can see posts.' : 'Saved in this browser only.'}</p></div></form>`;
    },

    merchant() {
      const l = U.list, r = Core.payout(l);
      return `<form class="pad" data-f="merchant"><h2 id="sheet-title">List a deal</h2><p>A preview for restaurant owners. For now it uses an example shop, and it shows on the Deals page straight away.</p>
        <label class="field">Restaurant<select id="mplace" data-m="place">${DEMO.map(p => `<option value="${p.id}" ${p.id === l.place ? 'selected' : ''}>${e(p.n)}</option>`).join('')}</select></label>
        <div class="flip" role="tablist"><button type="button" role="tab" data-a="mkind" data-v="bag" aria-selected="${l.kind === 'bag'}">Mystery bag</button><button type="button" role="tab" data-a="mkind" data-v="cut" aria-selected="${l.kind === 'cut'}">Discount</button></div>
        <label class="field">Name of the deal<input id="mt" data-m="t" value="${e(l.t)}" maxlength="40" required></label><label class="field">What might be inside<input id="mwhat" data-m="what" value="${e(l.what)}" maxlength="100" required placeholder="Bread, pastries, a sandwich or two"></label>
        <label class="field">Allergens it may contain<input id="mall" data-m="all" value="${e(l.all)}" maxlength="80" required placeholder="Gluten, dairy, nuts, or none"></label>
        <div class="rates"><label class="field">Usual value S$<input id="mwas" data-m="was" inputmode="decimal" value="${(l.was / 100).toFixed(2)}"></label><label class="field">Deal price S$<input id="mprice" data-m="price" inputmode="decimal" value="${(l.price / 100).toFixed(2)}"></label></div>
        <div class="row between"><b>How many</b>${step('mqty', l.qty, 1, 50, 'to sell')}</div><h3>Collect within</h3><div class="chips">${[60, 90, 120, 180].map(m => `<button type="button" class="chip" data-a="mlen" data-k="${m}" aria-pressed="${l.len === m}">${m / 60} hours</button>`).join('').replace('1 hours', '1 hour')}</div>
        <div id="pay" class="pay">${payHTML(r, l)}</div><div class="foot"><button class="btn wide">Put it live</button></div></form>`;
    },
  };
  const payHTML = (r, l) => `<p>If all ${l.qty} sell, you keep</p><b>${money(r.net)}</b><p class="fine">${money(r.gross)} in sales less ${money(FEE.bag)} a bag.${l.price <= FEE.bag ? ' Raise the price: the fee would take all of it.' : l.price > l.was * .7 ? ' Deals at least 30% off sell much faster.' : ''}</p>`;

  // ---------- Toast ----------
  let tt, undoFn;
  function toast(msg, undo) {
    const el = $('#toast'); undoFn = undo;
    el.innerHTML = `<span>${e(msg)}</span>${undo ? '<button data-a="toastundo">Undo</button>' : ''}`; el.classList.add('in');
    clearTimeout(tt); tt = setTimeout(() => el.classList.remove('in'), undo ? 6000 : 3500);
  }
  async function copy(text, ok) { try { await navigator.clipboard.writeText(text); toast(ok); } catch (x) { openSheet({ n: 'text', text }); } }
  SHEETS.text = o => `<div class="pad"><h2 id="sheet-title">Copy this</h2><textarea id="copytext" rows="6" readonly>${e(o.text)}</textarea></div>`;

  // ---------- Actions ----------
  const CODE = () => Array.from({ length: 4 }, () => 'ACDEFHJKLMNPQRTUVWXY34679'[Math.floor(Math.random() * 25)]).join('');
  const toggle = (a, v) => a.includes(v) ? a.filter(x => x !== v) : [...a, v];
  function addPlan(o) { const p = { id: uid(), code: CODE(), status: 'on', ...o }; S.plans = [...S.plans, p]; Store.save(); U.stack = []; openSheet({ n: 'done', id: p.id }); }
  const near = p => p.addr || p.a;
  function planText(p) { const pl = shop(p.place); return `${pl.n}, ${near(pl)}\n${dayName(p.at)} at ${clock(p.at)}${p.pax ? `, ${plural(p.pax, 'person').replace('persons', 'people')}` : ''}${loose(p) ? `\n${p.kind === 'book' ? 'Not booked yet' : 'Not ordered yet'}` : ''}${pl.map ? '\n' + pl.map : ''}`; }
  const longDay = t => new Date(t).toLocaleDateString('en-SG', { weekday: 'long', day: 'numeric', month: 'long' });
  // The words to send to the restaurant.
  function askText(p) {
    const note = p.note ? `\nPlease note: ${p.note}.` : '';
    if (p.kind === 'book') return `Hi, I would like to book a table for ${p.pax} on ${longDay(p.at)} at ${clock(p.at)}. Is that possible?${note}`;
    return `Hi, I would like to order for ${p.kind === 'ride' ? 'delivery' : 'pick-up'}:\n${p.items.map(i => '- ' + i.n).join('\n')}${note}\nIs that possible, and how much is it in total?`;
  }
  const redeal = () => { U.deck = null; };

  const A = {
    // deck
    swipe: d => fling(d.v), undo() {
      const k = U.deck, a = k.acts.pop(); if (!a) return;
      S.w = learn(S.w, P(a.id), a.kind, -1); S.swipes--; S.recent = S.recent.filter(i => i !== a.id); if (a.starred) S.stars = S.stars.filter(i => i !== a.id);
      k.yes = k.yes.filter(i => i !== a.id); k.i--; k.rank = k.final = null; Store.save(); render();
    },
    justpick() { const [x] = roomy(context(), 3), top = deal(pool(x, 5), S.w, x, 5).map(c => c.id); if (!top.length) return toast('Nothing fits right now. Try another time of day.'); U.deck.quick = true; U.deck.rank = [...new Set([...U.deck.yes, ...top])]; U.deck.at = 0; U.deck.final = null; U.reveal = true; render(); scrollTo0(); },
    pick(d) { const k = U.deck; k.rank = [d.id, ...k.rank.filter(i => i !== d.id)]; k.final = null; k.won = d.id; k.at = 0; S.w = learn(S.w, P(d.id), 'yes'); Store.save(); U.reveal = true; render(); scrollTo0(); },
    coin() { A.pick({ id: U.deck.final[Math.random() < .5 ? 0 : 1] }); U.deck.won = null; U.deck.quick = true; },
    tell(d) { const p = P(d.id); copy(`We're eating at ${p.n}, ${near(p)}\n${p.map}`, 'Copied. Paste it in the group chat.'); },
    list(d) { U.q = ''; U.only = [d.k]; U.sort = 'near'; go('search'); },
    next() { const d = U.deck; if (++d.at >= d.rank.length) redeal(); render(); if (!U.deck.rank) scrollTo0(); }, again() { redeal(); render(); scrollTo0(); },
    solo() { U.solo = true; render(); }, group() { U.solo = false; render(); }, filters: () => openSheet({ n: 'filters' }),
    area(d) { setArea(d.k); filt(); }, locate, retry() { A.close(); locate(); }, when(d) { U.when = d.k; filt(); }, radius(d) { S.radius = +d.k; filt(); }, budget(d) { S.budget = +d.k; filt(); }, sweet(d) { S.sweet = !!d.k; filt(); },
    need(d) { S.needs = toggle(S.needs, d.k); if (d.k === 'vegan' && S.needs.includes('vegan') && !S.needs.includes('veg')) S.needs.push('veg'); filt(); if (!U.stack.length) render(); },
    // group
    fneed(d) { const f = S.friends[d.i]; f.needs = toggle(f.needs, d.k); Store.save(); render(); }, fdel(d) { S.friends.splice(d.i, 1); Store.save(); render(); },
    gstart() { startVote(); render(); scrollTo0(); }, gready() { U.group.stage = 'vote'; render(); }, gquit() { U.group = null; render(); }, gchoose(d) { U.group.at = +d.i; render(); scrollTo0(); },
    gshare() { const g = U.group, r = tally(g.cards.map(c => P(c.id)), g.votes, here()); copy(`We're eating at ${r[g.at].p.n}, ${near(r[g.at].p)}\n${r[g.at].p.map}\n` + r.map(x => `${x.p.n}: ${x.veto ? 'vetoed' : x.yes + ' yes'}`).join('\n'), 'Copied. Paste it in the group chat.'); },
    // places
    place(d) { openSheet({ n: 'place', id: d.id, mode: d.mode }); }, mode(d) { U.stack.at(-1).mode = d.v; paintSheet(); },
    star(d) { const on = !S.stars.includes(d.id); S.stars = toggle(S.stars, d.id); if (on) S.w = learn(S.w, P(d.id), 'star'); else S.w = learn(S.w, P(d.id), 'star', -1); Store.save(); refresh(); toast(on ? 'Added to your starred places' : 'Removed from your starred places'); },
    block(d) { S.blocked = [...new Set([...S.blocked, d.id])]; Store.save(); redeal(); closeSheet(true); toast(`${P(d.id).n} will not come up again`, () => { S.blocked = S.blocked.filter(i => i !== d.id); Store.save(); render(); }); }, unblock(d) { S.blocked = S.blocked.filter(i => i !== d.id); Store.save(); render(); },
    bday(d) { const p = P(U.stack.at(-1).id); U.book.day = +d.k; const s = slots(p, +d.k); if (!s.includes(U.book.h)) U.book.h = s[0]; paintSheet(); }, bhour(d) { U.book.h = +d.k; paintSheet(); }, pax(d) { U.book.pax += +d.d; paintSheet(); },
    dobook() { const p = P(U.stack.at(-1).id), b = U.book; addPlan({ kind: 'book', place: p.id, at: slotTime(b), pax: b.pax, note: b.note, people: !U.solo && U.group ? U.group.names : null }); },
    qty(d) { const q = U.cart.qty; q[d.i] = Math.max(0, (q[d.i] || 0) + +d.d); paintSheet(); },
    doorder() {
      const o = U.stack.at(-1), p = P(o.id), c = cartOf(p);
      let at = Date.now() + 30 * MIN; if (!openNow(p)) { const n = nextOpen(p), d = day0(n.n); d.setMinutes(n.h * 60 + 30); at = +d; }
      const items = c.l.map(m => ({ n: m.q > 1 ? `${m.q} x ${m.n}` : m.n, c: m.c * m.q }));
      U.cart = null; addPlan({ kind: o.mode === 'deliver' ? 'ride' : 'order', place: p.id, at, total: c.sub, items, note: S.note });
    },
    howto(d) { openSheet({ n: 'done', id: d.id }); }, copyask: d => copy(askText(S.plans.find(x => x.id === d.id)), 'Copied. Now open one of the links and paste it.'),
    sure(d) { const p = S.plans.find(x => x.id === d.id); p.sure = !p.sure; Store.save(); if (U.stack.length) paintSheet(); else render(); if (p.sure) toast(p.kind === 'book' ? 'Marked as booked' : 'Marked as ordered'); },
    // plans
    cancel(d) { const p = S.plans.find(x => x.id === d.id); p.status = 'off'; if (p.deal) S.taken[p.deal] -= p.q; Store.save(); render(); toast('Cancelled', () => { p.status = 'on'; if (p.deal) S.taken[p.deal] += p.q; Store.save(); render(); }); },
    ate(d) { const p = S.plans.find(x => x.id === d.id); p.ate = true; Store.save(); render(); if (P(p.place) && !S.ate[p.place]) openSheet({ n: 'ate', id: p.place }); },
    ate1(d) { openSheet({ n: 'ate', id: d.id }); },
    // Nothing is kept until the place has its slot, so closing half way changes nothing.
    tier(d) {
      const o = U.stack.at(-1); o.base = S.rank.filter(i => i !== o.id && P(i));
      Object.assign(o, { v: d.v }, slotRange(o.base, S.ate, d.v)); A.slot(o);
    },
    better(d) { const o = U.stack.at(-1), mid = (o.lo + o.hi) >> 1; if (d.v === 'same') o.lo = o.hi = mid + 1; else if (d.id === o.id) o.hi = mid; else o.lo = mid + 1; A.slot(o); },
    slot(o) {
      if (o.lo >= o.hi) {
        const MEANS = { shiok: 'went', no: 'meh' }, was = MEANS[S.ate[o.id]], is = MEANS[o.v];
        if (was) S.w = learn(S.w, P(o.id), was, -1);
        if (is) S.w = learn(S.w, P(o.id), is);
        S.ate = { ...S.ate, [o.id]: o.v }; S.rank = [...o.base.slice(0, o.lo), o.id, ...o.base.slice(o.lo)]; Store.save();
      }
      paintSheet(true);
    },
    unrank(d) { const r = S.rank, a = S.ate; S.rank = r.filter(i => i !== d.id); S.ate = { ...a, [d.id]: undefined }; Store.save(); closeSheet(true); toast('Taken off your list', () => { S.rank = r; S.ate = a; Store.save(); render(); }); },
    sharerank() { copy('My best eats in Singapore\n' + S.rank.map(P).filter(Boolean).slice(0, 10).map((p, i) => `${i + 1}. ${p.n}, ${p.a}`).join('\n'), 'Copied. Paste it anywhere.'); },
    copyplan: d => copy(planText(S.plans.find(x => x.id === d.id)), 'Copied. Paste it in the group chat.'),
    plansplit(d) {
      const p = S.plans.find(x => x.id === d.id), pl = shop(p.place), out = p.items || (p.kind === 'bag' ? [{ n: p.t, c: p.total }] : null);
      S.bill = newBill({ title: pl.n, people: p.people || crew(), svc: !out && pl.plus ? 10 : 0, gst: pl.plus === '++' ? 9 : 0, extra: p.extra || 0, items: (out || [{ n: '', c: 0 }]).map(i => ({ id: uid(), n: i.n, c: i.c, who: [] })) });
      Store.save(); closeSheet(true); go('split'); if (!out) toast(pl.plus === '++' ? 'Service charge and GST are set. Add what you ordered.' : pl.plus ? 'They add service charge or GST. Check which on your receipt.' : 'No charges are listed here. Check your receipt.');
    },
    // search
    only(d) { U.only = toggle(U.only, d.k); $$('[data-a=only]').forEach(b => b.setAttribute('aria-pressed', U.only.includes(b.dataset.k))); paintHits(); }, clearq() { U.q = ''; U.only = []; render(); },
    // feed
    feed(d) { U.feed = d.v; U.more = 10; render(); }, more() { U.more += 10; render(); },
    credits() { openSheet({ n: 'credits' }); }, compose(d) { openSheet({ n: 'compose', id: d.id }); }, prate(d) { U.post.r = +d.v; paintSheet(); }, like(d) { S.likes = toggle(S.likes, d.id); Store.save(); render(); }, talk(d) { U.talk = U.talk === d.id ? '' : d.id; render(); const i = $('#say-' + CSS.escape(d.id)); if (i) i.focus({ preventScroll: true }); },
    delpost(d) { const old = S.posts; S.posts = S.posts.filter(p => p.id !== d.id); Store.save(); render(); toast('Post deleted', () => { S.posts = old; Store.save(); render(); }); }, delcom(d) { S.comments = S.comments.filter(c => c.id !== d.id); Store.save(); render(); },
    sharepost(d) {
      const p = allPosts().find(x => x.id === d.id), pl = P(p ? p.place : d.id.slice(2)), l = p ? p.link && social(p.link) : [...pl.links].sort((a, b) => !!b.review - !!a.review)[0];
      copy([`${pl.n}, ${pl.addr}`, p ? `"${p.text}"` : pl.line, l && l.u, pl.map].filter(Boolean).join('\n'), 'Copied. Paste it anywhere.');
    },
    // deals
    deal(d) { openSheet({ n: 'deal', id: d.id, q: 1 }); }, dq(d) { U.stack.at(-1).q += +d.d; paintSheet(); },
    dodeal(d) { const x = deals().find(y => y.id === d.id), q = U.stack.at(-1).q; if (!x || x.left < q) return toast('Someone got there first'); S.taken[x.id] = (S.taken[x.id] || 0) + q; addPlan({ kind: 'bag', place: x.place, at: x.from, to: x.to, total: x.price * q, t: x.t, deal: x.id, q }); },
    merchant: () => openSheet({ n: 'merchant' }), mkind(d) { const l = U.list; l.kind = d.v; if (/^(Mystery bag|Flash discount)$/.test(l.t)) l.t = d.v === 'bag' ? 'Mystery bag' : 'Flash discount'; paintSheet(); }, mqty(d) { U.list.qty += +d.d; paintSheet(); }, mlen(d) { U.list.len = +d.k; paintSheet(); },
    undeal(d) { const old = S.deals; S.deals = S.deals.filter(x => x.id !== d.id); Store.save(); render(); toast('Deal taken down', () => { S.deals = old; Store.save(); render(); }); },
    // bill
    newbill() { const old = S.bill; S.bill = newBill(); Store.save(); render(); if (!old.sample) toast('Started a new bill', () => { S.bill = old; Store.save(); render(); }); },
    bmode(d) { bill(b => b.mode = d.v); }, iadd() { bill(b => b.items.push({ id: uid(), n: '', c: 0, who: [] })); $('.items li:last-child input').focus(); }, idel(d) { bill(b => { b.items.splice(d.i, 1); if (!b.items.length) b.items.push({ id: uid(), n: '', c: 0, who: [] }); }); },
    // An empty list means everyone. Taking the last person off a dish puts everyone back on it.
    iwho(d) { bill(b => { const it = b.items[d.i], all = b.people.map((_, i) => i); it.who = toggle(it.who.length ? it.who : all, +d.p).sort((a, b) => a - b); if (it.who.length === all.length) it.who = []; }); },
    pdel(d) { bill(b => { const i = +d.i; b.people.splice(i, 1); b.items.forEach(t => t.who = t.who.filter(w => w !== i).map(w => w > i ? w - 1 : w)); b.payer = b.payer === i ? 0 : b.payer > i ? b.payer - 1 : b.payer; }); },
    rate(d) { bill(b => { b.svc = +d.svc; b.gst = +d.gst; }); }, bcopy: () => copy(billText(theBill()), 'Copied. Paste it in the group chat.'),
    bsave() { const b = theBill(); S.bills = [...S.bills.filter(x => x.id !== b.id), { ...JSON.parse(JSON.stringify(b)), id: b.id || (b.id = uid()), sample: undefined, at: Date.now(), paid: [] }]; Store.save(); $('#billhist').innerHTML = billsHTML(); $('#billhist').scrollIntoView({ behavior: calm.matches ? 'auto' : 'smooth', block: 'nearest' }); toast('Saved. Tick people off as they pay.'); },
    settle(d) { const b = S.bills.find(x => x.id === d.id); b.paid = toggle(b.paid || [], +d.p); Store.save(); $('#billhist').innerHTML = billsHTML(); },
    delbill(d) { const old = S.bills; S.bills = S.bills.filter(b => b.id !== d.id); Store.save(); render(); toast('Bill deleted', () => { S.bills = old; Store.save(); render(); }); },
    // me
    forget(d) { const w = { ...S.w }; delete w[d.k]; S.w = w; Store.save(); render(); },
    reset() { const old = JSON.parse(JSON.stringify(S)); Object.assign(S, Store.blank()); Store.save(); redeal(); U.group = null; render(); toast('Your data is erased', () => { Object.assign(S, old); Store.save(); render(); }); },
    close: () => closeSheet(), closeall: () => closeSheet(true), toastundo() { $('#toast').classList.remove('in'); if (undoFn) undoFn(); },
  };
  function filt() { redeal(); Store.save(); if (U.stack.length) paintSheet(); }
  function bill(fn) { fn(theBill()); theBill().sample = false; Store.save(); render(); }
  const refresh = () => { if (U.stack.length) paintSheet(); if (U.tab === 'search') paintHits(); else if (!U.stack.length) render(); };
  const scrollTo0 = () => $('#main').scrollTo({ top: 0 });

  document.addEventListener('click', ev => {
    const b = ev.target.closest('[data-a]'); if (!b || b.disabled) return;
    if (b.tagName !== 'A') ev.preventDefault(); A[b.dataset.a](b.dataset, b);
  });
  veil.addEventListener('click', () => closeSheet(true));

  document.addEventListener('submit', ev => {
    ev.preventDefault(); const f = ev.target, k = f.dataset.f, val = n => (f.elements[n] ? f.elements[n].value.trim() : '');
    if (k === 'friend') { const n = val('n'); if (!n) return; if (crew().some(x => x.toLowerCase() === n.toLowerCase())) return toast(`${n} is already on the list`); S.friends = [...S.friends, { n, needs: [] }]; Store.save(); render(); $('#friend-name')?.focus(); }
    if (k === 'person') { const n = val('n'); if (!n) return; if (theBill().people.some(x => x.toLowerCase() === n.toLowerCase())) return toast(`${n} is already on the bill`); bill(b => b.people.push(n)); $('#person-name')?.focus(); }
    if (k === 'comment') { const t = val('t'); if (!t) return; S.comments = [...S.comments, { id: uid(), post: f.dataset.id, t, at: Date.now() }]; Store.save(); render(); $('#say-' + CSS.escape(f.dataset.id))?.focus(); }
    if (k === 'ate' && P(val('p'))) openSheet({ n: 'ate', id: val('p') });
    if (k === 'post') sendPost(f);
    if (k === 'merchant') { const l = U.list; if (l.price <= 0 || l.was <= l.price) return toast('The deal price must be lower than the usual value'); const t = Math.ceil(Date.now() / (5 * MIN)) * 5 * MIN; S.deals = [...S.deals, { id: uid(), place: l.place, kind: l.kind, t: l.t, what: l.what, all: l.all, was: l.was, price: l.price, qty: l.qty, from: t, to: t + l.len * MIN }]; Store.save(); closeSheet(true); go('deals'); toast('Your deal is live'); }
  });
  async function sendPost(f) {
    const x = U.post, btn = f.querySelector('.foot .btn'), l = x.link.trim() ? social(x.link) : null; let m = null;
    if (x.link.trim() && !l) { $('#plink').focus(); return toast('That is not an Instagram or TikTok link'); }
    if (x.media) {
      btn.disabled = true; btn.textContent = 'Uploading';
      try { const r = await Store.upload(x.file || files[x.media.id]); if (r) { m = { id: r.id, type: r.type, stored: true }; media[r.id] = media[x.media.id]; } else { m = x.media; toast('Photo kept for this visit only. It will be gone when you close this page.'); } }
      catch (err) { btn.disabled = false; btn.textContent = 'Post it'; return toast(err && err.code === 'unsupported_type' ? err.message : 'The upload did not go through. Try a smaller file.'); }
    }
    S.posts = [...S.posts, { id: uid(), place: x.place, r: x.r, text: x.text.trim(), at: Date.now(), media: m, ...(l ? { link: l.u } : {}) }]; Store.save(); closeSheet(true); go('discover'); scrollTo0();
  }
  const files = {};
  async function shrink(file) {
    if (!file.type.startsWith('image/') || file.type === 'image/gif' || file.size < 400000) return file;
    try { const b = await createImageBitmap(file), k = Math.min(1, 1600 / Math.max(b.width, b.height)), c = document.createElement('canvas'); c.width = b.width * k; c.height = b.height * k; c.getContext('2d').drawImage(b, 0, 0, c.width, c.height); const o = await new Promise(r => c.toBlob(r, 'image/jpeg', .85)); return o || file; } catch (x) { return file; }
  }

  document.addEventListener('input', ev => {
    const t = ev.target, d = t.dataset;
    if (t.id === 'q') { U.q = t.value; paintHits(); }
    if (d.s === 'note') { S.note = t.value; Store.save(); }
    if (d.s === 'bnote') U.book.note = t.value;
    if (d.p) U.post[d.p] = t.value;
    if (d.m) { U.list[d.m] = d.m === 'was' || d.m === 'price' ? cents(t.value) : t.value; $('#pay').innerHTML = payHTML(Core.payout(U.list), U.list); }
    if (d.b) {
      const b = theBill(), v = t.value, pct = Math.min(100, Math.max(0, parseFloat(v) || 0));
      if (d.b === 'title') b.title = v; if (d.b === 'n') b.items[d.i].n = v; if (d.b === 'c') b.items[d.i].c = Math.min(cents(v), 9999999);
      if (d.b === 'svc' || d.b === 'gst') { b[d.b] = pct; $$('[data-a=rate]').forEach(c => c.setAttribute('aria-pressed', +c.dataset.svc === b.svc && +c.dataset.gst === b.gst)); }
      if (d.b === 'disc' || d.b === 'extra') b[d.b] = cents(v); if (d.b === 'payer') b.payer = +v;
      b.sample = false; Store.save(); const id = t.id; paintSum(); if (id === 'payer') $('#payer').focus();
    }
  });
  document.addEventListener('change', async ev => {
    const t = ev.target, d = t.dataset;
    if (d.s === 'area') { if (t.value === '@me') { t.value = S.area; locate(); } else { setArea(t.value); Store.save(); redeal(); render(); } } if (d.s === 'sort') { U.sort = t.value; paintHits(); }
    if (d.s === 'dealsafe') { U.dealSafe = t.checked; render(); }
    if (t.id === 'shot' && t.files[0]) {
      const f = t.files[0]; if (!/^(image|video)\//.test(f.type)) return toast('Choose a photo or a video'); if (f.size > 32e6) return toast('That file is over 32 MB. Choose a shorter clip.');
      const small = await shrink(f), id = 'tmp' + uid(); files[id] = small; media[id] = URL.createObjectURL(small); U.post.media = { id, type: f.type.startsWith('video') ? 'video' : 'image' }; paintSheet();
    }
  });
  document.addEventListener('keydown', ev => {
    if (U.stack.length) {
      if (ev.key === 'Escape') { ev.preventDefault(); closeSheet(); }
      if (ev.key === 'Tab') { const f = [...sheet.querySelectorAll('button:not(:disabled),input,select,textarea,a[href]')].filter(x => x.offsetParent); if (!f.length) return; if (ev.shiftKey && (document.activeElement === f[0] || document.activeElement === sheet)) { ev.preventDefault(); f.at(-1).focus(); } else if (!ev.shiftKey && document.activeElement === f.at(-1)) { ev.preventDefault(); f[0].focus(); } }
      return;
    }
    if (/INPUT|TEXTAREA|SELECT/.test(ev.target.tagName) || U.tab !== 'decide' || !$('#deck .c0') || ev.metaKey || ev.ctrlKey) return;
    const k = { ArrowRight: 'yes', ArrowLeft: 'no', ArrowUp: 'star' }[ev.key]; if (k) { ev.preventDefault(); fling(k); } if (ev.key === 'u' && U.solo && U.deck.acts.length) A.undo();
  });

  // ---------- Shell ----------
  const TABS = [['decide', 'Decide'], ['search', 'Search'], ['discover', 'Discover'], ['deals', 'Deals'], ['split', 'Split'], ['me', 'You']];
  const VIEWS = { decide: viewDecide, search: viewSearch, discover: viewDiscover, deals: viewDeals, split: viewSplit, me: viewMe };
  // One bad piece of screen state must never leave a blank page: drop that state and draw again.
  function view() {
    try { return VIEWS[U.tab](); } catch (err) { console.error(err); U = { ...fresh(), tab: U.tab, when: defaultWhen() }; return VIEWS[U.tab](); }
  }
  function render() {
    const main = $('#main'), y = main.scrollTop, f = document.activeElement, id = f && main.contains(f) ? f.id || (f.dataset.a && `${f.dataset.a}|${f.dataset.v || ''}|${f.dataset.i || ''}|${f.dataset.p || ''}|${f.dataset.id || ''}|${f.dataset.k || ''}`) : '';
    const live = S.plans.filter(p => shop(p.place) && p.status === 'on' && !p.ate && p.at > Date.now() - 2 * 60 * MIN).length;
    $('#tabs').innerHTML = TABS.map(([k, n]) => `<a href="#${k}" data-k="${k}" ${U.tab === k ? 'aria-current="page"' : ''}>${ic(k)}<span>${n}</span>${k === 'me' && live ? `<i class="n">${live}<span class="sr"> plans</span></i>` : ''}</a>`).join('');
    document.body.dataset.tab = U.tab; main.innerHTML = view();
    if (U.tab === 'decide') mountDeck(); if (U.tab === 'search') paintHits(); if (U.tab === 'split') paintSum();
    main.scrollTop = y;
    if (id) { const el = document.getElementById(id) || (id.includes('|') && $$('#main [data-a]').find(b => `${b.dataset.a}|${b.dataset.v || ''}|${b.dataset.i || ''}|${b.dataset.p || ''}|${b.dataset.id || ''}|${b.dataset.k || ''}` === id)); if (el) el.focus({ preventScroll: true }); }
  }
  function go(tab) { if (location.hash !== '#' + tab) location.hash = tab; else show(); }
  function show() { const t = location.hash.slice(1), same = t === U.tab; U.tab = VIEWS[t] ? t : 'decide'; if (U.stack.length) { U.stack = []; closeSheet(true); } render(); if (!same) $('#main').scrollTop = 0; }
  addEventListener('hashchange', show);

  Store.onchange = kind => {
    if (kind === 'unsaved') return toast('Could not save to your account. Your changes are kept in this browser.');
    const typing = /INPUT|TEXTAREA|SELECT/.test((document.activeElement || {}).tagName);
    if (kind === 'feed' && !['discover', 'deals'].includes(U.tab)) return;
    if (!typing && !U.stack.length && !drag) { if (kind === 'synced') redeal(); render(); }
  };
  setInterval(() => $$('[data-to]').forEach(x => { x.textContent = left(+x.dataset.to - Date.now()); }), 20000);

  // A new version reloads the page. Put the person back where they were.
  const hot = window.claude && claude.hot;
  hot?.snapshot?.(() => JSON.parse(JSON.stringify({ ...U, post: U.post && { ...U.post, media: null } })));
  // A deck or vote dealt by an older version can name places that have since left the list, so only a whole one is kept.
  const whole = x => x && Array.isArray(x.cards) && x.cards.length && [...x.cards.map(c => c && c.id), ...(x.rank || []), ...(x.final || []), ...(x.yes || []), ...(x.acts || []).map(a => a && a.id)].every(P);
  const known = o => o && SHEETS[o.n] && (!['place', 'compose', 'ate'].includes(o.n) || !o.id || P(o.id));
  function restore(d) {
    U = { ...U, ...d, when: WHEN[d.when] ? d.when : U.when, deck: whole(d.deck) ? d.deck : null, group: whole(d.group) ? d.group : null, stack: Array.isArray(d.stack) && d.stack.every(known) ? d.stack : [] };
  }
  document.addEventListener('visibilitychange', () => { if (!document.hidden) relocate(); });
  const start = d => { if (d && d.tab) restore(d); show(); if (U.stack.length) paintSheet(true); relocate(); };
  if (hot?.ready) hot.ready(start); else start(hot?.data);
}

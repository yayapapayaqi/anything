// Saving. Two documents per person when the app runs on claude.ai:
//   data/users/<id>/state   private: taste, stars, plans, bills
//   feed/<id>               shared: posts, comments, likes and any deals they list
// localStorage keeps a copy so the app opens instantly and still works with no database.
(function () {
  const KEY = 'anything.v1', cap = (a, n) => a.slice(-n);
  const blank = () => ({
    v: 1, at: 0, ready: false, area: 'Tanjong Pagar', nearMe: false, budget: 0, radius: 5, sweet: false, needs: [], note: '', w: {}, swipes: 0, recent: [], stars: [], blocked: [], rank: [], ate: {},
    friends: [], plans: [], bills: [], bill: null, posts: [], comments: [], likes: [], deals: [], taken: {},
  });
  const Store = {
    S: blank(), feed: {}, names: {}, me: null, online: false, assets: null, onchange: () => {},
    blank,
    load() {
      try { const s = JSON.parse(localStorage.getItem(KEY)); if (s && s.v === 1) Store.S = { ...blank(), ...s }; } catch (e) { /* private window: start fresh */ }
      connect();
      return Store.S;
    },
    save() {
      const s = Store.S; s.at = Date.now();
      s.recent = cap(s.recent, 16); s.plans = cap(s.plans, 60); s.bills = cap(s.bills, 60); s.posts = cap(s.posts, 60); s.comments = cap(s.comments, 200);
      try { localStorage.setItem(KEY, JSON.stringify(s)); } catch (e) { /* storage full or blocked */ }
      dirty = true; push();
    },
    async upload(file) {
      if (!Store.assets) return null;
      const r = await Store.assets.upload(file);
      return { id: r.id, type: file.type.startsWith('video') ? 'video' : 'image' };
    },
  };

  let mine, open, dirty = false, confirmed = false, busy = false, timer, lastPublic = '';
  const publicPart = s => ({ posts: s.posts, comments: s.comments, likes: s.likes, deals: s.deals });
  const plain = o => JSON.parse(JSON.stringify(o));
  const union = (a, b) => { const m = new Map(); [...(a || []), ...(b || [])].forEach(x => m.set(typeof x === 'object' ? x.id : x, x)); return [...m.values()]; };

  // Nothing is written until the database has said what is already there, so an empty start can never wipe saved data.
  function push() {
    if (!mine || !confirmed) return;
    clearTimeout(timer);
    timer = setTimeout(async () => {
      if (busy) return push();
      if (!dirty) return;
      busy = true; dirty = false;
      try {
        await mine.set(plain(Store.S));
        const pub = JSON.stringify(publicPart(Store.S));
        if (pub !== lastPublic) { await open.set(JSON.parse(pub)); lastPublic = pub; }
        Store.failed = false;
      } catch (e) { if (!Store.failed) { Store.failed = true; Store.onchange('unsaved'); } }
      busy = false;
      if (dirty) push();
    }, 700);
  }

  async function connect() {
    if (!window.claude || !claude.use) return;
    try {
      const [db, user, assets] = await Promise.all([claude.use('db'), claude.use('user'), claude.use('assets')]);
      Store.assets = assets;
      const id = user && await user.id();
      if (!db || !id) return;
      Store.me = id; mine = db.doc('data/users/' + id + '/state'); open = db.doc('feed/' + id);
      const began = Store.S.at;
      mine.onSnapshot(snap => {
        if (snap.metadata.fromCache || snap.metadata.hasPendingWrites) return;
        const there = snap.exists ? plain(snap.data()) : null, here = Store.S;
        if (!confirmed) {
          confirmed = Store.online = true;
          if (there && there.at > began) {
            // Another device is newer. Keep its settings, and add anything done here since opening.
            const keep = dirty ? here : { ...blank(), at: 0 }, next = { ...blank(), ...there };
            for (const k of ['stars', 'blocked', 'rank', 'plans', 'bills', 'posts', 'comments', 'likes', 'deals']) next[k] = union(there[k], keep[k]);
            next.ate = { ...there.ate, ...keep.ate };
            Object.assign(here, next); Store.onchange('synced');
          }
          lastPublic = there ? JSON.stringify(publicPart({ ...blank(), ...there })) : '';
          if (dirty || (!there && here.at)) { dirty = true; push(); }
        } else if (there && there.at > here.at && !dirty) { Object.assign(here, there); Store.onchange('synced'); }
      }, () => { confirmed = Store.online = false; });

      db.collection('feed').onSnapshot(async snap => {
        const next = {}; snap.docs.forEach(d => { if (d.id !== id) next[d.id] = d.data(); });
        Store.feed = next;
        const ids = Object.keys(next);
        if (ids.length && user.profiles) Store.names = await user.profiles(ids);
        Store.onchange('feed');
      }, () => {});
    } catch (e) { /* the app carries on with the copy in this browser */ }
  }
  window.Store = Store;
})();

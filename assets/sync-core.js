/* Evalcraft sync, part 1: merging. No network and no page access, only localStorage.
   Everything that syncs is flattened into entries: key -> {u: time of last change, d: data, or null when deleted}.
     m:<chapter>:<id>        a highlight       {f: file, n: chapter title, h: item}
     q:<chapter>:<question>  a quiz answer     {p: picked, k: 1 or 0 for right or wrong, n: questions in the quiz}
     d:<chapter>             "I can explain this"  1
     k:<chapter>:<section>   topic ticked in "Is this chapter for you?"  1
   t2v-sync remembers the entries as they were last time ("shadow"). Comparing the stores with it shows
   what was added, changed or deleted, so guide.js doesn't have to keep track of deletions. */
(function (root) {
  var SHADOW = "t2v-sync", MARKS = "t2v-marks", QUIZ = "t2v-quiz", DONE = "t2v-done", KNOW = "t2v-know";
  var KEY = /^(m:\d\d:[a-z0-9]{4,40}|q:\d\d:[\w-]{1,20}|d:\d\d|k:\d\d:[\w-]{1,80})$/;
  var MAX = 900000;   /* bytes; a Firestore document holds 1 MiB */

  function isObj(v) { return !!v && typeof v === "object" && !Array.isArray(v); }
  function get(key) {
    try { return JSON.parse(root.localStorage.getItem(key)); } catch (e) { return null; }
  }
  function put(key, v) { root.localStorage.setItem(key, JSON.stringify(v)); }   /* may throw: callers rely on it */
  function fail(code) { var e = new Error(code); e.code = code; return e; }

  function shadow() {
    var s = get(SHADOW);
    return isObj(s) && isObj(s.e) ? s : { uid: null, synced: false, e: {} };
  }

  /* The stores as entries without times. `known` says which stores could be read. A missing or damaged
     store means "we don't know", never "everything was deleted". */
  function flatten() {
    var out = {}, m = get(MARKS), q = get(QUIZ), d = get(DONE), k = get(KNOW);
    var known = { m: isObj(m) && isObj(m.ch), q: isObj(q), d: Array.isArray(d), k: isObj(k) };
    function add(key, v) { if (KEY.test(key)) out[key] = v; }
    if (known.m) Object.keys(m.ch).forEach(function (n) {
      var c = m.ch[n];
      if (isObj(c) && Array.isArray(c.items)) c.items.forEach(function (h) { if (isObj(h)) add("m:" + n + ":" + h.id, { f: c.file, n: c.title, h: h }); });
    });
    if (known.q) Object.keys(q).forEach(function (n) {
      var a = isObj(q[n]) && q[n].answers;
      if (isObj(a)) Object.keys(a).forEach(function (i) { if (isObj(a[i])) add("q:" + n + ":" + i, { p: a[i].pick, k: a[i].ok ? 1 : 0, n: q[n].total }); });
    });
    if (known.d) d.forEach(function (n) { add("d:" + n, 1); });
    if (known.k) Object.keys(k).forEach(function (n) { if (Array.isArray(k[n])) k[n].forEach(function (s) { add("k:" + n + ":" + s, 1); }); });
    return { e: out, known: known };
  }

  /* Did the reader change this? guide.js also refreshes pos, sec, st and lost by itself; those don't count. */
  function same(key, a, b) {
    if (key[0] === "m") return a.h.u === b.h.u;
    if (key[0] === "q") return a.p === b.p && a.k === b.k;
    return true;
  }

  /* Record local changes in the shadow, with the time. Returns true if there were any. */
  function scan(now) {
    var s = shadow(), cur = flatten(), changed = false;
    Object.keys(cur.e).forEach(function (key) {
      var old = s.e[key], d = cur.e[key], u;
      if (old && old.d !== null && same(key, d, old.d)) return;
      if (old) u = Math.max(now, old.u + 1);
      else if (s.synced) u = now;
      else u = key[0] === "m" ? d.h.u || 1 : 1;   /* before the first sync: the account wins over undated local data */
      s.e[key] = { u: u, d: d };
      changed = true;
    });
    Object.keys(s.e).forEach(function (key) {
      if (s.e[key].d === null || key in cur.e || !cur.known[key[0]]) return;
      s.e[key] = { u: Math.max(now, s.e[key].u + 1), d: null };
      changed = true;
    });
    if (changed) put(SHADOW, s);
    return changed;
  }

  /* The later change wins, key by key. The order of a and b never matters. */
  function merge(a, b) {
    var out = {};
    [a, b].forEach(function (x) {
      Object.keys(x).forEach(function (key) {
        var o = out[key], n = x[key];
        if (!o || n.u > o.u || (n.u === o.u && JSON.stringify(n.d) > JSON.stringify(o.d))) out[key] = n;
      });
    });
    return dedupe(out);
  }

  /* The same sentence marked on two devices: keep one. Two different notes: keep both. */
  function dedupe(e) {
    var seen = {};
    Object.keys(e).sort().forEach(function (key) {
      if (key[0] !== "m" || e[key].d === null) return;
      var h = e[key].d.h, place = JSON.stringify([key.slice(0, 4), h.q, h.pre, h.post]), other = seen[place];
      if (!other) { seen[place] = key; return; }
      var o = e[other].d.h;
      if (h.note && o.note && h.note !== o.note) return;
      var drop = !h.note && o.note ? key : h.note && !o.note ? other : h.u > o.u ? other : key;
      e[drop] = { u: e[drop].u + 1, d: null };
      seen[place] = drop === key ? other : key;
    });
    return e;
  }

  /* Write merged entries into the stores, then into the shadow. Returns true if a store changed.
     The order matters: if a store can't be written, the shadow must not claim that it was. */
  function apply(e, uid) {
    var cur = flatten().e, touched = {}, any = false;
    Object.keys(e).forEach(function (key) {
      var d = e[key].d, c = cur[key];
      if (d === null ? c !== undefined : c === undefined || !same(key, d, c)) touched[key[0]] = any = true;
    });
    if (touched.m) {
      var old = get(MARKS), m = { v: 1, ch: {} };
      Object.keys(e).forEach(function (key) {
        var d = e[key].d;
        if (key[0] !== "m" || d === null) return;
        if (cur[key] && same(key, d, cur[key])) d = cur[key];   /* keeps this device's pos, sec, st and lost */
        var n = key.slice(2, 4), was = isObj(old) && isObj(old.ch) && old.ch[n];
        if (!m.ch[n]) m.ch[n] = { file: was ? was.file : d.f, title: was ? was.title : d.n, items: [] };
        m.ch[n].items.push(d.h);
      });
      put(MARKS, m);
    }
    if (touched.q) {
      var q = isObj(get(QUIZ)) ? get(QUIZ) : {};
      Object.keys(q).forEach(function (n) { if (isObj(q[n])) q[n].answers = {}; });
      Object.keys(e).forEach(function (key) {
        var d = e[key].d, p = key.split(":");
        if (p[0] !== "q" || d === null) return;
        if (!isObj(q[p[1]])) q[p[1]] = { answers: {}, total: d.n };
        q[p[1]].answers[p[2]] = { pick: d.p, ok: d.k === 1 };
      });
      put(QUIZ, q);
    }
    if (touched.d) put(DONE, Object.keys(e).filter(function (key) { return key[0] === "d" && e[key].d !== null; }).map(function (key) { return key.slice(2); }).sort());
    if (touched.k) {
      var k = isObj(get(KNOW)) ? get(KNOW) : {};
      Object.keys(k).forEach(function (n) { k[n] = []; });
      Object.keys(e).forEach(function (key) {
        var p = key.split(":");
        if (p[0] === "k" && e[key].d !== null) (k[p[1]] = k[p[1]] || []).push(p[2]);
      });
      put(KNOW, k);
    }
    put(SHADOW, { uid: uid, synced: true, e: e });
    return any;
  }

  /* The cloud document holds the entries as one JSON string. */
  function pack(e) {
    var s = JSON.stringify(e);
    if (new TextEncoder().encode(s).length > MAX) throw fail("too-big");
    return s;
  }
  function unpack(doc) {
    if (doc.v !== 1) throw fail("newer-version");
    var raw, out = {};
    try { raw = JSON.parse(doc.data); } catch (x) { raw = null; }
    if (!isObj(raw)) throw fail("damaged");   /* stop: never overwrite what we can't read */
    Object.keys(raw).forEach(function (key) {
      var x = raw[key];
      if (KEY.test(key) && isObj(x) && isFinite(x.u) && x.d !== undefined && (key[0] !== "m" || x.d === null || (isObj(x.d) && isObj(x.d.h)))) out[key] = { u: +x.u, d: x.d };
    });
    return out;
  }
  function equal(a, b) {
    var k = Object.keys(a);
    return k.length === Object.keys(b).length && k.every(function (key) { return b[key] && a[key].u === b[key].u && JSON.stringify(a[key].d) === JSON.stringify(b[key].d); });
  }
  function forget() { try { root.localStorage.removeItem(SHADOW); } catch (e) { /* storage unavailable */ } }
  function wipe() { [MARKS, QUIZ, DONE, KNOW].forEach(function (k) { try { root.localStorage.removeItem(k); } catch (e) { /* same */ } }); forget(); }

  root.T2VCore = { shadow: shadow, scan: scan, merge: merge, apply: apply, pack: pack, unpack: unpack, equal: equal, forget: forget, wipe: wipe };
})(typeof window === "undefined" ? globalThis : window);

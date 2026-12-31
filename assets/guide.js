/* Evalcraft: theme toggle, auto table of contents with scroll-spy, "Is this chapter
   for you?" self-check, "I can explain this" progress, multiple-choice quizzes with saved
   scores, steppers, and highlights with notes (second half of the file).
   Loaded in <head> without defer so the saved theme applies before first paint.
   All storage access is wrapped: the guide must work with storage blocked. */
(function () {
  var THEME_KEY = "t2v-theme";
  var DONE_KEY = "t2v-done";
  var QUIZ_KEY = "t2v-quiz";
  var KNOW_KEY = "t2v-know";
  var root = document.documentElement;

  function read(key) {
    try { return window.localStorage.getItem(key); } catch (e) { return null; }
  }
  function write(key, value) {
    try { window.localStorage.setItem(key, value); } catch (e) { return; /* storage unavailable */ }
    if (key !== THEME_KEY) document.dispatchEvent(new Event("t2v-changed"));   /* sync.js listens */
  }
  /* Call fn when the stores were changed from outside this page: by sync.js or by another tab. */
  function onOutsideChange(fn) {
    document.addEventListener("t2v-synced", fn);
    window.addEventListener("storage", fn);
  }
  function readJSON(key, fallback) {
    try {
      var v = JSON.parse(read(key) || "null");
      return v === null ? fallback : v;
    } catch (e) { return fallback; }
  }
  function doneList() {
    var v = readJSON(DONE_KEY, []);
    return Array.isArray(v) ? v : [];
  }
  function quizStore() {
    var v = readJSON(QUIZ_KEY, {});
    return v && typeof v === "object" && !Array.isArray(v) ? v : {};
  }

  var saved = read(THEME_KEY);
  if (saved === "light" || saved === "dark") root.setAttribute("data-theme", saved);

  function effectiveTheme() {
    var t = root.getAttribute("data-theme");
    if (t === "light" || t === "dark") return t;
    try {
      return window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
    } catch (e) { return "light"; }
  }

  function each(list, fn) { Array.prototype.forEach.call(list, fn); }

  /* ---------- multiple-choice quizzes ---------- */
  function initQuiz(set) {
    var quizId = set.getAttribute("data-quiz");
    var items = set.querySelectorAll(".mcq");
    var scoreEl = set.querySelector("[data-score]");
    var totalEl = set.querySelector("[data-total]");
    var resetBtn = set.querySelector("[data-quiz-reset]");
    if (totalEl) totalEl.textContent = String(items.length);

    function load() {
      var all = quizStore();
      var mine = all[quizId];
      return mine && typeof mine === "object" && mine.answers ? mine : { answers: {}, total: items.length };
    }
    function save(state) {
      var all = quizStore();
      state.total = items.length;
      all[quizId] = state;
      write(QUIZ_KEY, JSON.stringify(all));
    }
    function refreshScore(state) {
      var right = 0;
      Object.keys(state.answers).forEach(function (k) { if (state.answers[k].ok) right++; });
      if (scoreEl) scoreEl.textContent = String(right);
    }

    function show(item, chosenIdx) {
      var opts = item.querySelectorAll(".mcq-opt");
      var correctIdx = -1;
      each(opts, function (o, i) {
        o.disabled = true;
        if (o.hasAttribute("data-correct")) { o.classList.add("is-answer"); correctIdx = i; }
      });
      var ok = chosenIdx === correctIdx;
      if (!ok && opts[chosenIdx]) opts[chosenIdx].classList.add("is-wrong");
      var why = item.querySelector(".mcq-why");
      if (why) {
        var v = why.querySelector(".mcq-verdict");
        if (!v) {
          v = document.createElement("span");
          v.className = "mcq-verdict";
          var first = why.firstElementChild;
          if (first) first.insertBefore(v, first.firstChild); else why.appendChild(v);
        }
        v.className = "mcq-verdict " + (ok ? "ok" : "no");
        v.textContent = ok ? "Correct. " : "Not quite. ";
        why.hidden = false;
      }
      return ok;
    }
    function clear(item) {
      each(item.querySelectorAll(".mcq-opt"), function (o) {
        o.disabled = false;
        o.classList.remove("is-answer", "is-wrong");
      });
      var why = item.querySelector(".mcq-why");
      if (why) why.hidden = true;
    }

    var state = load();
    each(items, function (item, qi) {
      var qid = item.getAttribute("data-q") || String(qi + 1);
      var opts = item.querySelectorAll(".mcq-opt");
      if (state.answers[qid] && typeof state.answers[qid].pick === "number") show(item, state.answers[qid].pick);
      each(opts, function (o, oi) {
        o.addEventListener("click", function () {
          if (o.disabled) return;
          var ok = show(item, oi);
          state.answers[qid] = { pick: oi, ok: ok };
          save(state);
          refreshScore(state);
        });
      });
    });
    refreshScore(state);
    /* The state is kept in memory, so it must be read again, or the next click would undo what was synced. */
    onOutsideChange(function () {
      var fresh = load();
      if (JSON.stringify(fresh.answers) === JSON.stringify(state.answers)) return;
      state = fresh;
      each(items, function (item, qi) {
        var a = state.answers[item.getAttribute("data-q") || String(qi + 1)];
        clear(item);
        if (a && typeof a.pick === "number") show(item, a.pick);
      });
      refreshScore(state);
    });
    if (resetBtn) {
      resetBtn.addEventListener("click", function () {
        state = { answers: {}, total: items.length };
        save(state);
        each(items, clear);
        refreshScore(state);
      });
    }
  }

  /* ---------- steppers ---------- */
  function initStepper(st) {
    var frames = st.querySelectorAll(".step-frame");
    if (!frames.length) return;
    var prev = st.querySelector("[data-step-prev]");
    var next = st.querySelector("[data-step-next]");
    var count = st.querySelector("[data-step-count]");
    var map = st.querySelector("[data-step-map]");
    var cells = map ? map.querySelectorAll("li") : [];
    var i = 0;
    st.classList.add("is-live");
    function render() {
      each(frames, function (f, k) { f.hidden = k !== i; });
      var stages = (frames[i].getAttribute("data-stage") || "").split(",").map(function (s) { return parseInt(s, 10); });
      each(cells, function (c, k) { c.classList.toggle("on", stages.indexOf(k + 1) !== -1); });
      if (count) count.textContent = (st.getAttribute("data-step-label") || "Step") + " " + (i + 1) + " of " + frames.length;
      if (prev) prev.disabled = i === 0;
      if (next) next.disabled = i === frames.length - 1;
    }
    /* Clicking a stage on the stepper's map jumps to the first frame about that stage. */
    each(cells, function (c, k) {
      c.addEventListener("click", function () {
        for (var f = 0; f < frames.length; f++) {
          var st2 = (frames[f].getAttribute("data-stage") || "").split(",").map(function (s) { return parseInt(s, 10); });
          if (st2.indexOf(k + 1) !== -1) { i = f; render(); return; }
        }
      });
    });
    if (prev) prev.addEventListener("click", function () { if (i > 0) { i--; render(); } });
    if (next) next.addEventListener("click", function () { if (i < frames.length - 1) { i++; render(); } });
    render();
  }


  /* ---------- scroll-spy: highlight the section being read in every contents list ---------- */
  function initSpy(heads) {
    var links = document.querySelectorAll("[data-toc] a");
    if (!heads.length || !links.length) return;
    var rail = document.querySelector(".toc-rail");
    var current = null;
    /* Runs on every scroll event: it only reads ~20 heading positions, and changes the DOM only when the section changes. */
    function update() {
      var bar = parseFloat(getComputedStyle(root).getPropertyValue("--bar-h")) || 52;
      var line = bar + window.innerHeight * 0.25;
      var id = null;
      for (var i = 0; i < heads.length; i++) {
        if (heads[i].getBoundingClientRect().top <= line) id = heads[i].id; else break;
      }
      var doc = document.documentElement;
      if (window.innerHeight + window.scrollY >= doc.scrollHeight - 2) id = heads[heads.length - 1].id;
      if (id === current) return;
      current = id;
      each(links, function (a) {
        var on = id !== null && a.getAttribute("href") === "#" + id;
        a.classList.toggle("is-current", on);
        if (on) a.setAttribute("aria-current", "location"); else a.removeAttribute("aria-current");
      });
      /* keep the highlighted entry visible when the rail itself scrolls */
      var act = rail && rail.querySelector("a.is-current");
      if (act && rail.scrollHeight > rail.clientHeight) {
        var top = act.getBoundingClientRect().top - rail.getBoundingClientRect().top + rail.scrollTop;
        if (top < rail.scrollTop) rail.scrollTop = top - 8;
        else if (top + act.offsetHeight > rail.scrollTop + rail.clientHeight) rail.scrollTop = top + act.offsetHeight - rail.clientHeight + 8;
      }
    }
    window.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update);
    update();
  }

  /* ---------- "Is this chapter for you?": tick known topics, get a reading path ---------- */
  function initSkim(box) {
    var ch = box.getAttribute("data-skim");
    var checks = box.querySelectorAll("input[data-sec]");
    var out = box.querySelector("[data-skim-out]");
    if (!checks.length || !out) return;
    var minsEl = document.querySelector(".ch-meta b");
    var mins = minsEl && /min/.test(minsEl.parentNode.textContent) ? minsEl.textContent : "";
    var recall = document.querySelector(".recall-card h2[id]");
    function store() {
      var v = readJSON(KNOW_KEY, {});
      return v && typeof v === "object" && !Array.isArray(v) ? v : {};
    }
    function name(cb) {
      var b = cb.parentNode.querySelector("b");
      return (b ? b.textContent : cb.getAttribute("data-sec")).replace(/[.:]\s*$/, "");
    }
    function link(id, text) { return '<a href="#' + id + '">' + text + "</a>"; }
    function render() {
      var known = [], unknown = [];
      each(checks, function (cb) { (cb.checked ? known : unknown).push(cb); });
      var quiz = link("quiz", "quiz") + (recall ? " and the " + link(recall.id, "recall card") : "");
      var msg;
      if (!known.length) {
        msg = "Nothing ticked: read the whole chapter in order" + (mins ? " (about " + mins + ")" : "") + ". Start with the Predict first questions just below.";
      } else if (!unknown.length) {
        msg = "You ticked all " + checks.length + ". Check that you really know them in about ten minutes: take the " + quiz + ". Scored 8 or more? Move on. Missed some? Read the sections behind those questions.";
      } else {
        msg = "You ticked " + known.length + " of " + checks.length + ". Read these sections closely: " +
          unknown.map(function (cb) { return link(cb.getAttribute("data-sec"), name(cb)); }).join(", ") +
          ". Skim the rest (figures, key ideas and pause-and-recall prompts carry the main points), then take the " + quiz + ".";
      }
      out.innerHTML = msg;
      var ids = known.map(function (cb) { return cb.getAttribute("data-sec"); });
      each(document.querySelectorAll("[data-toc] a"), function (a) {
        a.classList.toggle("is-known", ids.indexOf((a.getAttribute("href") || "").slice(1)) !== -1);
      });
      return ids;
    }
    var saved = store()[ch];
    if (Array.isArray(saved)) {
      each(checks, function (cb) { cb.checked = saved.indexOf(cb.getAttribute("data-sec")) !== -1; });
      render();
    }
    onOutsideChange(function () {
      var now = store()[ch] || [];
      each(checks, function (cb) { cb.checked = now.indexOf(cb.getAttribute("data-sec")) !== -1; });
      render();
    });
    each(checks, function (cb) {
      cb.addEventListener("change", function () {
        var all = store();
        all[ch] = render();
        write(KNOW_KEY, JSON.stringify(all));
      });
    });
  }

  document.addEventListener("DOMContentLoaded", function () {
    /* Theme toggle */
    var btn = document.getElementById("theme-toggle");
    function label() {
      if (btn) btn.textContent = effectiveTheme() === "dark" ? "Light theme" : "Dark theme";
    }
    if (btn) {
      label();
      btn.addEventListener("click", function () {
        var next = effectiveTheme() === "dark" ? "light" : "dark";
        root.setAttribute("data-theme", next);
        write(THEME_KEY, next);
        label();
      });
    }

    /* Auto table of contents from h2[id] inside main.chapter */
    var main = document.querySelector("main.chapter");
    var targets = document.querySelectorAll("[data-toc]");
    if (main && targets.length) {
      var heads = main.querySelectorAll("h2[id]");
      each(targets, function (target) {
        var ol = document.createElement("ol");
        each(heads, function (h) {
          var li = document.createElement("li");
          var a = document.createElement("a");
          a.href = "#" + h.id;
          a.textContent = h.getAttribute("data-short") || h.textContent;
          li.appendChild(a);
          ol.appendChild(li);
        });
        target.appendChild(ol);
      });
    }
    if (main) initSpy(main.querySelectorAll("h2[id]"));
    each(document.querySelectorAll(".skim[data-skim]"), initSkim);

    /* Chapter "I can explain this" checkbox */
    var toggle = document.getElementById("done-toggle");
    if (toggle) {
      var ch = toggle.getAttribute("data-chapter");
      toggle.checked = doneList().indexOf(ch) !== -1;
      onOutsideChange(function () { toggle.checked = doneList().indexOf(ch) !== -1; });
      toggle.addEventListener("change", function () {
        var list = doneList().filter(function (x) { return x !== ch; });
        if (toggle.checked) list.push(ch);
        write(DONE_KEY, JSON.stringify(list));
      });
    }

    each(document.querySelectorAll(".mcq-set[data-quiz]"), initQuiz);
    each(document.querySelectorAll("[data-stepper]"), initStepper);

    /* Home page progress: explained chapters and quiz scores */
    var rows = document.querySelectorAll("[data-ch]");
    function showProgress() {
      var done = doneList();
      var quiz = quizStore();
      var count = 0;
      each(rows, function (r) {
        var id = r.getAttribute("data-ch");
        r.classList.toggle("is-done", done.indexOf(id) !== -1);
        if (done.indexOf(id) !== -1) count++;
        r.classList.remove("has-score");
        var q = quiz[id];
        if (q && q.answers) {
          var keys = Object.keys(q.answers);
          if (keys.length) {
            var right = keys.filter(function (k) { return q.answers[k].ok; }).length;
            var when = r.querySelector(".ch-when");
            if (when) {
              when.setAttribute("data-score", "· quiz " + right + "/" + (q.total || keys.length));
              r.classList.add("has-score");
            }
          }
        }
      });
      var out = document.getElementById("progress-count");
      if (out) out.textContent = String(count);
    }
    if (rows.length) { showProgress(); onOutsideChange(showProgress); }
  });
})();

/* ---------- highlights: mark sentences like in a paper book ----------
   Select text in a chapter, click the small pen that appears in the margin, pick one of three
   colours, and it is still marked next time.
   Stored in t2v-marks as {v, ch: {"22": {file, title, items: [...]}}}. An item keeps the exact
   text (q) with a little context before and after (pre, post). On every load that text is
   searched for again, so a mark survives edits elsewhere in the chapter. When the marked text
   itself is gone, the item is kept and flagged (lost).
   Everything a reader typed or imported is inserted with textContent, never as HTML. */
(function () {
  var KEY = "t2v-marks";
  var COLOURS = [["important", "Important"], ["revise", "Revise later"], ["unclear", "Don't understand yet"]];
  var MAX = 2500;    /* characters in one highlight */
  var CTX = 40;      /* characters of context kept on each side */
  /* These parts change while they are used, or are controls: they can't be highlighted. */
  var SKIP = "svg, script, style, button, input, select, textarea, summary, nav, .widget, .stepper, .mcq-set, .skim, .toc-mobile, .where, .lifemap, .lifemap-label, .ch-meta, .chart-tip, .done";
  var BLOCK = "p, li, td, th, h1, h2, h3, h4, dt, dd, pre, div, section, aside, header, figcaption, figcaption > b, .why, .box-label";
  var INLINE_PARENT = /^(P|LI|TD|TH|H[1-4]|DT|DD|FIGCAPTION|SPAN|STRONG|EM|B|I|A|CODE)$/;
  var WORD = /[\p{L}\p{N}]/u;

  function each(list, fn) { Array.prototype.forEach.call(list, fn); }
  function el(tag, cls, text) {
    var n = document.createElement(tag);
    if (cls) n.className = cls;
    if (text !== undefined) n.textContent = text;
    return n;
  }
  function button(cls, text, fn) {
    var b = el("button", cls, text);
    b.type = "button";
    b.addEventListener("click", fn);
    return b;
  }
  function label(c) {
    for (var i = 0; i < COLOURS.length; i++) if (COLOURS[i][0] === c) return COLOURS[i][1];
    return "";
  }

  /* ---------- storage ---------- */
  function str(v, max) { return typeof v === "string" ? v.slice(0, max) : ""; }
  function num(v) { return typeof v === "number" && isFinite(v) ? v : 0; }
  /* Used for our own data and for imported files: anything malformed is dropped. */
  function clean(raw) {
    var out = { v: 1, ch: {} };
    if (!raw || typeof raw !== "object" || !raw.ch || typeof raw.ch !== "object") return out;
    Object.keys(raw.ch).forEach(function (n) {
      var c = raw.ch[n];
      if (!/^\d\d$/.test(n) || !c || !/^[\w-]+\.html$/.test(c.file) || !Array.isArray(c.items)) return;
      var items = c.items.filter(function (x) {
        return x && /^[a-z0-9]{4,40}$/.test(x.id) && typeof x.q === "string" && x.q && x.q.length <= MAX && label(x.c);
      }).map(function (x) {
        return { id: x.id, q: x.q, pre: str(x.pre, CTX), post: str(x.post, CTX), pos: num(x.pos), sec: /^[\w-]+$/.test(x.sec) ? x.sec : "",
          st: str(x.st, 200), c: x.c, note: str(x.note, 5000), t: num(x.t), u: num(x.u), lost: x.lost === true };
      });
      if (items.length) out.ch[n] = { file: c.file, title: str(c.title, 200), items: items };
    });
    return out;
  }
  function load() {
    try { return clean(JSON.parse(window.localStorage.getItem(KEY) || "null")); } catch (e) { return clean(null); }
  }
  function save(s) {
    try { window.localStorage.setItem(KEY, JSON.stringify(s)); } catch (e) {
      toast("This browser didn't save that. Its storage is blocked or full.");
      return false;
    }
    document.dispatchEvent(new Event("t2v-changed"));   /* sync.js listens */
    return true;
  }
  /* Take out the items with ids in `gone`, put in `added`, in one write. */
  function swap(n, info, gone, added) {
    var s = load(), c = s.ch[n] || { file: info.file, title: info.title, items: [] };
    c.items = c.items.filter(function (x) { return gone.indexOf(x.id) === -1; }).concat(added);
    if (c.items.length) s.ch[n] = c; else delete s.ch[n];
    return save(s);
  }
  function total(s) {
    return Object.keys(s.ch).reduce(function (sum, n) { return sum + s.ch[n].items.length; }, 0);
  }

  /* ---------- a short message at the bottom, with an optional Undo ---------- */
  var toastEl = null, toastTimer = 0;
  function toast(msg, undo) {
    if (!toastEl) {
      toastEl = el("div", "hl-toast");
      toastEl.setAttribute("role", "status");
      document.body.appendChild(toastEl);
    }
    toastEl.textContent = "";
    toastEl.appendChild(el("span", "", msg));
    if (undo) toastEl.appendChild(button("btn", "Undo", function () { toastEl.hidden = true; undo(); }));
    toastEl.hidden = false;
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { toastEl.hidden = true; }, 8000);
  }

  /* ---------- the link in the top bar ---------- */
  var navCount = null;
  function initNav() {
    var bar = document.querySelector(".topbar-inner"), brand = bar && bar.querySelector(".brand");
    if (!brand) return;
    var a = el("a", "hl-link", "Highlights ");
    a.href = brand.getAttribute("href").replace("index.html", "highlights.html");
    if (document.getElementById("hl-list")) a.setAttribute("aria-current", "page");
    navCount = el("b");
    a.appendChild(navCount);
    bar.insertBefore(a, document.getElementById("theme-toggle"));
  }
  function count() {
    var n = total(load());
    if (navCount) navCount.textContent = n ? String(n) : "";
  }

  /* ---------- chapter pages ---------- */
  function initChapter(main, n) {
    /* Some hosts also serve a page without ".html" in its address. */
    var info = { file: location.pathname.split("/").pop().replace(/\.html$/, "") + ".html", title: "" };
    var h1 = main.querySelector("h1");
    info.title = h1 ? h1.textContent : "Chapter " + n;

    /* The readable text as one string with single spaces, and for each character where it lives. */
    function index() {
      var walker = document.createTreeWalker(main, NodeFilter.SHOW_ELEMENT | NodeFilter.SHOW_TEXT, {
        acceptNode: function (x) {
          if (x.nodeType === 3) return NodeFilter.FILTER_ACCEPT;
          return x.matches(SKIP) ? NodeFilter.FILTER_REJECT : NodeFilter.FILTER_SKIP;
        }
      });
      var nodes = [], chars = [], at = [], off = [], space = true, last = null, x;
      while ((x = walker.nextNode())) {
        var k = nodes.push(x) - 1, d = x.data, block = x.parentNode.closest(BLOCK);
        if (block !== last && !space) { chars.push(" "); at.push(-1); off.push(0); space = true; }
        last = block;
        for (var i = 0; i < d.length; i++) {
          var ws = /\s/.test(d[i]);
          if (ws && space) continue;
          chars.push(ws ? " " : d[i]); at.push(k); off.push(i);
          space = ws;
        }
      }
      return { nodes: nodes, text: chars.join(""), at: at, off: off };
    }

    /* Where is this highlight now? If its text occurs more than once, the context decides. */
    function locate(text, h) {
      var best = -1, bestScore = -1, i = text.indexOf(h.q);
      while (i !== -1) {
        var a = 0, b = 0, end = i + h.q.length;
        while (a < h.pre.length && i - 1 - a >= 0 && text[i - 1 - a] === h.pre[h.pre.length - 1 - a]) a++;
        while (b < h.post.length && text[end + b] === h.post[b]) b++;
        var score = a + b;
        if (score > bestScore || (score === bestScore && Math.abs(i - h.pos) < Math.abs(best - h.pos))) { best = i; bestScore = score; }
        i = text.indexOf(h.q, i + 1);
      }
      /* A few common words found in unrelated surroundings are not the same place. */
      return h.q.length < 25 && bestScore < Math.min(8, h.pre.length + h.post.length) ? -1 : best;
    }

    function unpaint() {
      each(main.querySelectorAll("mark.hl"), function (m) {
        var p = m.parentNode;
        while (m.firstChild) p.insertBefore(m.firstChild, m);
        p.removeChild(m);
        p.normalize();
      });
    }

    function section(node) {
      var found = null;
      each(main.querySelectorAll("h2[id]"), function (h) {
        if (h.contains(node) || h.compareDocumentPosition(node) & Node.DOCUMENT_POSITION_FOLLOWING) found = h;
      });
      return found ? { id: found.id, title: found.getAttribute("data-short") || found.textContent } : { id: "", title: "Introduction" };
    }

    function render() {
      unpaint();
      var s = load(), c = s.ch[n], changed = false;
      count();
      if (!c) return;
      var ix = index(), owner = new Array(ix.text.length);
      if (c.title !== info.title || c.file !== info.file) { c.title = info.title; c.file = info.file; changed = true; }
      c.items.forEach(function (h) {
        var p = locate(ix.text, h), lost = p === -1;
        if (h.lost !== lost) { h.lost = lost; changed = true; }
        if (lost) return;
        var sec = section(ix.nodes[ix.at[p]]);
        if (h.pos !== p || h.sec !== sec.id || h.st !== sec.title) { h.pos = p; h.sec = sec.id; h.st = sec.title; changed = true; }
        for (var i = p; i < p + h.q.length; i++) if (!owner[i]) owner[i] = h;
      });
      /* One piece per text node, so that no element is ever split. */
      var pieces = [], cur = null;
      for (var i = 0; i < owner.length; i++) {
        var h = owner[i], k = ix.at[i];
        if (!h || k === -1) { if (!h) cur = null; continue; }
        if (cur && cur.h === h && cur.k === k) cur.to = ix.off[i] + 1;
        else pieces.push(cur = { h: h, k: k, from: ix.off[i], to: ix.off[i] + 1 });
      }
      pieces = pieces.filter(function (p) {
        var x = ix.nodes[p.k];
        return /\S/.test(x.data.slice(p.from, p.to)) || INLINE_PARENT.test(x.parentNode.nodeName);
      });
      for (var j = pieces.length - 1; j >= 0; j--) {
        var pc = pieces[j], node = ix.nodes[pc.k];
        var first = !pieces[j - 1] || pieces[j - 1].h !== pc.h, end = !pieces[j + 1] || pieces[j + 1].h !== pc.h;
        if (pc.to < node.data.length) node.splitText(pc.to);
        if (pc.from > 0) node = node.splitText(pc.from);
        var m = el("mark", "hl hl-" + pc.h.c + (end && pc.h.note ? " has-note" : ""));
        m.setAttribute("data-hl", pc.h.id);
        if (first) {
          m.id = "hl-" + pc.h.id;
          if (!node.parentNode.closest("a")) { m.tabIndex = 0; m.setAttribute("role", "button"); m.setAttribute("aria-haspopup", "dialog"); }
        }
        node.parentNode.insertBefore(m, node);
        m.appendChild(node);
      }
      if (changed) save(s);
    }

    function find(id) {
      var c = load().ch[n];
      return c ? c.items.filter(function (x) { return x.id === id; })[0] : null;
    }

    /* Put a floating box under a rectangle, or above it when there's no room below.
       Centred, or at the end of the text (the pen's side) with atEnd. */
    function place(box, r, atEnd) {
      box.hidden = false;
      var w = box.offsetWidth, h = box.offsetHeight, vw = document.documentElement.clientWidth;
      var gap = touch ? 28 : 10, top = r.bottom + gap;   /* on touch screens, leave room for the selection handles */
      if (top + h > window.innerHeight - 8 && r.top - h - gap > 60) top = r.top - h - gap;
      box.style.left = Math.max(8, Math.min(atEnd ? Math.max(r.left, r.right - w) : r.left + r.width / 2 - w / 2, vw - w - 8)) + window.scrollX + "px";
      box.style.top = Math.max(60, Math.min(top, window.innerHeight - h - 8)) + window.scrollY + "px";
    }

    /* ---------- a small pen next to a selection; clicking it opens the bar with the colours ---------- */
    var bar = el("div", "hl-bar"), pick = null, held = false, down = false, touch = false, timer = 0;
    bar.hidden = true;
    bar.setAttribute("role", "toolbar");
    bar.setAttribute("aria-label", "Highlight the selected text");
    var tools = el("div", "hl-row"), tooLong = el("span", "small", "That's too long for one highlight. Select up to about 400 words.");
    COLOURS.forEach(function (c, i) {
      var b = button("hl-pick hl-" + c[0], c[1], function () { create(c[0], false); });
      b.title = c[1] + " (press " + (i + 1) + ")";
      tools.appendChild(b);
    });
    tools.appendChild(button("hl-pick", "+ Note", function () { create("important", true); }));
    bar.appendChild(tools);
    bar.appendChild(tooLong);
    var pen = button("hl-pen", "", function (e) {
      pen.hidden = true;
      if (!pick) return;
      place(bar, pick.rect, true);
      if (e.detail === 0 && !tools.hidden) tools.firstChild.focus({ preventScroll: true });   /* opened with the keyboard */
    });
    pen.hidden = true;
    pen.title = "Highlight (or press 1, 2 or 3)";
    pen.setAttribute("aria-label", "Highlight the selected text");
    pen.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M5 16.5 L6 12.5 L15.5 3 L19 6.5 L9.5 16 Z M13 5.5 L16.5 9"/><path class="hl-pen-line" d="M5 21 H19"/></svg>';
    [pen, bar].forEach(function (x) {
      /* Pressing a button must not clear the selection first. */
      x.addEventListener("pointerdown", function (e) { held = true; e.preventDefault(); });
      x.addEventListener("mousedown", function (e) { e.preventDefault(); });
      document.body.appendChild(x);
    });
    var stale = false;   /* synced while text was selected: repaint later, because repainting drops the selection */
    function hideBar() {
      pen.hidden = true; bar.hidden = true; pick = null;
      if (stale) { stale = false; render(); }
    }
    document.addEventListener("t2v-synced", function () {
      if (pick) { stale = true; return; }
      if (openId !== null && !find(openId)) { openId = null; pop.hidden = true; }   /* removed on another device */
      render();
    });

    /* The pen sits in the margin, level with the last selected line, so it covers no text.
       On a narrow screen there is no margin: it goes under the end of that line. */
    function placePen(p) {
      pen.hidden = false;
      var size = pen.offsetWidth, vw = document.documentElement.clientWidth, block = p.end;
      while (block.parentNode !== main) block = block.parentNode;
      var left = (block.nodeType === 1 ? block : main).getBoundingClientRect().right + 6, top = p.last.top + p.last.height / 2 - size / 2;
      if (left + size > vw - 2) {
        left = Math.min(p.last.right, vw - size - 6);
        top = p.last.bottom + (touch ? 28 : 4);
      }
      pen.style.left = left + window.scrollX + "px";
      pen.style.top = Math.max(60, Math.min(top, window.innerHeight - size - 8)) + window.scrollY + "px";
    }

    /* The selection as start and end in the text, widened to whole words. */
    function selected() {
      var sel = window.getSelection();
      if (!sel || !sel.rangeCount || sel.isCollapsed) return null;
      var r = sel.getRangeAt(0);
      if (!r.intersectsNode(main)) return null;
      var ix = index(), a = -1, b = -1, hit = ix.nodes.map(function (x) { return r.intersectsNode(x); });
      for (var i = 0; i < ix.text.length; i++) {
        var k = ix.at[i];
        if (k === -1 || !hit[k]) continue;
        if (ix.nodes[k] === r.startContainer && ix.off[i] < r.startOffset) continue;
        if (ix.nodes[k] === r.endContainer && ix.off[i] >= r.endOffset) continue;
        if (a === -1) a = i;
        b = i + 1;
      }
      if (a === -1) return null;
      while (a < b && ix.text[a] === " ") a++;
      while (b > a && ix.text[b - 1] === " ") b--;
      if (!WORD.test(ix.text.slice(a, b))) return null;
      while (a > 0 && WORD.test(ix.text[a - 1]) && WORD.test(ix.text[a])) a--;
      while (b < ix.text.length && WORD.test(ix.text[b]) && WORD.test(ix.text[b - 1])) b++;
      var box = function (from) {
        var x = document.createRange();
        x.setStart(ix.nodes[ix.at[from]], ix.off[from]);
        x.setEnd(ix.nodes[ix.at[b - 1]], ix.off[b - 1] + 1);
        return x.getBoundingClientRect();
      };
      return { a: a, b: b, text: ix.text, rect: box(a), last: box(b - 1), end: ix.nodes[ix.at[b - 1]] };
    }
    function check() {
      if (down || held) return;
      var now = selected();
      /* Once open, the bar stays until a choice, a click elsewhere, Escape or a new selection:
         some touch browsers drop the selection when a button is tapped. */
      if (!bar.hidden && (!now || (now.a === pick.a && now.b === pick.b))) return;
      hideBar();
      pick = now;
      if (!pick) return;
      var long = pick.b - pick.a > MAX;
      tools.hidden = long;
      tooLong.hidden = !long;
      closePop();
      placePen(pick);
    }

    /* Highlights never overlap: one that touches an older one joins it and gives it the new colour. */
    function create(colour, withNote) {
      held = false;
      if (!pick) return;
      var a = pick.a, b = pick.b, text = pick.text, now = Date.now();
      if (b - a > MAX) return;
      var c = load().ch[n], old = [], grown = true;
      while (grown) {
        grown = false;
        (c ? c.items : []).forEach(function (h) {
          if (h.lost || old.indexOf(h) !== -1 || h.pos >= b || h.pos + h.q.length <= a) return;
          old.push(h);
          a = Math.min(a, h.pos);
          b = Math.max(b, h.pos + h.q.length);
          grown = true;
        });
      }
      hideBar();
      window.getSelection().removeAllRanges();
      if (b - a > MAX) { toast("Together with the highlight it touches, that's too long. Select less, or remove the other one first."); return; }
      old.sort(function (x, y) { return x.pos - y.pos; });
      var item = {
        id: now.toString(36) + Math.random().toString(36).slice(2, 8), q: text.slice(a, b), pre: text.slice(Math.max(0, a - CTX), a), post: text.slice(b, b + CTX),
        pos: a, sec: "", st: "", c: colour, note: old.map(function (h) { return h.note; }).filter(Boolean).join("\n"), t: old.length ? old[0].t : now, u: now, lost: false
      };
      if (!swap(n, info, old.map(function (h) { return h.id; }), [item])) return;
      render();
      if (old.length && !withNote) {
        toast(old.length === 1 ? "Joined with the highlight it touches." : "Joined with the " + old.length + " highlights it touches.", function () {
          swap(n, info, [item.id], old);
          render();
        });
      }
      if (withNote) openPop(document.getElementById("hl-" + item.id), true);
    }

    /* ---------- box shown when a highlight is clicked ---------- */
    var pop = el("div", "hl-pop"), openId = null, opener = null;
    pop.hidden = true;
    pop.setAttribute("role", "dialog");
    pop.setAttribute("aria-label", "Edit highlight");
    var swatches = el("div", "hl-row"), noteLabel = el("label", "small", "Note"), note = el("textarea"), foot = el("div", "hl-row");
    COLOURS.forEach(function (c) {
      var b = button("hl-pick hl-" + c[0], c[1], function () { edit({ c: c[0] }); render(); showColour(c[0]); });
      b.setAttribute("data-c", c[0]);
      swatches.appendChild(b);
    });
    note.id = "hl-note";
    note.rows = 3;
    note.maxLength = 5000;
    note.placeholder = "Why did you mark this? Saved as you type.";
    noteLabel.htmlFor = "hl-note";
    note.addEventListener("input", function () { edit({ note: note.value }); });
    foot.appendChild(button("btn", "Remove", function () {
      var h = find(openId);
      closePop();
      if (!h || !swap(n, info, [h.id], [])) return;
      render();
      toast("Highlight removed.", function () { swap(n, info, [h.id], [h]); render(); });
    }));
    foot.appendChild(button("btn primary", "Done", function () { closePop(true); }));
    [swatches, noteLabel, note, foot].forEach(function (x) { pop.appendChild(x); });
    document.body.appendChild(pop);

    function showColour(c) {
      each(swatches.children, function (b) { b.setAttribute("aria-pressed", b.getAttribute("data-c") === c ? "true" : "false"); });
    }
    function edit(change) {
      var h = find(openId);
      if (!h) return;
      Object.keys(change).forEach(function (k) { h[k] = change[k]; });
      h.u = Date.now();
      swap(n, info, [h.id], [h]);
    }
    function openPop(m, focusNote) {
      var h = m && find(m.getAttribute("data-hl"));
      if (!h) return;
      var rect = m.getBoundingClientRect();   /* closing the open box repaints, which replaces m */
      hideBar();
      closePop();
      openId = h.id;
      showColour(h.c);
      note.value = h.note;
      place(pop, rect);
      if (focusNote) note.focus({ preventScroll: true });
    }
    function closePop(refocus) {
      if (openId === null) return;
      var id = openId;
      openId = null;
      pop.hidden = true;
      render();
      var m = refocus && document.getElementById("hl-" + id);
      if (m) m.focus({ preventScroll: true });
    }

    /* ---------- events ---------- */
    document.addEventListener("selectionchange", function () {
      clearTimeout(timer);
      timer = setTimeout(check, 200);
    });
    document.addEventListener("pointerdown", function (e) {
      if (pen.contains(e.target) || bar.contains(e.target) || pop.contains(e.target)) return;
      held = false;
      down = e.pointerType === "mouse";
      touch = e.pointerType === "touch";
      hideBar();
      if (!e.target.closest("mark.hl")) closePop();
    });
    ["pointerup", "pointercancel"].forEach(function (t) {
      document.addEventListener(t, function () {
        down = false;
        clearTimeout(timer);
        timer = setTimeout(function () { held = false; check(); }, 200);
      });
    });
    main.addEventListener("click", function (e) {
      var m = e.target.closest("mark.hl"), sel = window.getSelection();
      if (!m || e.target.closest("a") || (sel && !sel.isCollapsed)) return;
      openPop(m, false);
    });
    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape") { hideBar(); closePop(true); return; }
      if (e.ctrlKey || e.metaKey || e.altKey) return;
      var on = e.target;
      if ((e.key === "Enter" || e.key === " ") && on.matches && on.matches("mark.hl")) { e.preventDefault(); openPop(on, true); return; }
      if (pick && !tools.hidden && COLOURS[e.key - 1] && !/^(INPUT|TEXTAREA|SELECT)$/.test(on.nodeName)) {
        e.preventDefault();
        create(COLOURS[e.key - 1][0], false);
      }
    });
    window.addEventListener("storage", function (e) { if (e.key === KEY || e.key === null) render(); });
    window.addEventListener("pageshow", function (e) { if (e.persisted) render(); });

    /* Links from "My highlights" end in #hl-<id>. */
    function jump() {
      if (location.hash.indexOf("#hl-") !== 0) return;
      var id = location.hash.slice(4), m = document.getElementById("hl-" + id);
      if (!m) { toast(find(id) ? "The highlighted text has changed or was removed from this chapter." : "That highlight no longer exists."); return; }
      for (var d = m.closest("details"); d; d = d.parentNode.closest("details")) d.open = true;
      m.scrollIntoView({ block: "center" });
      var all = main.querySelectorAll('mark[data-hl="' + id + '"]');
      each(all, function (x) { x.classList.add("is-target"); });
      setTimeout(function () { each(all, function (x) { x.classList.remove("is-target"); }); }, 2500);
    }
    render();
    jump();
    window.addEventListener("load", jump);   /* again once fonts have settled the layout */
    window.addEventListener("hashchange", jump);
  }

  /* ---------- the "My highlights" page ---------- */
  function initList(list) {
    var filter = "all", chips = document.getElementById("hl-filter"), sum = document.getElementById("hl-sum"), file = document.getElementById("hl-file");
    var exportBtn = document.getElementById("hl-export");

    function card(n, c, h) {
      var li = el("li", "hl-card hl-" + h.c);
      li.appendChild(el("blockquote", "", h.q));
      if (h.note) li.appendChild(el("p", "hl-note", h.note));
      var meta = el("p", "hl-meta");
      meta.appendChild(el("b", "", label(h.c)));
      meta.appendChild(el("span", "", (h.st || "Introduction") + (h.t ? " · " + new Date(h.t).toLocaleDateString() : "")));
      if (h.lost) meta.appendChild(el("span", "hl-lost", "text has changed"));
      var a = el("a", "", h.lost ? "Open the section" : "Open in chapter");
      a.href = "chapters/" + c.file + (h.lost ? (h.sec ? "#" + h.sec : "") : "#hl-" + h.id);
      meta.appendChild(a);
      meta.appendChild(button("hl-text-btn", "Remove", function () {
        if (!swap(n, c, [h.id], [])) return;
        render();
        toast("Highlight removed.", function () { swap(n, c, [h.id], [h]); render(); });
      }));
      li.appendChild(meta);
      return li;
    }

    function render() {
      var s = load(), all = total(s), nums = Object.keys(s.ch).sort(), shown = 0, by = {};
      count();
      nums.forEach(function (n) { s.ch[n].items.forEach(function (h) { by[h.c] = (by[h.c] || 0) + 1; }); });
      chips.textContent = "";
      [["all", "All"]].concat(COLOURS).forEach(function (c) {
        var b = button("btn", c[1] + " " + (c[0] === "all" ? all : by[c[0]] || 0), function () { filter = c[0]; render(); chips.querySelector('[aria-pressed="true"]').focus(); });
        b.setAttribute("aria-pressed", c[0] === filter ? "true" : "false");
        chips.appendChild(b);
      });
      list.textContent = "";
      nums.forEach(function (n) {
        var c = s.ch[n], items = c.items.filter(function (h) { return filter === "all" || h.c === filter; });
        if (!items.length) return;
        shown += items.length;
        items.sort(function (x, y) { return x.pos - y.pos; });
        var sec = el("section", "part-block"), h2 = el("h2", "hl-ch", n + " · " + c.title), ul = el("ul", "hl-cards");
        items.forEach(function (h) { ul.appendChild(card(n, c, h)); });
        sec.appendChild(h2);
        sec.appendChild(ul);
        list.appendChild(sec);
      });
      exportBtn.disabled = !all;
      sum.textContent = !all ? "Nothing highlighted yet. Open a chapter, select a sentence, click the pen next to it and pick a colour. It will appear here." :
        !shown ? "Nothing marked “" + label(filter) + "” yet." :
        shown + (shown === 1 ? " highlight" : " highlights") + (filter === "all" ? "" : " marked “" + label(filter) + "”") + ", in the order of the guide.";
    }

    exportBtn.addEventListener("click", function () {
      var d = new Date(), url = URL.createObjectURL(new Blob([JSON.stringify(load(), null, 1)], { type: "application/json" })), a = el("a");
      a.href = url;
      a.download = "evalcraft-highlights-" + d.getFullYear() + "-" + ("0" + (d.getMonth() + 1)).slice(-2) + "-" + ("0" + d.getDate()).slice(-2) + ".json";
      document.body.appendChild(a);
      a.click();
      a.remove();
      setTimeout(function () { URL.revokeObjectURL(url); }, 1000);
    });

    /* Importing adds to what is here. The same highlight on both sides: the later edit wins. */
    function merge(text) {
      var raw;
      try { raw = JSON.parse(text); } catch (e) { raw = null; }
      var inc = clean(raw);
      if (!total(inc)) return "That file has no highlights in it. Choose a file made with Export. Nothing was changed.";
      var s = load(), added = 0, updated = 0, same = 0;
      Object.keys(inc.ch).forEach(function (n) {
        var c = s.ch[n] || (s.ch[n] = { file: inc.ch[n].file, title: inc.ch[n].title, items: [] });
        inc.ch[n].items.forEach(function (h) {
          var i = -1;
          c.items.forEach(function (x, k) { if (x.id === h.id || (x.q === h.q && x.pre === h.pre && x.post === h.post)) i = k; });
          if (i === -1) { c.items.push(h); added++; } else if (h.u > c.items[i].u) { c.items[i] = h; updated++; } else same++;
        });
      });
      if (!save(s)) return "The highlights couldn't be saved in this browser. Nothing was changed.";
      return "Imported: " + added + " added, " + updated + " updated, " + same + " already here.";
    }
    document.getElementById("hl-import").addEventListener("click", function () { file.click(); });
    file.addEventListener("change", function () {
      var f = file.files[0], r = new FileReader();
      if (!f) return;
      r.onload = function () { var msg = merge(String(r.result)); render(); toast(msg); file.value = ""; };
      r.onerror = function () { toast("That file couldn't be read."); file.value = ""; };
      r.readAsText(f);
    });
    window.addEventListener("storage", function (e) { if (e.key === KEY || e.key === null) render(); });
    window.addEventListener("pageshow", function (e) { if (e.persisted) render(); });
    document.addEventListener("t2v-synced", render);
    render();
  }

  document.addEventListener("DOMContentLoaded", function () {
    var main = document.querySelector("main.chapter"), toggle = document.getElementById("done-toggle"), list = document.getElementById("hl-list");
    initNav();
    count();
    if (main && toggle) initChapter(main, toggle.getAttribute("data-chapter"));
    if (list) initList(list);
  });
})();

/* ---------- account and sync: loaded only on a web address and only when it is set up ----------
   sync-config.js sets window.T2V_FIREBASE. Without it, or on a copy opened from disk, nothing changes. */
(function () {
  if (!/^https?:$/.test(location.protocol)) return;
  var me = document.currentScript, base = me ? me.src.replace(/guide\.js.*$/, "") : "";
  if (!base) return;
  ["sync-config.js", "sync-core.js", "sync.js", "account.js"].forEach(function (f) {
    var s = document.createElement("script");
    s.src = base + f;
    s.async = false;   /* keep this order */
    document.head.appendChild(s);
  });
})();

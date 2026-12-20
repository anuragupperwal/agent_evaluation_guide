/* Trace to Verdict: theme toggle, auto table of contents with scroll-spy, "Is this chapter
   for you?" self-check, "I can explain this" progress, multiple-choice quizzes with saved
   scores, and steppers.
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
    try { window.localStorage.setItem(key, value); } catch (e) { /* storage unavailable */ }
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
    if (rows.length) {
      var done = doneList();
      var quiz = quizStore();
      var count = 0;
      each(rows, function (r) {
        var id = r.getAttribute("data-ch");
        if (done.indexOf(id) !== -1) {
          r.classList.add("is-done");
          count++;
        }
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
  });
})();

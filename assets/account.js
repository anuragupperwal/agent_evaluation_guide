/* Evalcraft sync, part 3: the account button in the top bar and its box. Signing in and copying are in sync.js.
   Loaded only on a web address. Without a Firebase config, window.T2VSync is missing and nothing happens.
   Names and messages are inserted with textContent, never as HTML. */
(function () {
  var sync = window.T2VSync;
  if (!sync) return;
  var state = sync.state, btn, box, dot, face, brand, shown = null;
  var view = "main";   /* main | remove (after "choose") | signout | delete */

  function el(tag, cls, text) {
    var n = document.createElement(tag);
    if (cls) n.className = cls;
    if (text !== undefined) n.textContent = text;
    return n;
  }
  function page(name) { return brand.getAttribute("href").replace("index.html", name); }
  function privacy() {
    var a = el("a", "", "Privacy");
    a.href = page("privacy.html");
    return a;
  }

  /* A button in the box. Its handler runs directly in the click, so that browsers allow Google's window. */
  function action(key, text, fn, cls) {
    var b = el("button", "btn" + (cls ? " " + cls : ""), text);
    b.type = "button";
    b.setAttribute("data-k", key);
    b.addEventListener("click", fn);
    return b;
  }
  function go(v) { view = v; render(); first(); }
  function first() {
    var b = box.querySelector("button:not(:disabled)");
    (b || box).focus({ preventScroll: true });
  }

  /* ---------- the button ---------- */
  function badge() {
    var u = state.user, name = u ? u.name || u.email : "";
    var trouble = state.status === "offline" || state.status === "choose" ? "warn" : state.status === "error" ? "bad" : "";
    face.textContent = "";
    if (u) face.textContent = (name.charAt(0) || "?").toUpperCase();
    else face.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><circle cx="12" cy="8.5" r="4"/><path d="M4.5 20 C5.5 15.5 8.5 14 12 14 C15.5 14 18.5 15.5 19.5 20"/></svg>';
    btn.classList.toggle("is-in", !!u);
    dot.className = "acct-dot" + (trouble ? " " + trouble : "");
    dot.hidden = !trouble;
    var label = u ? "Account: " + name : "Sign in";
    if (trouble) label += state.status === "offline" ? ", offline" : state.status === "choose" ? ", needs your choice" : ", sync problem";
    btn.setAttribute("aria-label", label);
    btn.title = label;
  }

  /* ---------- the box ---------- */
  function who() {
    var d = el("div", "acct-who");
    if (state.user.name) d.appendChild(el("b", "", state.user.name));
    d.appendChild(el("span", "", state.user.email));
    return d;
  }
  function text(t) { box.appendChild(el("p", "", t)); }
  function row() {
    var d = el("div", "acct-actions");
    Array.prototype.forEach.call(arguments, function (b) { d.appendChild(b); });
    box.appendChild(d);
  }
  function signOutButton() { return action("out", "Sign out", function () { go("signout"); }); }

  function render() {
    var had = box.contains(document.activeElement) && document.activeElement.getAttribute("data-k");
    var u = state.user, s = state.status;
    if (!u || s === "choose") { if (view !== "remove") view = "main"; }
    if (s !== "choose" && view === "remove") view = "main";
    box.textContent = "";

    if (view === "signout") {
      text("Sign out. What should happen to the highlights and progress in this browser?");
      row(action("keep", "Keep them in this browser", function () { view = "main"; sync.signOut(false); }, "primary"),
        action("clear", "Remove them from this browser", function () { view = "main"; sync.signOut(true); }),
        action("back", "Cancel", function () { go("main"); }));
      box.appendChild(el("p", "small", "On a shared computer, choose “Remove”. Your account keeps its copy."));
    } else if (view === "delete") {
      text("This deletes your account here and the copy of your data in it. What's in this browser stays. Google will ask you to sign in once more.");
      row(action("delete", "Delete", function () { view = "main"; sync.deleteAccount(); }, "danger"), action("back", "Cancel", function () { go("main"); }));
    } else if (view === "remove") {
      text("Remove the highlights and progress that are in this browser now? They belong to another account. That account keeps what it has already copied.");
      row(action("yes", "Yes, remove them", function () { view = "main"; sync.choose(false); }, "danger"), action("back", "Cancel", function () { go("main"); }));
    } else if (s === "choose" && u) {
      box.appendChild(who());
      text("This browser has highlights or progress from another account. What should happen to them?");
      row(action("add", "Add them to " + (u.email || "this account"), function () { sync.choose(true); }),
        action("remove", "Remove them from this browser", function () { go("remove"); }),
        action("out", "Sign out", function () { sync.signOut(false); }));
    } else if (!u && (s === "offline" || s === "error")) {
      row(action("retry", "Reload and try again", function () { location.reload(); }));
    } else if (!u) {
      text("Sign in to keep your highlights, notes and progress on all your devices.");
      var g = action("google", "Continue with Google", function () { sync.signIn(); }, "primary");
      g.disabled = s !== "ready";
      row(g);
      var p = el("p", "small", "Optional. What's already in this browser is added to your account. ");
      p.appendChild(privacy());
      box.appendChild(p);
    } else {
      box.appendChild(who());
      if (s === "syncing") text("Copying…");
      if (s === "ok") text("Up to date" + (state.last ? " · " + new Date(state.last).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }) : ""));
      if (s === "offline" || s === "error") row(action("retry", "Try again", function () { sync.sync(); }), signOutButton());
      else if (s === "ok") row(action("now", "Sync now", function () { sync.sync(); }), signOutButton(), action("del", "Delete my account", function () { go("delete"); }, "quiet"));
      else row(signOutButton());
    }

    /* Messages from sync.js. This element is announced by screen readers. */
    var msg = el("p", "acct-msg", state.message);
    msg.setAttribute("role", "status");
    msg.hidden = !state.message;
    box.appendChild(msg);

    if (had) {
      var again = box.querySelector('[data-k="' + had + '"]:not(:disabled)');
      if (again) again.focus({ preventScroll: true }); else first();
    }
  }

  function place() {
    var r = btn.getBoundingClientRect(), vw = document.documentElement.clientWidth;
    box.style.top = r.bottom + 8 + "px";
    box.style.right = Math.max(8, Math.min(vw - r.right, vw - box.offsetWidth - 8)) + "px";
  }
  function open() {
    view = "main";
    box.hidden = false;
    btn.setAttribute("aria-expanded", "true");
    if (!state.user) sync.load();
    render();
    place();
    first();
  }
  function close(refocus) {
    if (box.hidden) return;
    box.hidden = true;
    btn.setAttribute("aria-expanded", "false");
    if (refocus) btn.focus({ preventScroll: true });
  }

  /* Sentences on the page that say "this browser" get the account added, only while sync is set up. */
  function words() {
    var small = document.querySelector(".done small");
    if (small) small.textContent = "Saved in this browser, and in your account if you sign in. It updates the count on the guide's home page.";
    var foot = document.querySelector(".site-foot p");
    if (foot && document.getElementById("hl-list")) foot.textContent = "Highlights are saved in this browser, and in your account if you sign in. Without an account, clearing the site's data deletes them, so use Export now and then to keep a copy. Import adds the highlights from such a file to the ones you already have.";
    var end = document.querySelector(".site-foot");
    if (end && !/privacy(\.html)?$/.test(location.pathname)) { var p = el("p"); p.appendChild(privacy()); end.appendChild(p); }
  }

  function init() {
    var bar = document.querySelector(".topbar-inner");
    brand = bar && bar.querySelector(".brand");
    if (!brand || btn) return;
    btn = el("button", "acct-btn");
    btn.type = "button";
    btn.setAttribute("aria-haspopup", "dialog");
    btn.setAttribute("aria-expanded", "false");
    face = el("span", "acct-face");
    dot = el("span", "acct-dot");
    btn.appendChild(face);
    btn.appendChild(dot);
    bar.insertBefore(btn, document.getElementById("theme-toggle"));
    box = el("div", "acct-box");
    box.hidden = true;
    box.tabIndex = -1;
    box.setAttribute("role", "dialog");
    box.setAttribute("aria-label", "Account");
    document.body.appendChild(box);
    badge();
    words();

    btn.addEventListener("click", function () { if (box.hidden) open(); else close(true); });
    document.addEventListener("pointerdown", function (e) { if (!box.contains(e.target) && !btn.contains(e.target)) close(false); });
    document.addEventListener("keydown", function (e) { if (e.key === "Escape") close(true); });
    box.addEventListener("focusout", function (e) { if (e.relatedTarget && !box.contains(e.relatedTarget) && e.relatedTarget !== btn) close(false); });
    window.addEventListener("resize", function () { if (!box.hidden) place(); });
    document.addEventListener("t2v-account", function () {
      var uid = state.user ? state.user.uid : null;
      if (uid !== shown) { view = "main"; shown = uid; }
      badge();
      if (!box.hidden) { render(); place(); }
    });
  }

  /* guide.js adds its "Highlights" link on DOMContentLoaded; this button goes after it. */
  if (document.querySelector(".hl-link")) init(); else document.addEventListener("DOMContentLoaded", init);
})();

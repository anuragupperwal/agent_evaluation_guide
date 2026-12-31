/* Evalcraft sync, part 2: Google sign-in and copying to Firestore. The merging is in sync-core.js.
   Nothing is loaded from Google until the reader opens the account box, or is already signed in.
   window.T2VSync is what the account box uses. "t2v-account" fires on document when its state changes. */
(function () {
  var cfg = window.T2V_FIREBASE, core = window.T2VCore;
  if (!cfg || !cfg.apiKey || !core) return;
  var CDN = "https://www.gstatic.com/firebasejs/13.5.1/";
  var WAIT = 3000;   /* ms after the last change before it is sent */
  var state = { status: "out", user: null, last: 0, message: "" };
  /* status: out | loading | ready (loaded, signed out) | choose (another person's data is here) | syncing | ok | offline | error */
  var A = null, F = null, auth = null, db = null, loading = null, timer = 0, busy = false, again = false, fresh = false, closing = false, running = null, authReady = null;

  function set(status, message) {
    state.status = status;
    state.message = message || "";
    document.dispatchEvent(new Event("t2v-account"));
  }

  function load() {
    if (loading) return loading;
    set("loading");
    loading = Promise.all([import(CDN + "firebase-app.js"), import(CDN + "firebase-auth.js"), import(CDN + "firebase-firestore-lite.js")]).then(function (m) {
      var app = m[0].initializeApp(cfg);
      A = m[1]; F = m[2];
      /* Google's sign-in window needs a helper frame. On desktop browsers Firebase loads it only after the
         click, which can take so long that the browser blocks the window. So load it first, for readers who
         are signed out. (_shouldInitProactively is internal to Firebase: check it when changing the version.) */
      var signedOut = !core.shadow().uid;
      class Early extends A.browserPopupRedirectResolver { get _shouldInitProactively() { return signedOut || super._shouldInitProactively; } }
      auth = A.initializeAuth(app, { persistence: [A.indexedDBLocalPersistence, A.browserLocalPersistence], popupRedirectResolver: Early });
      db = F.getFirestore(app);
      if (cfg.emulator) {   /* automatic tests only; the real sync-config.js never sets this */
        A.connectAuthEmulator(auth, "http://127.0.0.1:9099", { disableWarnings: true });
        F.connectFirestoreEmulator(db, "127.0.0.1", 8080);
      }
      authReady = new Promise(function (done) {
        A.onAuthStateChanged(auth, function (u) { onUser(u); done(); });
      });
      return authReady;
    }).catch(function () {
      loading = null;
      set(navigator.onLine === false ? "offline" : "error", "Couldn't reach Google. Your highlights are still saved in this browser.");
    });
    return loading;
  }

  function onUser(u) {
    if (!u || !state.user || state.user.uid !== u.uid) state.last = 0;   /* nothing synced yet for this person */
    state.user = u ? { uid: u.uid, name: u.displayName || "", email: u.email || "" } : null;
    if (!u) { clearTimeout(timer); set("ready"); return; }
    var owner = core.shadow().uid;
    if (owner && owner !== u.uid) { set("choose"); return; }
    sync();
  }

  function ref() { return F.doc(db, "users", state.user.uid); }

  function sync() {
    if (!state.user || state.status === "choose" || closing) return Promise.resolve();
    if (busy) return running.then(sync);
    var uid = state.user.uid, gone = false, merged = null;
    /* This page has synced, but the shadow no longer names this person: another tab signed out and cleared the browser. */
    if (state.last && core.shadow().uid !== uid) return Promise.resolve();
    clearTimeout(timer);
    timer = 0;
    busy = true; again = false;
    set("syncing");
    running = Promise.resolve().then(function () {
      core.scan(Date.now());
      return F.runTransaction(db, function (tx) {   /* may run more than once: it must not change anything here */
        return tx.get(ref()).then(function (snap) {
          var sh = core.shadow(), theirs = {};
          gone = !snap.exists() && sh.synced && sh.uid === uid && !fresh;
          if (gone) return;
          if (snap.exists()) theirs = core.unpack(snap.data());
          merged = core.merge(sh.e, theirs);
          if (!snap.exists() || !core.equal(merged, theirs)) tx.set(ref(), { v: 1, data: core.pack(merged), updated: F.serverTimestamp() });
        });
      });
    }).then(function () {
      if (!state.user || state.user.uid !== uid) return;   /* signed out while waiting */
      if (gone) {   /* the account's data was deleted on another device: don't put it back */
        core.forget();
        return A.signOut(auth).then(function () { set("ready", "This account's data was deleted on another device. What's in this browser stays here."); });
      }
      core.scan(Date.now());   /* what changed while we waited */
      var all = core.merge(core.shadow().e, merged);
      if (!core.equal(all, merged)) again = true;
      if (core.apply(all, uid)) document.dispatchEvent(new Event("t2v-synced"));
      fresh = false;
      state.last = Date.now();
      set("ok");
    }).catch(function (e) {
      again = false;
      if (!state.user || state.user.uid !== uid) return;   /* signed out while waiting: not an error */
      var known = { "too-big": "Your account is full. Remove some highlights or long notes.", "newer-version": "This page is out of date. Reload it to sync.", "damaged": "The copy in your account can't be read. Nothing was changed. Export your highlights to be safe.", "permission-denied": "The account refused the copy. Sign out and in again.", "unauthenticated": "Your sign-in has expired. Sign out and in again." };
      if (e.name === "QuotaExceededError") set("error", "This browser's storage is full, so the data from your account couldn't be saved here.");
      else if (known[e.code]) set("error", known[e.code]);
      else if (navigator.onLine === false || /unavailable|network|fetch|deadline/i.test(e.code + " " + e.message)) set("offline", "No connection. Everything is saved in this browser and will be copied later.");
      else set("error", "Syncing didn't work. Everything is saved in this browser. (" + (e.code || e.message) + ")");
    }).then(function () {
      busy = false;
      if (again) later();
    });
    return running;
  }
  function later() {
    clearTimeout(timer);
    timer = setTimeout(sync, WAIT);
  }

  function signInError(e) {
    if (/popup-closed|cancelled-popup/.test(e.code)) { set("ready"); return; }
    set("ready", /popup-blocked/.test(e.code) ? "Your browser blocked the sign-in window. Click the button once more, or allow pop-ups for this site." :
      /network/.test(e.code) ? "No connection. Try again later." : "Sign-in didn't work. (" + e.code + ")");
  }

  window.T2VSync = {
    state: state,
    load: load,
    sync: sync,
    /* Call it directly in a click handler, after load() has finished: otherwise browsers block the window. */
    signIn: function () {
      fresh = true;
      return A.signInWithPopup(auth, new A.GoogleAuthProvider()).catch(signInError);
    },
    /* After "choose": add this browser's data to the account, or drop it and use the account's. */
    choose: function (add) {
      if (add) core.forget(); else { core.wipe(); document.dispatchEvent(new Event("t2v-synced")); }
      state.status = "ready";
      return sync();
    },
    signOut: function (clear) {
      return (clear ? sync() : Promise.resolve()).then(function () {
        if (clear && (state.status !== "ok" || again)) {   /* the last changes aren't in the account yet: don't delete them */
          set(state.status, state.status === "ok" ? "The last changes are still being copied. Try again in a moment." :
            "You're still signed in and nothing was removed: your last changes aren't in your account yet. " + state.message);
          return;
        }
        return A.signOut(auth).then(function () {
          if (clear) { core.wipe(); document.dispatchEvent(new Event("t2v-synced")); }
        });
      });
    },
    /* Deletes the copy in the account and the account itself. What's in this browser stays. Call it directly in a click handler. */
    deleteAccount: function () {
      var u = auth.currentUser, removed = false;
      return (cfg.emulator ? Promise.resolve() : A.reauthenticateWithPopup(u, new A.GoogleAuthProvider())).then(function () {
        closing = true;   /* no new sync may put the copy back, and a running one must finish first */
        clearTimeout(timer);
        return running;
      }).then(function () { return F.deleteDoc(ref()); }).then(function () { removed = true; return A.deleteUser(u); }).then(function () {
        core.forget();
        set("ready", "Your account and its copy were deleted. What's in this browser stays here.");
      }).catch(function (e) {
        if (!removed && /popup-closed|cancelled-popup/.test(e.code)) { set("ok", "Nothing was deleted."); return; }
        set("error", removed ? "The copy in your account was deleted, but the account itself wasn't. Try again." : "Nothing was deleted. (" + (e.code || e.message) + ")");
      }).then(function () { closing = false; });
    }
  };
  if (cfg.emulator) window.T2VSync.testSignIn = function (name) {
    fresh = true;
    return A.signInWithCredential(auth, A.GoogleAuthProvider.credential(JSON.stringify({ sub: name, email: name + "@example.com", email_verified: true, name: name })));
  };

  /* Note the time of a change now, even while signed out or offline: "the later change wins" depends on it. */
  document.addEventListener("t2v-changed", function () {
    if (core.shadow().uid) core.scan(Date.now());
    if (state.user) later();
  });
  window.addEventListener("online", function () { if (state.user) sync(); else if (core.shadow().uid) load(); });
  document.addEventListener("visibilitychange", function () {
    if (!state.user) return;
    if (document.visibilityState === "visible" ? Date.now() - state.last > 60000 : state.status !== "ok" || timer) sync();
  });
  if (core.shadow().uid) load();   /* signed in here before */
  document.dispatchEvent(new Event("t2v-account"));
})();

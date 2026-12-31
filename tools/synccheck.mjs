// node tools/synccheck.mjs : tests syncing for real, with two separate browsers as two devices and
// Google's local Firebase emulators instead of the real service. Nothing leaves this computer except
// loading Google's library files. Needs Google Chrome, Java and a first download of the emulators.
// Ports used: 8080, 9099, 8766, 9381 to 9384. SHOTS=<folder> also saves screenshots of the account box. It stops everything it started.
import { spawn } from "child_process"; import http from "http"; import fs from "fs"; import os from "os"; import path from "path"; import net from "net";
import { fileURLToPath } from "url";
const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), ".."), CHROME = process.env.CHROME || "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome";
const TMP = fs.mkdtempSync(path.join(os.tmpdir(), "synccheck-")), SITE = "http://127.0.0.1:8766/guide/", P = "chapters/07-llm-as-judge.html";
const CONFIG = 'window.T2V_FIREBASE = { apiKey: "demo", authDomain: "demo-evalcraft.firebaseapp.com", projectId: "demo-evalcraft", appId: "demo", emulator: true };';
const sleep = ms => new Promise(r => setTimeout(r, ms));
let bad = 0, good = 0, switchedOn = true; const started = [];
const ok = (c, m, more = "") => { c ? good++ : bad++; console.log((c ? "ok   " : "FAIL ") + m + (c ? "" : "  " + more)); };
async function until(fn, ms = 15000) { const end = Date.now() + ms; let v; while (Date.now() < end) { v = await fn(); if (v) return v; await sleep(150); } return v; }
const portBusy = p => new Promise(r => { const s = net.connect(p, "127.0.0.1", () => { s.destroy(); r(true); }); s.on("error", () => r(false)); });

const TYPES = { ".html": "text/html", ".js": "text/javascript", ".css": "text/css", ".svg": "image/svg+xml", ".png": "image/png" };
const server = http.createServer((q, r) => {
  const f = path.join(ROOT, decodeURIComponent(new URL(q.url, SITE).pathname).replace("/guide/", ""));
  if (f.endsWith("sync-config.js")) { r.writeHead(200, { "content-type": "text/javascript" }); return r.end(switchedOn ? CONFIG : 'window.T2V_FIREBASE = { apiKey: "" };'); }
  if (!f.startsWith(ROOT) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) { r.writeHead(404); return r.end(); }
  r.writeHead(200, { "content-type": TYPES[path.extname(f)] || "text/plain" }); fs.createReadStream(f).pipe(r);
});

async function device(name, port) {
  const p = spawn(CHROME, ["--headless=new", "--user-data-dir=" + path.join(TMP, name), "--remote-debugging-port=" + port, "--window-size=1280,900", "about:blank"], { stdio: "ignore" });
  started.push(p);
  const t = await until(async () => { try { return (await (await fetch(`http://127.0.0.1:${port}/json`)).json()).find(x => x.type === "page"); } catch { return null; } });
  const ws = new WebSocket(t.webSocketDebuggerUrl); await new Promise(r => ws.onopen = r);
  let id = 0; const wait = {}, d = { errors: [] };
  ws.onmessage = m => { const x = JSON.parse(m.data); if (wait[x.id]) { wait[x.id](x.result || x); delete wait[x.id]; } if (x.method === "Runtime.exceptionThrown") d.errors.push(x.params.exceptionDetails.exception?.description || x.params.exceptionDetails.text); };
  d.send = (method, params = {}) => new Promise(r => { wait[++id] = r; ws.send(JSON.stringify({ id, method, params })); });
  await d.send("Runtime.enable"); await d.send("Network.enable");
  d.ev = async e => { const r = await d.send("Runtime.evaluate", { expression: e, returnByValue: true, awaitPromise: true }); if (r.exceptionDetails) throw new Error(name + ": " + (r.exceptionDetails.exception?.description || r.exceptionDetails.text)); return r.result.value; };
  d.go = async u => { await d.send("Page.navigate", { url: SITE + u }); await until(() => d.ev('document.readyState === "complete" && !!window.T2VSync').catch(() => false)); await sleep(200); };
  d.status = () => d.ev("T2VSync.state.status");
  d.synced = async () => { const s = await until(async () => /^(ok|error|offline|choose)$/.test(await d.status()) && await d.status()); return s; };
  d.push = async () => { await d.ev("T2VSync.sync()"); return d.synced(); };
  d.login = async who => { await d.ev("T2VSync.load()"); await d.ev(`T2VSync.testSignIn(${JSON.stringify(who)}).then(() => 1)`); return d.synced(); };
  d.offline = on => d.send("Network.emulateNetworkConditions", { offline: on, latency: 0, downloadThroughput: -1, uploadThroughput: -1 });
  d.mark = i => d.ev(`(async () => { const p = [...document.querySelectorAll("main.chapter > p")].filter(p => p.textContent.length > 120 && !p.querySelector("mark"))[${i}], r = document.createRange();
    r.selectNodeContents(p); getSelection().removeAllRanges(); getSelection().addRange(r); await new Promise(r => setTimeout(r, 500)); document.querySelector(".hl-pen").click(); document.querySelector(".hl-bar button").click(); })()`);
  d.marks = () => d.ev('new Set([...document.querySelectorAll("mark.hl")].map(m => m.dataset.hl)).size');
  d.store = k => d.ev(`JSON.parse(localStorage.getItem("${k}"))`);
  return d;
}


const rest = (who, method, docPath, body) => fetch("http://127.0.0.1:8080/v1/projects/demo-evalcraft/databases/(default)/documents/" + docPath, { method, headers: { ...(who ? { authorization: "Bearer " + who } : {}), "content-type": "application/json" }, body: body && JSON.stringify(body) });

try {
  for (const p of [8080, 9099, 8766, 9381, 9382, 9383, 9384]) if (await portBusy(p)) throw new Error("port " + p + " is in use; close the program that uses it first");
  await new Promise(r => server.listen(8766, "127.0.0.1", r));
  console.log("starting the Firebase emulators (the first time takes a few minutes)…");
  const emu = spawn("npx", ["--yes", "firebase-tools@13.35.1", "emulators:start", "--only", "auth,firestore", "--project", "demo-evalcraft", "--config", path.join(ROOT, "firebase/firebase.json")], { cwd: TMP, detached: true });
  started.push(emu); let log = ""; emu.stdout.on("data", x => log += x); emu.stderr.on("data", x => log += x);
  if (!await until(() => /All emulators ready/.test(log), 240000)) throw new Error("the emulators didn't start:\n" + log.slice(-1500));

  const a = await device("a", 9381), b = await device("b", 9382);
  await a.go(P); await b.go(P);
  ok(await a.ev('!performance.getEntriesByType("resource").some(r => /gstatic.com\\/firebasejs/.test(r.name))'), "signed out: nothing is loaded from Google's library");
  await a.mark(1);
  ok(await a.marks() === 1 && await a.status() === "out", "signed out: highlighting works as before");

  ok(await a.login("anna") === "ok", "sign-in on device A", await a.ev("T2VSync.state.message"));
  await b.mark(3); await b.ev('document.getElementById("done-toggle").click()');
  ok(await b.login("anna") === "ok", "sign-in on device B");
  ok(await b.marks() === 2, "B shows both highlights without a reload", String(await b.marks()));
  await a.push();
  ok(await a.marks() === 2 && await a.ev('document.getElementById("done-toggle").checked'), "A gets B's highlight and tick, on the open page");

  await a.ev('document.querySelector(".mcq-opt").click(); document.querySelector(".skim input[data-sec]").click()'); await a.push(); await b.push();
  ok(await b.ev('document.querySelector(".mcq-opt").disabled && document.querySelector(".skim input[data-sec]").checked'), "quiz answer and ticked topic appear on B");
  await b.ev('document.querySelectorAll(".mcq")[1].querySelector(".mcq-opt").click()'); await b.push();
  ok(Object.keys((await b.store("t2v-quiz"))["07"].answers).length === 2, "B's next answer doesn't undo the synced one");
  await b.ev('document.querySelector("[data-quiz-reset]").click()'); await b.push(); await a.push();
  ok(await a.ev('!document.querySelector(".mcq-opt").disabled && document.querySelector("[data-score]").textContent === "0"'), "quiz reset reaches A");

  await a.ev('document.querySelector("mark.hl").click(); [...document.querySelectorAll(".hl-pop button")].find(x => x.textContent === "Remove").click()');
  const uidA = await a.ev("T2VSync.state.user.uid");
  const removedInCloud = async () => { const doc = await (await rest("owner", "GET", "users/" + uidA)).json(); return Object.entries(JSON.parse(doc.fields.data.stringValue)).some(([k, x]) => k.startsWith("m:") && x.d === null); };
  ok(await until(removedInCloud, 9000), "a change is sent by itself after a few seconds");
  await b.push(); await a.push();
  ok(await b.marks() === 1 && await a.marks() === 1, "a removed highlight disappears on B and doesn't come back", await a.marks() + " " + await b.marks());

  await b.offline(true); await b.mark(4); await b.push();
  ok(await b.status() === "offline" && await b.marks() === 2, "offline: highlighting works and the state says offline", await b.status() + " " + await b.ev("T2VSync.state.message"));
  await a.mark(6); await a.push(); await b.offline(false); await b.push(); await a.push();
  ok(await a.marks() === 3 && await b.marks() === 3, "back online: both sides are joined", await a.marks() + " " + await b.marks());

  await b.go("index.html");
  ok(await b.synced() === "ok" && await b.ev('document.querySelector(\'[data-ch="07"]\').classList.contains("is-done")'), "still signed in on the next page; home page shows the progress");
  await b.go("highlights.html"); await b.synced();
  ok(await b.ev('document.querySelectorAll(".hl-card").length') === 3, "My highlights lists all three");

  await b.go(P); await b.synced(); await b.ev("T2VSync.signOut(false)"); await until(async () => await b.status() === "ready");
  ok(await b.marks() === 3, "signing out can keep the data in the browser");
  ok(await b.login("boris") === "choose" && await b.marks() === 3, "another person signs in: nothing is mixed before they choose");
  await b.ev("T2VSync.choose(false)"); await b.synced();
  ok(await b.marks() === 0 && await b.status() === "ok", "choosing the account's data empties the browser's");
  await a.push(); ok(await a.marks() === 3, "Anna's data is untouched");
  await b.mark(2); await b.push(); await b.ev("T2VSync.signOut(true)"); await sleep(300);
  ok(await b.marks() === 0 && await b.store("t2v-marks") === null, "signing out can clear the browser");
  await b.login("boris"); ok(await b.marks() === 1, "and the data comes back at the next sign-in");

  const token = d => d.ev(`new Promise((res, rej) => { const q = indexedDB.open("firebaseLocalStorageDb"); q.onerror = rej; q.onsuccess = () => { const g = q.result.transaction("firebaseLocalStorage").objectStore("firebaseLocalStorage").getAll(); g.onsuccess = () => res([g.result[0].value.uid, g.result[0].value.stsTokenManager.accessToken]); }; })`);
  const [ua, ta] = await token(a), [, tb] = await token(b), set = (data, v = 1) => ({ fields: { v: { integerValue: v }, data: { stringValue: data }, updated: { timestampValue: new Date().toISOString() } } });
  ok((await rest(ta, "GET", "users/" + ua)).status === 200, "rules: Anna can read her own document");
  ok((await rest(tb, "GET", "users/" + ua)).status === 403 && (await rest(null, "GET", "users/" + ua)).status === 403, "rules: Boris and strangers can't read it");
  ok((await rest(tb, "PATCH", "users/" + ua, set("{}"))).status === 403 && (await rest(tb, "DELETE", "users/" + ua)).status === 403, "rules: they can't change or delete it");
  ok((await rest(ta, "GET", "users")).status === 403, "rules: nobody can list all users");
  ok((await rest(ta, "PATCH", "users/" + ua, set("{}"))).status === 403 && (await rest(ta, "PATCH", "other/x", set("{}"))).status === 403, "rules: only documents of the expected form and place are accepted");

  const c = b; await c.ev("T2VSync.signOut(true)"); await c.go(P); await c.login("anna");
  await c.ev("T2VSync.deleteAccount()");
  ok(await c.marks() === 3 && await c.status() === "ready" && await c.ev("T2VCore.shadow().uid") === null, "delete account: the browser keeps its highlights", await c.status() + " " + await c.ev("T2VSync.state.message"));
  await a.push(); await until(async () => await a.status() === "ready", 5000);
  ok(await a.marks() === 3 && await a.status() === "ready" && (await rest("owner", "GET", "users/" + ua)).status === 404, "the other device doesn't put the deleted data back", await a.status() + " " + await a.ev("T2VSync.state.message") + " " + (await rest("owner", "GET", "users/" + ua)).status);
  /* ---------- the account button and box, used the way a reader uses them ---------- */
  const shots = process.env.SHOTS;
  const shot = async (d, name, width = 1280, dark = false) => {
    if (!shots) return;
    await d.send("Emulation.setDeviceMetricsOverride", { width, height: width < 500 ? 740 : 620, deviceScaleFactor: 1, mobile: width < 500 });
    await d.ev(`document.documentElement.setAttribute("data-theme", "${dark ? "dark" : "light"}"); window.dispatchEvent(new Event("resize"))`); await sleep(250);
    fs.writeFileSync(path.join(shots, name + ".png"), Buffer.from((await d.send("Page.captureScreenshot")).data, "base64"));
    await d.send("Emulation.clearDeviceMetricsOverride"); await d.ev('document.documentElement.removeAttribute("data-theme")');
  };
  const click = async (d, selector) => {   /* a real mouse click: browsers only open windows for these */
    const [x, y] = await d.ev(`(() => { const r = document.querySelector(${JSON.stringify(selector)}).getBoundingClientRect(); return [r.x + r.width / 2, r.y + r.height / 2]; })()`);
    for (const type of ["mousePressed", "mouseReleased"]) await d.send("Input.dispatchMouseEvent", { type, x, y, button: "left", clickCount: 1 });
    await sleep(120);
  };
  const boxOpen = d => d.ev('!document.querySelector(".acct-box").hidden');
  const boxText = d => d.ev('document.querySelector(".acct-box").innerText');
  const keys = d => d.ev('[...document.querySelectorAll(".acct-box button")].map(b => b.dataset.k + (b.disabled ? "-off" : "")).join()');
  const sideways = async (d, width) => { await d.send("Emulation.setDeviceMetricsOverride", { width, height: 740, deviceScaleFactor: 1, mobile: true }); await sleep(250); const n = await d.ev("document.documentElement.scrollWidth - document.documentElement.clientWidth"); await d.send("Emulation.clearDeviceMetricsOverride"); return n; };
  const press = (d, k) => click(d, `.acct-box [data-k="${k}"]`);

  const u = await device("c", 9383);
  await u.go(P);
  ok(await u.ev('!!document.querySelector(".hl-link + .acct-btn + #theme-toggle")'), "the button sits between Highlights and the theme button");
  ok(await u.ev('/in your account if you sign in/.test(document.querySelector(".done small").textContent)'), "the chapter's saving sentence mentions the account");
  ok(await sideways(u, 375) <= 0 && await sideways(u, 320) <= 0, "signed out: no sideways scrolling at 375 and 320 px", await sideways(u, 320));
  await u.ev('performance.clearResourceTimings()');
  await click(u, ".acct-btn");
  ok(await boxOpen(u) && await u.ev('!!document.querySelector(".acct-box a[href$=\\"privacy.html\\"]")'), "the box opens, with a link to the privacy page");
  await until(async () => await keys(u) === "google");
  ok(await keys(u) === "google", "the Google button is usable once the library is there", await keys(u));
  await shot(u, "out-light"); await shot(u, "out-dark", 1280, true); await shot(u, "out-phone", 375);
  await u.ev('document.dispatchEvent(new KeyboardEvent("keydown", { key: "Escape" }))');
  ok(!await boxOpen(u) && await u.ev('document.activeElement.classList.contains("acct-btn")'), "Escape closes it and focus returns to the button");
  await click(u, ".acct-btn"); await click(u, "main.chapter h1");
  ok(!await boxOpen(u), "a click outside closes it");

  /* The real Google window, played by the emulator. */
  await click(u, ".acct-btn");
  await u.ev(`window.__t = {}; const o = window.open; window.open = function (...a) { __t.open = performance.now(); return o.apply(this, a); };
    document.addEventListener("click", () => __t.click = performance.now(), true); 1`);
  await press(u, "google");
  const popup = await until(async () => (await (await fetch("http://127.0.0.1:9383/json")).json()).find(x => x.type === "page" && x.url.includes("emulator/auth/handler")), 8000);
  ok(!!popup, "clicking the button opens the sign-in window (not blocked)");
  const delay = await u.ev("Math.round(__t.open - __t.click)");
  ok(delay >= 0 && delay < 500, "the window opens straight after the click, long before browsers would block it", delay + " ms");
  console.log("     window opened " + delay + " ms after the click");
  if (popup) {
    const ws = new WebSocket(popup.webSocketDebuggerUrl); await new Promise(r => ws.onopen = r);
    let id = 0; const wait = {}; ws.onmessage = m => { const x = JSON.parse(m.data); wait[x.id]?.(x.result); };
    const run = e => new Promise(r => { wait[++id] = x => r(x?.result?.value); ws.send(JSON.stringify({ id, method: "Runtime.evaluate", params: { expression: e, returnByValue: true } })); });
    /* Click the button with these words until the next step shows: the page may not be listening yet. */
    const seen = words => `[...document.querySelectorAll("button")].find(x => x.offsetParent && x.textContent.toLowerCase().includes(${JSON.stringify(words)}))`;
    const step = (click, then) => until(async () => (await run(`!!${seen(then)}`)) || (await run(`(() => { ${seen(click)}?.click(); return false; })()`)), 10000);
    await step("add new account", "auto-generate");
    await until(async () => { if (await u.status() === "ok") return true; await run(`${seen("auto-generate")}?.click()`); await sleep(300); await run(`${seen("sign in with google")}?.click()`); await sleep(500); return false; }, 15000);
    ws.close();
  }
  ok(await until(async () => await u.status() === "ok"), "signing in through the window ends up to date", await u.status() + " " + await u.ev("T2VSync.state.message"));
  ok(await u.ev('document.querySelector(".acct-btn").classList.contains("is-in") && document.querySelector(".acct-btn").getAttribute("aria-label").startsWith("Account: ")'), "the button shows who is signed in");
  if (!await boxOpen(u)) await click(u, ".acct-btn");
  ok(await keys(u) === "now,out,del" && /Up to date/.test(await boxText(u)), "signed in: Sync now, Sign out, Delete", await keys(u));
  await shot(u, "in-light"); await shot(u, "in-dark", 1280, true); await shot(u, "in-phone", 375);
  ok(await sideways(u, 375) <= 0 && await sideways(u, 320) <= 0, "signed in: no sideways scrolling at 375 and 320 px");

  await u.mark(1); await u.push();
  await u.offline(true); await u.mark(3); await u.push();
  await click(u, ".acct-btn"); if (!await boxOpen(u)) await click(u, ".acct-btn");
  ok(await keys(u) === "retry,out" && await u.ev('!document.querySelector(".acct-dot").hidden'), "offline: Try again, and a dot on the button", await keys(u));
  await press(u, "out"); await press(u, "clear");
  await sleep(500); await until(async () => await u.status() !== "syncing", 40000);
  ok(await u.ev("!!T2VSync.state.user") && await u.marks() === 2 && /still signed in/.test(await boxText(u)), "offline, 'remove from this browser' keeps everything and says why", await boxText(u));
  await u.offline(false); await u.push();

  await press(u, "out"); await press(u, "keep");
  await until(async () => await u.status() === "ready");
  ok(await u.marks() === 2 && await keys(u) === "google", "signing out with Keep leaves the highlights", await keys(u));
  await click(u, "main.chapter h1");
  await u.ev('document.querySelector("mark.hl").click(); [...document.querySelectorAll(".hl-pop button")].find(x => x.textContent === "Remove").click()');
  ok(await u.ev("Object.entries(T2VCore.shadow().e).filter(([k, x]) => k.startsWith('m:') && x.d === null).length") === 1, "a removal while signed out gets its time at once");

  /* Another account on this browser. */
  await u.login("dora");
  if (!await boxOpen(u)) await click(u, ".acct-btn");
  ok(await u.status() === "choose" && await keys(u) === "add,remove,out", "another account: the box asks what to do", await keys(u));
  await shot(u, "choose-light"); await shot(u, "choose-dark", 1280, true); await shot(u, "choose-phone", 375);
  await press(u, "remove");
  ok(await keys(u) === "yes,back" && await u.marks() === 1, "removing asks for a second click", await keys(u));
  await press(u, "back"); await press(u, "add");
  ok(await until(async () => await u.status() === "ok") && await u.marks() === 1, "Add keeps the highlights and copies them to this account");

  await press(u, "del"); await shot(u, "delete-light");
  ok(await keys(u) === "delete,back", "delete shows what it will do first", await keys(u));
  await press(u, "delete");
  ok(await until(async () => await u.status() === "ready") && /were deleted/.test(await boxText(u)) && await u.marks() === 1, "delete through the box", await u.status() + " " + await boxText(u));

  await u.login("erik"); await until(async () => await u.status() === "choose" || await u.status() === "ok");
  if (await u.status() === "choose") await u.ev("T2VSync.choose(true)");
  await until(async () => await u.status() === "ok");
  const uidE = await u.ev("T2VSync.state.user.uid");
  const written = async () => (await (await rest("owner", "GET", "users/" + uidE)).json()).updateTime, before = await written();
  await u.ev("T2VCore.wipe(); T2VSync.sync()"); await sleep(1200);
  ok(await u.store("t2v-marks") === null && !!before && await written() === before, "a page whose browser was cleared by another tab neither refills it nor changes the account");

  await u.go("privacy.html"); await shot(u, "privacy", 1280); await shot(u, "privacy-phone", 375);
  ok(await sideways(u, 375) <= 0, "privacy page: no sideways scrolling at 375 px");
  await u.go("highlights.html"); await u.synced();
  ok(await u.ev('/in your account/.test(document.querySelector(".site-foot p").textContent) && !!document.querySelector(".site-foot a[href$=\\"privacy.html\\"]")'), "My highlights: footer mentions the account and links the privacy page");
  ok(!u.errors.length, "no script errors in the box tests", u.errors.join("\n"));
  /* The switch: with an empty apiKey the guide is as it was before. */
  switchedOn = false;
  const off = await device("d", 9384);
  await off.send("Page.navigate", { url: SITE + P }); await until(() => off.ev('document.readyState === "complete" && !!document.querySelector(".hl-link")').catch(() => false)); await sleep(1000);
  ok(await off.ev('!document.querySelector(".acct-btn") && !window.T2VSync && /this browser only/.test(document.querySelector(".done small").textContent) && !performance.getEntriesByType("resource").some(r => /gstatic.com\\/firebasejs/.test(r.name))') && !off.errors.length, "switched off: no button, no new words, nothing from Google", off.errors.join("\n"));
  const errs = [...a.errors, ...b.errors]; ok(!errs.length, "no script errors", errs.join("\n"));
} catch (e) { bad++; console.log("FAIL stopped: " + e.stack); }
for (const p of started.reverse()) { try { p.spawnfile === "npx" ? process.kill(-p.pid, "SIGINT") : p.kill(); } catch { /* already gone */ } }
server.close(); await sleep(4000); fs.rmSync(TMP, { recursive: true, force: true, maxRetries: 5, retryDelay: 300 });
console.log(bad ? bad + " failure(s)" : "all sync checks passed (" + good + ")"); process.exit(bad ? 1 : 0);

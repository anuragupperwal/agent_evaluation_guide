// node tools/synccheck.mjs : tests syncing for real, with two separate browsers as two devices and
// Google's local Firebase emulators instead of the real service. Nothing leaves this computer except
// loading Google's library files. Needs Google Chrome, Java and a first download of the emulators.
// Ports used: 8080, 9099, 8766, 9381, 9382. It stops everything it started.
import { spawn } from "child_process"; import http from "http"; import fs from "fs"; import os from "os"; import path from "path"; import net from "net";
import { fileURLToPath } from "url";
const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), ".."), CHROME = process.env.CHROME || "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome";
const TMP = fs.mkdtempSync(path.join(os.tmpdir(), "synccheck-")), SITE = "http://127.0.0.1:8766/guide/", P = "chapters/07-llm-as-judge.html";
const CONFIG = 'window.T2V_FIREBASE = { apiKey: "demo", authDomain: "demo-evalcraft.firebaseapp.com", projectId: "demo-evalcraft", appId: "demo", emulator: true };';
const sleep = ms => new Promise(r => setTimeout(r, ms));
let bad = 0, good = 0; const started = [];
const ok = (c, m, more = "") => { c ? good++ : bad++; console.log((c ? "ok   " : "FAIL ") + m + (c ? "" : "  " + more)); };
async function until(fn, ms = 15000) { const end = Date.now() + ms; let v; while (Date.now() < end) { v = await fn(); if (v) return v; await sleep(150); } return v; }
const portBusy = p => new Promise(r => { const s = net.connect(p, "127.0.0.1", () => { s.destroy(); r(true); }); s.on("error", () => r(false)); });

const TYPES = { ".html": "text/html", ".js": "text/javascript", ".css": "text/css", ".svg": "image/svg+xml", ".png": "image/png" };
const server = http.createServer((q, r) => {
  const f = path.join(ROOT, decodeURIComponent(new URL(q.url, SITE).pathname).replace("/guide/", ""));
  if (f.endsWith("sync-config.js")) { r.writeHead(200, { "content-type": "text/javascript" }); return r.end(CONFIG); }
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
  for (const p of [8080, 9099, 8766, 9381, 9382]) if (await portBusy(p)) throw new Error("port " + p + " is in use; close the program that uses it first");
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
  ok(await until(async () => await a.status() === "ok" && await a.ev("Object.values(T2VCore.shadow().e).some(x => x.d === null)"), 8000), "a change is sent by itself after a few seconds");
  await b.push(); await a.push();
  ok(await b.marks() === 1 && await a.marks() === 1, "a removed highlight disappears on B and doesn't come back");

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
  const errs = [...a.errors, ...b.errors]; ok(!errs.length, "no script errors", errs.join("\n"));
} catch (e) { bad++; console.log("FAIL stopped: " + e.stack); }
for (const p of started.reverse()) { try { p.spawnfile === "npx" ? process.kill(-p.pid, "SIGINT") : p.kill(); } catch { /* already gone */ } }
server.close(); await sleep(4000); fs.rmSync(TMP, { recursive: true, force: true, maxRetries: 5, retryDelay: 300 });
console.log(bad ? bad + " failure(s)" : "all sync checks passed (" + good + ")"); process.exit(bad ? 1 : 0);

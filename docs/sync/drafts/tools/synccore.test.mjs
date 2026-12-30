// node tools/synccore.test.mjs : tests assets/sync-core.js with pretend devices and a pretend cloud.
import fs from "fs"; import vm from "vm"; import assert from "assert/strict";
const src = fs.readFileSync(new URL(process.env.CORE || "../assets/sync-core.js", import.meta.url), "utf8");
let clock = 1000, cloud = null, passed = 0;
class Device {
  constructor(uid = "u1") {
    this.uid = uid; this.map = new Map(); this.full = false;
    const d = this;
    this.w = { TextEncoder, localStorage: { getItem: k => d.map.has(k) ? d.map.get(k) : null, removeItem: k => d.map.delete(k),
      setItem: (k, v) => { if (d.full && k === d.full) throw new Error("quota"); d.map.set(k, String(v)); } } };
    this.w.window = this.w; vm.runInNewContext(src, this.w); this.c = this.w.T2VCore;
  }
  get(k) { return JSON.parse(this.map.get(k) ?? "null"); }
  put(k, v) { this.map.set(k, JSON.stringify(v)); clock += 10; this.c.scan(clock); }
  sync(during) {                                  // the same steps as sync() in assets/sync.js
    this.c.scan(clock += 10);
    const mine = this.c.shadow().e, theirs = cloud ? this.c.unpack({ v: 1, data: cloud }) : {}, m = this.c.merge(mine, theirs);
    if (!cloud || !this.c.equal(m, theirs)) cloud = this.c.pack(m);
    if (during) during();
    this.c.scan(clock += 10);
    return this.c.apply(this.c.merge(this.c.shadow().e, m), this.uid);
  }
  marks() { const m = this.get("t2v-marks"); return m ? Object.values(m.ch).flatMap(c => c.items) : []; }
  setMarks(items) { this.put("t2v-marks", { v: 1, ch: items.length ? { "07": { file: "07-x.html", title: "X", items } } : {} }); }
}
const mark = (id, over = {}) => ({ id, q: "text " + id, pre: "a", post: "b", pos: 1, sec: "s", st: "S", c: "important", note: "", t: clock, u: clock, lost: false, ...over });
const ids = d => d.marks().map(h => h.id).sort().join();
function test(name, fn) { cloud = null; try { fn(); passed++; console.log("ok   " + name); } catch (e) { console.log("FAIL " + name + "\n" + e.stack); process.exitCode = 1; } }

test("everything reaches a second device", () => {
  const a = new Device(), b = new Device();
  a.setMarks([mark("aaaa")]); a.put("t2v-done", ["01"]); a.put("t2v-know", { "07": ["big-idea"] });
  a.put("t2v-quiz", { "07": { answers: { 1: { pick: 2, ok: true } }, total: 10 } });
  a.sync(); assert.equal(b.sync(), true);
  for (const k of ["t2v-marks", "t2v-done", "t2v-know", "t2v-quiz"]) assert.deepEqual(b.get(k), a.get(k), k);
  assert.equal(b.sync(), false, "second sync changes nothing");
});
test("first sign-in joins what both devices had", () => {
  const a = new Device(), b = new Device();
  a.setMarks([mark("aaaa")]); b.setMarks([mark("bbbb")]); a.put("t2v-done", ["01"]); b.put("t2v-done", ["02"]);
  a.sync(); b.sync(); a.sync();
  assert.equal(ids(a), "aaaa,bbbb"); assert.equal(ids(b), "aaaa,bbbb"); assert.deepEqual(a.get("t2v-done"), ["01", "02"]);
});
test("a removed highlight stays removed", () => {
  const a = new Device(), b = new Device();
  a.setMarks([mark("aaaa"), mark("bbbb")]); a.sync(); b.sync();
  a.setMarks([a.marks()[0]]); a.sync(); b.sync(); a.sync();
  assert.equal(ids(b), "aaaa"); assert.equal(ids(a), "aaaa");
});
test("undoing a removal wins over the removal", () => {
  const a = new Device(), b = new Device(), m = mark("aaaa");
  a.setMarks([m]); a.sync(); b.sync(); a.setMarks([]); a.sync(); a.setMarks([m]); a.sync(); b.sync();
  assert.equal(ids(b), "aaaa");
});
test("the later edit wins, whoever syncs first", () => {
  for (const order of ["ab", "ba"]) {
    cloud = null; const a = new Device(), b = new Device();
    a.setMarks([mark("aaaa")]); a.sync(); b.sync();
    a.setMarks([{ ...a.marks()[0], note: "old", u: clock }]); b.setMarks([{ ...b.marks()[0], note: "new", u: clock }]);
    for (const x of order) (x === "a" ? a : b).sync(); a.sync(); b.sync();
    assert.equal(a.marks()[0].note, "new"); assert.equal(b.marks()[0].note, "new");
  }
});
test("fields that guide.js refreshes by itself aren't changes", () => {
  const a = new Device(); a.setMarks([mark("aaaa")]); a.sync(); const before = cloud;
  a.setMarks([{ ...a.marks()[0], pos: 999, st: "New heading" }]); a.sync();
  assert.equal(cloud, before); assert.equal(a.marks()[0].pos, 999);
});
test("unticking and quiz reset reach the other device", () => {
  const a = new Device(), b = new Device();
  a.put("t2v-done", ["01", "02"]); a.put("t2v-know", { "07": ["x", "y"] }); a.put("t2v-quiz", { "07": { answers: { 1: { pick: 0, ok: false } }, total: 9 } });
  a.sync(); b.sync();
  b.put("t2v-done", ["02"]); b.put("t2v-know", { "07": ["y"] }); b.put("t2v-quiz", { "07": { answers: {}, total: 9 } }); b.sync(); a.sync();
  assert.deepEqual(a.get("t2v-done"), ["02"]); assert.deepEqual(a.get("t2v-know"), { "07": ["y"] }); assert.deepEqual(a.get("t2v-quiz")["07"].answers, {});
});
test("at first sign-in the account's quiz answer beats an undated local one", () => {
  const a = new Device(), b = new Device();
  a.put("t2v-done", []); a.sync(); a.put("t2v-quiz", { "07": { answers: { 1: { pick: 1, ok: true } }, total: 9 } }); a.sync();
  b.put("t2v-quiz", { "07": { answers: { 1: { pick: 3, ok: false } }, total: 9 } }); b.sync();
  assert.equal(b.get("t2v-quiz")["07"].answers[1].pick, 1);
});
test("a missing or damaged store never deletes anything", () => {
  const a = new Device(); a.setMarks([mark("aaaa")]); a.put("t2v-done", ["01"]); a.sync();
  a.map.set("t2v-marks", "{broken"); a.map.delete("t2v-done"); a.sync();
  assert.equal(ids(a), "aaaa"); assert.deepEqual(a.get("t2v-done"), ["01"]);
});
test("a full disk never deletes anything", () => {
  const a = new Device(), b = new Device(); a.setMarks([mark("aaaa")]); a.sync(); b.put("t2v-marks", { v: 1, ch: {} });
  b.full = "t2v-marks"; assert.throws(() => b.sync()); b.full = false; b.sync(); a.sync();
  assert.equal(ids(a), "aaaa"); assert.equal(ids(b), "aaaa");
});
test("a change made while the network is busy is kept", () => {
  const a = new Device(), b = new Device(); a.setMarks([mark("aaaa")]);
  a.sync(() => a.setMarks([...a.marks(), mark("bbbb")])); assert.equal(ids(a), "aaaa,bbbb"); a.sync(); b.sync(); assert.equal(ids(b), "aaaa,bbbb");
});
test("the same sentence marked on two devices is kept once, with its note", () => {
  const a = new Device(), b = new Device(), t = { q: "same", pre: "p", post: "q" };
  a.setMarks([mark("aaaa", { ...t, note: "mine" })]); b.setMarks([mark("bbbb", t)]); a.sync(); b.sync(); a.sync(); b.sync();
  assert.equal(ids(a), "aaaa"); assert.equal(ids(b), "aaaa");
});
test("two different notes on the same sentence are both kept", () => {
  const a = new Device(), b = new Device(), t = { q: "same", pre: "p", post: "q" };
  a.setMarks([mark("aaaa", { ...t, note: "one" })]); b.setMarks([mark("bbbb", { ...t, note: "two" })]); a.sync(); b.sync(); a.sync();
  assert.equal(ids(a), "aaaa,bbbb");
});
test("a cloud document that can't be read is never overwritten", () => {
  const a = new Device(); a.setMarks([mark("aaaa")]); cloud = "{broken"; assert.throws(() => a.sync(), { code: "damaged" }); assert.equal(cloud, "{broken");
  assert.throws(() => a.c.unpack({ v: 2, data: "{}" }), { code: "newer-version" });
});
test("too much data is refused", () => { const a = new Device(); assert.throws(() => a.c.pack({ x: "é".repeat(450001) }), { code: "too-big" }); });
test("three devices, 300 random rounds, all end up equal", () => {
  let seed = 7; const rnd = n => (seed = seed * 16807 % 2147483647) % n, ds = [new Device(), new Device(), new Device()];
  for (let i = 0; i < 300; i++) {
    const d = ds[rnd(3)], items = d.marks(), done = new Set(d.get("t2v-done") || []), n = "0" + (1 + rnd(9));
    const act = rnd(7);
    if (act === 0 || act > 4) d.setMarks([...items, mark("id" + String(i).padStart(4, "0"))]);
    if (act === 1 && items.length) d.setMarks(items.filter((_, k) => k !== rnd(items.length)));
    if (act === 2 && items.length) { const k = rnd(items.length); d.setMarks(items.map((h, j) => j === k ? { ...h, note: "n" + i, u: clock } : h)); }
    if (act === 3) { done.has(n) ? done.delete(n) : done.add(n); d.put("t2v-done", [...done]); }
    if (act === 4) d.sync();
  }
  for (let r = 0; r < 2; r++) ds.forEach(d => d.sync());
  const view = d => JSON.stringify([d.marks().map(h => [h.id, h.note]).sort(), d.get("t2v-done")]);
  assert.equal(view(ds[0]), view(ds[1])); assert.equal(view(ds[1]), view(ds[2])); assert.ok(ds[0].marks().length > 3);
});
console.log(passed + " passed");

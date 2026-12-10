import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import vm from "node:vm";

// static/js/dynamic.js runs on the servers page against a stand-in document, with a clock the test moves by hand
const source = readFileSync(process.env.DYNAMIC_JS || new URL("../static/js/dynamic.js", import.meta.url), "utf8");

function page() {
  let now = 0, seq = 0;
  const timers = new Map();
  const node = (extra = {}) => ({
    dataset: {}, style: { setProperty() {}, removeProperty() {} }, children: [], hidden: false, value: "",
    classList: { add() {}, remove() {}, toggle() {}, contains: () => false },
    addEventListener() {}, setAttribute() {}, replaceChildren() {}, append() {},
    querySelector: () => node(), querySelectorAll: () => [], contains: () => false,
    getBoundingClientRect: () => ({ top: 0 }),
    ...extra,
  });
  const card = node({ dataset: { invite: "abc" } });
  const seen = [];
  const document = node({
    hidden: false,
    body: node({ dataset: { base: "/" } }),
    createElement: () => node(),
    querySelector: (s) => (s === "main" ? node({ dataset: { page: "servers" } }) : node()),
    querySelectorAll: (s) => (s === ".srv[data-invite]" ? [card] : []),
    addEventListener: (type, fn) => { if (type === "visibilitychange") seen.push(fn); },
  });
  const answers = [];
  const calls = [];
  const fetch = (url) => {
    calls.push(now);
    const { after, status, body } = answers.shift();
    return new Promise((done) => {
      set(() => done({ ok: status === 200, status, headers: { get: () => null }, json: async () => body }), after);
    });
  };
  const set = (fn, ms) => { const id = ++seq; timers.set(id, { at: now + Math.max(0, ms || 0), fn }); return id; };
  class Clock extends Date { static now() { return now; } }
  const ctx = vm.createContext({
    window: { OMSI: { PLATFORMS: [], SERVERS: [] } }, document, fetch, AbortController, Promise,
    Date: Clock, setTimeout: set, clearTimeout: (id) => timers.delete(id),
    matchMedia: () => ({ matches: true }), localStorage: { getItem: () => null, setItem() {} }, sessionStorage: { getItem: () => null, setItem() {} },
  });
  const settle = () => new Promise((r) => setImmediate(r));
  // the clock moves on to t, running every timer that falls due on the way
  const to = async (t) => {
    for (;;) {
      await settle();
      const due = [...timers].filter(([, x]) => x.at <= t).sort((a, b) => a[1].at - b[1].at)[0];
      if (!due) break;
      timers.delete(due[0]);
      now = due[1].at;
      due[1].fn();
    }
    now = t;
    await settle();
  };
  const show = async (hidden) => { document.hidden = hidden; for (const fn of seen) fn(); await settle(); };
  return { answers, calls, to, show, run: () => vm.runInContext(source, ctx) };
}

test("a Discord 429 that comes late is waited out from when it came, by the timer and on return to the tab", async () => {
  const p = page();
  p.answers.push({ after: 10000, status: 429, body: { retry_after: 300 } }, { after: 100, status: 200, body: {} });
  p.run();
  assert.deepEqual(p.calls, [0]);
  await p.to(305000); // 300 s after the round began, 295 s after Discord asked for 300
  await p.show(true);
  await p.show(false);
  assert.deepEqual(p.calls, [0], "back on the tab before the deadline");
  await p.show(true);
  await p.to(312000); // the round fell due at 310 s, with the tab hidden
  assert.deepEqual(p.calls, [0], "a hidden tab asks nothing");
  await p.show(false);
  assert.deepEqual(p.calls, [0, 312000]);
});

test("without a rate limit, coming back after 30 s refreshes and the timer keeps a minute", async () => {
  const p = page();
  p.answers.push({ after: 100, status: 200, body: {} }, { after: 100, status: 200, body: {} }, { after: 100, status: 200, body: {} });
  p.run();
  await p.to(20000);
  await p.show(true);
  await p.show(false);
  assert.deepEqual(p.calls, [0], "20 s away is not enough");
  await p.to(31000);
  await p.show(true);
  await p.show(false);
  assert.deepEqual(p.calls, [0, 31000]);
  await p.to(91100);
  assert.deepEqual(p.calls, [0, 31000, 91100]);
});

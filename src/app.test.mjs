import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import vm from "node:vm";

const code = fs.readFileSync(new URL("../static/js/app.js", import.meta.url), "utf8");
function sentTo(userAgent, maxTouchPoints = 0) {
  let to = null;
  vm.runInNewContext(code, {
    document: { currentScript: { dataset: { ios: "ios", android: "android" } } },
    navigator: { userAgent, maxTouchPoints },
    location: { replace: (url) => { to = url; } },
  });
  return to;
}
const MAC = "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.0 Safari/605.1.15";

test("iPhones and iPads go to the App Store", () => {
  assert.equal(sentTo("Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) AppleWebKit/605.1.15", 5), "ios");
  assert.equal(sentTo(MAC, 5), "ios");
});

test("Android goes to its own link", () => {
  assert.equal(sentTo("Mozilla/5.0 (Linux; Android 10; K) AppleWebKit/537.36 Chrome/140.0.0.0 Mobile Safari/537.36", 5), "android");
});

test("computers are asked", () => {
  assert.equal(sentTo(MAC), null);
  assert.equal(sentTo("Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 Chrome/140.0.0.0 Safari/537.36", 10), null);
  assert.equal(sentTo("Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 Chrome/140.0.0.0 Safari/537.36", 10), null);
});

import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { manualPage, manualSearchEntries, MANUAL_URL } from "./manual.mjs";

const source = readFileSync(new URL("../manual/en.html", import.meta.url), "utf8");

test("complete manual preserves chapters, options, and valid contents links", () => {
  assert.equal([...source.matchAll(/class="chap-num"/g)].length, 37);
  assert.equal([...source.matchAll(/class="opt"/g)].length, 273);
  const ids = [...source.matchAll(/\sid="([^"]+)"/g)].map(m => m[1]);
  assert.equal(ids.length, new Set(ids).size);
  const links = [...source.matchAll(/href="#([^"]+)"/g)].map(m => m[1]);
  assert.equal(links.length, 55);
  for (const id of links) assert.ok(ids.includes(id), id);
  assert.doesNotMatch(source, /<(?:script|iframe|object|embed|style|link|form)\b|\son\w+=|\sstyle=/i);
});

test("manual uses site shell and search entries resolve to rendered anchors", () => {
  const html = manualPage(source, { v: "test" });
  assert.match(html, /<h1>openOMSI Complete Manual<\/h1>/);
  assert.match(html, /assets\/css\/manual\.css\?v=test/);
  const entries = manualSearchEntries(source);
  assert.equal(entries.length, 55 + 273);
  for (const entry of entries) {
    assert.ok(entry[0].startsWith(MANUAL_URL + "#"));
    assert.ok(html.includes('id="' + entry[0].split("#")[1] + '"'), entry[0]);
  }
});

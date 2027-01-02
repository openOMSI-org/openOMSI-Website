import { test } from "node:test";
import assert from "node:assert/strict";
import { createMarkdown } from "./md.mjs";

const fence = (word) => createMarkdown().render("```" + word + "\nlet a = 1;\n```\n", { doc: null });

test("a code block's language is a plain word", () => {
  assert.match(fence("js"), /<figcaption>JavaScript<\/figcaption>.*class="hljs language-javascript"/);
  assert.match(fence("c++"), /<figcaption>c\+\+<\/figcaption>.*class="hljs language-c\+\+"/);
  for (const word of ['x"><u/id="a">', "a<b>", "x'y"]) {
    const tags = [...fence(word).matchAll(/<\/?([a-z]+)/g)].map((m) => m[1]);
    assert.deepEqual([...new Set(tags)].filter((t) => !["figure", "figcaption", "pre", "code"].includes(t)), [], word);
  }
});

test("a code block may be labelled with any word", () => {
  for (const word of ["constructor", "__proto__", "tostring"]) assert.match(fence(word), /let a = 1;/, word);
});

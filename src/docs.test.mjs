import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import test from "node:test";
import { REPO } from "./config.mjs";
import { loadDocs } from "./docs.mjs";

test("a document that is not listed is not published, and links to it go to GitHub", (t) => {
  t.mock.method(console, "warn", () => {});
  const docsDir = fs.mkdtempSync(path.join(os.tmpdir(), "docs-"));
  t.after(() => fs.rmSync(docsDir, { recursive: true }));
  fs.writeFileSync(path.join(docsDir, "DRIVING.md"), "# Driving\n\nSee [the note](WORK_NOTE.md).\n");
  fs.writeFileSync(path.join(docsDir, "WORK_NOTE.md"), "# Note\n");
  const { docs } = loadDocs({ docsDir });
  assert.deepEqual(docs.map((d) => d.file), ["DRIVING"]);
  assert.ok(docs[0].pages[0].html.includes(`https://github.com/${REPO}/`));
  assert.ok(docs[0].pages[0].html.includes("WORK_NOTE.md"));
});

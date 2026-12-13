import { test } from "node:test";
import assert from "node:assert/strict";
import { asset, latestStable, newer } from "./releases.mjs";

const file = (name) => ({ name, size: 1, browser_download_url: `https://x/${name}` });
const gh = {
  latest: "v0.3.60.1",
  releases: [
    { tag_name: "v0.3.60.1", prerelease: false, assets: [file("openOMSI-0.3.60.1-android-arm64.apk")] },
    { tag_name: "v0.3.60", prerelease: false, assets: [file("openOMSI-0.3.60-windows-x64-setup.exe"), file("openOMSI-0.3.60-android-arm64.apk")] },
    { tag_name: "v0.3.59", prerelease: true, assets: [] },
  ],
};

test("a fourth number counts", () => {
  assert.ok(newer("v0.3.60.1", "v0.3.60"));
  assert.ok(!newer("v0.3.60", "v0.3.60.1"));
  assert.ok(newer("v0.3.61", "v0.3.60.1"));
});

test("an Android-only hotfix keeps the other systems on the stable before it", () => {
  const rel = latestStable(gh);
  assert.equal(asset(rel, { key: "android-arm64", ext: "apk" }, gh).main.name, "openOMSI-0.3.60.1-android-arm64.apk");
  assert.equal(asset(rel, { key: "windows-x64", setup: "-setup.exe" }, gh).main.name, "openOMSI-0.3.60-windows-x64-setup.exe");
  assert.equal(asset(rel, { key: "linux-x64" }, gh).main, undefined);
});

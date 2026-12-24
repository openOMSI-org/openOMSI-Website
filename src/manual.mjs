// The complete manual is a versioned, English HTML fragment, not a separate themed site.
import { pageShell, u } from "./layout.mjs";

export const MANUAL_URL = "/docs/manual/";
const title = "Complete manual";

const plain = (html) => html.replace(/<[^>]+>/g, " ").replace(/&(?:amp|lt|gt|quot|apos|nbsp|#39);/g,
  (entity) => ({ "&amp;": "&", "&lt;": "<", "&gt;": ">", "&quot;": '"', "&apos;": "'", "&#39;": "'", "&nbsp;": " " })[entity])
  .replace(/\s+/g, " ").trim();

function prepare(source) {
  let number = 0;
  return source.replace(/<div class="opt">/g, () => '<div class="opt" id="manual-option-' + (++number) + '">');
}

export function manualPage(source, ctx) {
  const content = prepare(source);
  const toc = content.match(/<section class="tocpage">([\s\S]*?)<\/section>/);
  if (!toc) throw new Error("Manual has no contents section");
  const text = content.replace(toc[0], "")
    .replace(/class="tw"/g, 'class="tw table-wrap"')
    .replace(/(<table class="kv">[\s\S]*?<\/table>)/, '<div class="table-wrap">$1</div>');
  const body = `<main id="main" class="wrap page manual-page">
    <div class="crumbs"><a href="${u("docs/")}">Docs</a> <i>/</i> <span>Complete manual</span></div>
    <header class="doc-head manual-head">
      <p class="manual-meta">Official material · English · Edition of December 24, 2026</p>
      <h1>openOMSI Complete Manual</h1>
      <p class="lead">Use, administration and development</p>
      <p>Installation, driving, multiplayer, server, mods and troubleshooting, with a quick guide for players and content creators and a dictionary of every game option.</p>
      <p class="manual-version">Stable 0.3.62 · Betas 0.3.63 and 0.3.64</p>
    </header>
    <div class="manual-layout">
      <aside class="manual-toc" id="manual-contents" aria-label="Manual navigation">${toc[1]}</aside>
      <article class="doc-body manual-body">${text}
        <p><a href="#manual-contents">Back to contents</a> · <a href="${u("docs/")}">All documentation</a></p>
      </article>
    </div>
  </main>`;
  return pageShell({ title, description: "The complete English openOMSI manual: installation, driving, multiplayer, modding, dedicated servers, troubleshooting and every game option.",
    path: MANUAL_URL, body, assetVersion: ctx.v,
    head: `<link rel="stylesheet" href="${u("assets/css/manual.css")}?v=${ctx.v}">\n` });
}

// Use the site's existing search index format. Options link directly to their cards.
export function manualSearchEntries(source) {
  const content = prepare(source);
  const entries = [];
  for (const m of content.matchAll(/<a class="te l\d" href="#([^"]+)"><span class="tt">([\s\S]*?)<\/span><\/a>/g)) {
    const [, id, label] = m;
    const start = content.indexOf('id="' + id + '"');
    const section = start === -1 ? "" : content.slice(start, start + 2200);
    entries.push([MANUAL_URL + "#" + id, title, "", plain(label), plain(section).slice(0, 1000)]);
  }
  for (const m of content.matchAll(/<div class="opt" id="([^"]+)">([\s\S]*?)(?=<div class="opt" id="|<h4 class="sec"|<div class="tabhead|<div class="chap-head|$)/g)) {
    const [, id, card] = m;
    const name = card.match(/<span class="n1">([\s\S]*?)<\/span>/);
    const desc = card.match(/<p class="odesc">([\s\S]*?)<\/p>/);
    const key = card.match(/<span class="okey">([\s\S]*?)<\/span>/);
    if (name) entries.push([MANUAL_URL + "#" + id, title, "Options dictionary", plain(name[1]), plain((desc?.[1] || "") + " " + (key?.[1] || "")).slice(0, 1000)]);
  }
  return entries;
}

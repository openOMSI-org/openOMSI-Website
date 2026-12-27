<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="https://raw.githubusercontent.com/openOMSI-org/openOMSI/main/assets/logos/openomsi-wordmark-light.svg">
    <img alt="openOMSI" src="https://raw.githubusercontent.com/openOMSI-org/openOMSI/main/assets/logos/openomsi-wordmark-dark.svg" width="420">
  </picture>
</p>

<p align="center">
  <a href="https://openomsi.org/"><img alt="Website" src="https://img.shields.io/badge/openomsi.org-online-f47f30?style=for-the-badge"></a>
  <a href="https://github.com/openOMSI-org/openOMSI-Website/actions/workflows/pages.yml"><img alt="Deploy" src="https://img.shields.io/github/actions/workflow/status/openOMSI-org/openOMSI-Website/pages.yml?branch=main&style=for-the-badge&label=deploy"></a>
  <a href="https://discord.gg/openomsi"><img alt="Discord" src="https://img.shields.io/badge/discord-join%20us-5865F2?style=for-the-badge&logo=discord&logoColor=white"></a>
  <a href="LICENSE"><img alt="License" src="https://img.shields.io/github/license/openOMSI-org/openOMSI-Website?style=for-the-badge"></a>
</p>

# The openOMSI website

The source of [openomsi.org](https://openomsi.org/): the home page, downloads, release notes,
issues, the server list and the documentation of [openOMSI](https://github.com/openOMSI-org/openOMSI),
the from-scratch recreation of the bus simulator OMSI 2.

## How it is built

openomsi.org is a static site built from this repository and from the [`docs/`](https://github.com/openOMSI-org/openOMSI/tree/main/docs)
of the game repository, which stays the home of the documentation. There is no
framework and no bundler: `build.mjs` is one Node script (Node 20 or newer) that writes plain HTML,
CSS and a few small scripts into `dist/`. Every page works without JavaScript; scripts only add
search, filters for long tables, copy buttons and the live parts (latest release, downloads,
release notes, issues, the players counter).

```bash
git clone --depth 1 https://github.com/openOMSI-org/openOMSI.git openOMSI   # docs/ and assets/
npm ci
node build.mjs            # writes dist/; --check fails on a broken internal link
python3 -m http.server -d dist 4173
```

`OPENOMSI_REPO=/path/to/openOMSI` points the build at another checkout of the game repository.

## Deployment

`.github/workflows/pages.yml` runs the same build and publishes `dist/` to GitHub Pages. It runs on
a push here, daily, and when the game repository asks for it (a `repository_dispatch` sent on a
release or a change to `docs/`).

## Pull request validation

`Website CI / Website checks` installs locked dependencies with `npm ci`, runs `npm test`, and builds the site with `node build.mjs --check` against the game repository's current documentation and artwork. Every successful PR build uploads a static preview artifact for 14 days. Download it from the Actions run, unzip it and serve the extracted site root with `python3 -m http.server 4173`.

PR validation uses read-only repository permissions, does not use deployment credentials, and never publishes to the production GitHub Pages site. Hosted per-PR previews require a separate preview hosting integration.

## Where things are

| Path | What |
| --- | --- |
| `src/config.mjs` | the documentation menu (groups, titles, one-line summaries), the downloads, project links |
| `src/md.mjs` | Markdown to HTML: callouts, typed table columns, code highlighting, heading ids |
| `src/docs.mjs` | reads `docs/*.md`, cuts long documents into chapters, resolves links between documents |
| `src/pages.mjs`, `src/layout.mjs` | the page templates (plain template strings) |
| `static/css/site.css` | the whole style sheet; the palette is the launcher's (`launcher/ui/styles.css`) |
| `static/js/` | `theme.js` (before first paint), `site.js` (search, copy, filters), `dynamic.js` (GitHub data) |
| `static/google-play-version.txt` | the version players can get on Google Play, read by the Play build of the game at its start; `0` until there is one. Change it only once that version is online for everyone: it also makes [openomsi.org/app](https://openomsi.org/app) send Android phones to Google Play instead of the APK |
| `privacy/index.html` | the text of the privacy policy, put into the site's frame |
| `manual/en.html` | the versioned English complete manual, rendered by `src/manual.mjs` at `/docs/manual/` |

## Writing documentation

The documentation is not in this repository: edit it in
[openOMSI/docs](https://github.com/openOMSI-org/openOMSI/tree/main/docs). A document is `docs/NAME.md` in the game repository. A new one must be listed in `src/config.mjs` to be
published. The build names the files that are not listed; they stay on GitHub, and links to them go there.

* A document longer than about 26 KB is published as one page per `##` chapter; a chapter longer
  than 28 KB with at least three `###` sections is cut once more. Headings keep their GitHub ids, so
  `FILE.md#heading` links work wherever the heading ends up. Write `[text](OTHER.md#heading)`.
* `> **Note:** ...`, `> **Warning:** ...`, `> [!NOTE]` and the like become callouts (note, important,
  warning, caution, tip, experimental, legacy, deprecated ...).
* In a table, a column headed *Key* or *Keys* shows its code as keys; *Type*, *Kind*, *Read*, *Since*,
  *Status* and the like as small tags. A table of twelve rows or more gets a filter field.
* A code block without a language is guessed: `[keyword]` lines are an OMSI file, shell prompts a
  shell, box-drawing characters a diagram. Name the language when the guess is wrong.

Old addresses (`https://openomsi.org/#/docs/USER_GUIDE`) are sent to their new pages by
`assets/js/legacy.js`, which the build writes from the document list.

A renamed or merged document keeps its old address: `MOVED_DOCS` and `MOVED_PAGES` in `src/config.mjs` write a redirect page for it.

The complete manual is a separate versioned reference in `manual/en.html`. Keep its HTML content separate from the site theme; update the edition metadata in `src/manual.mjs` when replacing it. Other languages can be added as separate content files later.

## Releases and issues

The Home, Download, Releases and Issues pages are written complete when the site is built
(`src/github.mjs` reads releases and the 200 newest issues, `src/releases.mjs` turns them into HTML):
nothing is fetched or drawn when a page opens. `theme.js` marks the visitor's system on `<html>`
before the first paint, and the style sheet shows that system's download button. `dynamic.js` only
asks GitHub in the background whether a release or an issue is newer than the build, and redraws
what changed. The workflow rebuilds the site on every release event and daily. The last good answer
from GitHub is cached in `.cache/`, which a build without network access uses.

## Contributing

Changes go through a pull request to `main`, which needs one approving review. Run
`npm test` and `node build.mjs --check` before opening it. The rules of the project are in
[CONTRIBUTING.md](https://github.com/openOMSI-org/openOMSI/blob/main/CONTRIBUTING.md).

## License

The website is free software under the [GNU Affero General Public License v3.0](LICENSE), like
openOMSI. The Inter fonts in `static/fonts/` keep their own licence
([Inter-LICENSE.txt](static/fonts/Inter-LICENSE.txt)). OMSI and OMSI 2 are trademarks of their
respective owners; openOMSI is an independent project and is not affiliated with them.

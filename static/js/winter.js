// Christmas layer: snow and a string of lights on the edge of the top bar, baubles over the home page,
// fir trees on the footer, falling snow and a holiday greeting shown once per visitor. All of them are
// pictures (static/img) that winter.css places; this script only adds the elements they hang on, runs
// the snow switch and the greeting. Both can be switched off in the appearance menu of the top bar: "Christmas theme" takes
// html[data-season] away (theme.js does that before the first paint when it was off last time),
// "Snow" only stops the snow. site.js sends a "season" event when the first one changes.
(() => {
  const root = document.documentElement;
  let festive = root.dataset.season === "winter";
  const base = document.body.dataset.base || "/";
  const still = matchMedia("(prefers-reduced-motion: reduce)");
  const store = {
    get: (k) => { try { return localStorage.getItem(k); } catch { return null; } },
    set: (k, v) => { try { localStorage.setItem(k, v); } catch {} },
  };

  // ---- glass baubles hanging into the hero of the home page, each on a string of its own length from
  // the top bar (img/bauble-*.webp, see winter.css)
  const hero = document.querySelector(".hero2");
  if (hero) {
    // x: from the right edge of the box to the string; len: string length; w: width of the ball;
    // d and t: how long one swing takes, and where in it the bauble starts
    const SET = [
      { x: 92, len: 244, w: 116, c: "red", d: 6.4, t: 1.2 },
      { x: 214, len: 140, w: 80, c: "green", d: 5.6, t: 3.1 },
      { x: 168, len: 400, w: 60, c: "gold", d: 7.2, t: 0.4 },
      { x: 318, len: 318, w: 72, c: "green", d: 6.9, t: 4.6, far: true },
      { x: 418, len: 128, w: 54, c: "red", d: 5.3, t: 2.2, far: true },
    ];
    const box = document.createElement("div");
    box.className = "baubles";
    box.setAttribute("aria-hidden", "true");
    for (const b of SET) {
      const el = document.createElement("div");
      el.className = `bauble bauble-${b.c}${b.far ? " far" : ""}`;
      el.style.setProperty("right", `${b.x - b.w / 2}px`);
      el.style.setProperty("--w", `${b.w}px`);
      el.style.setProperty("--len", `${b.len}px`);
      el.style.setProperty("--d", `${b.d}s`);
      el.style.setProperty("--t", `-${b.t}s`);
      el.append(document.createElement("i"));
      box.append(el);
    }
    hero.append(box);
  }

  // ---- a little forest standing in the snow on top of the footer (img/firs.webp, see winter.css)
  const footer = document.querySelector(".footer");
  if (footer) {
    const f = document.createElement("div");
    f.className = "firs";
    f.setAttribute("aria-hidden", "true");
    footer.prepend(f);
  }

  // ---- falling snow: two layers of flakes drawn once (img/snow-far.webp, img/snow-near.webp) that the
  // compositor slides down and sways in the wind, so no frame is drawn by a script. Never takes a click.
  const snow = document.createElement("div");
  snow.className = "snow";
  snow.setAttribute("aria-hidden", "true");
  snow.innerHTML = '<div class="snow-sway"><i class="snow-far"></i></div><div class="snow-sway snow-sway-b"><i class="snow-near"></i></div>';
  let wanted = store.get("snow") !== "off";
  let melt = 0;
  // it fades in when it starts (winter.css) and fades out before it goes
  const show = () => {
    clearTimeout(melt);
    snow.classList.remove("gone");
    if (!snow.isConnected) document.body.append(snow);
  };
  const hide = () => {
    if (!snow.isConnected || snow.classList.contains("gone")) return;
    snow.classList.add("gone");
    melt = setTimeout(() => snow.remove(), still.matches || document.hidden ? 0 : 500);
  };

  // the "Snow" switch in the appearance menu
  const sw = document.querySelector("[data-snow-toggle]");
  const sync = () => {
    const on = wanted && !still.matches;
    if (sw) { sw.checked = on; sw.disabled = !festive || still.matches; }
    if (on && festive) show(); else hide();
  };
  if (sw) {
    sw.addEventListener("change", () => {
      wanted = sw.checked;
      store.set("snow", wanted ? "on" : "off");
      sync();
    });
  }
  // "reduce motion" can be switched on or off while the page is open
  still.addEventListener("change", sync);
  document.addEventListener("season", (e) => { festive = e.detail; sync(); });
  sync();

  // ---- the greeting: once per visitor, and never once the season is over
  const KEY = "greet-ny-2027-b"; // a new key shows the greeting once more to everyone who closed it
  const end = Date.parse(root.dataset.seasonEnd || "");
  const over = () => !end || Date.now() >= end;
  if (!festive || store.get(KEY) || over()) return;
  const d = document.createElement("dialog");
  d.className = "greet";
  d.setAttribute("aria-labelledby", "greet-title");
  d.innerHTML = `<div class="greet-band" aria-hidden="true"></div>
  <div class="greet-body">
    <p class="greet-kicker">Season's greetings</p>
    <h2 id="greet-title">Happy holidays and a happy New Year!</h2>
    <p>Thanks for driving with us this year. Your bug reports, test runs and mods are a big part of how openOMSI got this far.</p>
    <p>Have a calm holiday, and see you on the road in 2027!</p>
    <p class="greet-sign">The openOMSI team</p>
    <div class="greet-actions"><button class="btn primary" type="button" data-close>Thanks, you too!</button><a class="btn" href="${base}download/">Get the latest version</a></div>
  </div>`;
  // it fades out the way it faded in; Escape, the button, a click outside and the end of the season
  let shutTimer = 0;
  const gone = () => { clearTimeout(shutTimer); d.removeEventListener("animationend", onEnd); d.classList.remove("closing"); if (d.open) d.close(); };
  const onEnd = (e) => { if (e.target === d && !e.pseudoElement) gone(); };
  const shut = () => {
    if (!d.open || d.classList.contains("closing")) return;
    if (still.matches) { d.close(); return; }
    d.classList.add("closing");
    d.addEventListener("animationend", onEnd);
    shutTimer = setTimeout(gone, 300); // in case animationend never comes (hidden tab)
  };
  const close = () => { store.set(KEY, "1"); shut(); };
  d.querySelector("[data-close]").addEventListener("click", close);
  d.addEventListener("cancel", (e) => { e.preventDefault(); close(); });
  d.addEventListener("click", (e) => { if (e.target === d) close(); });
  document.body.append(d);
  setTimeout(() => { if (festive && !over() && !d.open) d.showModal(); }, 600);
  // the season ends (or is switched off) while the greeting is open: it goes away without a trace
  document.addEventListener("season", (e) => { if (!e.detail && d.open) shut(); });
})();

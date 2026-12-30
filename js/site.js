/* Shared site-wide helpers: theme toggle, unit preference persistence, mobile menu, and topbar quick-jump search (EN + DE). */
(function () {
  "use strict";

  const DE = document.documentElement.lang === "de";
  const STORAGE_THEME = "hba_theme";
  const STORAGE_UNITS = "hba_units";

  function getStore(k) {
    try { return localStorage.getItem(k); } catch { return null; }
  }
  function setStore(k, v) {
    try { localStorage.setItem(k, v); } catch {}
  }

  window.HBA = {
    getUnits() {
      const u = getStore(STORAGE_UNITS);
      return u === "imperial" || u === "metric" ? u : null;
    },
    setUnits(u) {
      if (u === "imperial" || u === "metric") setStore(STORAGE_UNITS, u);
    },
  };

  // ---------- theme toggle ----------
  function systemDark() {
    return window.matchMedia && window.matchMedia("(prefers-color-scheme: dark)").matches;
  }
  function currentTheme() {
    const t = document.documentElement.dataset.theme;
    if (t === "light" || t === "dark") return t;
    return systemDark() ? "dark" : "light";
  }
  function applyTheme(t) {
    document.documentElement.dataset.theme = t;
    const btn = document.getElementById("theme-toggle");
    if (!btn) return;
    const isDark = t === "dark";
    btn.setAttribute("aria-pressed", String(isDark));
    const lbl = DE
      ? (isDark ? "Zum hellen Design wechseln" : "Zum dunklen Design wechseln")
      : (isDark ? "Switch to light mode" : "Switch to dark mode");
    btn.setAttribute("aria-label", lbl);
    btn.title = lbl;
    btn.innerHTML = isDark
      ? '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="4.5"/><path d="M12 2v2.5M12 19.5V22M4.93 4.93l1.77 1.77M17.3 17.3l1.77 1.77M2 12h2.5M19.5 12H22M4.93 19.07l1.77-1.77M17.3 6.7l1.77-1.77"/></svg>'
      : '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M20.2 14.5A8.5 8.5 0 0 1 9.5 3.8a8.5 8.5 0 1 0 10.7 10.7Z"/></svg>';
  }

  const savedTheme = getStore(STORAGE_THEME);
  if (savedTheme === "light" || savedTheme === "dark") {
    document.documentElement.dataset.theme = savedTheme;
  }
  applyTheme(currentTheme());

  const themeBtn = document.getElementById("theme-toggle");
  if (themeBtn) {
    themeBtn.addEventListener("click", () => {
      const next = currentTheme() === "dark" ? "light" : "dark";
      setStore(STORAGE_THEME, next);
      applyTheme(next);
    });
  }

  // ---------- mobile menu & Explain my World dropdown ----------
  const menu = document.querySelector(".menu-btn");
  const family = document.querySelector(".family");
  if (menu || family) {
    const expanded = () => menu && menu.getAttribute("aria-expanded") === "true";
    const setMenu = (open) => menu && menu.setAttribute("aria-expanded", String(open));
    if (menu) menu.addEventListener("click", () => setMenu(!expanded()));
    document.addEventListener("click", (event) => {
      if (family && !family.contains(event.target)) family.open = false;
      if (menu && !event.target.closest(".menu-btn, .topnav")) setMenu(false);
    });
    document.addEventListener("keydown", (event) => {
      if (event.key !== "Escape") return;
      if (family && family.open) {
        family.open = false;
        family.querySelector("summary").focus();
      } else if (expanded()) {
        setMenu(false);
        menu.focus();
      }
    });
  }

  // ---------- topbar quick-jump search (breeds + coat colours, EN + DE) ----------
  const input = document.getElementById("nav-search");
  const list = document.getElementById("nav-results");
  if (!input || !list) return;

  const slug = (s) =>
    s
      .toLowerCase()
      .replace(/ä/g, "ae")
      .replace(/ö/g, "oe")
      .replace(/ü/g, "ue")
      .replace(/ß/g, "ss")
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/(^-|-$)/g, "");
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

  let loadPromise = null;
  function loadScript(src) {
    return new Promise((res, rej) => {
      const s = document.createElement("script");
      s.src = src;
      s.async = true;
      s.onload = res;
      s.onerror = rej;
      document.head.appendChild(s);
    });
  }
  function ensureData() {
    if (window.HORSES && (!DE || window.I18N_DE)) return Promise.resolve();
    if (loadPromise) return loadPromise;
    const tasks = [];
    if (!window.HORSES) tasks.push(loadScript("/js/breeds.js"));
    if (DE && !window.I18N_DE) tasks.push(loadScript("/js/i18n-de.js"));
    loadPromise = Promise.all(tasks);
    return loadPromise;
  }

  const COLOUR_ITEMS_EN = [
    ["bay", "Bay", ["bay coat", "dark bay", "brown"]],
    ["chestnut", "Chestnut", ["sorrel", "liver chestnut", "flaxen"]],
    ["black", "Black", ["black coat", "raven black"]],
    ["grey", "Grey", ["gray", "dapple grey", "flea-bitten"]],
    ["palomino", "Palomino", ["golden"]],
    ["buckskin", "Buckskin", []],
    ["smoky-black", "Smoky black", ["hidden cream"]],
    ["cremello", "Cremello", ["cream", "double dilute"]],
    ["perlino", "Perlino", ["double cream bay"]],
    ["dun", "Dun (Bay dun)", ["zebra dun", "bay dun"]],
    ["red-dun", "Red dun", ["chestnut dun", "apricot dun"]],
    ["grullo", "Grullo (Blue dun)", ["grulla", "blue dun", "mouse dun"]],
    ["silver-dapple", "Silver dapple", ["silver black", "silver bay", "taffy"]],
    ["champagne", "Champagne", ["amber champagne", "gold champagne"]],
    ["roan", "Roan", ["blue roan", "red roan", "strawberry roan"]],
    ["pinto", "Pinto (Tobiano & Overo)", ["piebald", "skewbald", "tobiano", "overo", "sabino"]],
    ["leopard-spotted", "Leopard spotted", ["spotted", "blanket", "appaloosa"]],
    ["dominant-white", "Dominant white", ["white horse", "true white"]],
  ].map(([id, dname, aliases]) => ({
    id, dname: `${dname} (colour)`, aliases,
    keys: [slug(dname), id, ...aliases.map(slug)],
    url: `/colours/${id}/`, kind: "Colour",
  })).concat([
    { id: "coat-calculator", dname: "Foal coat colour calculator", aliases: ["genetics", "foal color", "punnett"], keys: ["foal-coat-colour-calculator", "coat-calculator", "genetics", "foal-color", "color-calculator"], url: "/colours/calculator/", kind: "Tool" },
    { id: "face-leg-markings", dname: "Face & leg markings", aliases: ["star", "blaze", "stripe", "snip", "sock", "stocking", "markings"], keys: ["face-leg-markings", "markings", "star", "blaze", "stripe", "snip", "sock", "stocking"], url: "/colours/markings/", kind: "Guide" },
    { id: "world-atlas", dname: "World horse breed atlas", aliases: ["map", "origins", "countries", "world map"], keys: ["world-horse-breed-atlas", "world-atlas", "origins", "map", "countries"], url: "/origins/", kind: "Atlas" },
    { id: "horse-anatomy", dname: "Parts of a horse (Anatomy & Hoof)", aliases: ["anatomy", "withers", "hock", "hoof", "fetlock", "poll", "quiz"], keys: ["parts-of-a-horse", "anatomy", "withers", "hock", "hoof", "fetlock", "poll"], url: "/anatomy/", kind: "Lab" },
    { id: "horse-gaits", dname: "Horse gaits lab (Animated)", aliases: ["gaits", "walk", "trot", "canter", "gallop", "tolt", "pace", "fox trot", "running walk"], keys: ["horse-gaits-lab", "gaits", "walk", "trot", "canter", "gallop", "tolt", "pace", "fox-trot", "running-walk"], url: "/gaits/", kind: "Lab" },
    { id: "horse-calculators", dname: "Horse calculators (Hands, Weight, Rug, Age)", aliases: ["calculators", "hands", "weight calculator", "blanket size", "rug size", "horse age", "rider weight"], keys: ["horse-calculators", "calculators", "hands", "weight", "blanket", "rug", "horse-age", "rider-weight"], url: "/calculators/", kind: "Tool" },
    { id: "horse-lineage", dname: "Horse breed family tree (121 breeds)", aliases: ["lineage", "family tree", "ancestry", "origin tree", "pedigree"], keys: ["horse-breed-family-tree", "lineage", "family-tree", "ancestry", "pedigree"], url: "/lineage/", kind: "Atlas" },
    { id: "about-methodology", dname: "Editorial methodology & sources", aliases: ["about", "sources", "methodology", "studbooks"], keys: ["editorial-methodology", "about", "sources", "methodology"], url: "/about/", kind: "Info" },
    { id: "conservation-watchlist", dname: "Endangered heritage horse breeds", aliases: ["endangered", "rare", "conservation", "rbst", "watchlist", "critical"], keys: ["endangered-heritage-horse-breeds", "conservation", "rare", "endangered", "rbst"], url: "/conservation/", kind: "Atlas" },
    { id: "equid-relatives", dname: "Donkeys, mules, zebras & extinct equids", aliases: ["donkey", "mule", "hinny", "zebra", "tarpan", "quagga", "onager", "equids"], keys: ["donkeys-mules-zebras", "equids", "donkey", "mule", "hinny", "zebra", "tarpan", "quagga"], url: "/equids/", kind: "Guide" },
    { id: "embed-posters", dname: "Embed size widget & printable posters", aliases: ["embed", "widget", "posters", "print", "handout"], keys: ["embed-size-widget", "embed", "widget", "posters", "print"], url: "/embed/", kind: "Tool" },
    { id: "breed-finder", dname: "Horse breed finder (121 breeds)", aliases: ["finder", "matchmaker", "quiz", "filter", "which breed"], keys: ["horse-breed-finder", "finder", "matchmaker", "which-breed"], url: "/finder/", kind: "Tool" },
    { id: "genetics-health", dname: "Equine genetic health panels (6-Panel, WFFS)", aliases: ["hypp", "pssm1", "gbed", "herda", "myhm", "wffs", "scid", "olws", "dna test", "genetic"], keys: ["equine-genetic-health-panels", "genetics-health", "6-panel", "hypp", "pssm1", "gbed", "herda", "wffs", "scid", "olws"], url: "/genetics-health/", kind: "Guide" },
    { id: "horse-tack", dname: "Parts of a saddle & bridle (Tack Lab)", aliases: ["saddle", "bridle", "tack", "pommel", "cantle", "stirrup", "snaffle", "bit", "western saddle"], keys: ["parts-of-a-saddle-bridle", "tack", "saddle", "bridle", "pommel", "cantle", "stirrup", "snaffle", "bit"], url: "/tack/", kind: "Lab" },
    { id: "horse-vitals", dname: "Horse vital signs (TPR), BCS 1–9 & hay guide", aliases: ["vitals", "tpr", "temperature", "pulse", "respiration", "henneke", "bcs", "body condition", "hay", "forage"], keys: ["horse-vital-signs", "vitals", "tpr", "henneke", "bcs", "body-condition", "hay", "forage"], url: "/vitals/", kind: "Tool" },
    { id: "horse-glossary", dname: "Equestrian glossary (84 horse terms A–Z)", aliases: ["glossary", "dictionary", "terms", "lexicon", "vocabulary", "beginner"], keys: ["equestrian-glossary", "glossary", "dictionary", "terms", "lexicon", "vocabulary", "beginner"], url: "/glossary/", kind: "Guide" },
    { id: "horse-disciplines", dname: "Riding disciplines & best breeds (10 sports)", aliases: ["disciplines", "dressage", "show jumping", "eventing", "endurance", "western", "reining", "driving", "working equitation", "sports"], keys: ["riding-disciplines", "disciplines", "dressage", "show-jumping", "eventing", "endurance", "western", "driving", "working-equitation"], url: "/disciplines/", kind: "Guide" },
    { id: "horse-care", dname: "Horse care, toxic plants & first-time owner guide", aliases: ["care", "toxic plants", "poisonous plants", "yew", "ragwort", "sycamore", "farrier", "vaccines", "first horse", "boarding"], keys: ["horse-care", "care", "toxic-plants", "poisonous-plants", "yew", "ragwort", "sycamore", "farrier", "first-horse"], url: "/care/", kind: "Guide" },
    { id: "horse-behaviour", dname: "Horse body language, behaviour & pain grimace scale", aliases: ["behaviour", "behavior", "body language", "ears", "flehmen", "grimace scale", "hgs", "pain", "tail", "quiz"], keys: ["horse-body-language", "behaviour", "behavior", "body-language", "ears", "flehmen", "grimace-scale", "hgs", "pain"], url: "/behaviour/", kind: "Lab" },
    { id: "start-here", dname: "Start Here: Beginner's 8-step horse roadmap", aliases: ["start here", "beginner", "new to horses", "learn", "roadmap", "getting started"], keys: ["start-here", "beginner", "new-to-horses", "roadmap", "getting-started"], url: "/start-here/", kind: "Guide" },
    { id: "breed-quiz", dname: "Guess the Horse Breed! Visual & Silhouette Quiz", aliases: ["quiz", "game", "guess the breed", "trivia", "silhouette", "test"], keys: ["guess-the-horse-breed", "quiz", "game", "trivia", "silhouette"], url: "/quiz/", kind: "Quiz" },
    { id: "origin-gb", dname: "British horse & pony breeds", aliases: ["united kingdom", "uk", "england", "scotland"], keys: ["british-horse-pony-breeds", "united-kingdom", "uk", "england", "scotland"], url: "/origins/united-kingdom/", kind: "Origin" },
    { id: "origin-us", dname: "American horse breeds", aliases: ["united states", "usa"], keys: ["american-horse-breeds", "united-states", "usa"], url: "/origins/united-states/", kind: "Origin" },
    { id: "origin-de", dname: "German horse breeds", aliases: ["germany", "deutschland"], keys: ["german-horse-breeds", "germany"], url: "/origins/germany/", kind: "Origin" },
    { id: "origin-fr", dname: "French horse breeds", aliases: ["france"], keys: ["french-horse-breeds", "france"], url: "/origins/france/", kind: "Origin" },
  ]);

  let itemsCache = null;
  function getItems() {
    if (itemsCache) return itemsCache;
    if (!window.HORSES) return [];
    const I = DE ? window.I18N_DE : null;
    const breeds = [...window.HORSES.BREEDS, ...(window.HORSES.WILD_HORSES || [])].map((b) => {
      const dname = I ? (I.names[b.id] || b.name) : b.name;
      const deAliases = I && I.aliases ? (I.aliases[b.id] || []) : [];
      const enAliases = b.aliases || [];
      const allAliases = DE
        ? [...new Set([...deAliases, ...(dname !== b.name ? [b.name] : []), ...enAliases])]
        : enAliases;
      return {
        id: b.id,
        dname,
        aliases: allAliases,
        keys: [slug(dname), b.id, ...allAliases.map(slug)],
        url: I ? I.urls[b.id] : b.url || `/breeds/${b.id}/`,
        kind: b.url ? (DE ? "Wildpferd" : "Wild horse") : DE ? "Rasse" : "Breed",
      };
    }).sort((a, b) => a.dname.localeCompare(b.dname, DE ? "de" : "en"));

    const colours = I && I.colours
      ? I.colours.map((c) => ({
          id: c.id,
          dname: `${c.name} (Fellfarbe)`,
          aliases: c.aliases || [],
          keys: [slug(c.name), c.id, ...(c.aliases || []).map(slug)],
          url: c.url,
          kind: "Farbe",
        }))
      : COLOUR_ITEMS_EN;

    itemsCache = [...breeds, ...colours];
    return itemsCache;
  }

  let results = [];
  let active = 0;
  const close = () => {
    list.hidden = true;
    input.removeAttribute("aria-activedescendant");
    input.setAttribute("aria-expanded", "false");
  };

  function draw() {
    const raw = input.value.trim();
    const q = slug(raw);
    if (!q) { close(); return; }
    if (!results.length) {
      const fallbackUrl = DE ? "/de/rassen/" : "/breeds/";
      const msg = DE ? `Kein Treffer für „${esc(raw)}“ – alle Rassen ansehen →` : `No match for “${esc(raw)}” — browse all breeds →`;
      list.innerHTML = `<li id="nav-result-none" role="option" aria-selected="true" data-url="${fallbackUrl}">${msg}</li>`;
      input.setAttribute("aria-activedescendant", "nav-result-none");
      list.hidden = false;
      input.setAttribute("aria-expanded", "true");
      return;
    }
    list.innerHTML = results.map((b, i) => {
      const alias = b.keys[0].includes(q) ? "" : (b.aliases.find((a) => slug(a).includes(q)) || "");
      return `<li id="nav-result-${i}" role="option" data-url="${esc(b.url)}" aria-selected="${i === active}"><span>${esc(b.dname)}${alias ? ` <em class="aka">(${esc(alias)})</em>` : ""}</span><small>${b.kind}</small></li>`;
    }).join("");
    list.hidden = false;
    input.setAttribute("aria-activedescendant", `nav-result-${active}`);
    input.setAttribute("aria-expanded", "true");
  }

  function runFilter() {
    const q = slug(input.value);
    if (!q) { close(); return; }
    const all = getItems();
    const starts = (b) => (b.keys.some((k) => k.startsWith(q)) ? 0 : 1);
    const isBreed = (b) => b.kind === "Breed" || b.kind === "Rasse";
    results = all
      .filter((b) => b.keys.some((k) => k.includes(q)))
      .sort((a, b) => starts(a) - starts(b) || (isBreed(a) === isBreed(b) ? 0 : isBreed(a) ? -1 : 1) || a.dname.localeCompare(b.dname, DE ? "de" : "en"))
      .slice(0, 10);
    active = 0;
    draw();
  }

  input.addEventListener("focus", () => {
    ensureData().then(() => { if (input.value.trim()) runFilter(); }).catch(() => {});
  });
  input.addEventListener("input", () => {
    ensureData().then(runFilter).catch(() => {});
  });
  input.addEventListener("keydown", (e) => {
    if (list.hidden) return;
    if (e.key === "ArrowDown") { active = Math.min(results.length - 1, active + 1); draw(); e.preventDefault(); }
    else if (e.key === "ArrowUp") { active = Math.max(0, active - 1); draw(); e.preventDefault(); }
    else if (e.key === "Enter") {
      if (!results.length && list.firstElementChild) { location.href = list.firstElementChild.dataset.url; return; }
      if (results[active]) location.href = results[active].url;
      e.preventDefault();
    } else if (e.key === "Escape") { close(); }
  });
  list.addEventListener("mousedown", (e) => {
    const li = e.target.closest("li");
    if (!li) return;
    e.preventDefault();
    location.href = li.dataset.url;
  });
  input.addEventListener("blur", () => setTimeout(close, 120));
})();

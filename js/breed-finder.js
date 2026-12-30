/*
 * Interactive Horse Breed Finder & Matchmaker (/finder/ & /de/rassenfinder/).
 * Filters all 104 Horse Breed Atlas breeds by height, discipline/purpose,
 * gaited vs non-gaited, coat colour, continent, and conservation watchlist status.
 */
(function () {
  "use strict";

  const root = document.getElementById("finder-studio");
  const data = window.FINDER_DATA;
  if (!root || !data || !data.breeds) return;

  const DE = document.documentElement.lang === "de";
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

  const breeds = data.breeds;
  const colours = data.colours;

  const st = {
    hPreset: "all", // all | mini | pony | riding | tall
    discipline: "all", // all | sport | western | trail | gaited | driving | draught | pony
    gaitedOnly: false,
    colour: "all",
    continent: "all",
    rareOnly: false,
    sort: "match", // match | height-asc | height-desc | name
  };

  const HEIGHT_PRESETS = [
    { id: "all",    en: "Any height",                de: "Alle Größen",            min: 0,   max: 300 },
    { id: "mini",   en: "Small pony / mini (≤125 cm)",de: "Kleinpony / Mini (≤125 cm)", min: 0, max: 125 },
    { id: "pony",   en: "Pony (126–148 cm)",         de: "Pony (126–148 cm)",      min: 126, max: 148 },
    { id: "riding", en: "Riding horse (149–162 cm)", de: "Reitpferd (149–162 cm)", min: 149, max: 162 },
    { id: "tall",   en: "Tall / Draught (163+ cm)",  de: "Groß / Kaltblut (163+ cm)", min: 163, max: 300 },
  ];

  const DISCIPLINES = [
    { id: "all",     en: "Any purpose",          de: "Jeder Einsatz" },
    { id: "sport",   en: "Dressage & jumping",   de: "Dressur & Springen" },
    { id: "western", en: "Western & ranch",      de: "Western & Ranch" },
    { id: "trail",   en: "Trail & endurance",    de: "Gelände & Distanz" },
    { id: "gaited",  en: "Smooth gaited",        de: "Gangpferd (weich)" },
    { id: "driving", en: "Driving & harness",    de: "Fahren & Kutsche" },
    { id: "draught", en: "Heavy draught / farm", de: "Kaltblut / Zug" },
    { id: "pony",    en: "Family / kids pony",   de: "Familien- / Kinderpony" },
  ];

  const CONTINENTS = [
    { id: "all",           en: "All continents", de: "Alle Kontinente" },
    { id: "Europe",        en: "Europe",         de: "Europa" },
    { id: "North America", en: "North America",  de: "Nordamerika" },
    { id: "Asia",          en: "Asia",           de: "Asien" },
    { id: "South America", en: "South America",  de: "Südamerika" },
    { id: "Oceania",       en: "Oceania",        de: "Ozeanien" },
    { id: "Africa",        en: "Africa",         de: "Afrika" },
  ];

  function filterBreeds() {
    const hp = HEIGHT_PRESETS.find((x) => x.id === st.hPreset) || HEIGHT_PRESETS[0];
    let out = breeds.filter((b) => {
      if (b.draw < hp.min || b.draw > hp.max) return false;
      if (st.discipline !== "all" && !b.tags.includes(st.discipline)) return false;
      if (st.gaitedOnly && !b.gaited) return false;
      if (st.colour !== "all" && !b.colours.includes(st.colour)) return false;
      if (st.continent !== "all" && b.continent !== st.continent) return false;
      if (st.rareOnly && !b.rareTier) return false;
      return true;
    });

    if (st.sort === "height-asc") out.sort((a, b) => a.draw - b.draw);
    else if (st.sort === "height-desc") out.sort((a, b) => b.draw - a.draw);
    else if (st.sort === "name") out.sort((a, b) => a.name.localeCompare(b.name, DE ? "de" : "en"));
    else out.sort((a, b) => (b.primary ? 1 : 0) - (a.primary ? 1 : 0) || a.name.localeCompare(b.name, DE ? "de" : "en"));
    return out;
  }

  function render() {
    const matches = filterBreeds();
    const topCompare = matches.slice(0, 4).map((b) => b.id).join(",");
    const compareUrl = `${DE ? "/de/" : "/"}#b=${topCompare}`;

    root.innerHTML = `
      <section class="card">
        <div class="finder-filters">
          <div class="finder-row">
            <span class="control-label">${DE ? "1. Stockmaß (Widerristhöhe)" : "1. Height at the withers"}</span>
            <div class="presets">
              ${HEIGHT_PRESETS.map((h) => `<button type="button" data-hp="${h.id}" aria-pressed="${h.id === st.hPreset}">${esc(DE ? h.de : h.en)}</button>`).join("")}
            </div>
          </div>

          <div class="finder-row">
            <span class="control-label">${DE ? "2. Einsatzzweck / Reitweise" : "2. Riding style / purpose"}</span>
            <div class="presets">
              ${DISCIPLINES.map((d) => `<button type="button" data-disc="${d.id}" aria-pressed="${d.id === st.discipline}">${esc(DE ? d.de : d.en)}</button>`).join("")}
            </div>
          </div>

          <div class="calc-fields" style="margin-top:4px;">
            <label class="calc-field">
              <span>${DE ? "3. Fellfarbe" : "3. Coat colour"}</span>
              <select id="f-col">
                <option value="all">${DE ? "Alle 18 Fellfarben" : "Any coat colour (18)"}</option>
                ${colours.map((c) => `<option value="${c.id}" ${c.id === st.colour ? "selected" : ""}>${esc(c.name)}</option>`).join("")}
              </select>
            </label>
            <label class="calc-field">
              <span>${DE ? "4. Herkunftsregion" : "4. Continent of origin"}</span>
              <select id="f-cont">
                ${CONTINENTS.map((c) => `<option value="${c.id}" ${c.id === st.continent ? "selected" : ""}>${esc(DE ? c.de : c.en)}</option>`).join("")}
              </select>
            </label>
            <label class="calc-field">
              <span>${DE ? "Sortierung" : "Sort results"}</span>
              <select id="f-sort">
                <option value="match" ${st.sort === "match" ? "selected" : ""}>${DE ? "Standard (A–Z)" : "Default (A–Z)"}</option>
                <option value="height-asc" ${st.sort === "height-asc" ? "selected" : ""}>${DE ? "Größe: klein → groß" : "Height: smallest → tallest"}</option>
                <option value="height-desc" ${st.sort === "height-desc" ? "selected" : ""}>${DE ? "Größe: groß → klein" : "Height: tallest → smallest"}</option>
              </select>
            </label>
          </div>

          <div class="finder-toggles">
            <label class="atlas-routes-lbl"><input type="checkbox" id="f-gaited" ${st.gaitedOnly ? "checked" : ""}> ${DE ? "Nur Gangpferde (weicher Viertakt, z. B. Tölt / Foxtrot)" : "Gaited breeds only (smooth 4-beat gaits)"}</label>
            <label class="atlas-routes-lbl"><input type="checkbox" id="f-rare" ${st.rareOnly ? "checked" : ""}> ${DE ? "Nur bedrohte Kulturrassen (Watchlist)" : "Endangered heritage breeds only (Watchlist)"}</label>
            <button type="button" class="btn-ghost" id="f-reset" style="margin-left:auto;">${DE ? "Filter zurücksetzen" : "Reset filters"}</button>
          </div>
        </div>
      </section>

      <div class="finder-bar">
        <h2 style="margin:0;font-family:var(--font-display);font-size:22px;">${matches.length} ${DE ? (matches.length === 1 ? "passende Rasse" : "passende Rassen") : (matches.length === 1 ? "matching breed" : "matching breeds")}</h2>
        ${matches.length >= 2 ? `<a class="btn" href="${compareUrl}">${DE ? `Top ${Math.min(4, matches.length)} im Größentool vergleichen →` : `Compare top ${Math.min(4, matches.length)} to scale →`}</a>` : ""}
      </div>

      ${matches.length
        ? `<div class="bgrid">${matches.map((b) => `<a class="bcard" href="${esc(b.url)}">
            <img class="bcard-ill" src="/img/horses/thumb/${b.id}.webp" alt="" loading="lazy" width="76" height="54">
            <span class="bcard-meta">
              <span class="bcard-name">${esc(b.name)}${b.gaited ? ` <span class="finder-pill">${DE ? "Gangpferd" : "Gaited"}</span>` : ""}${b.rareTier ? ` <span class="finder-pill is-rare">${DE ? "Selten" : "Rare"}</span>` : ""}</span>
              <span class="bcard-st">${esc(b.height)}</span>
              <span class="bcard-x">${esc([b.weight, b.origin].filter(Boolean).join(" · "))}</span>
            </span>
          </a>`).join("")}</div>`
        : `<div class="card"><p style="margin:0;">${DE ? "Keine Rasse erfüllt alle ausgewählten Filter gleichzeitig – lockere einen Filter, um passende Pferderassen zu sehen." : "No breed matches every active filter at once—relax one criterion above to explore close matches."}</p></div>`}
    `;

    root.querySelectorAll("[data-hp]").forEach((b) => b.addEventListener("click", () => { st.hPreset = b.dataset.hp; render(); }));
    root.querySelectorAll("[data-disc]").forEach((b) => b.addEventListener("click", () => { st.discipline = b.dataset.disc; render(); }));
    document.getElementById("f-col").addEventListener("change", (e) => { st.colour = e.target.value; render(); });
    document.getElementById("f-cont").addEventListener("change", (e) => { st.continent = e.target.value; render(); });
    document.getElementById("f-sort").addEventListener("change", (e) => { st.sort = e.target.value; render(); });
    document.getElementById("f-gaited").addEventListener("change", (e) => { st.gaitedOnly = e.target.checked; render(); });
    document.getElementById("f-rare").addEventListener("change", (e) => { st.rareOnly = e.target.checked; render(); });
    document.getElementById("f-reset").addEventListener("click", () => {
      st.hPreset = "all"; st.discipline = "all"; st.gaitedOnly = false; st.colour = "all"; st.continent = "all"; st.rareOnly = false; st.sort = "match";
      render();
    });
  }

  render();
})();

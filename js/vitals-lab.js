/*
 * Interactive Henneke Body Condition Score (1-9) Explorer & Daily Forage/Water Estimator
 * (/vitals/ & /de/gesundheit-werte/).
 */
(function () {
  "use strict";

  const root = document.getElementById("vitals-studio");
  const data = window.VITALS_DATA;
  if (!root || !data || !data.scores) return;

  const DE = document.documentElement.lang === "de";
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

  const scores = data.scores;
  const st = {
    bcs: 5,
    weightKg: 500,
    work: "light", // maint | light | moderate | heavy
  };

  function render() {
    const s = scores.find((x) => x.n === st.bcs) || scores[4];

    // NRC (2007) forage & water guidelines:
    // Dry matter forage minimum ~1.5% BW; typical healthy forage intake 1.5–2.2% BW (as-fed hay ~88% DM)
    const minHayKg = (st.weightKg * 0.015) / 0.88;
    const typPct = st.work === "heavy" ? 0.022 : st.work === "moderate" ? 0.020 : st.work === "light" ? 0.018 : 0.016;
    const typHayKg = (st.weightKg * typPct) / 0.88;
    // Water: ~5-6 L per 100 kg maintenance; up to 10-12 L per 100 kg in heavy work / hot weather
    const waterLo = Math.round((st.weightKg / 100) * (st.work === "heavy" ? 8 : st.work === "moderate" ? 6.5 : 5));
    const waterHi = Math.round((st.weightKg / 100) * (st.work === "heavy" ? 12 : st.work === "moderate" ? 9.5 : 7));

    const bcsNotice = s.band === "ideal"
      ? (DE ? "Zielbereich für die meisten Reitpferde (Henneke 4,5–6)." : "Ideal target range for most healthy riding horses (Henneke 4.5–6).")
      : s.band === "low"
        ? (DE ? "Untergewicht: Futterration, Zähne und Parasitenstatus tierärztlich prüfen lassen." : "Underweight: review dental health, forage quality and parasite status with an equine veterinarian.")
        : (DE ? "Übergewicht: Erhöhtes Risiko für Hufrehe & EMS – Fütterung und Bewegung mit dem Tierarzt anpassen." : "Overweight: elevated laminitis & equine metabolic syndrome (EMS) risk—adjust diet with a veterinarian.");

    root.innerHTML = `
      <section class="card">
        <h2>${DE ? "Henneke Body Condition Score (BCS 1–9) interaktiv prüfen" : "Interactive Henneke Body Condition Score (BCS 1–9)"}</h2>
        <p class="muted small">${DE ? "Die 1983 entwickelte Henneke-Skala bewertet die Fettauflage an 6 Körperstellen (Mähnenkamm, Widerrist, Schulter, Rippen, Lende, Schweifansatz) von 1 (abgemagert) bis 9 (extrem fett)." : "Developed by Henneke et al. (1983), this 1–9 scale palpates fat cover across 6 landmarks (neck crest, withers, behind shoulder, ribs, loin and tailhead)."}</p>
        <div class="bcs-bar" role="group" aria-label="Henneke BCS 1-9">
          ${scores.map((x) => `<button type="button" class="bcs-btn ${x.n === st.bcs ? "is-active" : ""}" style="--bc:${x.color}" data-bcs="${x.n}" aria-pressed="${x.n === st.bcs}"><strong>${x.n}</strong><span>${esc(x.short || x.label)}</span></button>`).join("")}
        </div>
        <div class="bcs-detail" style="border-left-color:${s.color};">
          <div class="anat-card-head">
            <span class="anat-badge" style="background:${s.color}">BCS ${s.n} / 9</span>
            <strong>${esc(s.label)}</strong>
          </div>
          <p style="margin:8px 0 6px;">${esc(s.desc)}</p>
          <p class="small muted" style="margin:0;">${esc(bcsNotice)}</p>
        </div>
      </section>

      <section class="card" style="margin-top:16px;">
        <div class="calc-grid">
          <div>
            <h2>${DE ? "Täglicher Raufutter- & Wasserbedarf (NRC-Richtwert)" : "Daily forage (hay) & water estimator (NRC guideline)"}</h2>
            <p class="muted small">${DE ? "Nach NRC (2007) benötigen Pferde mindestens 1,5 % ihres Körpergewichts an Raufutter-Trockenmasse pro Tag (typisch 1,5–2,2 % als Heu) sowie rund 25–60 Liter frisches Wasser." : "Under NRC (2007) guidelines, horses need a minimum of ~1.5% of body weight in forage dry matter daily (typically 1.6–2.2% as hay) plus fresh water scaling with workload and heat."}</p>
            <div class="calc-fields">
              <label class="calc-field">
                <span>${DE ? "Pferdegewicht (kg)" : "Horse body weight (kg)"}</span>
                <input type="number" id="v-wt" min="80" max="1150" step="10" value="${st.weightKg}">
              </label>
              <label class="calc-field">
                <span>${DE ? "Arbeitsbelastung" : "Workload"}</span>
                <select id="v-work">
                  <option value="maint" ${st.work === "maint" ? "selected" : ""}>${DE ? "Erhaltung / Pause" : "Maintenance / pasture"}</option>
                  <option value="light" ${st.work === "light" ? "selected" : ""}>${DE ? "Leichte Arbeit (1–3 Std./Woche)" : "Light work (1–3 hr/week)"}</option>
                  <option value="moderate" ${st.work === "moderate" ? "selected" : ""}>${DE ? "Mittlere Arbeit (3–5 Std./Woche)" : "Moderate work (3–5 hr/week)"}</option>
                  <option value="heavy" ${st.work === "heavy" ? "selected" : ""}>${DE ? "Schwere Arbeit / Sport" : "Heavy work / competition"}</option>
                </select>
              </label>
            </div>
            <div class="presets">
              ${[
                [200, DE ? "Shetland (200 kg)" : "Shetland (200 kg)"],
                [400, DE ? "Islandpferd / Pony (400 kg)" : "Icelandic / Cob (400 kg)"],
                [500, DE ? "Quarter / Vollblut (500 kg)" : "Quarter Horse (500 kg)"],
                [600, DE ? "Warmblut (600 kg)" : "Warmblood (600 kg)"],
                [900, DE ? "Kaltblut (900 kg)" : "Draught (900 kg)"],
              ].map(([w, lbl]) => `<button type="button" data-vw="${w}">${esc(lbl)}</button>`).join("")}
            </div>
          </div>

          <div class="calc-result-box">
            <span class="control-label">${DE ? "Tages-Richtwerte (Heu ~88 % TS)" : "Daily guideline (hay ~88% dry matter)"}</span>
            <div class="calc-big">${typHayKg.toFixed(1)} kg ${DE ? "Heu / Tag" : "hay / day"}</div>
            <div class="calc-sub-grid">
              <div><span>${DE ? "Untergrenze Heu (1,5 % TS)" : "Minimum hay (1.5% DM)"}</span><strong>${minHayKg.toFixed(1)} kg (${Math.round(minHayKg * 2.205)} lb)</strong></div>
              <div><span>${DE ? "Empfohlenes Heu" : "Typical hay target"}</span><strong>${typHayKg.toFixed(1)} kg (${Math.round(typHayKg * 2.205)} lb)</strong></div>
              <div><span>${DE ? "Trinkwasser (Liter/Tag)" : "Fresh water (litres/day)"}</span><strong>${waterLo}–${waterHi} L</strong></div>
              <div><span>${DE ? "Trinkwasser (US-Gallonen)" : "Fresh water (US gal/day)"}</span><strong>${Math.round(waterLo / 3.785)}–${Math.round(waterHi / 3.785)} gal</strong></div>
            </div>
            <p class="small muted" style="margin:10px 0 0;">${DE ? "Orientierungswert für gesunde ausgewachsene Pferde. Bei Stoffwechselerkrankungen (EMS, Hufrehe, Cushing) oder Trächtigkeit stets tierärztlichen Futterplan erstellen lassen." : "General NRC guideline for healthy adult horses. Always consult an equine veterinarian or nutritionist for metabolic horses (EMS, laminitis, PPID), foals or broodmares."}</p>
          </div>
        </div>
      </section>
    `;

    root.querySelectorAll("[data-bcs]").forEach((btn) => btn.addEventListener("click", () => { st.bcs = +btn.dataset.bcs; render(); }));
    document.getElementById("v-wt").addEventListener("change", (e) => { st.weightKg = Math.max(80, Math.min(1150, +e.target.value || 500)); render(); });
    document.getElementById("v-work").addEventListener("change", (e) => { st.work = e.target.value; render(); });
    root.querySelectorAll("[data-vw]").forEach((btn) => btn.addEventListener("click", () => { st.weightKg = +btn.dataset.vw; render(); }));
  }

  render();
})();

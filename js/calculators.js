/*
 * Interactive Practical Rider Calculators Suite (/calculators/ & /de/rechner/).
 * 5 calculators in one unified studio with deep-linkable tabs:
 *   1. Hands <-> cm / in / ft converter + FEI pony check + matching breeds
 *   2. Horse Weight Estimator (Carroll & Huntington 1988 heart girth x length)
 *   3. Horse Blanket / Rug Size Converter (US inches <-> UK ft-in <-> EU cm)
 *   4. Horse Age <-> Human Age & Dental Aging Guide
 *   5. Rider Size & Horse Match Visualizer (to-scale SVG + Powell/Dyson % load)
 */
(function () {
  "use strict";

  const root = document.getElementById("calc-studio");
  const data = window.CALC_DATA;
  if (!root || !data || !data.breeds) return;

  const DE = document.documentElement.lang === "de";
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const breeds = data.breeds;
  const rugSizes = data.rugSizes;
  const byId = Object.fromEntries(breeds.map((b) => [b.id, b]));

  const TABS = [
    { id: "hands",   en: "Hands ↔ cm",       de: "Hands ↔ cm" },
    { id: "weight",  en: "Weight estimator", de: "Gewichtsrechner" },
    { id: "blanket", en: "Blanket / rug",    de: "Deckengröße" },
    { id: "age",     en: "Horse age & teeth",de: "Pferdealter & Zähne" },
    { id: "rider",   en: "Rider size match", de: "Reiter-Pferd-Check" },
  ];

  const hp = new URLSearchParams(location.hash.replace(/^#/, ""));
  let activeTab = TABS.some((t) => t.id === hp.get("tab")) ? hp.get("tab") : "hands";

  // State across tabs
  const st = {
    // 1. Hands converter
    cm: 157,
    // 2. Weight estimator
    wUnit: "metric", // metric (cm) | imperial (in)
    girthCm: 188,
    lengthCm: 162,
    wType: "adult", // adult | yearling | weanling
    // 3. Blanket size
    rugMode: "chest", // chest (chest->buttock) | back (withers->tail)
    rugUnit: "metric",
    chestCm: 198,
    backCm: 145,
    // 4. Age
    age: 8,
    // 5. Rider match
    rUnit: "metric",
    riderHeightCm: 170,
    riderWeightKg: 68,
    tackWeightKg: 10,
    horseId: "quarter-horse",
    horseHeightCm: 152,
    horseWeightKg: 500,
  };

  function cmToHands(cm) {
    const totalIn = Math.round(cm / 2.54);
    const h = Math.floor(totalIn / 4);
    const rem = totalIn % 4;
    return `${h}.${rem}`;
  }
  function parseHandsToCm(str) {
    const m = String(str).trim().replace(",", ".").match(/^(\d+)(?:\.(\d))?$/);
    if (!m) return null;
    const h = parseInt(m[1], 10);
    const inch = m[2] ? parseInt(m[2], 10) : 0;
    if (h < 4 || h > 24 || inch > 3) return null;
    return Math.round((h * 4 + inch) * 2.54 * 10) / 10;
  }
  function cmToFtIn(cm) {
    const totalIn = Math.round(cm / 2.54);
    return `${Math.floor(totalIn / 12)} ft ${totalIn % 12} in`;
  }
  function fmtNum(n, dec = 0) {
    return DE ? n.toFixed(dec).replace(".", ",") : n.toFixed(dec);
  }

  function horseHumanAge(yr) {
    if (yr <= 0) return 0;
    if (yr === 1) return 6.5;
    if (yr === 2) return 13;
    if (yr === 3) return 18;
    if (yr === 4) return 20.5;
    if (yr === 5) return 24.5;
    return 24.5 + (yr - 5) * 2.5;
  }

  function ageInfo(yr) {
    if (yr === 0) return DE
      ? { stage: "Fohlen (< 1 Jahr)", teeth: "Milchzangen (Z1) brechen in der ersten Lebenswoche durch, Mittelzähne mit 4–6 Wochen, Eckzähne mit 6–9 Monaten.", note: "Extrem schnelles Wachstum: Ein Fohlen erreicht bereits rund 80–90 % seiner späteren Beinlänge im ersten Jahr." }
      : { stage: "Foal (< 1 year)", teeth: "Deciduous central incisors erupt within the first week of life, intermediates at 4–6 weeks, corners at 6–9 months.", note: "Rapid skeletal growth: foals reach roughly 80–90% of adult height within their first 12–18 months." };
    if (yr === 1) return DE
      ? { stage: "Jährling", teeth: "Alle 12 Milchschneidezähne sind durchgebrochen und kommen allmählich in Reibung.", note: "Wachstumsfugen sind noch weit offen; artgerechte Bewegung in der Herde fördert Sehnen und Knochen." }
      : { stage: "Yearling", teeth: "All 12 temporary (deciduous) incisors are in place and coming into wear.", note: "Growth plates remain open; turnout and natural herd movement build bone density and tendon strength." };
    if (yr === 2) return DE
      ? { stage: "Zweijähriger", teeth: "Die Milchschneidezähne nutzen sich ab; ab ca. 2,5 Jahren wechseln die mittleren Zangen (Z1) auf bleibende Zähne.", note: "Zahnwechsel beginnt – viele Jungpferde zeigen in dieser Zeit vorübergehend empfindliches Kauen." }
      : { stage: "Two-year-old", teeth: "Baby incisors show wear; around 2.5 years the permanent central incisors erupt and push out the milk caps.", note: "Tooth shedding begins—most breeds are still actively growing in height and chest width." };
    if (yr === 3) return DE
      ? { stage: "Dreijähriger (Jungpferd)", teeth: "Bleibende Zangen voll in Reibung; ab ca. 3,5 Jahren wechseln die Mittelzähne (Z2).", note: "Typisches Alter für schonende Grundausbildung bei Warmblütern; spätreife Rassen (z. B. Islandpferd, Kaltblut) starten oft erst mit 4–5 Jahren." }
      : { stage: "Three-year-old (Youngster)", teeth: "Permanent central incisors in full wear; intermediate permanent incisors erupt around 3.5 years.", note: "Common age to start gentle backing in warmbloods; slow-maturing breeds (Icelandic, Iberian, draught) often start at 4–5." };
    if (yr === 4) return DE
      ? { stage: "Vierjähriger", teeth: "Bleibende Mittelzähne in Reibung; ab ca. 4,5 Jahren brechen die bleibenden Eckzähne (Z3) sowie bei Hengsten/Wallachen oft die Hengstzähne durch.", note: "Die meisten Gliedmaßen-Wachstumsfugen schließen sich; Rückenwirbel reifen oft bis zum 6. Lebensjahr." }
      : { stage: "Four-year-old", teeth: "Permanent intermediates in wear; permanent corner incisors (and canine/wolf teeth in most males) erupt around 4.5 years.", note: "Most limb growth plates are closed, though spinal vertebrae continue fusing until roughly age 5.5–6." };
    if (yr === 5) return DE
      ? { stage: "Fünfjähriger (Vollzahnig)", teeth: "Vollständiges bleibendes Gebiss (‚Vollzahnig‘): Alle 12 bleibenden Schneidezähne sind vorhanden und zeigen tiefe Kunden (Vertiefungen).", note: "Übergang ins junge Erwachsenenalter – bei den meisten Rassen ist das Höhenwachstum abgeschlossen." }
      : { stage: "Five-year-old (Full mouth)", teeth: "'Full mouth': all 12 permanent incisors have erupted and are coming into level wear, with clear dark enamel cups.", note: "Transition into physical adulthood—height growth is largely finished in most breeds." };
    if (yr <= 9) return DE
      ? { stage: "Junges Erwachsenenalter", teeth: "Die Kunden auf den unteren Schneidezähnen reiben sich der Reihe nach ab (ca. 6 J. Zangen, 7 J. Mittelzähne, 8 J. Eckzähne). Mit ca. 7 Jahren erscheint oft der ‚7-Jahres-Einbiss‘ am oberen Eckzahn.", note: "Leistungsstarke Ausbildungs- und Aufbaujahre mit voller körperlicher Belastbarkeit." }
      : { stage: "Young adult", teeth: "Cups wear smooth on lower incisors in sequence (roughly central at 6, intermediate at 7, corner at 8). A notch ('7-year hook') often appears on the upper corner incisor around age 7.", note: "Strong training and athletic development years with full skeletal maturity." };
    if (yr <= 15) return DE
      ? { stage: "Bestes Leistungsalter", teeth: "Ab ca. 10 Jahren erscheint oben am Eckzahn die Galvayne-Rinne (dunkle Längsfurche am Zahnfleischrand) und wandert bis ca. 15 Jahre bis zur Zahnmitte hinab. Der Zahnwinkel wird spitzer.", note: "Viele Dressur-, Spring- und Distanzpferde erreichen zwischen 10 und 15 Jahren ihre Bestform." }
      : { stage: "Prime adult", teeth: "Galvayne's groove appears at the gumline of the upper corner incisor near age 10 and extends roughly halfway down the tooth by age 15. Incisor angle begins sloping forward.", note: "Peak athletic prime for dressage, jumping, endurance and trail horses." };
    if (yr <= 20) return DE
      ? { stage: "Erfahrener Routinier", teeth: "Die Galvayne-Rinne reicht mit ca. 20 Jahren über die gesamte Länge des oberen Eckzahns. Die Kauflächen werden zunehmend dreieckig, die Schneidezähne stehen schräger nach vorn.", note: "Bei guter Zahnpflege und Bewegung bleiben viele Pferde bis über 20 Jahre aktiv und leistungsfähig." }
      : { stage: "Mature adult", teeth: "By roughly age 20, Galvayne's groove runs the full length of the upper corner incisor; occlusal surfaces shift from rounded to triangular.", note: "With routine dental care and conditioning, many horses remain active well into their late teens and early twenties." };
    if (yr <= 25) return DE
      ? { stage: "Senior-Pferd", teeth: "Die Galvayne-Rinne wächst von oben wieder heraus (mit ca. 25 Jahren nur noch in der unteren Zahnhälfte sichtbar). Ab diesem Alter werden Schätzungen anhand der Zähne zunehmend ungenau.", note: "Senioren profitieren von regelmäßiger Zahnkontrolle, angepasster Raufutterstruktur und sanfter, täglicher Bewegung." }
      : { stage: "Senior horse", teeth: "Galvayne's groove begins receding from the gumline (covering only the lower half by ~25). Beyond age 15–20, dental age estimates become progressively rougher.", note: "Seniors benefit from regular dental floating, digestible forage, and consistent gentle movement." };
    return DE
      ? { stage: "Hochbetagter Senior (26+ Jahre)", teeth: "Ab ca. 30 Jahren ist die Galvayne-Rinne ganz verschwunden; Zähne stehen sehr flach, manche Backenzähne können stark abgenutzt sein (‚glattes Gebiss‘).", note: "Ponys und Robustrassen erreichen häufig 30–35 Jahre, vereinzelt sogar über 40 Jahre." }
      : { stage: "Geriatric senior (26+ years)", teeth: "By ~30 years Galvayne's groove has grown out completely; incisors slope steeply forward and cheek teeth may be worn smooth.", note: "Ponies and hardy native breeds routinely live into their early 30s, occasionally exceeding 40." };
  }

  function renderTabs() {
    return `<div class="studio-tabs" role="tablist">${TABS.map((t) =>
      `<button type="button" role="tab" data-tab="${t.id}" aria-selected="${t.id === activeTab}">${esc(DE ? t.de : t.en)}</button>`
    ).join("")}</div>`;
  }

  function renderHandsTab() {
    const cm = Math.max(60, Math.min(220, st.cm));
    const inches = cm / 2.54;
    const hands = cmToHands(cm);
    const ftIn = cmToFtIn(cm);
    const isPony = cm <= 148;
    const matches = breeds.filter((b) => cm >= b.hMin && cm <= b.hMax).slice(0, 8);

    return `<section class="card">
      <div class="calc-grid">
        <div>
          <h2>${DE ? "Hands, Zentimeter & Zoll umrechnen" : "Convert hands, centimetres & inches"}</h2>
          <p class="muted small">${DE ? "1 Hand = 4 Zoll = 10,16 cm. Die Zahl nach dem Punkt zählt einzelne Zoll von 0 bis 3 (auf 15.3 hh folgt direkt 16.0 hh)." : "1 hand = 4 inches = 10.16 cm. The digit after the dot counts whole inches from 0 to 3 (15.3 hh jumps directly to 16.0 hh)."}</p>
          <div class="calc-fields">
            <label class="calc-field">
              <span>${DE ? "Stockmaß in cm" : "Height in cm"}</span>
              <input type="number" id="c-cm" min="60" max="220" step="1" value="${Math.round(cm)}">
            </label>
            <label class="calc-field">
              <span>${DE ? "Größe in Hands (hh)" : "Height in hands (hh)"}</span>
              <input type="text" id="c-hh" value="${hands}" placeholder="15.2">
            </label>
            <label class="calc-field">
              <span>${DE ? "Größe in Zoll (in)" : "Height in inches (in)"}</span>
              <input type="number" id="c-in" min="24" max="87" step="0.5" value="${(Math.round(inches * 2) / 2).toFixed(1)}">
            </label>
          </div>
          <label class="calc-slider-lbl">
            <span>${DE ? "Schnell schieben" : "Quick slider"}: <strong>${Math.round(cm)} cm</strong></span>
            <input type="range" id="c-cm-range" min="65" max="210" step="1" value="${Math.round(cm)}">
          </label>
          <div class="presets" style="margin-top:10px;">
            ${[
              [102, "10.0 hh (Shetland)"],
              [148, DE ? "14.2 hh (FEI Ponygrenze)" : "14.2 hh (FEI pony cutoff)"],
              [157, "15.2 hh (Quarter Horse)"],
              [168, "16.2 hh (Warmblood)"],
              [178, "17.2 hh (Shire)"],
            ].map(([v, lbl]) => `<button type="button" data-preset-cm="${v}">${esc(lbl)}</button>`).join("")}
          </div>
        </div>

        <div class="calc-result-box">
          <span class="control-label">${DE ? "Ergebnis" : "Converted height"}</span>
          <div class="calc-big">${hands} hh</div>
          <div class="calc-sub-grid">
            <div><span>${DE ? "Zentimeter" : "Centimetres"}</span><strong>${Math.round(cm)} cm</strong></div>
            <div><span>${DE ? "Meter" : "Metres"}</span><strong>${fmtNum(cm / 100, 2)} m</strong></div>
            <div><span>${DE ? "Zoll" : "Inches"}</span><strong>${fmtNum(inches, 1)} in</strong></div>
            <div><span>${DE ? "Fuß & Zoll" : "Feet & inches"}</span><strong>${ftIn}</strong></div>
          </div>
          <div class="calc-badge ${isPony ? "is-pony" : "is-horse"}">
            ${isPony
              ? (DE ? "FEI-Einstufung: Pony (≤ 148 cm / 14.2 hh ohne Eisen)" : "FEI classification: Pony (≤ 148 cm / 14.2 hh unshod)")
              : (DE ? "FEI-Einstufung: Großpferd (> 148 cm / 14.2 hh)" : "FEI classification: Horse (> 148 cm / 14.2 hh)")}
          </div>
        </div>
      </div>

      <div style="margin-top:18px;padding-top:14px;border-top:1px solid var(--line);">
        <h3 style="margin:0 0 8px;font-family:var(--font-display);font-size:18px;">${DE ? `Rassen im Atlas rund um ${Math.round(cm)} cm (${hands} hh)` : `Breeds in the atlas around ${Math.round(cm)} cm (${hands} hh)`}</h3>
        ${matches.length
          ? `<div class="pill-row">${matches.map((b) => `<a class="pill-link" href="${esc(b.url)}">${esc(b.name)} <span>${b.draw} cm</span></a>`).join("")}</div>`
          : `<p class="muted small">${DE ? "Keine Rasse hat exakt diesen Standardbereich – vergleiche Extremgrößen im Haupttool." : "No breed standard spans this exact height—compare extreme sizes in the main tool."}</p>`}
      </div>
    </section>`;
  }

  function renderWeightTab() {
    const isImp = st.wUnit === "imperial";
    const gIn = st.girthCm / 2.54;
    const lIn = st.lengthCm / 2.54;
    // Carroll & Huntington (1988): weight_lb = (girth_in^2 * length_in) / divisor
    // Standard divisors: adult 330 (11877 in cm/kg), yearling 301, weanling 280
    const divIn = st.wType === "weanling" ? 280 : st.wType === "yearling" ? 301 : 330;
    const wtLb = (gIn * gIn * lIn) / divIn;
    const wtKg = wtLb * 0.45359237;
    const lowKg = Math.round(wtKg * 0.95);
    const highKg = Math.round(wtKg * 1.05);
    const lowLb = Math.round(wtLb * 0.95);
    const highLb = Math.round(wtLb * 1.05);

    const matches = breeds.filter((b) => b.wMin && b.wMax && wtKg >= b.wMin && wtKg <= b.wMax).slice(0, 6);

    return `<section class="card">
      <div class="calc-grid">
        <div>
          <div class="calc-head-row">
            <h2>${DE ? "Pferdegewicht berechnen (ohne Waage)" : "Estimate horse weight (without a scale)"}</h2>
            <div class="seg" role="group">
              <button type="button" data-wunit="metric" aria-pressed="${!isImp}">cm / kg</button>
              <button type="button" data-wunit="imperial" aria-pressed="${isImp}">in / lb</button>
            </div>
          </div>
          <p class="muted small">${DE ? "Formel nach Carroll & Huntington (1988): Brustumfang² × Körperlänge ÷ 11.877. Genauigkeit typischerweise innerhalb von ±5 %." : "Carroll & Huntington (1988) formula: (Heart girth² × Body length) ÷ 11,877 (metric) or ÷ 330 (imperial). Typically accurate within ±5%."}</p>

          <div class="calc-fields">
            <label class="calc-field">
              <span>${DE ? `Brustumfang / Gurtlage (${isImp ? "Zoll" : "cm"})` : `Heart girth (${isImp ? "inches" : "cm"})`}</span>
              <input type="number" id="w-girth" min="${isImp ? 35 : 90}" max="${isImp ? 105 : 265}" step="1" value="${isImp ? Math.round(gIn) : Math.round(st.girthCm)}">
            </label>
            <label class="calc-field">
              <span>${DE ? `Körperlänge: Buggelenk → Sitzbeinhöcker (${isImp ? "Zoll" : "cm"})` : `Body length: point of shoulder → buttock (${isImp ? "inches" : "cm"})`}</span>
              <input type="number" id="w-len" min="${isImp ? 35 : 90}" max="${isImp ? 95 : 240}" step="1" value="${isImp ? Math.round(lIn) : Math.round(st.lengthCm)}">
            </label>
            <label class="calc-field">
              <span>${DE ? "Altersklasse" : "Horse age class"}</span>
              <select id="w-type">
                <option value="adult" ${st.wType === "adult" ? "selected" : ""}>${DE ? "Ausgewachsenes Pferd / Pony" : "Adult horse / pony (÷ 330 / 11,877)"}</option>
                <option value="yearling" ${st.wType === "yearling" ? "selected" : ""}>${DE ? "Jährling (1–2 Jahre)" : "Yearling (÷ 301)"}</option>
                <option value="weanling" ${st.wType === "weanling" ? "selected" : ""}>${DE ? "Absetzer (< 1 Jahr)" : "Weanling (÷ 280)"}</option>
              </select>
            </label>
          </div>

          <figure class="calc-diagram">
            <svg viewBox="0 0 720 430" role="img" aria-label="${DE ? "Messpunkte für Brustumfang und Körperlänge" : "Measuring heart girth and body length on a horse"}">
              <image href="/img/colours/web/bay.webp" x="0" y="-10" width="720" height="445" preserveAspectRatio="xMidYMid meet" opacity="0.92"/>
              <!-- Heart girth vertical loop behind elbow/withers (projected onto bay.webp) -->
              <ellipse cx="377" cy="165" rx="15" ry="74" fill="none" stroke="#2f6db5" stroke-width="5" stroke-dasharray="10 6"/>
              <rect x="284" y="256" width="186" height="28" rx="14" fill="#2f6db5"/>
              <text x="377" y="275" text-anchor="middle" fill="#fff" font-size="14.5" font-weight="700">${DE ? "1. Brustumfang (Gurtlage)" : "1. Heart girth"}</text>
              <!-- Body length line: point of buttock (134,165) -> point of shoulder (462,196) -->
              <line x1="134" y1="165" x2="462" y2="196" stroke="#a7421d" stroke-width="5" stroke-dasharray="10 6"/>
              <circle cx="134" cy="165" r="8" fill="#a7421d" stroke="#fff" stroke-width="2.5"/>
              <circle cx="462" cy="196" r="8" fill="#a7421d" stroke="#fff" stroke-width="2.5"/>
              <rect x="182" y="128" width="234" height="28" rx="14" fill="#a7421d"/>
              <text x="299" y="147" text-anchor="middle" fill="#fff" font-size="14.5" font-weight="700">${DE ? "2. Körperlänge (Bug → Sitzbein)" : "2. Body length (shoulder → buttock)"}</text>
            </svg>
          </figure>
        </div>

        <div class="calc-result-box">
          <span class="control-label">${DE ? "Geschätztes Körpergewicht" : "Estimated body weight"}</span>
          <div class="calc-big">${isImp ? `${Math.round(wtLb).toLocaleString("en-US")} lb` : `${Math.round(wtKg)} kg`}</div>
          <div class="calc-sub-grid">
            <div><span>${DE ? "Kilogramm" : "Kilograms"}</span><strong>${Math.round(wtKg)} kg</strong></div>
            <div><span>${DE ? "Pfund (lb)" : "Pounds (lb)"}</span><strong>${Math.round(wtLb).toLocaleString("en-US")} lb</strong></div>
            <div><span>${DE ? "±5 % Messspanne (kg)" : "±5% accuracy range (kg)"}</span><strong>${lowKg}–${highKg} kg</strong></div>
            <div><span>${DE ? "±5 % Messspanne (lb)" : "±5% accuracy range (lb)"}</span><strong>${lowLb}–${highLb} lb</strong></div>
          </div>
          <p class="small muted" style="margin:10px 0 0;">${DE ? "Hinweis: Für Medikamenten- und Wurmkurdosierungen immer tierärztlichen Rat einholen oder eine geeichte Pferdewaage nutzen." : "Note: Always consult a veterinarian or use a calibrated equine scale before dosing medications."}</p>
          ${matches.length ? `<div style="margin-top:14px;"><span class="control-label">${DE ? "Rassen in dieser Gewichtsklasse" : "Breeds in this weight class"}</span><div class="pill-row" style="margin-top:6px;">${matches.map((b) => `<a class="pill-link" href="${esc(b.url)}">${esc(b.name)}</a>`).join("")}</div></div>` : ""}
        </div>
      </div>
    </section>`;
  }

  function renderBlanketTab() {
    const isImp = st.rugUnit === "imperial";
    let matched;
    if (st.rugMode === "chest") {
      const targetCm = st.chestCm;
      matched = rugSizes.reduce((best, r) => (Math.abs(r.chestCm - targetCm) < Math.abs(best.chestCm - targetCm) ? r : best), rugSizes[0]);
    } else {
      const targetEu = st.backCm;
      matched = rugSizes.reduce((best, r) => (Math.abs(r.eu - targetEu) < Math.abs(best.eu - targetEu) ? r : best), rugSizes[0]);
    }

    return `<section class="card">
      <div class="calc-grid">
        <div>
          <div class="calc-head-row">
            <h2>${DE ? "Pferdedecken-Größenrechner (EU · US · UK)" : "Horse blanket & rug size converter (US · UK · EU)"}</h2>
            <div class="seg" role="group">
              <button type="button" data-runit="metric" aria-pressed="${!isImp}">cm</button>
              <button type="button" data-runit="imperial" aria-pressed="${isImp}">inches</button>
            </div>
          </div>
          <p class="muted small">${DE ? "In Europa wird die Rückenlänge (Widerrist bis Schweifansatz) gemessen, in den USA und Großbritannien die Seitenlänge (Brustmitte bis Hinterhand)." : "US and UK rug sizes measure from the centre of the chest along the side to the edge of the tail, while EU sizes measure back length from withers to tail."}</p>

          <div class="seg" role="group" style="margin:8px 0 12px;">
            <button type="button" data-rmode="back" aria-pressed="${st.rugMode === "back"}">${DE ? "Rückenlänge (EU-Methode)" : "Back length (EU method)"}</button>
            <button type="button" data-rmode="chest" aria-pressed="${st.rugMode === "chest"}">${DE ? "Brust → Hinterhand (US/UK)" : "Chest → tail (US/UK method)"}</button>
          </div>

          ${st.rugMode === "back"
            ? `<label class="calc-field"><span>${DE ? `Rückenlänge Widerrist → Schweifansatz (${isImp ? "Zoll" : "cm"})` : `Back length: withers → tail (${isImp ? "in" : "cm"})`}</span><input type="number" id="r-back" min="${isImp ? 30 : 80}" max="${isImp ? 72 : 185}" value="${isImp ? Math.round(st.backCm / 2.54) : Math.round(st.backCm)}"></label>`
            : `<label class="calc-field"><span>${DE ? `Seitenlänge Brustmitte → Schweifkante (${isImp ? "Zoll" : "cm"})` : `Side length: centre of chest → tail (${isImp ? "in" : "cm"})`}</span><input type="number" id="r-chest" min="${isImp ? 48 : 120}" max="${isImp ? 92 : 235}" value="${isImp ? Math.round(st.chestCm / 2.54) : Math.round(st.chestCm)}"></label>`}
        </div>

        <div class="calc-result-box">
          <span class="control-label">${DE ? "Empfohlene Deckengröße" : "Recommended blanket / rug size"}</span>
          <div class="calc-big">${DE ? `${matched.eu} cm (EU)` : `${matched.us}" (US) · ${matched.uk} (UK)`}</div>
          <div class="calc-sub-grid">
            <div><span>${DE ? "EU (Rückenlänge)" : "EU (back length)"}</span><strong>${matched.eu} cm</strong></div>
            <div><span>${DE ? "US (Zoll)" : "US (inches)"}</span><strong>${matched.us}"</strong></div>
            <div><span>${DE ? "UK / AU (Fuß-Zoll)" : "UK / AU (ft-in)"}</span><strong>${matched.uk}</strong></div>
            <div><span>${DE ? "Typische Rassen" : "Typical breeds"}</span><strong>${esc(DE ? matched.exampleDe : matched.exampleEn)}</strong></div>
          </div>
          <p class="small muted" style="margin:10px 0 0;">${DE ? "Tipp: Bei breiter Brust (Kaltblut, Friese, Quarter Horse) zwischen zwei Größen lieber die größere wählen." : "Tip: Between two sizes—especially on broad-chested draught, Baroque or stock breeds—size up to avoid shoulder rubbing."}</p>
        </div>
      </div>

      <div class="table-scroll" style="margin-top:16px;">
        <table class="data-table">
          <thead><tr><th>EU (cm)</th><th>US (in)</th><th>UK / AU</th><th>${DE ? "Seitenmaß (cm)" : "Chest-to-tail (cm)"}</th><th>${DE ? "Typische Rassen" : "Typical breeds"}</th></tr></thead>
          <tbody>${rugSizes.map((r) => `<tr class="${r.eu === matched.eu ? "is-hl-row" : ""}"><td><strong>${r.eu} cm</strong></td><td>${r.us}"</td><td>${r.uk}</td><td>~${r.chestCm} cm</td><td>${esc(DE ? r.exampleDe : r.exampleEn)}</td></tr>`).join("")}</tbody>
        </table>
      </div>
    </section>`;
  }

  function renderAgeTab() {
    const yr = st.age;
    const hum = horseHumanAge(yr);
    const info = ageInfo(yr);

    return `<section class="card">
      <div class="calc-grid">
        <div>
          <h2>${DE ? "Pferdealter in Menschenjahre & Zahnalter" : "Horse age in human years & dental aging guide"}</h2>
          <p class="muted small">${DE ? "Pferde reifen in den ersten 5 Jahren sehr rasch und altern danach deutlich gleichmäßiger (Richtwert: Jahr 1 ≈ 6,5, Jahr 5 ≈ 24,5, ab dem 6. Jahr ca. +2,5 Menschenjahre pro Pferdejahr)." : "Horses mature quickly in their first five years and age more steadily afterward (widely used veterinary heuristic: 1 yr ≈ 6.5 human yrs, 5 yrs ≈ 24.5, then +2.5 human yrs per year)."}</p>
          <label class="calc-slider-lbl" style="margin-top:14px;">
            <span>${DE ? "Alter des Pferdes" : "Horse's age"}: <strong>${yr} ${DE ? (yr === 1 ? "Jahr" : "Jahre") : (yr === 1 ? "year" : "years")}</strong></span>
            <input type="range" id="a-age" min="0" max="35" step="1" value="${yr}">
          </label>
          <div class="presets" style="margin-top:10px;">
            ${[0, 2, 5, 7, 10, 15, 20, 25, 30].map((v) => `<button type="button" data-preset-age="${v}" aria-pressed="${v === yr}">${v} ${DE ? "J." : "yr"}</button>`).join("")}
          </div>
          <div class="calc-dental-box" style="margin-top:16px;">
            <span class="control-label">${DE ? "Typische Zahnmerkmale in diesem Alter" : "Typical dental landmarks at this age"}</span>
            <p style="margin:6px 0 8px;">${esc(info.teeth)}</p>
            <p class="muted small" style="margin:0;">${esc(info.note)}</p>
          </div>
        </div>

        <div class="calc-result-box">
          <span class="control-label">${DE ? "Entwicklungsvergleich" : "Developmental equivalent"}</span>
          <div class="calc-big">≈ ${fmtNum(hum, hum % 1 ? 1 : 0)} ${DE ? "Menschenjahre" : "human years"}</div>
          <div class="calc-badge is-horse" style="margin-top:10px;">${esc(info.stage)}</div>
          <p class="small muted" style="margin:12px 0 0;">${DE ? "Wichtig: Der Vergleich ist ein pädagogisches Entwicklungsmodell, keine biologische Formel. Auch die Zahnaltersschätzung (Muylle et al. 1996) schwankt je nach Boden, Fütterung und Rasse ab ca. 10–15 Jahren um mehrere Jahre." : "Note: Human-year conversion is an educational developmental analogy, not a literal biological law. Dental aging (Muylle et al. 1996) also varies by soil grit, diet and genetics, becoming approximate past age 10–15."}</p>
        </div>
      </div>
    </section>`;
  }

  function renderRiderTab() {
    const isImp = st.rUnit === "imperial";
    const horse = byId[st.horseId] || breeds[0];
    const hCm = st.horseHeightCm;
    const hKg = st.horseWeightKg;
    const totalLoadKg = st.riderWeightKg + st.tackWeightKg;
    const ratio = (totalLoadKg / hKg) * 100;

    let statusClass = "is-good";
    let statusText = DE
      ? `≤ 15 % (${fmtNum(ratio, 1)} %): Im gut verträglichen Bereich laut Forschung (Powell et al. 2008).`
      : `≤ 15% (${fmtNum(ratio, 1)}%): Well within comfortable research guidelines (Powell et al. 2008).`;
    if (ratio > 20) {
      statusClass = "is-warn";
      statusText = DE
        ? `> 20 % (${fmtNum(ratio, 1)} %): Überschreitet die in Studien (Powell 2008, Dyson 2020) beschriebene Belastungsgrenze – schwerere/kräftigere Rasse erwägen.`
        : `> 20% (${fmtNum(ratio, 1)}%): Exceeds published equine welfare thresholds (Powell 2008, Dyson 2020)—consider a larger or heavier-boned breed.`;
    } else if (ratio > 15) {
      statusClass = "is-mid";
      statusText = DE
        ? `15–20 % (${fmtNum(ratio, 1)} %): Mittlerer Bereich – stark abhängig von Trainingszustand, Körperbau, Sattelanpassung und Reitbalance (Dyson et al. 2020).`
        : `15–20% (${fmtNum(ratio, 1)}%): Moderate range—depends heavily on horse fitness, conformation, saddle fit and rider balance (Dyson et al. 2020).`;
    }

    // Build to-scale SVG comparing rider height next to horse withers height
    const maxCm = Math.max(210, st.riderHeightCm + 15, hCm + 45);
    const scale = 210 / maxCm; // px per cm
    const groundY = 236;
    const horseDrawH = (hCm / (horse.withersRatio || 0.78)) * scale;
    const horseW = horseDrawH * 1.18;
    const humanH = st.riderHeightCm * scale;
    const withersY = groundY - hCm * scale;

    return `<section class="card">
      <div class="calc-grid">
        <div>
          <div class="calc-head-row">
            <h2>${DE ? "Reiter-Pferd-Verhältnis & Größenvergleich" : "Rider-to-horse size & weight ratio visualizer"}</h2>
            <div class="seg" role="group">
              <button type="button" data-runit2="metric" aria-pressed="${!isImp}">cm / kg</button>
              <button type="button" data-runit2="imperial" aria-pressed="${isImp}">in / lb</button>
            </div>
          </div>
          <p class="muted small">${DE ? "Berechnet das Verhältnis aus Reiter + Sattelzeug zum Pferdegewicht auf Basis veröffentlichter Studien (Powell et al. 2008; Dyson et al. 2020) und zeigt Reiter und Rasse maßstabsgetreu nebeneinander." : "Computes rider + tack load as a percentage of horse body weight using published equine biomechanics research (Powell et al. 2008; Dyson et al. 2020) alongside a to-scale height view."}</p>

          <div class="calc-fields">
            <label class="calc-field">
              <span>${DE ? "Pferderasse wählen" : "Pick a horse breed"}</span>
              <select id="rm-breed">${breeds.filter((b) => b.wMin).map((b) => `<option value="${b.id}" ${b.id === st.horseId ? "selected" : ""}>${esc(b.name)} (${b.draw} cm · ~${Math.round((b.wMin + b.wMax) / 2)} kg)</option>`).join("")}</select>
            </label>
            <label class="calc-field">
              <span>${DE ? `Reitergröße (${isImp ? "Zoll" : "cm"})` : `Rider height (${isImp ? "inches" : "cm"})`}</span>
              <input type="number" id="rm-rh" min="${isImp ? 40 : 100}" max="${isImp ? 84 : 215}" value="${isImp ? Math.round(st.riderHeightCm / 2.54) : Math.round(st.riderHeightCm)}">
            </label>
            <label class="calc-field">
              <span>${DE ? `Reitergewicht (${isImp ? "lb" : "kg"})` : `Rider weight (${isImp ? "lb" : "kg"})`}</span>
              <input type="number" id="rm-rw" min="${isImp ? 40 : 18}" max="${isImp ? 330 : 150}" value="${isImp ? Math.round(st.riderWeightKg * 2.20462) : Math.round(st.riderWeightKg)}">
            </label>
            <label class="calc-field">
              <span>${DE ? `Sattel & Ausrüstung (${isImp ? "lb" : "kg"})` : `Saddle & tack (${isImp ? "lb" : "kg"})`}</span>
              <input type="number" id="rm-tw" min="0" max="${isImp ? 65 : 30}" value="${isImp ? Math.round(st.tackWeightKg * 2.20462) : Math.round(st.tackWeightKg)}">
            </label>
            <label class="calc-field">
              <span>${DE ? `Pferdegewicht (${isImp ? "lb" : "kg"})` : `Horse body weight (${isImp ? "lb" : "kg"})`}</span>
              <input type="number" id="rm-hw" min="${isImp ? 150 : 70}" max="${isImp ? 2600 : 1200}" value="${isImp ? Math.round(hKg * 2.20462) : Math.round(hKg)}">
            </label>
          </div>
        </div>

        <div class="calc-result-box">
          <span class="control-label">${DE ? "Maßstab & Gewichtsverhältnis" : "To-scale view & load ratio"}</span>
          <svg viewBox="0 0 420 265" class="rider-svg" role="img" aria-label="${DE ? "Maßstabsvergleich Reiter und Pferd" : "To-scale rider and horse comparison"}">
            <line x1="16" y1="${groundY}" x2="404" y2="${groundY}" stroke="currentColor" stroke-width="1.5" opacity="0.35"/>
            <line x1="16" y1="${withersY.toFixed(1)}" x2="404" y2="${withersY.toFixed(1)}" stroke="#a7421d" stroke-width="1.2" stroke-dasharray="5 4" opacity="0.6"/>
            <text x="20" y="${(withersY - 5).toFixed(1)}" font-size="11" fill="#a7421d" font-weight="700">${DE ? "Widerrist" : "Withers"} ${hCm} cm (${cmToHands(hCm)} hh)</text>
            <!-- Rider silhouette -->
            <g transform="translate(88 ${(groundY - humanH).toFixed(1)}) scale(${(humanH / 175).toFixed(4)})" fill="#536876" opacity="0.78">
              <circle cx="0" cy="14" r="12"/>
              <path d="M-14 34 C-14 28 -8 26 0 26 C8 26 14 28 14 34 L19 88 L11 89 L9 54 L9 102 L12 175 L2 175 L0 112 L-2 175 L-12 175 L-9 102 L-9 54 L-11 89 L-19 88 Z"/>
            </g>
            <text x="88" y="254" text-anchor="middle" font-size="11.5" fill="currentColor" font-weight="700">${DE ? "Reiter" : "Rider"} ${st.riderHeightCm} cm</text>
            <!-- Horse image -->
            <image href="/img/horses/web/${esc(horse.id)}.webp" x="${(265 - horseW / 2).toFixed(1)}" y="${(groundY - horseDrawH).toFixed(1)}" width="${horseW.toFixed(1)}" height="${horseDrawH.toFixed(1)}" preserveAspectRatio="xMidYMax meet"/>
            <text x="265" y="254" text-anchor="middle" font-size="11.5" fill="currentColor" font-weight="700">${esc(horse.name)}</text>
          </svg>

          <div class="calc-big" style="margin-top:6px;">${fmtNum(ratio, 1)}% <span style="font-size:15px;font-weight:600;color:var(--ink-3);">${DE ? "des Pferdegewichts" : "of horse body weight"}</span></div>
          <div class="ratio-meter"><span style="width:${Math.min(100, (ratio / 25) * 100).toFixed(1)}%" class="${statusClass}"></span></div>
          <div class="calc-badge ${statusClass}" style="margin-top:8px;">${esc(statusText)}</div>
          <p class="small muted" style="margin:8px 0 0;">${DE ? `Gesamtlast: ${Math.round(totalLoadKg)} kg (${Math.round(totalLoadKg * 2.20462)} lb) · Pferd: ${Math.round(hKg)} kg. Orientierungshilfe aus der Forschung, keine tierärztliche Beratung.` : `Total carried load: ${Math.round(totalLoadKg)} kg (${Math.round(totalLoadKg * 2.20462)} lb) · Horse: ${Math.round(hKg)} kg. Educational research guideline—not veterinary or riding-safety advice.`}</p>
        </div>
      </div>
    </section>`;
  }

  function render() {
    let panel = "";
    if (activeTab === "hands") panel = renderHandsTab();
    else if (activeTab === "weight") panel = renderWeightTab();
    else if (activeTab === "blanket") panel = renderBlanketTab();
    else if (activeTab === "age") panel = renderAgeTab();
    else panel = renderRiderTab();

    root.innerHTML = renderTabs() + panel;

    root.querySelectorAll("[data-tab]").forEach((btn) =>
      btn.addEventListener("click", () => {
        activeTab = btn.dataset.tab;
        history.replaceState(null, "", `#tab=${activeTab}`);
        render();
      })
    );

    if (activeTab === "hands") {
      document.getElementById("c-cm").addEventListener("change", (e) => { st.cm = Math.max(60, Math.min(220, +e.target.value || 157)); render(); });
      document.getElementById("c-in").addEventListener("change", (e) => { st.cm = Math.max(60, Math.min(220, (+e.target.value || 62) * 2.54)); render(); });
      document.getElementById("c-hh").addEventListener("change", (e) => { const v = parseHandsToCm(e.target.value); if (v) { st.cm = v; render(); } });
      document.getElementById("c-cm-range").addEventListener("input", (e) => { st.cm = +e.target.value; render(); });
      root.querySelectorAll("[data-preset-cm]").forEach((b) => b.addEventListener("click", () => { st.cm = +b.dataset.presetCm; render(); }));
    } else if (activeTab === "weight") {
      root.querySelectorAll("[data-wunit]").forEach((b) => b.addEventListener("click", () => { st.wUnit = b.dataset.wunit; render(); }));
      document.getElementById("w-girth").addEventListener("change", (e) => {
        const v = +e.target.value || 188;
        st.girthCm = st.wUnit === "imperial" ? v * 2.54 : v;
        render();
      });
      document.getElementById("w-len").addEventListener("change", (e) => {
        const v = +e.target.value || 162;
        st.lengthCm = st.wUnit === "imperial" ? v * 2.54 : v;
        render();
      });
      document.getElementById("w-type").addEventListener("change", (e) => { st.wType = e.target.value; render(); });
    } else if (activeTab === "blanket") {
      root.querySelectorAll("[data-runit]").forEach((b) => b.addEventListener("click", () => { st.rugUnit = b.dataset.runit; render(); }));
      root.querySelectorAll("[data-rmode]").forEach((b) => b.addEventListener("click", () => { st.rugMode = b.dataset.rmode; render(); }));
      const rb = document.getElementById("r-back");
      if (rb) rb.addEventListener("change", (e) => { const v = +e.target.value || 145; st.backCm = st.rugUnit === "imperial" ? v * 2.54 : v; render(); });
      const rc = document.getElementById("r-chest");
      if (rc) rc.addEventListener("change", (e) => { const v = +e.target.value || 198; st.chestCm = st.rugUnit === "imperial" ? v * 2.54 : v; render(); });
    } else if (activeTab === "age") {
      document.getElementById("a-age").addEventListener("input", (e) => { st.age = +e.target.value; render(); });
      root.querySelectorAll("[data-preset-age]").forEach((b) => b.addEventListener("click", () => { st.age = +b.dataset.presetAge; render(); }));
    } else if (activeTab === "rider") {
      root.querySelectorAll("[data-runit2]").forEach((b) => b.addEventListener("click", () => { st.rUnit = b.dataset.runit2; render(); }));
      document.getElementById("rm-breed").addEventListener("change", (e) => {
        st.horseId = e.target.value;
        const b = byId[st.horseId];
        if (b) {
          st.horseHeightCm = b.draw;
          if (b.wMin && b.wMax) st.horseWeightKg = Math.round((b.wMin + b.wMax) / 2);
        }
        render();
      });
      document.getElementById("rm-rh").addEventListener("change", (e) => { const v = +e.target.value || 170; st.riderHeightCm = Math.round(st.rUnit === "imperial" ? v * 2.54 : v); render(); });
      document.getElementById("rm-rw").addEventListener("change", (e) => { const v = +e.target.value || 68; st.riderWeightKg = st.rUnit === "imperial" ? v / 2.20462 : v; render(); });
      document.getElementById("rm-tw").addEventListener("change", (e) => { const v = +e.target.value || 0; st.tackWeightKg = st.rUnit === "imperial" ? v / 2.20462 : v; render(); });
      document.getElementById("rm-hw").addEventListener("change", (e) => { const v = +e.target.value || 500; st.horseWeightKg = st.rUnit === "imperial" ? v / 2.20462 : v; render(); });
    }
  }

  render();
})();

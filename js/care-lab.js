/*
 * Interactive Toxic Plants for Horses Lookup (/care/ & /de/pferdehaltung/).
 * Filter by risk level, hay toxicity, or search across EN / DE / Latin botanical names.
 */
(function () {
  "use strict";

  const root = document.getElementById("toxic-plants-studio");
  const data = window.CARE_DATA;
  if (!root || !data || !data.plants) return;

  const DE = document.documentElement.lang === "de";
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const norm = (s) => String(s || "").toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");

  const riskMap = Object.fromEntries(data.risks.map((r) => [r.id, r]));
  const st = { q: "", risk: "all", hayOnly: false };

  function render() {
    const qn = norm(st.q.trim());
    const list = data.plants.filter((p) => {
      if (st.risk !== "all" && p.risk !== st.risk) return false;
      if (st.hayOnly && !p.hayToxic) return false;
      if (!qn) return true;
      return norm(p.name).includes(qn) || norm(p.other).includes(qn) || norm(p.latin).includes(qn) || norm(p.toxin).includes(qn) || norm(p.signs).includes(qn);
    });

    const activeInput = document.activeElement && document.activeElement.id === "tp-q";
    const selPos = activeInput ? document.activeElement.selectionStart : null;

    root.innerHTML = `
      <section class="card">
        <h2>${DE ? "Interaktive Giftpflanzen-Datenbank für Pferde (18 wichtige Gefahren)" : "Interactive toxic plants lookup for horses (18 major hazards)"}</h2>
        <p class="muted small">${DE ? "Durchsuchbar nach deutschem, englischem oder botanischem Namen sowie Giftstoff – markiert zusätzlich, welche Pflanzen getrocknet im Heu giftig bleiben." : "Search by English, German or Latin botanical name or toxin—highlighting which plants stay dangerous even when dried in hay."}</p>
        <div class="gl-controls" style="margin-top:10px;">
          <label class="gl-search-wrap">
            <span class="sr-only">${DE ? "Giftpflanze suchen" : "Search toxic plants"}</span>
            <input type="search" id="tp-q" value="${esc(st.q)}" placeholder="${DE ? "Suchen, z. B. Eibe, Bergahorn, Jakobskreuzkraut, Taxus, Eicheln…" : "Search, e.g. yew, sycamore, ragwort, red maple, Taxus, walnut…"}">
          </label>
          <div class="gl-count muted small"><strong>${list.length}</strong> / ${data.plants.length} ${DE ? "Pflanzen" : "plants"}</div>
        </div>

        <div class="finder-chips" style="margin-top:12px;" role="group">
          <button type="button" class="f-chip ${st.risk === "all" ? "is-on" : ""}" data-risk="all">${DE ? "Alle" : "All"} (${data.plants.length})</button>
          ${data.risks.map((r) => {
            const cnt = data.plants.filter((p) => p.risk === r.id).length;
            return `<button type="button" class="f-chip ${st.risk === r.id ? "is-on" : ""}" data-risk="${r.id}" style="--cc:${r.color}">${esc(r.label)} (${cnt})</button>`;
          }).join("")}
          <button type="button" class="f-chip ${st.hayOnly ? "is-on" : ""}" id="tp-hay" style="--cc:#8c4a1c">${DE ? "⚠ Auch im Heu giftig" : "⚠ Stays toxic in hay"}</button>
        </div>

        <div class="tp-grid" style="margin-top:14px;">
          ${list.length === 0 ? `<p class="muted">${DE ? "Keine passenden Einträge gefunden." : "No matching plants found."}</p>` : list.map((p) => {
            const r = riskMap[p.risk] || { color: "#b91c1c", label: "" };
            return `<article class="tp-card" style="border-top-color:${r.color};">
              <div class="gl-card-head">
                <div>
                  <h3>${esc(p.name)}</h3>
                  <div class="small muted"><em>${esc(p.latin)}</em> · ${DE ? "EN:" : "DE:"} ${esc(p.other)}</div>
                </div>
                <span class="gl-cat-pill" style="color:#fff;border-color:${r.color};background:${r.color};">${esc(r.label)}</span>
              </div>
              <div class="tp-meta small">
                <span><strong>${DE ? "Giftige Teile:" : "Toxic parts:"}</strong> ${esc(p.parts)}</span>
                <span><strong>${DE ? "Giftstoff:" : "Toxin:"}</strong> ${esc(p.toxin)}</span>
              </div>
              <p class="small" style="margin:6px 0 8px;line-height:1.5;">${esc(p.signs)}</p>
              <div class="tp-hay-tag ${p.hayToxic ? "is-danger" : "is-safe"}">
                ${p.hayToxic
                  ? (DE ? "⚠ Bleibt getrocknet im Heu / in der Einstreu gefährlich" : "⚠ Remains hazardous when dried in hay or bedding")
                  : (DE ? "✓ Verliert beim vollständigen Trocknen im Heu weitgehend die Giftigkeit" : "✓ Largely neutralised when thoroughly cured in dry hay")}
              </div>
            </article>`;
          }).join("")}
        </div>
      </section>
    `;

    const qEl = document.getElementById("tp-q");
    qEl.addEventListener("input", (e) => { st.q = e.target.value; render(); });
    if (activeInput) { qEl.focus(); if (selPos !== null) qEl.setSelectionRange(selPos, selPos); }

    root.querySelectorAll("[data-risk]").forEach((btn) =>
      btn.addEventListener("click", () => { st.risk = btn.dataset.risk; render(); })
    );
    document.getElementById("tp-hay").addEventListener("click", () => { st.hayOnly = !st.hayOnly; render(); });
  }

  render();
})();

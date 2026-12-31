/*
 * Interactive Equestrian Disciplines & Breeds Explorer (/disciplines/ & /de/reitsport/).
 */
(function () {
  "use strict";

  const root = document.getElementById("disciplines-studio");
  const data = window.DISCIPLINES_DATA;
  if (!root || !data || !data.disciplines) return;

  const DE = document.documentElement.lang === "de";
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

  let activeId = (location.hash || "").replace(/^#/, "");
  if (!data.disciplines.some((d) => d.id === activeId)) activeId = data.disciplines[0].id;

  function render() {
    const d = data.disciplines.find((x) => x.id === activeId) || data.disciplines[0];
    const top4 = d.breeds.slice(0, 4).map((b) => b.id).join(",");
    const compareUrl = (DE ? "/de/#b=" : "/#b=") + top4;

    root.innerHTML = `
      <section class="card">
        <div class="disc-tabs" role="tablist" aria-label="${DE ? "Reitsport-Disziplinen" : "Equestrian disciplines"}">
          ${data.disciplines.map((x) => `
            <button type="button" role="tab" class="disc-tab ${x.id === d.id ? "is-active" : ""}" style="--dc:${x.color}" data-disc="${x.id}" aria-selected="${x.id === d.id}">
              ${esc(x.short)}
            </button>
          `).join("")}
        </div>

        <div class="disc-hero" style="border-left-color:${d.color};">
          <div class="disc-hero-head">
            <div>
              <span class="disc-badge" style="background:${d.color}">${esc(d.badge)}</span>
              <h2 style="margin:6px 0 4px;">${esc(d.name)}</h2>
            </div>
            <a class="btn-primary" href="${esc(compareUrl)}">${DE ? "Top 4 im Maßstab vergleichen →" : "Compare top 4 to scale →"}</a>
          </div>
          <p style="margin:8px 0 10px;">${esc(d.summary)}</p>
          <div class="disc-meta-grid">
            <div>
              <span class="control-label">${DE ? "Worauf es ankommt" : "What riders & judges look for"}</span>
              <p class="small" style="margin:4px 0 0;">${esc(d.lookFor)}</p>
            </div>
            <div>
              <span class="control-label">${DE ? "Typisches Stockmaß" : "Typical height range"}</span>
              <p class="small" style="margin:4px 0 0;"><strong>${esc(d.height)}</strong></p>
              <p class="small muted" style="margin:4px 0 0;">${DE ? "Verband:" : "Governing body:"} <a href="${esc(d.bodyUrl)}" rel="noopener" target="_blank">${esc(d.bodyLabel)}</a></p>
            </div>
          </div>
        </div>

        <h3 style="margin:18px 0 10px;">${DE ? `Typische Pferderassen für ${d.name} (${d.breeds.length})` : `Standout breeds for ${d.name} (${d.breeds.length})`}</h3>
        <div class="disc-breed-grid">
          ${d.breeds.map((b) => `
            <a class="disc-breed-card" href="${esc(b.url)}">
              <img src="/img/horses/thumb/${esc(b.id)}.webp" alt="${esc(b.name)}" width="140" height="105" loading="lazy">
              <div class="disc-breed-info">
                <strong>${esc(b.name)}</strong>
                <span class="small muted">${esc(b.height)} · ${esc(b.origin)}</span>
              </div>
            </a>
          `).join("")}
        </div>
      </section>
    `;

    root.querySelectorAll("[data-disc]").forEach((btn) =>
      btn.addEventListener("click", () => {
        activeId = btn.dataset.disc;
        try { history.replaceState(null, "", "#" + activeId); } catch (_) {}
        render();
      })
    );
  }

  render();

  // Links in the summary table (#dressage …) switch the tab and bring it into view
  window.addEventListener("hashchange", () => {
    const id = location.hash.slice(1);
    if (!data.disciplines.some((d) => d.id === id)) return;
    activeId = id;
    render();
    root.scrollIntoView({ block: "start" });
  });
})();

/*
 * Interactive Embeddable Size Widget Builder (/embed/ & /de/einbetten/)
 * AND chrome-free standalone widget renderer (/widget/).
 */
(function () {
  "use strict";

  const DE = document.documentElement.lang === "de";
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

  // ---------- 1. Standalone chrome-free /widget/ renderer ----------
  const widgetRoot = document.getElementById("hba-widget");
  if (widgetRoot && window.HORSES && window.HORSE_IMAGES) {
    const params = new URLSearchParams(location.search || location.hash.replace(/^#/, ""));
    const lang = params.get("lang") === "de" ? "de" : "en";
    const isDe = lang === "de";
    const humanCm = params.get("human") === "0" ? 0 : Math.max(90, Math.min(210, parseInt(params.get("human") || "175", 10) || 175));
    const byId = Object.fromEntries(window.HORSES.BREEDS.map((b) => [b.id, b]));
    const I = isDe && window.I18N_DE ? window.I18N_DE : null;
    const rawIds = (params.get("b") || "shetland-pony,arabian,shire").split(",").map((s) => s.trim()).filter((id) => byId[id]);
    const ids = (rawIds.length ? rawIds : ["shetland-pony", "arabian", "shire"]).slice(0, 4);

    const COLORS = ["#a7421d", "#2f6db5", "#3d8b5a", "#8a4fbf"];
    const IM = window.HORSE_IMAGES;
    const objs = [];
    if (humanCm) objs.push({ kind: "human", hCm: humanCm, wCm: 0.34 * humanCm, maxY: 1 });
    ids.forEach((id, i) => {
      const b = byId[id];
      const [aspect, wy] = IM[id] || [1.2, 0.78];
      const maxY = 1 / wy;
      objs.push({ kind: "horse", b, id, hCm: b.draw, wCm: aspect * maxY * b.draw, maxY, color: COLORS[i % COLORS.length], name: I ? (I.names[id] || b.name) : b.name, url: I ? I.urls[id] : `/breeds/${id}/` });
    });

    const W = 740, H = 310, padL = 42, padR = 46, padT = 22, padB = 46;
    const maxTop = Math.max(...objs.map((o) => o.maxY * o.hCm), 165);
    const gap = Math.max(12, maxTop * 0.065);
    const totalW = objs.reduce((s, o, i) => s + o.wCm + (i ? gap : 0), 0);
    const k = Math.min((W - padL - padR) / totalW, (H - padT - padB) / (maxTop * 1.06));
    const groundY = H - padB;
    let x = padL + Math.max(0, (W - padL - padR - totalW * k) / 2);

    const handsStr = (cm) => { const ti = Math.round(cm / 2.54); return `${Math.floor(ti / 4)}.${ti % 4}`; };
    let grid = "";
    const visCm = (groundY - padT + 8) / k;
    for (let v = 0; v <= visCm; v += 50) {
      const y = groundY - v * k;
      if (y < padT + 8) break;
      if (v > 0) grid += `<line x1="${padL - 4}" x2="${W - padR + 4}" y1="${y.toFixed(1)}" y2="${y.toFixed(1)}" stroke="#ece4d6"/>`;
      grid += `<text x="${padL - 8}" y="${(y + 4).toFixed(1)}" text-anchor="end" font-size="10.5" fill="#7b6f62">${v}</text>`;
    }
    for (let hh = 4; hh * 10.16 <= visCm; hh += 4) {
      const y = groundY - hh * 10.16 * k;
      if (y < padT + 8) break;
      grid += `<text x="${W - padR + 8}" y="${(y + 4).toFixed(1)}" font-size="10.5" fill="#7b6f62">${hh} hh</text>`;
    }
    grid += `<text x="${padL - 8}" y="${padT - 8}" text-anchor="end" font-size="10" fill="#7b6f62">cm</text>`;
    grid += `<text x="${W - padR + 8}" y="${padT - 8}" font-size="10" fill="#7b6f62">hands</text>`;

    let body = "";
    objs.forEach((o, i) => {
      if (i) x += gap * k;
      const drawW = o.wCm * k;
      const drawH = o.maxY * o.hCm * k;
      const cx = x + drawW / 2;
      if (o.kind === "human") {
        const s = o.hCm * k;
        body += `<g transform="translate(${cx.toFixed(1)} ${groundY}) scale(${s.toFixed(3)} ${(-s).toFixed(3)})" fill="#8c8072" opacity="0.62"><circle cx="0" cy="0.925" r="0.068"/><path d="M-0.105 0.79Q0 0.83 0.105 0.79L0.085 0.5L-0.085 0.5Z"/><path d="M-0.045 0.5L-0.052 0.03M0.045 0.5L0.052 0.03" stroke="#8c8072" stroke-width="0.075" stroke-linecap="round"/></g>
          <text x="${cx.toFixed(1)}" y="${groundY + 16}" text-anchor="middle" font-size="11.5" font-weight="650" fill="#1f1a15">${isDe ? "Mensch" : "Human"}</text>
          <text x="${cx.toFixed(1)}" y="${groundY + 31}" text-anchor="middle" font-size="10.5" fill="#5c5349">${o.hCm} cm</text>`;
      } else {
        body += `<a href="https://horsebreedatlas.com${esc(o.url)}" target="_blank" rel="noopener">
          <image href="/img/horses/web/${esc(o.id)}.webp" x="${x.toFixed(1)}" y="${(groundY - drawH).toFixed(1)}" width="${drawW.toFixed(1)}" height="${drawH.toFixed(1)}" preserveAspectRatio="xMidYMax meet"/>
          <line x1="${(cx - 16).toFixed(1)}" x2="${(cx + 16).toFixed(1)}" y1="${groundY + 4}" y2="${groundY + 4}" stroke="${o.color}" stroke-width="3" stroke-linecap="round"/>
          <text x="${cx.toFixed(1)}" y="${groundY + 18}" text-anchor="middle" font-size="11.5" font-weight="700" fill="#1f1a15">${esc(o.name)}</text>
          <text x="${cx.toFixed(1)}" y="${groundY + 32}" text-anchor="middle" font-size="10.5" fill="#5c5349">${o.hCm} cm · ${handsStr(o.hCm)} hh</text>
        </a>`;
      }
      x += drawW;
    });

    const fullUrl = `https://horsebreedatlas.com/${isDe ? "de/" : ""}#b=${ids.join(",")}`;
    widgetRoot.innerHTML = `<div class="hba-w-box">
      <svg viewBox="0 0 ${W} ${H}" style="display:block;width:100%;height:auto;" role="img" aria-label="Horse Breed Atlas to-scale comparison">
        ${grid}
        <line x1="${padL - 4}" x2="${W - padR + 4}" y1="${groundY}" y2="${groundY}" stroke="#7b6f62" stroke-width="1.5"/>
        ${body}
      </svg>
      <div class="hba-w-foot">
        <span>${isDe ? "Maßstabsgetreu nach Stockmaß am Widerrist" : "Drawn to scale by height at the withers"}</span>
        <a href="${esc(fullUrl)}" target="_blank" rel="noopener">${isDe ? "Interaktiv auf HorseBreedAtlas.com öffnen →" : "Open interactive tool on HorseBreedAtlas.com →"}</a>
      </div>
    </div>`;
    return;
  }

  // ---------- 2. Embed Builder UI (/embed/ & /de/einbetten/) ----------
  const builderRoot = document.getElementById("embed-builder");
  const data = window.EMBED_DATA;
  if (!builderRoot || !data || !data.breeds) return;

  const breeds = data.breeds;
  const st = {
    b1: "shetland-pony",
    b2: "arabian",
    b3: "shire",
    b4: "",
    human: 175,
  };

  function buildUrl() {
    const list = [st.b1, st.b2, st.b3, st.b4].filter(Boolean);
    return `https://horsebreedatlas.com/widget/?b=${list.join(",")}&lang=${DE ? "de" : "en"}&human=${st.human}`;
  }

  function renderBuilder() {
    const localUrl = buildUrl().replace("https://horsebreedatlas.com", "");
    const absUrl = buildUrl();
    const snippet = `<iframe src="${absUrl}" width="100%" height="360" style="border:1px solid #e4dbc9;border-radius:14px;max-width:780px;display:block;" loading="lazy" title="${DE ? "Pferderassen-Größenvergleich — Horse Breed Atlas" : "Horse Breed Size Comparison — Horse Breed Atlas"}"></iframe>\n<p style="font-size:12px;margin:4px 0 0;">${DE ? "Grafik:" : "Chart via"} <a href="https://horsebreedatlas.com/${DE ? "de/" : ""}" rel="noopener">Horse Breed Atlas</a></p>`;

    const opts = (sel, allowEmpty) =>
      (allowEmpty ? `<option value="">${DE ? "— Keine —" : "— None —"}</option>` : "") +
      breeds.map((b) => `<option value="${b.id}" ${b.id === sel ? "selected" : ""}>${esc(b.name)} (${b.draw} cm)</option>`).join("");

    builderRoot.innerHTML = `<section class="card">
      <h2>${DE ? "1. Rassen für dein Widget auswählen (bis zu 4)" : "1. Pick up to 4 breeds for your embed"}</h2>
      <div class="calc-fields">
        <label class="calc-field"><span>${DE ? "Pferd 1" : "Breed 1"}</span><select id="em-b1">${opts(st.b1, false)}</select></label>
        <label class="calc-field"><span>${DE ? "Pferd 2" : "Breed 2"}</span><select id="em-b2">${opts(st.b2, true)}</select></label>
        <label class="calc-field"><span>${DE ? "Pferd 3" : "Breed 3"}</span><select id="em-b3">${opts(st.b3, true)}</select></label>
        <label class="calc-field"><span>${DE ? "Pferd 4" : "Breed 4"}</span><select id="em-b4">${opts(st.b4, true)}</select></label>
        <label class="calc-field"><span>${DE ? "Mensch als Maßstab" : "Human scale figure"}</span>
          <select id="em-human">
            <option value="175" ${st.human === 175 ? "selected" : ""}>${DE ? "Erwachsener (175 cm)" : "Adult (175 cm / 5'9\")"}</option>
            <option value="130" ${st.human === 130 ? "selected" : ""}>${DE ? "Kind (130 cm)" : "Child (130 cm / 4'3\")"}</option>
            <option value="0" ${st.human === 0 ? "selected" : ""}>${DE ? "Ohne Mensch" : "Hide human"}</option>
          </select>
        </label>
      </div>
      <div class="presets" style="margin-bottom:14px;">
        <button type="button" data-ep="shetland-pony,arabian,shire">${DE ? "Klein bis Riesig" : "Tiny to Giant"}</button>
        <button type="button" data-ep="shire,clydesdale,percheron">${DE ? "Kaltblut-Giganten" : "Heavy Draughts"}</button>
        <button type="button" data-ep="hanoverian,dutch-warmblood,holsteiner">${DE ? "Sportwarmblüter" : "Sport Warmbloods"}</button>
        <button type="button" data-ep="quarter-horse,american-paint,appaloosa">${DE ? "Westernrassen" : "Western Breeds"}</button>
      </div>

      <span class="control-label">${DE ? "Live-Vorschau" : "Live preview"}</span>
      <iframe src="${esc(localUrl)}" class="embed-preview-frame" title="Widget preview"></iframe>

      <div style="margin-top:14px;">
        <div class="calc-head-row">
          <span class="control-label">${DE ? "HTML-Einbettungscode (kostenlos nutzbar)" : "Copy-paste HTML embed code (free to use)"}</span>
          <button type="button" class="btn" id="em-copy">${DE ? "Code kopieren" : "Copy HTML code"}</button>
        </div>
        <textarea id="em-code" class="embed-code" rows="4" readonly>${esc(snippet)}</textarea>
      </div>
    </section>`;

    ["b1", "b2", "b3", "b4"].forEach((k) => {
      document.getElementById(`em-${k}`).addEventListener("change", (e) => { st[k] = e.target.value; renderBuilder(); });
    });
    document.getElementById("em-human").addEventListener("change", (e) => { st.human = parseInt(e.target.value, 10); renderBuilder(); });
    builderRoot.querySelectorAll("[data-ep]").forEach((btn) =>
      btn.addEventListener("click", () => {
        const parts = btn.dataset.ep.split(",");
        st.b1 = parts[0] || ""; st.b2 = parts[1] || ""; st.b3 = parts[2] || ""; st.b4 = parts[3] || "";
        renderBuilder();
      })
    );
    document.getElementById("em-copy").addEventListener("click", () => {
      const ta = document.getElementById("em-code");
      ta.select();
      try { navigator.clipboard.writeText(ta.value); } catch { document.execCommand("copy"); }
      const b = document.getElementById("em-copy");
      b.textContent = DE ? "✓ Kopiert!" : "✓ Copied!";
      setTimeout(() => { b.textContent = DE ? "Code kopieren" : "Copy HTML code"; }, 1800);
    });
  }

  renderBuilder();
})();

/*
 * Interactive horse breed size comparison tool (EN / and DE /de/).
 * Supports search with aliases, presets, up to 8 breeds, units (metric / imperial+hands),
 * min/typical/max height drawing, withers & range overlays, human height slider,
 * range bar charts, comparison table, filterable breed library, and PNG export.
 */
(function () {
  "use strict";

  const DE = document.documentElement.lang === "de";
  const I = DE ? window.I18N_DE : null;
  const toolRoot = document.getElementById("quick-search");
  const stage = document.getElementById("stage");
  if (!toolRoot || !stage || !window.HORSES || !window.HORSE_IMAGES) return;

  const { BREEDS, WILD_HORSES, fmt } = window.HORSES;
  const ALL = [...BREEDS, ...WILD_HORSES]; // wild horses can be compared but are not breeds
  const IMG = window.HORSE_IMAGES; // id: [aspect, withersY, withersX]
  const BY_ID = Object.fromEntries(ALL.map((b) => [b.id, b]));
  const MAX = 8;
  // Number chips carry white text, so the three lighter colours get a darker fill there.
  const CHIP_FILL = { "#3d8b5a": "#388053", "#c9962a": "#916c1e", "#1f8a8a": "#1b7a7a" };
  const COLORS = ["#a7421d", "#2f6db5", "#3d8b5a", "#8a4fbf", "#c9962a", "#1f8a8a", "#c2457a", "#5b5bd6"];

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

  const nameOf = (b) => (I && I.names[b.id]) || b.name;
  const urlOf = (b) => (I && I.urls[b.id]) || b.url || `/breeds/${b.id}/`;
  const groupOf = (b) => (I && I.groups && I.groups[b.group]) || b.group || "";
  const originOf = (b) => (I && I.origins && I.origins[b.id]) || b.origin;
  const allAliasesOf = (b) => {
    const deA = I && I.aliases ? I.aliases[b.id] || [] : [];
    const enA = b.aliases || [];
    return DE ? [...new Set([...deA, ...(nameOf(b) !== b.name ? [b.name] : []), ...enA])] : enA;
  };

  const PRESETS = DE
    ? [
        ["Von klein bis groß", ["falabella", "shetland-pony", "icelandic", "arabian", "friesian", "shire"]],
        ["Beliebte Reitpferde", ["quarter-horse", "arabian", "thoroughbred", "andalusian", "morgan", "appaloosa"]],
        ["Schwere Kaltblüter", ["belgian-draught", "percheron", "shire", "clydesdale"]],
        ["Ponys & Kleinpferde", ["shetland-pony", "welsh-pony", "icelandic", "connemara", "fjord", "gypsy-vanner"]],
        ["Warmblüter", ["trakehner", "hanoverian", "holsteiner", "thoroughbred"]],
        ["Wildpferd & Hauspferde", ["przewalskis-horse", "mongolian", "fjord", "mustang", "thoroughbred"]],
      ]
    : [
        ["Smallest to tallest", ["falabella", "shetland-pony", "icelandic", "arabian", "friesian", "shire"]],
        ["Popular riding", ["quarter-horse", "arabian", "thoroughbred", "andalusian", "morgan", "appaloosa"]],
        ["Heavy draught", ["belgian-draught", "percheron", "shire", "clydesdale"]],
        ["Ponies & cobs", ["shetland-pony", "welsh-pony", "icelandic", "connemara", "fjord", "gypsy-vanner"]],
        ["Warmbloods", ["trakehner", "hanoverian", "holsteiner", "thoroughbred"]],
        ["Wild vs domestic", ["przewalskis-horse", "mongolian", "fjord", "mustang", "thoroughbred"]],
      ];
  const DEFAULT_IDS = ["shetland-pony", "arabian", "friesian", "shire"];

  function parseParams() {
    const rawHash = location.hash.startsWith("#") ? location.hash.slice(1) : "";
    const hp = new URLSearchParams(rawHash);
    const sp = new URLSearchParams(location.search);
    const bParam = hp.get("b") || sp.get("b") || "";
    const pParam = hp.has("p") ? hp.get("p") : sp.get("p");
    const ids = [];
    for (const part of bParam.split(",")) {
      const id = part.split(":")[0].trim();
      if (BY_ID[id] && !ids.includes(id)) ids.push(id);
    }
    return {
      chosen: (ids.length ? ids : DEFAULT_IDS).slice(0, MAX),
      humanOn: pParam === "0" ? false : true,
      humanCm: pParam && +pParam >= 90 ? Math.min(210, Math.max(90, Math.round(+pParam))) : 175,
    };
  }

  const init = parseParams();
  let chosen = init.chosen;
  let humanOn = init.humanOn;
  let humanCm = init.humanCm;
  let units = (window.HBA && window.HBA.getUnits()) || "metric";
  let sizeMode = "avg";
  let rangesOn = false;
  let libQuery = "";
  let libGroup = "";

  function heightRangeOf(b) {
    const lo = b.height[0] != null ? b.height[0] : Math.min(b.draw, b.height[1] - 12);
    const hi = b.height[1] != null ? b.height[1] : b.draw;
    return [lo, hi];
  }
  function drawnHeightCm(b) {
    const [lo, hi] = heightRangeOf(b);
    if (sizeMode === "min") return lo;
    if (sizeMode === "max") return hi;
    return b.draw;
  }
  function avgWeightKg(b) {
    return b.weight ? Math.round((b.weight[0] + b.weight[1]) / 2) : null;
  }

  function fmtH1(cmVal) {
    const hh = `${fmt.hands(cmVal)} hh`;
    if (units === "imperial") return `${hh} (${Math.round(cmVal / 2.54)} in)`;
    return `${Math.round(cmVal)} cm (${hh})`;
  }
  function fmtHRange(b) {
    const [lo, hi] = b.height;
    if (units === "imperial") {
      if (lo === null) return `${DE ? "bis" : "up to"} ${fmt.hands(hi)} hh (${Math.round(hi / 2.54)} in)`;
      if (lo === hi) return `~${fmt.hands(hi)} hh (${Math.round(hi / 2.54)} in)`;
      return `${fmt.hands(lo)}–${fmt.hands(hi)} hh (${Math.round(lo / 2.54)}–${Math.round(hi / 2.54)} in)`;
    }
    if (DE) {
      if (lo === null) return `bis ${hi} cm (${fmt.hands(hi)} hh)`;
      if (lo === hi) return `ca. ${hi} cm (${fmt.hands(hi)} hh)`;
      return `${lo}–${hi} cm (${fmt.hands(lo)}–${fmt.hands(hi)} hh)`;
    }
    return fmt.height(b);
  }
  function fmtWRange(b) {
    if (!b.weight) return DE ? "keine belastbare Angabe" : "no reliable figure";
    const [lo, hi] = b.weight;
    const loc = DE ? "de-DE" : "en-US";
    if (lo === hi) return units === "imperial" ? `~${fmt.lb(lo).toLocaleString(loc)} lb` : `~${lo.toLocaleString(loc)} kg`;
    if (units === "imperial") return `${fmt.lb(lo).toLocaleString(loc)}–${fmt.lb(hi).toLocaleString(loc)} lb`;
    return `${lo.toLocaleString(loc)}–${hi.toLocaleString(loc)} kg`;
  }
  function fmtHuman(cmVal) {
    if (units === "imperial") return `${fmt.feetIn(cmVal)} (${cmVal} cm)`;
    return DE ? `${cmVal} cm` : `${cmVal} cm (${fmt.feetIn(cmVal)})`;
  }

  const HUMAN_SVG =
    '<g fill="currentColor" stroke="currentColor" stroke-width="0.004" stroke-linecap="round" stroke-linejoin="round">' +
    '<circle cx="0" cy="0.925" r="0.068"/>' +
    '<path d="M0 0.86L0 0.82" fill="none" stroke-width="0.05"/>' +
    '<path d="M-0.105 0.79Q0 0.83 0.105 0.79L0.085 0.5L-0.085 0.5Z" stroke-width="0.04"/>' +
    '<path d="M-0.045 0.5L-0.052 0.03" fill="none" stroke-width="0.075"/>' +
    '<path d="M0.045 0.5L0.052 0.03" fill="none" stroke-width="0.075"/>' +
    '<path d="M-0.12 0.78L-0.15 0.6L-0.145 0.43" fill="none" stroke-width="0.048"/>' +
    '<path d="M0.12 0.78L0.15 0.6L0.145 0.43" fill="none" stroke-width="0.048"/></g>';

  // ---------- Presets ----------
  const presetsEl = document.getElementById("presets");
  if (presetsEl) {
    presetsEl.innerHTML = PRESETS.map(([lbl], i) => `<button type="button" data-preset="${i}">${esc(lbl)}</button>`).join("");
    presetsEl.addEventListener("click", (e) => {
      const btn = e.target.closest("button[data-preset]");
      if (!btn) return;
      chosen = [...PRESETS[+btn.dataset.preset][1]];
      update();
    });
  }

  // ---------- Quick search combobox ----------
  const qInput = document.getElementById("quick-search");
  const qList = document.getElementById("quick-results");
  let qResults = [];
  let qActive = 0;

  function closeSearch() {
    qList.hidden = true;
    qInput.setAttribute("aria-expanded", "false");
  }
  function addBreed(id) {
    if (!BY_ID[id]) return;
    if (chosen.includes(id)) {
      chosen = chosen.filter((x) => x !== id);
    } else {
      chosen = [...chosen, id].slice(-MAX);
    }
    qInput.value = "";
    closeSearch();
    update();
  }
  function renderSearch() {
    const q = slug(qInput.value.trim());
    if (!q) { closeSearch(); return; }
    const starts = (b) => ([nameOf(b), ...allAliasesOf(b)].some((n) => slug(n).startsWith(q)) ? 0 : 1);
    qResults = ALL.filter((b) => [nameOf(b), b.id, ...allAliasesOf(b)].some((n) => slug(n).includes(q)))
      .sort((a, b) => starts(a) - starts(b) || nameOf(a).localeCompare(nameOf(b), DE ? "de" : "en"))
      .slice(0, 10);
    qActive = 0;
    if (!qResults.length) {
      qList.innerHTML = `<li class="muted">${DE ? "Keine passende Pferderasse gefunden" : "No matching horse breed"}</li>`;
      qList.hidden = false;
      return;
    }
    qList.innerHTML = qResults.map((b, i) => {
      const on = chosen.includes(b.id);
      const nm = nameOf(b);
      const alias = slug(nm).includes(q) ? "" : (allAliasesOf(b).find((a) => slug(a).includes(q)) || "");
      const addedLbl = DE ? "Ausgewählt ✓" : "Added ✓";
      return `<li role="option" data-id="${b.id}" aria-selected="${i === qActive}"><span>${esc(nm)}${alias ? ` <em class="aka">(${esc(alias)})</em>` : ""}</span><small>${on ? addedLbl : `${WILD_HORSES.includes(b) ? `${esc(groupOf(b))} · ` : ""}${b.draw} cm · ${fmt.hands(b.draw)} hh`}</small></li>`;
    }).join("");
    qList.hidden = false;
    qInput.setAttribute("aria-expanded", "true");
  }
  qInput.addEventListener("input", renderSearch);
  qInput.addEventListener("focus", renderSearch);
  qInput.addEventListener("keydown", (e) => {
    if (qList.hidden || !qResults.length) return;
    if (e.key === "ArrowDown") { qActive = Math.min(qResults.length - 1, qActive + 1); renderSearch(); e.preventDefault(); }
    else if (e.key === "ArrowUp") { qActive = Math.max(0, qActive - 1); renderSearch(); e.preventDefault(); }
    else if (e.key === "Enter") { if (qResults[qActive]) addBreed(qResults[qActive].id); e.preventDefault(); }
    else if (e.key === "Escape") { closeSearch(); }
  });
  qList.addEventListener("mousedown", (e) => {
    const li = e.target.closest("li[data-id]");
    if (!li) return;
    e.preventDefault();
    addBreed(li.dataset.id);
  });
  qInput.addEventListener("blur", () => setTimeout(closeSearch, 140));

  // ---------- Controls ----------
  function bindSeg(id, setter) {
    const el = document.getElementById(id);
    if (!el) return;
    el.addEventListener("click", (e) => {
      const btn = e.target.closest("button[data-v]");
      if (!btn) return;
      setter(btn.dataset.v);
      update();
    });
  }
  bindSeg("units", (v) => { units = v; if (window.HBA) window.HBA.setUnits(v); });
  bindSeg("size-mode", (v) => { sizeMode = v; });

  const humanOnEl = document.getElementById("human-on");
  const humanSlider = document.getElementById("human-h");
  const humanOut = document.getElementById("human-h-out");
  const humanPresets = document.getElementById("human-presets");
  const rangesOnEl = document.getElementById("ranges-on");

  if (humanOnEl) humanOnEl.addEventListener("change", () => { humanOn = humanOnEl.checked; update(); });
  if (humanSlider) humanSlider.addEventListener("input", () => { humanCm = +humanSlider.value; humanOn = true; update(); });
  if (humanPresets) {
    humanPresets.addEventListener("click", (e) => {
      const btn = e.target.closest("button[data-h]");
      if (!btn) return;
      humanCm = +btn.dataset.h;
      humanOn = true;
      update();
    });
  }
  if (rangesOnEl) rangesOnEl.addEventListener("change", () => { rangesOn = rangesOnEl.checked; update(); });

  // ---------- Stage SVG rendering ----------
  function drawStage() {
    const W = Math.max(360, stage.clientWidth || 920);
    const items = chosen.map((id, idx) => {
      const b = BY_ID[id];
      const [aspect, wy, wx] = IMG[b.id];
      const hWithers = drawnHeightCm(b);
      const picH = hWithers / wy;
      const picW = picH * aspect;
      return { b, idx, color: COLORS[idx % COLORS.length], hWithers, picW, picH, wx };
    });
    const all = [...items];
    if (humanOn) all.unshift({ human: true, picW: humanCm * 0.34, picH: humanCm, hWithers: humanCm });
    if (!all.length) {
      const emptyTxt = DE ? "Wähle oben eine Pferderasse zum Größenvergleich aus." : "Add a horse breed above to compare sizes.";
      stage.innerHTML = `<svg viewBox="0 0 ${W} 260"><text class="empty-msg" x="${W / 2}" y="130" text-anchor="middle">${emptyTxt}</text></svg>`;
      return;
    }

    const padL = 44, padR = 46, padT = 26;
    const maxTop = Math.max(...all.map((i) => i.picH), 180);
    const gapCm = Math.max(10, maxTop * 0.06);
    const totalW = all.reduce((s, i) => s + i.picW, 0) + gapCm * (all.length - 1);
    const k = Math.min((W - padL - padR) / totalW, 430 / (maxTop * 1.04));
    const groundY = Math.ceil(maxTop * 1.04 * k + padT);

    let grid = "";
    const visCm = (groundY - padT + 10) / k;
    for (let v = 0; v <= visCm; v += 50) {
      const y = groundY - v * k;
      if (y < padT) break; // keep clear of the unit headers
      if (v > 0) grid += `<line class="grid-line" x1="${padL - 4}" x2="${W - padR + 4}" y1="${y.toFixed(1)}" y2="${y.toFixed(1)}"/>`;
      grid += `<text class="grid-label" x="${padL - 8}" y="${(y + 4).toFixed(1)}" text-anchor="end">${v}</text>`;
    }
    for (let hh = 4; hh * 10.16 <= visCm; hh += 4) {
      const y = groundY - hh * 10.16 * k;
      if (y < padT) break;
      grid += `<text class="grid-label" x="${W - padR + 8}" y="${(y + 4).toFixed(1)}">${hh} hh</text>`;
    }
    grid += `<text class="grid-label" x="${padL - 8}" y="${padT - 10}" text-anchor="end">cm</text>`;
    grid += `<text class="grid-label" x="${W - padR + 8}" y="${padT - 10}">hands</text>`;

    let body = "", labels = "";
    let x = padL + Math.max(0, (W - padL - padR - totalW * k) / 2);
    const slots = [];

    for (const it of all) {
      const w = it.picW * k, h = it.picH * k;
      const mid = x + w / 2;
      if (it.human) {
        body += `<g class="human" transform="translate(${mid.toFixed(2)} ${groundY}) scale(${(humanCm * k).toFixed(3)} ${(-humanCm * k).toFixed(3)})">${HUMAN_SVG}</g>`;
        const pWord = DE ? "Mensch" : "Person";
        const sub = units === "imperial" ? `${pWord} · ${fmt.feetIn(humanCm)}` : `${pWord} · ${humanCm} cm`;
        labels += `<text class="label-sub" x="${mid.toFixed(1)}" y="${groundY + 20}" text-anchor="middle">${esc(sub)}</text>`;
        slots.push({ x: mid, w: 94, row: 0 });
      } else {
        const nm = nameOf(it.b);
        body += `<image href="/img/horses/web/${it.b.id}.webp" x="${x.toFixed(2)}" y="${(groundY - h).toFixed(2)}" width="${w.toFixed(2)}" height="${h.toFixed(2)}" preserveAspectRatio="none"><title>${esc(nm)}</title></image>`;
        body += `<line class="horse-key" x1="${(x + w * 0.12).toFixed(1)}" x2="${(x + w * 0.88).toFixed(1)}" y1="${groundY + 3}" y2="${groundY + 3}" stroke="${it.color}"/>`;
        if (rangesOn) {
          const wy = groundY - it.hWithers * k;
          const wx = x + w * (it.wx || 0.54);
          body += `<line class="withers-line" x1="${(wx - 22).toFixed(1)}" x2="${(wx + 22).toFixed(1)}" y1="${wy.toFixed(1)}" y2="${wy.toFixed(1)}"/>`;
          const [lo, hi] = heightRangeOf(it.b);
          if (hi > lo) {
            const yLo = groundY - lo * k, yHi = groundY - hi * k;
            body += `<line class="range-halo" x1="${wx.toFixed(1)}" x2="${wx.toFixed(1)}" y1="${yLo.toFixed(1)}" y2="${yHi.toFixed(1)}"/>`;
            body += `<line class="range-bar" x1="${wx.toFixed(1)}" x2="${wx.toFixed(1)}" y1="${yLo.toFixed(1)}" y2="${yHi.toFixed(1)}"/>`;
            body += `<line class="range-bar" x1="${(wx - 5).toFixed(1)}" x2="${(wx + 5).toFixed(1)}" y1="${yLo.toFixed(1)}" y2="${yLo.toFixed(1)}"/>`;
            body += `<line class="range-bar" x1="${(wx - 5).toFixed(1)}" x2="${(wx + 5).toFixed(1)}" y1="${yHi.toFixed(1)}" y2="${yHi.toFixed(1)}"/>`;
          }
        }
        const name = `${it.idx + 1}. ${nm}`;
        const wAvg = avgWeightKg(it.b);
        const sub = units === "imperial"
          ? `${fmt.hands(it.hWithers)} hh${wAvg ? ` · ${fmt.lb(wAvg).toLocaleString(DE ? "de-DE" : "en-US")} lb` : ""}`
          : `${Math.round(it.hWithers)} cm · ${fmt.hands(it.hWithers)} hh`;
        const estW = Math.max(name.length * 7 + 14, sub.length * 6 + 10, 84);
        const lx = Math.min(Math.max(mid, estW / 2 + 4), W - estW / 2 - 4);
        let row = 0;
        while (slots.some((sl) => sl.row === row && Math.abs(sl.x - lx) < (sl.w + estW) / 2 + 6)) row++;
        slots.push({ x: lx, w: estW, row });
        const ly = groundY + 20 + row * 30;
        labels += `<a class="label-link" href="${urlOf(it.b)}"><text class="label-name" x="${lx.toFixed(1)}" y="${ly}" text-anchor="middle">${esc(name)}</text><text class="label-sub" x="${lx.toFixed(1)}" y="${ly + 13}" text-anchor="middle">${esc(sub)}</text></a>`;
      }
      x += w + gapCm * k;
    }

    const rows = Math.max(1, ...slots.map((s) => s.row + 1));
    const H = groundY + 18 + rows * 30;
    const aria = all.map((i) => (i.human ? `${DE ? "Mensch" : "person"} (${humanCm} cm)` : `${nameOf(i.b)} (${i.hWithers} cm)`)).join(", ");
    stage.innerHTML = `<svg id="stage-svg" viewBox="0 0 ${W} ${H}" role="img" aria-label="${DE ? "Maßstabsgetreu" : "Drawn to scale"}: ${esc(aria)}">${grid}<line class="ground" x1="${padL - 4}" x2="${W - padR + 4}" y1="${groundY}" y2="${groundY}"/>${body}${labels}</svg>`;
  }

  // ---------- Chips, Insight, Bars, Table, Library ----------
  function renderChips() {
    const chipsEl = document.getElementById("chips");
    if (!chipsEl) return;
    if (!chosen.length) {
      chipsEl.innerHTML = `<li class="empty">${DE ? "Keine Rasse ausgewählt – wähle oben eine Vorlage oder suche nach einer Rasse." : "No breeds selected — pick a preset or search above."}</li>`;
      return;
    }
    chipsEl.innerHTML = chosen.map((id, i) => {
      const b = BY_ID[id];
      const nm = nameOf(b);
      const col = COLORS[i % COLORS.length];
      return `<li class="chip">
        <span class="num" style="background:${CHIP_FILL[col] || col}">${i + 1}</span>
        <a class="name" href="${urlOf(b)}" title="${esc(nm)}">${esc(nm)}</a>
        <span class="chip-move">
          <button type="button" data-mv="-1" data-idx="${i}" ${i === 0 ? "disabled" : ""} aria-label="Move left">‹</button>
          <button type="button" data-mv="1" data-idx="${i}" ${i === chosen.length - 1 ? "disabled" : ""} aria-label="Move right">›</button>
        </span>
        <button type="button" class="x" data-rm="${b.id}" aria-label="${DE ? `${esc(nm)} entfernen` : `Remove ${esc(nm)}`}">×</button>
      </li>`;
    }).join("");
  }
  const chipsContainer = document.getElementById("chips");
  if (chipsContainer) {
    chipsContainer.addEventListener("click", (e) => {
      const rm = e.target.closest("button[data-rm]");
      if (rm) { chosen = chosen.filter((x) => x !== rm.dataset.rm); update(); return; }
      const mv = e.target.closest("button[data-mv]");
      if (mv) {
        const i = +mv.dataset.idx, j = i + +mv.dataset.mv;
        if (j >= 0 && j < chosen.length) {
          const copy = [...chosen];
          [copy[i], copy[j]] = [copy[j], copy[i]];
          chosen = copy;
          update();
        }
      }
    });
  }

  function renderInsight() {
    const el = document.getElementById("insight");
    if (!el) return;
    if (!chosen.length) { el.innerHTML = ""; return; }
    const list = chosen.map((id) => BY_ID[id]);
    if (list.length === 1) {
      const b = list[0];
      const h = drawnHeightCm(b);
      if (DE) {
        el.innerHTML = `<span class="pill">Mit <strong>${fmtH1(h)}</strong> am Widerrist erreicht <a href="${urlOf(b)}"><strong>${esc(nameOf(b))}</strong></a> rund ${Math.round((h / humanCm) * 100)} % der Körpergröße eines ${fmtHuman(humanCm)} großen Menschen. Füge oben weitere Rassen zum Vergleich hinzu.</span>`;
      } else {
        el.innerHTML = `<span class="pill">At <strong>${fmtH1(h)}</strong> at the withers, the <a href="${urlOf(b)}"><strong>${esc(nameOf(b))}</strong></a> reaches ${Math.round((h / humanCm) * 100)}% of a ${fmtHuman(humanCm)} person’s height. Add another breed above to compare side by side.</span>`;
      }
      return;
    }
    const sorted = [...list].sort((a, b) => drawnHeightCm(b) - drawnHeightCm(a));
    const tall = sorted[0], short = sorted[sorted.length - 1];
    const ht = drawnHeightCm(tall), hs = drawnHeightCm(short);
    const diff = Math.round(ht - hs);
    const wt = avgWeightKg(tall), ws = avgWeightKg(short);
    if (DE) {
      const ratioStr = wt && ws && wt > ws * 1.15
        ? ` und wiegt rund <strong>${wt / ws >= 2 ? `${(wt / ws).toFixed(1).replace(".", ",")}-mal so viel` : `${Math.round((wt / ws - 1) * 100)} % mehr`}</strong>`
        : "";
      el.innerHTML = `<span class="pill"><a href="${urlOf(tall)}"><strong>${esc(nameOf(tall))}</strong></a> (${fmtH1(ht)}) ist am Widerrist <strong>${units === "imperial" ? `${Math.round(diff / 2.54)} in` : `${diff} cm`} größer</strong> als <a href="${urlOf(short)}"><strong>${esc(nameOf(short))}</strong></a> (${fmtH1(hs)})${ratioStr}.</span>`;
    } else {
      const wBit = wt && ws && wt > ws * 1.15 ? ` and weighs about <strong>${(wt / ws >= 2 ? `${(wt / ws).toFixed(1)}×` : `${Math.round((wt / ws - 1) * 100)}% more`)}</strong>` : "";
      el.innerHTML = `<span class="pill">The <a href="${urlOf(tall)}"><strong>${esc(nameOf(tall))}</strong></a> (${fmtH1(ht)}) stands <strong>${units === "imperial" ? `${Math.round(diff / 2.54)} in` : `${diff} cm`} taller</strong> at the withers than the <a href="${urlOf(short)}"><strong>${esc(nameOf(short))}</strong></a> (${fmtH1(hs)})${wBit}.</span>`;
    }
  }

  function renderBars() {
    const hEl = document.getElementById("height-bars");
    const wEl = document.getElementById("weight-bars");
    if (!hEl || !wEl) return;
    if (!chosen.length) {
      const emptyMsg = DE ? "Wähle oben Rassen aus, um Spannen zu vergleichen." : "Select breeds above to compare ranges.";
      hEl.innerHTML = `<p class="muted">${emptyMsg}</p>`;
      wEl.innerHTML = `<p class="muted">${emptyMsg}</p>`;
      return;
    }
    const maxH = 195;
    const maxW = 1250;
    hEl.innerHTML = chosen.map((id, i) => {
      const b = BY_ID[id], col = COLORS[i % COLORS.length];
      const [lo, hi] = heightRangeOf(b);
      const avg = b.draw;
      const left = (lo / maxH) * 100, width = Math.max(1.5, ((hi - lo) / maxH) * 100);
      return `<div class="bar-row">
        <span class="lbl"><i class="dot" style="background:${col}"></i><a href="${urlOf(b)}">${esc(nameOf(b))}</a></span>
        <div class="bar-track">
          <span class="bar-range" style="left:${left.toFixed(1)}%;width:${width.toFixed(1)}%;background:${col}"></span>
          <span class="bar-avg" style="left:${((avg / maxH) * 100).toFixed(1)}%;background:${col}"></span>
          <span class="bar-val">${esc(fmtHRange(b))}</span>
        </div>
      </div>`;
    }).join("");

    wEl.innerHTML = chosen.map((id, i) => {
      const b = BY_ID[id], col = COLORS[i % COLORS.length];
      if (!b.weight) {
        return `<div class="bar-row">
        <span class="lbl"><i class="dot" style="background:${col}"></i><a href="${urlOf(b)}">${esc(nameOf(b))}</a></span>
        <div class="bar-track"><span class="bar-val">${esc(fmtWRange(b))}</span></div>
      </div>`;
      }
      const [lo, hi] = b.weight;
      const avg = avgWeightKg(b);
      const left = (lo / maxW) * 100, width = Math.max(1.5, ((hi - lo) / maxW) * 100);
      return `<div class="bar-row">
        <span class="lbl"><i class="dot" style="background:${col}"></i><a href="${urlOf(b)}">${esc(nameOf(b))}</a></span>
        <div class="bar-track">
          <span class="bar-range" style="left:${left.toFixed(1)}%;width:${width.toFixed(1)}%;background:${col}"></span>
          <span class="bar-avg" style="left:${((avg / maxW) * 100).toFixed(1)}%;background:${col}"></span>
          <span class="bar-val">${esc(fmtWRange(b))}</span>
        </div>
      </div>`;
    }).join("");
  }

  function renderSelectedTable() {
    const tb = document.getElementById("selected-tbody");
    if (!tb) return;
    const list = chosen.length ? chosen.map((id) => BY_ID[id]) : [...BREEDS].sort((a, b) => a.draw - b.draw);
    tb.innerHTML = list.map((b) => `<tr>
      <td class="breed"><a href="${urlOf(b)}">${esc(nameOf(b))}</a></td>
      <td>${esc(groupOf(b))}</td>
      <td>${esc(fmtHRange(b))}</td>
      <td>${esc(fmtWRange(b))}</td>
      <td>${esc(originOf(b))}</td>
    </tr>`).join("");
  }

  function renderLibrary() {
    const box = document.getElementById("lib-list");
    if (!box) return;
    const q = slug(libQuery);
    const filtered = [...ALL]
      .filter((b) => (!libGroup || b.group === libGroup) && (!q || [nameOf(b), b.id, ...allAliasesOf(b), originOf(b)].some((s) => slug(s).includes(q))))
      .sort((a, b) => nameOf(a).localeCompare(nameOf(b), DE ? "de" : "en"));
    box.innerHTML = filtered.map((b) => {
      const on = chosen.includes(b.id);
      const nm = nameOf(b);
      return `<div class="lib-cell">
        <button type="button" class="lib-item${on ? " selected" : ""}" data-toggle="${b.id}" aria-pressed="${on}">
          <img class="lib-thumb" src="/img/horses/thumb/${b.id}.webp" alt="" loading="lazy" width="68" height="48">
          <span class="meta">
            <span class="nm">${esc(nm)}</span>
            <span class="st">${WILD_HORSES.includes(b) ? `${esc(groupOf(b))} · ` : ""}${b.draw} cm · ${esc(fmt.heightHands(b))} · ${esc(fmtWRange(b))}</span>
          </span>
          <span class="add" aria-hidden="true">${on ? "✓" : "+"}</span>
        </button>
        <a class="info lib-info" href="${urlOf(b)}" title="${esc(nm)}" aria-label="${esc(nm)}">i</a>
      </div>`;
    }).join("");
  }

  const libListEl = document.getElementById("lib-list");
  if (libListEl) {
    libListEl.addEventListener("click", (e) => {
      const btn = e.target.closest("button[data-toggle]");
      if (!btn) return;
      addBreed(btn.dataset.toggle);
    });
  }
  const libSearchEl = document.getElementById("lib-search");
  if (libSearchEl) libSearchEl.addEventListener("input", () => { libQuery = libSearchEl.value.trim(); renderLibrary(); });
  const libGroupEl = document.getElementById("lib-group");
  if (libGroupEl) libGroupEl.addEventListener("change", () => { libGroup = libGroupEl.value; renderLibrary(); });

  // ---------- PNG download ----------
  const dlBtn = document.getElementById("dl-png");
  if (dlBtn) {
    dlBtn.addEventListener("click", async () => {
      const svgEl = document.getElementById("stage-svg");
      if (!svgEl) return;
      const clone = svgEl.cloneNode(true);
      const vb = svgEl.viewBox.baseVal;
      const scale = 2;
      clone.setAttribute("xmlns", "http://www.w3.org/2000/svg");
      clone.setAttribute("width", vb.width * scale);
      clone.setAttribute("height", vb.height * scale);
      const imgs = [...clone.querySelectorAll("image")];
      await Promise.all(imgs.map(async (im) => {
        const href = im.getAttribute("href");
        if (!href) return;
        const r = await fetch(href);
        const blob = await r.blob();
        const dataUrl = await new Promise((res) => { const fr = new FileReader(); fr.onload = () => res(fr.result); fr.readAsDataURL(blob); });
        im.setAttribute("href", dataUrl);
      }));
      const css = `
        text { font-family: system-ui, -apple-system, sans-serif; }
        .grid-line { stroke: #ece4d6; stroke-width: 1; }
        .grid-label { fill: #7b6f62; font-size: 11px; }
        .ground { stroke: #7b6f62; stroke-width: 1.5; }
        .human { color: #8c8072; fill: #8c8072; opacity: 0.62; }
        .horse-key { stroke-width: 3; stroke-linecap: round; }
        .label-name { fill: #1f1a15; font-size: 12.5px; font-weight: 700; }
        .label-sub { fill: #5c5349; font-size: 11.5px; }
        .withers-line { stroke: #6b5d50; stroke-width: 1.2; stroke-dasharray: 4 3; }
        .range-bar { stroke: #2b231c; stroke-width: 2; }
        .range-halo { stroke: #fffdf9; stroke-width: 5; }
      `;
      const styleEl = document.createElementNS("http://www.w3.org/2000/svg", "style");
      styleEl.textContent = css;
      clone.insertBefore(styleEl, clone.firstChild);
      const bg = document.createElementNS("http://www.w3.org/2000/svg", "rect");
      bg.setAttribute("width", "100%");
      bg.setAttribute("height", "100%");
      bg.setAttribute("fill", "#fffdf9");
      clone.insertBefore(bg, clone.firstChild);

      const xml = new XMLSerializer().serializeToString(clone);
      const url = URL.createObjectURL(new Blob([xml], { type: "image/svg+xml;charset=utf-8" }));
      const img = new Image();
      img.onload = () => {
        const canvas = document.createElement("canvas");
        canvas.width = vb.width * scale;
        canvas.height = vb.height * scale + 36;
        const ctx = canvas.getContext("2d");
        ctx.fillStyle = "#fffdf9";
        ctx.fillRect(0, 0, canvas.width, canvas.height);
        ctx.drawImage(img, 0, 0);
        ctx.fillStyle = "#7b6f62";
        ctx.font = "600 20px system-ui, -apple-system, sans-serif";
        ctx.textAlign = "right";
        ctx.fillText("horsebreedatlas.com", canvas.width - 24, canvas.height - 14);
        URL.revokeObjectURL(url);
        const a = document.createElement("a");
        a.download = `horse-size-comparison-${chosen.join("-") || "chart"}.png`;
        a.href = canvas.toDataURL("image/png");
        a.click();
      };
      img.src = url;
    });
  }

  function syncControls() {
    document.querySelectorAll("#units button").forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.v === units)));
    document.querySelectorAll("#size-mode button").forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.v === sizeMode)));
    if (humanOnEl) humanOnEl.checked = humanOn;
    if (humanSlider) { humanSlider.value = humanCm; humanSlider.disabled = !humanOn; }
    if (humanOut) humanOut.textContent = humanOn ? fmtHuman(humanCm) : (DE ? "Aus" : "Hidden");
    document.querySelectorAll("#human-presets button").forEach((b) => b.setAttribute("aria-pressed", String(humanOn && +b.dataset.h === humanCm)));
    if (rangesOnEl) rangesOnEl.checked = rangesOn;

    const q = new URLSearchParams();
    if (chosen.join(",") !== DEFAULT_IDS.join(",")) q.set("b", chosen.join(","));
    if (!humanOn) q.set("p", "0");
    else if (humanCm !== 175) q.set("p", String(humanCm));
    const hash = q.toString().replace(/%2C/g, ",");
    history.replaceState(null, "", location.pathname + (hash ? "#" + hash : ""));
  }

  function update() {
    syncControls();
    renderChips();
    drawStage();
    renderInsight();
    renderBars();
    renderSelectedTable();
    renderLibrary();
  }

  window.addEventListener("hashchange", () => {
    const p = parseParams();
    chosen = p.chosen;
    humanOn = p.humanOn;
    humanCm = p.humanCm;
    update();
  });
  window.addEventListener("resize", drawStage);
  update();
})();

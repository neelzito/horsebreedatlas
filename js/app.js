/*
 * Interactive horse breed size comparison tool (home page).
 * Supports search with aliases, presets, up to 8 breeds, units (metric / imperial+hands),
 * min/typical/max height drawing, withers & range overlays, human height slider,
 * range bar charts, comparison table, filterable breed library, and PNG export.
 */
(function () {
  "use strict";

  const toolRoot = document.getElementById("quick-search");
  const stage = document.getElementById("stage");
  if (!toolRoot || !stage || !window.HORSES || !window.HORSE_IMAGES) return;

  const { BREEDS, fmt } = window.HORSES;
  const IMG = window.HORSE_IMAGES; // id: [aspect, withersY, withersX]
  const BY_ID = Object.fromEntries(BREEDS.map((b) => [b.id, b]));
  const MAX = 8;
  const COLORS = ["#a7421d", "#2f6db5", "#3d8b5a", "#8a4fbf", "#c9962a", "#1f8a8a", "#c2457a", "#5b5bd6"];

  const slug = (s) => s.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "");
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

  const PRESETS = [
    ["Smallest to tallest", ["falabella", "shetland-pony", "icelandic", "arabian", "friesian", "shire"]],
    ["Popular riding", ["quarter-horse", "arabian", "thoroughbred", "andalusian", "morgan", "appaloosa"]],
    ["Heavy draught", ["belgian-draught", "percheron", "shire", "clydesdale"]],
    ["Ponies & cobs", ["shetland-pony", "welsh-pony", "icelandic", "connemara", "fjord", "gypsy-vanner"]],
    ["Warmbloods", ["trakehner", "hanoverian", "holsteiner", "thoroughbred"]],
  ];
  const DEFAULT_IDS = ["shetland-pony", "arabian", "friesian", "shire"];

  // Read state from #b=... or ?b=...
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
  let units = (window.HBA && window.HBA.getUnits()) || "metric"; // "metric" | "imperial"
  let sizeMode = "avg"; // "min" | "avg" | "max"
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
      if (lo === null) return `up to ${fmt.hands(hi)} hh (${Math.round(hi / 2.54)} in)`;
      if (lo === hi) return `~${fmt.hands(hi)} hh (${Math.round(hi / 2.54)} in)`;
      return `${fmt.hands(lo)}–${fmt.hands(hi)} hh (${Math.round(lo / 2.54)}–${Math.round(hi / 2.54)} in)`;
    }
    return fmt.height(b);
  }
  function fmtWRange(b) {
    if (!b.weight) return "—";
    const [lo, hi] = b.weight;
    if (units === "imperial") return `${fmt.lb(lo).toLocaleString("en-US")}–${fmt.lb(hi).toLocaleString("en-US")} lb`;
    return `${lo}–${hi} kg`;
  }
  function fmtHuman(cmVal) {
    if (units === "imperial") return `${fmt.feetIn(cmVal)} (${cmVal} cm)`;
    return `${cmVal} cm (${fmt.feetIn(cmVal)})`;
  }

  // Standing human silhouette, 1 unit tall, feet at y = 0, y pointing up.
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
    const starts = (b) => ([b.name, ...(b.aliases || [])].some((n) => slug(n).startsWith(q)) ? 0 : 1);
    qResults = BREEDS.filter((b) => [b.name, b.id, ...(b.aliases || [])].some((n) => slug(n).includes(q)))
      .sort((a, b) => starts(a) - starts(b) || a.name.localeCompare(b.name))
      .slice(0, 10);
    qActive = 0;
    if (!qResults.length) {
      qList.innerHTML = `<li class="muted">No matching horse breed</li>`;
      qList.hidden = false;
      return;
    }
    qList.innerHTML = qResults.map((b, i) => {
      const on = chosen.includes(b.id);
      const alias = slug(b.name).includes(q) ? "" : ((b.aliases || []).find((a) => slug(a).includes(q)) || "");
      return `<li role="option" data-id="${b.id}" aria-selected="${i === qActive}"><span>${esc(b.name)}${alias ? ` <em class="aka">(${esc(alias)})</em>` : ""}</span><small>${on ? "Added ✓" : `${fmt.hands(b.draw)} hh · ${b.draw} cm`}</small></li>`;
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
  function bindSeg(id, getter, setter) {
    const el = document.getElementById(id);
    if (!el) return;
    el.addEventListener("click", (e) => {
      const btn = e.target.closest("button[data-v]");
      if (!btn) return;
      setter(btn.dataset.v);
      update();
    });
  }
  bindSeg("units", () => units, (v) => { units = v; if (window.HBA) window.HBA.setUnits(v); });
  bindSeg("size-mode", () => sizeMode, (v) => { sizeMode = v; });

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
      stage.innerHTML = `<svg viewBox="0 0 ${W} 260"><text class="empty-msg" x="${W / 2}" y="130" text-anchor="middle">Add a horse breed above to compare sizes.</text></svg>`;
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
      if (v > 0) grid += `<line class="grid-line" x1="${padL - 4}" x2="${W - padR + 4}" y1="${y.toFixed(1)}" y2="${y.toFixed(1)}"/>`;
      grid += `<text class="grid-label" x="${padL - 8}" y="${(y + 4).toFixed(1)}" text-anchor="end">${v}</text>`;
    }
    // Right axis in hands (1 hand = 10.16 cm), every 4 hands
    for (let hh = 4; hh * 10.16 <= visCm; hh += 4) {
      const y = groundY - hh * 10.16 * k;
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
        const sub = units === "imperial" ? `Person · ${fmt.feetIn(humanCm)}` : `Person · ${humanCm} cm`;
        labels += `<text class="label-sub" x="${mid.toFixed(1)}" y="${groundY + 20}" text-anchor="middle">${esc(sub)}</text>`;
        slots.push({ x: mid, w: 92, row: 0 });
      } else {
        body += `<image href="/img/horses/web/${it.b.id}.webp" x="${x.toFixed(2)}" y="${(groundY - h).toFixed(2)}" width="${w.toFixed(2)}" height="${h.toFixed(2)}" preserveAspectRatio="none"><title>${esc(it.b.name)}</title></image>`;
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
        const name = `${it.idx + 1}. ${it.b.name}`;
        const wAvg = avgWeightKg(it.b);
        const sub = units === "imperial"
          ? `${fmt.hands(it.hWithers)} hh${wAvg ? ` · ${fmt.lb(wAvg).toLocaleString("en-US")} lb` : ""}`
          : `${Math.round(it.hWithers)} cm · ${fmt.hands(it.hWithers)} hh`;
        const estW = Math.max(name.length * 7 + 14, sub.length * 6 + 10, 84);
        const lx = Math.min(Math.max(mid, estW / 2 + 4), W - estW / 2 - 4);
        let row = 0;
        while (slots.some((sl) => sl.row === row && Math.abs(sl.x - lx) < (sl.w + estW) / 2 + 6)) row++;
        slots.push({ x: lx, w: estW, row });
        const ly = groundY + 20 + row * 30;
        labels += `<a class="label-link" href="/breeds/${it.b.id}/"><text class="label-name" x="${lx.toFixed(1)}" y="${ly}" text-anchor="middle">${esc(name)}</text><text class="label-sub" x="${lx.toFixed(1)}" y="${ly + 13}" text-anchor="middle">${esc(sub)}</text></a>`;
      }
      x += w + gapCm * k;
    }

    const rows = Math.max(1, ...slots.map((s) => s.row + 1));
    const H = groundY + 18 + rows * 30;
    const aria = all.map((i) => (i.human ? `person (${humanCm} cm)` : `${i.b.name} (${i.hWithers} cm)`)).join(", ");
    stage.innerHTML = `<svg id="stage-svg" viewBox="0 0 ${W} ${H}" role="img" aria-label="Drawn to scale: ${esc(aria)}">${grid}<line class="ground" x1="${padL - 4}" x2="${W - padR + 4}" y1="${groundY}" y2="${groundY}"/>${body}${labels}</svg>`;
  }

  // ---------- Chips, Insight, Bars, Table, Library ----------
  function renderChips() {
    const chipsEl = document.getElementById("chips");
    if (!chipsEl) return;
    if (!chosen.length) {
      chipsEl.innerHTML = `<li class="empty">No breeds selected — pick a preset or search above.</li>`;
      return;
    }
    chipsEl.innerHTML = chosen.map((id, i) => {
      const b = BY_ID[id];
      const col = COLORS[i % COLORS.length];
      return `<li class="chip">
        <span class="num" style="background:${col}">${i + 1}</span>
        <a class="name" href="/breeds/${b.id}/" title="Open ${esc(b.name)} profile">${esc(b.name)}</a>
        <span class="chip-move">
          <button type="button" data-mv="-1" data-idx="${i}" ${i === 0 ? "disabled" : ""} aria-label="Move ${esc(b.name)} left">‹</button>
          <button type="button" data-mv="1" data-idx="${i}" ${i === chosen.length - 1 ? "disabled" : ""} aria-label="Move ${esc(b.name)} right">›</button>
        </span>
        <button type="button" class="x" data-rm="${b.id}" aria-label="Remove ${esc(b.name)}">×</button>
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
      el.innerHTML = `<span class="pill">At <strong>${fmtH1(h)}</strong> at the withers, the <a href="/breeds/${b.id}/"><strong>${esc(b.name)}</strong></a> reaches ${Math.round((h / humanCm) * 100)}% of a ${fmtHuman(humanCm)} person’s height. Add another breed above to compare side by side.</span>`;
      return;
    }
    const sorted = [...list].sort((a, b) => drawnHeightCm(b) - drawnHeightCm(a));
    const tall = sorted[0], short = sorted[sorted.length - 1];
    const ht = drawnHeightCm(tall), hs = drawnHeightCm(short);
    const diff = Math.round(ht - hs);
    const wt = avgWeightKg(tall), ws = avgWeightKg(short);
    const wBit = wt && ws && wt > ws * 1.15 ? ` and weighs about <strong>${(wt / ws >= 2 ? `${(wt / ws).toFixed(1)}×` : `${Math.round((wt / ws - 1) * 100)}% more`)}</strong>` : "";
    el.innerHTML = `<span class="pill">The <a href="/breeds/${tall.id}/"><strong>${esc(tall.name)}</strong></a> (${fmtH1(ht)}) stands <strong>${units === "imperial" ? `${Math.round(diff / 2.54)} in` : `${diff} cm`} taller</strong> at the withers than the <a href="/breeds/${short.id}/"><strong>${esc(short.name)}</strong></a> (${fmtH1(hs)})${wBit}.</span>`;
  }

  function renderBars() {
    const hEl = document.getElementById("height-bars");
    const wEl = document.getElementById("weight-bars");
    if (!hEl || !wEl) return;
    if (!chosen.length) {
      hEl.innerHTML = `<p class="muted">Select breeds above to compare ranges.</p>`;
      wEl.innerHTML = `<p class="muted">Select breeds above to compare weights.</p>`;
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
        <span class="lbl"><i class="dot" style="background:${col}"></i><a href="/breeds/${b.id}/">${esc(b.name)}</a></span>
        <div class="bar-track">
          <span class="bar-range" style="left:${left.toFixed(1)}%;width:${width.toFixed(1)}%;background:${col}"></span>
          <span class="bar-avg" style="left:${((avg / maxH) * 100).toFixed(1)}%;background:${col}"></span>
          <span class="bar-val">${esc(fmtHRange(b))}</span>
        </div>
      </div>`;
    }).join("");

    wEl.innerHTML = chosen.map((id, i) => {
      const b = BY_ID[id], col = COLORS[i % COLORS.length];
      const [lo, hi] = b.weight || [0, 0];
      const avg = avgWeightKg(b) || 0;
      const left = (lo / maxW) * 100, width = Math.max(1.5, ((hi - lo) / maxW) * 100);
      return `<div class="bar-row">
        <span class="lbl"><i class="dot" style="background:${col}"></i><a href="/breeds/${b.id}/">${esc(b.name)}</a></span>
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
      <td class="breed"><a href="/breeds/${b.id}/">${esc(b.name)}</a></td>
      <td>${esc(b.group || "")}</td>
      <td>${esc(fmtHRange(b))}</td>
      <td>${esc(fmtWRange(b))}</td>
      <td>${esc(b.origin)}</td>
    </tr>`).join("");
  }

  function renderLibrary() {
    const box = document.getElementById("lib-list");
    if (!box) return;
    const q = slug(libQuery);
    const filtered = [...BREEDS]
      .filter((b) => (!libGroup || b.group === libGroup) && (!q || [b.name, b.id, ...(b.aliases || []), b.origin].some((s) => slug(s).includes(q))))
      .sort((a, b) => a.name.localeCompare(b.name));
    box.innerHTML = filtered.map((b) => {
      const on = chosen.includes(b.id);
      return `<div class="lib-cell">
        <button type="button" class="lib-item${on ? " selected" : ""}" data-toggle="${b.id}" aria-pressed="${on}">
          <img class="lib-thumb" src="/img/horses/thumb/${b.id}.webp" alt="" loading="lazy" width="68" height="48">
          <span class="meta">
            <span class="nm">${esc(b.name)}</span>
            <span class="st">${esc(fmt.heightHands(b))} · ${b.draw} cm · ${esc(fmtWRange(b))}</span>
          </span>
          <span class="add" aria-hidden="true">${on ? "✓" : "+"}</span>
        </button>
        <a class="info lib-info" href="/breeds/${b.id}/" title="${esc(b.name)} breed profile" aria-label="${esc(b.name)} breed profile">i</a>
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
      // Inline horse webp images as data URLs so canvas export stays clean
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
    if (humanOut) humanOut.textContent = humanOn ? fmtHuman(humanCm) : "Hidden";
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

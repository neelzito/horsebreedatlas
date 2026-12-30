/*
 * Interactive Animated Horse Gaits & Footfall Lab (/gaits/ & /de/gangarten/).
 * Renders a live 60fps articulated 4-leg horse silhouette, top-down 4-hoof
 * ground contact pad, Hildebrand stride-phase timeline with sweeping playhead,
 * speed control, and optional Web Audio API synthesized hoofbeats.
 */
(function () {
  "use strict";

  const root = document.getElementById("gaits-studio");
  const data = window.GAITS_DATA;
  if (!root || !data || !data.gaits) return;

  const DE = document.documentElement.lang === "de";
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

  const gaits = data.gaits;
  const byId = Object.fromEntries(gaits.map((g) => [g.id, g]));
  const LEGS = [
    { id: "lh", en: "Left Hind (LH)", de: "Hinten Links (HL)", shortEn: "LH", shortDe: "HL", color: "#2f6db5", isHind: true, isFar: true, pitch: 210 },
    { id: "lf", en: "Left Front (LF)", de: "Vorne Links (VL)", shortEn: "LF", shortDe: "VL", color: "#a7421d", isHind: false, isFar: true, pitch: 265 },
    { id: "rh", en: "Right Hind (RH)", de: "Hinten Rechts (HR)", shortEn: "RH", shortDe: "HR", color: "#3d8b5a", isHind: true, isFar: false, pitch: 228 },
    { id: "rf", en: "Right Front (RF)", de: "Vorne Rechts (VR)", shortEn: "RF", shortDe: "VR", color: "#c9962a", isHind: false, isFar: false, pitch: 285 },
  ];

  const hp = new URLSearchParams(location.hash.replace(/^#/, ""));
  let activeId = byId[hp.get("g")] ? hp.get("g") : "walk";
  let playing = true;
  let speed = 0.75;
  let audioOn = false;
  let phase = 0; // 0..1
  let lastTs = 0;
  let prevGrounded = { lh: false, lf: false, rh: false, rf: false };
  let audioCtx = null;

  function playHoofClick(freq) {
    if (!audioOn) return;
    try {
      if (!audioCtx) audioCtx = new (window.AudioContext || window.webkitAudioContext)();
      if (audioCtx.state === "suspended") audioCtx.resume();
      const now = audioCtx.currentTime;
      const osc = audioCtx.createOscillator();
      const gain = audioCtx.createGain();
      osc.type = "triangle";
      osc.frequency.setValueAtTime(freq * 1.4, now);
      osc.frequency.exponentialRampToValueAtTime(freq * 0.55, now + 0.045);
      gain.gain.setValueAtTime(0.18, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.055);
      osc.connect(gain).connect(audioCtx.destination);
      osc.start(now);
      osc.stop(now + 0.06);
    } catch {}
  }

  // Check if phase t in [0,1) lies inside stance interval [a, b] (wrapping modulo 1)
  function stanceState(t, [a, b]) {
    const dur = b - a;
    let rel = (t - a) % 1;
    if (rel < 0) rel += 1;
    if (rel <= dur) {
      return { grounded: true, u: rel / dur }; // u: 0 (touchdown front) -> 1 (liftoff back)
    }
    const swingDur = 1 - dur;
    const swU = (rel - dur) / swingDur; // 0 (liftoff back) -> 1 (reach forward)
    return { grounded: false, u: swU };
  }

  // Compute SVG leg joint coordinates (hip/shoulder -> knee/hock -> hoof)
  function legPoints(hipX, hipY, st, isHind, highAction) {
    const groundY = 178;
    const reach = isHind ? 34 : 36;
    let footX, footY;
    if (st.grounded) {
      // Foot sweeps backward along ground from +reach to -reach
      footX = hipX + reach * (1 - 2 * st.u);
      footY = groundY;
    } else {
      // Foot swings forward in an arc
      const lift = highAction ? 32 : 20;
      footX = hipX + reach * (-1 + 2 * st.u);
      footY = groundY - Math.sin(Math.PI * st.u) * lift;
    }
    // Mid-joint (knee bends forward, hock bends backward)
    const midX = (hipX + footX) / 2 + (isHind ? -12 : 10) * (st.grounded ? 0.55 : 1.15);
    const midY = (hipY + footY) / 2 + (st.grounded ? 4 : -8);
    return { hipX, hipY, midX, midY, footX, footY };
  }

  function renderTimeline(g) {
    return LEGS.map((l) => {
      const [a, b] = g.stance[l.id];
      const segs = [];
      if (b <= 1) {
        segs.push([a * 100, (b - a) * 100]);
      } else {
        segs.push([a * 100, (1 - a) * 100]);
        segs.push([0, (b - 1) * 100]);
      }
      return `<div class="tl-row">
        <span class="tl-lbl"><i style="background:${l.color}"></i>${esc(DE ? l.de : l.en)}</span>
        <div class="tl-track">
          ${segs.map(([left, w]) => `<span class="tl-bar" style="left:${left.toFixed(1)}%;width:${w.toFixed(1)}%;background:${l.color}"></span>`).join("")}
        </div>
      </div>`;
    }).join("");
  }

  function buildUI() {
    const g = byId[activeId];
    const natural = gaits.filter((x) => x.group === "natural");
    const gaited = gaits.filter((x) => x.group === "gaited");

    root.innerHTML = `
      <div class="gait-picker card">
        <div class="gait-group-row">
          <span class="control-label">${DE ? "4 Natürliche Grundgangarten" : "4 Natural gaits"}</span>
          <div class="presets">
            ${natural.map((x) => `<button type="button" data-gait="${x.id}" aria-pressed="${x.id === activeId}">${esc(x.name)} (${x.beats})</button>`).join("")}
          </div>
        </div>
        <div class="gait-group-row">
          <span class="control-label">${DE ? "6 Gangpferde-Spezialgangarten" : "6 Gaited-breed specialties"}</span>
          <div class="presets">
            ${gaited.map((x) => `<button type="button" data-gait="${x.id}" aria-pressed="${x.id === activeId}">${esc(x.name)} (${x.beats})</button>`).join("")}
          </div>
        </div>
      </div>

      <section class="card gait-stage-card">
        <div class="gait-head">
          <div>
            <span class="geno-pill">${g.beats}-${DE ? "Takt" : "beat"} · ${g.suspension ? (DE ? "Mit Schwebephase" : "With suspension") : (DE ? "Keine Schwebephase" : "No suspension")} · ${esc(g.speedKmh)} (${esc(g.speedMph)})</span>
            <h2 style="margin:6px 0 2px;">${esc(g.name)}</h2>
            <p class="muted small" style="margin:0;">${esc(g.pattern)}</p>
          </div>
          <div class="gait-controls">
            <button type="button" class="btn-ghost" id="g-play">${playing ? (DE ? "⏸ Pause" : "⏸ Pause") : (DE ? "▶ Start" : "▶ Play")}</button>
            <button type="button" class="btn-ghost" id="g-audio" aria-pressed="${audioOn}">${audioOn ? (DE ? "🔊 Hufschlag an" : "🔊 Hoofbeats on") : (DE ? "🔇 Hufschlag hören" : "🔇 Hear hoofbeats")}</button>
            <label class="gait-speed"><span>${DE ? "Tempo" : "Speed"}</span><input type="range" id="g-speed" min="0.25" max="1.5" step="0.05" value="${speed}"><output id="g-speed-out">${speed.toFixed(2)}×</output></label>
          </div>
        </div>

        <div class="gait-visual-grid">
          <div class="gait-anim-box">
            <svg id="gait-svg" viewBox="0 0 360 205" role="img" aria-label="${esc(g.name)} animated leg sequence">
              <line x1="16" y1="181" x2="344" y2="181" stroke="currentColor" stroke-width="1.5" opacity="0.3"/>
              <!-- Far legs (LH, LF) -->
              <g id="leg-lh" stroke="#2f6db5" stroke-width="7.5" stroke-linecap="round" stroke-linejoin="round" fill="none" opacity="0.72"></g>
              <g id="leg-lf" stroke="#a7421d" stroke-width="7.5" stroke-linecap="round" stroke-linejoin="round" fill="none" opacity="0.72"></g>
              <!-- Horse torso + neck + head (bobs subtly with suspension) -->
              <g id="horse-body">
                <!-- Tail -->
                <path d="M108 82 Q82 88 78 128" fill="none" stroke="#3c2a1e" stroke-width="7" stroke-linecap="round"/>
                <!-- Barrel & croup -->
                <path d="M110 78 Q158 72 214 78 Q232 82 232 104 Q226 122 178 124 Q124 124 108 106 Q102 90 110 78 Z" fill="#6f4128"/>
                <!-- Neck -->
                <path d="M214 82 L254 44 L270 54 L232 108 Z" fill="#6f4128"/>
                <!-- Mane -->
                <path d="M214 80 L254 42" stroke="#231914" stroke-width="5" stroke-linecap="round"/>
                <!-- Head & ear -->
                <path d="M254 44 L262 30 L268 42 L292 58 L284 70 L258 60 Z" fill="#6f4128"/>
              </g>
              <!-- Near legs (RH, RF) -->
              <g id="leg-rh" stroke="#3d8b5a" stroke-width="8" stroke-linecap="round" stroke-linejoin="round" fill="none"></g>
              <g id="leg-rf" stroke="#c9962a" stroke-width="8" stroke-linecap="round" stroke-linejoin="round" fill="none"></g>
              <!-- Ground contact highlights -->
              <circle id="dot-lh" r="5" fill="#2f6db5" cy="181" opacity="0"/>
              <circle id="dot-lf" r="5" fill="#a7421d" cy="181" opacity="0"/>
              <circle id="dot-rh" r="5" fill="#3d8b5a" cy="181" opacity="0"/>
              <circle id="dot-rf" r="5" fill="#c9962a" cy="181" opacity="0"/>
            </svg>
          </div>

          <div class="hoof-pad-box">
            <span class="control-label">${DE ? "Aktueller Bodenkontakt (← Hinten · Vorne →)" : "Live hoof contact (← Hind · Front →)"}</span>
            <div class="hoof-pad-grid">
              ${LEGS.map((l) => `<div class="hoof-pad" id="pad-${l.id}" style="--c:${l.color}"><strong>${DE ? l.shortDe : l.shortEn}</strong><span>${esc(DE ? l.de.split(" (")[0] : l.en.split(" (")[0])}</span></div>`).join("")}
            </div>
            <div id="gait-air-badge" class="air-badge">${DE ? "Bodenkontakt" : "Grounded"}</div>
          </div>
        </div>

        <div class="timeline-box">
          <div class="tl-head">
            <span class="control-label">${DE ? "Fußungsdiagramm (1 kompletter Bewegungszyklus)" : "Hildebrand footfall diagram (1 full stride cycle)"}</span>
            <span class="muted small">${DE ? "Farbiger Balken = Huf am Boden" : "Coloured bar = hoof on ground"}</span>
          </div>
          <div class="tl-wrap">
            ${renderTimeline(g)}
            <div id="tl-playhead" class="tl-playhead"></div>
          </div>
        </div>
      </section>

      <div class="cols" style="margin-top:16px;">
        <article class="prose">
          <h2>${DE ? `Wie sich ${g.name} anfühlt` : `What the ${g.name.toLowerCase()} feels like`}</h2>
          <p>${esc(g.feel)}</p>
          <h2>${DE ? "Biomechanik & Takt" : "Biomechanics & footfall"}</h2>
          <p>${esc(g.mechanics)}</p>
        </article>
        <aside class="side">
          <div class="card">
            <h2>${DE ? "Typische Rassen für diese Gangart" : "Famous breeds for this gait"}</h2>
            <ul class="link-list">
              ${g.breedLinks.map((b) => `<li><a href="${esc(b.url)}">${esc(b.name)}</a><span class="meta">${esc(b.height)}</span></li>`).join("")}
            </ul>
          </div>
        </aside>
      </div>`;

    root.querySelectorAll("[data-gait]").forEach((btn) =>
      btn.addEventListener("click", () => {
        activeId = btn.dataset.gait;
        phase = 0;
        prevGrounded = { lh: false, lf: false, rh: false, rf: false };
        buildUI();
        drawFrame();
      })
    );
    document.getElementById("g-play").addEventListener("click", () => {
      playing = !playing;
      document.getElementById("g-play").textContent = playing ? "⏸ Pause" : (DE ? "▶ Start" : "▶ Play");
    });
    document.getElementById("g-audio").addEventListener("click", () => {
      audioOn = !audioOn;
      const b = document.getElementById("g-audio");
      b.setAttribute("aria-pressed", String(audioOn));
      b.textContent = audioOn ? (DE ? "🔊 Hufschlag an" : "🔊 Hoofbeats on") : (DE ? "🔇 Hufschlag hören" : "🔇 Hear hoofbeats");
    });
    const sp = document.getElementById("g-speed");
    sp.addEventListener("input", () => {
      speed = +sp.value;
      document.getElementById("g-speed-out").textContent = `${speed.toFixed(2)}×`;
    });
  }

  function drawFrame() {
    const g = byId[activeId];
    const highAction = activeId === "rack" || activeId === "paso-fino" || activeId === "tolt";
    let groundedCount = 0;

    for (const l of LEGS) {
      const st = stanceState(phase, g.stance[l.id]);
      if (st.grounded) groundedCount++;
      if (st.grounded && !prevGrounded[l.id] && playing) playHoofClick(l.pitch);
      prevGrounded[l.id] = st.grounded;

      const hipX = l.isHind ? (l.isFar ? 124 : 134) : (l.isFar ? 212 : 222);
      const hipY = l.isHind ? 104 : 108;
      const pt = legPoints(hipX, hipY, st, l.isHind, highAction);
      const legG = document.getElementById(`leg-${l.id}`);
      if (legG) {
        legG.innerHTML = `<path d="M${pt.hipX},${pt.hipY} L${pt.midX.toFixed(1)},${pt.midY.toFixed(1)} L${pt.footX.toFixed(1)},${pt.footY.toFixed(1)}"/>`;
      }
      const dot = document.getElementById(`dot-${l.id}`);
      if (dot) {
        dot.setAttribute("cx", pt.footX.toFixed(1));
        dot.setAttribute("opacity", st.grounded ? "0.95" : "0");
      }
      const pad = document.getElementById(`pad-${l.id}`);
      if (pad) pad.classList.toggle("is-down", st.grounded);
    }

    // Subtle vertical body bounce only for suspension gaits!
    const bodyG = document.getElementById("horse-body");
    if (bodyG) {
      const bob = g.suspension
        ? -Math.sin(phase * Math.PI * (g.beats === 2 ? 4 : 2)) * 4.5
        : -Math.sin(phase * Math.PI * 4) * 0.8;
      bodyG.setAttribute("transform", `translate(0 ${bob.toFixed(1)})`);
    }

    const air = document.getElementById("gait-air-badge");
    if (air) {
      const airborne = groundedCount === 0;
      air.classList.toggle("is-air", airborne);
      air.textContent = airborne
        ? (DE ? "✈ Schwebephase (alle 4 Hufe in der Luft)" : "✈ Suspension (all 4 hooves airborne)")
        : (DE ? `${groundedCount} ${groundedCount === 1 ? "Huf" : "Hufe"} am Boden` : `${groundedCount} ${groundedCount === 1 ? "hoof" : "hooves"} on ground`);
    }

    const ph = document.getElementById("tl-playhead");
    if (ph) ph.style.setProperty("--p", phase.toFixed(4));
  }

  function tick(ts) {
    if (!lastTs) lastTs = ts;
    const dt = Math.min(80, ts - lastTs);
    lastTs = ts;
    if (playing) {
      const g = byId[activeId];
      phase = (phase + (dt * speed) / g.cycleMs) % 1;
      drawFrame();
    }
    requestAnimationFrame(tick);
  }

  buildUI();
  drawFrame();
  requestAnimationFrame(tick);
})();

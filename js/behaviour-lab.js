/*
 * Interactive Equine Body Language Decoder, Horse Grimace Scale (HGS) Educational Simulator
 * & Barn Safety Quiz (/behaviour/ & /de/pferdeverhalten/).
 */
(function () {
  "use strict";

  const root = document.getElementById("behaviour-studio");
  const data = window.BEHAVIOUR_DATA;
  if (!root || !data) return;

  const DE = document.documentElement.lang === "de";
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

  const moodMap = Object.fromEntries(data.moods.map((m) => [m.id, m]));
  const st = {
    earId: data.ears[0].id,
    mood: "all",
    hgs: Object.fromEntries(data.hgs.map((u) => [u.id, 0])),
    quizIdx: 0,
    quizPick: null,
    quizScore: 0,
    quizDone: false,
  };

  function earSvg(e, color) {
    // Clean stylized botanical-line horse head profile illustrating the exact ear angle
    const deg = e.earAngle;
    const secondEar = e.earShape === "split"
      ? `<path d="M52,34 Q46,16 54,10 Q60,16 58,34 Z" fill="none" stroke="${color}" stroke-width="2" opacity="0.72" transform="rotate(-36 55 34)"/>`
      : e.earShape === "soft"
        ? `<path d="M52,34 Q48,18 55,14 Q61,20 58,34 Z" fill="${color}33" stroke="${color}" stroke-width="1.8" transform="rotate(-36 55 34)"/>`
        : "";
    return `<svg viewBox="0 0 120 92" width="96" height="74" aria-hidden="true" style="display:block;margin:0 auto;">
      <!-- Neck & head profile facing right -->
      <path d="M18,88 C22,64 32,45 48,34 L62,32 C72,33 82,42 96,53 C102,58 103,64 98,69 C92,74 84,72 78,68 C68,66 60,72 54,88" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" opacity="0.72"/>
      <!-- Eye -->
      <circle cx="71" cy="48" r="2.6" fill="currentColor" opacity="0.8"/>
      <!-- Nostril -->
      <circle cx="94" cy="61" r="1.8" fill="currentColor" opacity="0.65"/>
      ${secondEar}
      <!-- Primary ear rotated cleanly around ear base (55,34) -->
      <path d="M51,34 Q47,15 55,7 Q62,15 59,34 Z" fill="${color}" stroke="${color}" stroke-width="1.5" transform="rotate(${deg} 55 34)"/>
    </svg>`;
  }

  function render() {
    const activeEar = data.ears.find((x) => x.id === st.earId) || data.ears[0];
    const activeEarMood = moodMap[activeEar.mood];
    const filteredSignals = data.signals.filter((s) => st.mood === "all" || s.mood === st.mood);
    const hgsTotal = Object.values(st.hgs).reduce((a, b) => a + b, 0);
    const hgsBand = hgsTotal === 0
      ? { color: "#15803d", txt: DE ? "0 / 12 — Keine mimischen Schmerzzeichen ausgewählt (entspanntes Gesicht)." : "0 / 12 — No facial pain cues selected (relaxed expression)." }
      : hgsTotal <= 4
        ? { color: "#b25a18", txt: DE ? `${hgsTotal} / 12 — Leichte bis mäßige mimische Anspannung: Kontext, Sattel/Ausrüstung und Vitalwerte (PAT) prüfen.` : `${hgsTotal} / 12 — Mild to moderate facial tension: check context, tack comfort and resting vital signs (TPR).` }
        : { color: "#b91c1c", txt: DE ? `${hgsTotal} / 12 — Deutliche Schmerz-Mimik (HGS): Tierärztliche Untersuchung zeitnah veranlassen!` : `${hgsTotal} / 12 — Clear facial pain cues (HGS): prompt equine veterinary assessment recommended.` };

    const q = data.quiz[st.quizIdx];

    root.innerHTML = `
      <!-- 1. Interactive 5-Position Ear Language Visual Lab -->
      <section class="card">
        <h2>${DE ? "1. Ohrensprache des Pferdes (5 Grundstellungen)" : "1. Equine ear language (5 core positions)"}</h2>
        <p class="muted small">${DE ? "Die Ohren verraten auf den ersten Blick, wohin Aufmerksamkeit und Stimmung gehen – immer zusammen mit Auge, Maul und Körperhaltung lesen." : "Ears are the quickest barometer of attention and mood—always read them alongside the eye, muzzle and body posture."}</p>
        <div class="ear-grid">
          ${data.ears.map((e) => {
            const m = moodMap[e.mood];
            return `<button type="button" class="ear-btn ${e.id === st.earId ? "is-active" : ""}" style="--ec:${m.color}" data-ear="${e.id}" aria-pressed="${e.id === st.earId}">
              ${earSvg(e, m.color)}
              <strong>${esc(e.name)}</strong>
              <span class="small muted">${esc(e.summary)}</span>
            </button>`;
          }).join("")}
        </div>
        <div class="bcs-detail" style="border-left-color:${activeEarMood.color};margin-top:12px;">
          <div class="anat-card-head">
            <span class="anat-badge" style="background:${activeEarMood.color}">${esc(activeEarMood.label)}</span>
            <strong>${esc(activeEar.name)}</strong>
          </div>
          <p style="margin:8px 0 0;">${esc(activeEar.detail)}</p>
        </div>
      </section>

      <!-- 2. Full-Body, Tail, Facial & Vocal Decoder -->
      <section class="card" style="margin-top:16px;">
        <h2>${DE ? "2. Körpersprache, Schweif, Mimik & Laute (12 Schlüsselsignale)" : "2. Posture, tail, face & vocal signals (12 key cues)"}</h2>
        <div class="finder-chips" style="margin:10px 0 14px;" role="group">
          <button type="button" class="f-chip ${st.mood === "all" ? "is-on" : ""}" data-mood="all">${DE ? "Alle" : "All"} (${data.signals.length})</button>
          ${data.moods.map((m) => {
            const cnt = data.signals.filter((s) => s.mood === m.id).length;
            return `<button type="button" class="f-chip ${st.mood === m.id ? "is-on" : ""}" data-mood="${m.id}" style="--cc:${m.color}">${esc(m.label)} (${cnt})</button>`;
          }).join("")}
        </div>
        <div class="tp-grid">
          ${filteredSignals.map((s) => {
            const m = moodMap[s.mood];
            return `<article class="tp-card" style="border-top-color:${m.color};">
              <div class="gl-card-head">
                <div>
                  <span class="small muted" style="font-weight:700;text-transform:uppercase;letter-spacing:.04em;">${esc(s.part)}</span>
                  <h3>${esc(s.name)}</h3>
                </div>
                <span class="gl-cat-pill" style="color:#fff;border-color:${m.color};background:${m.color};">${esc(m.label)}</span>
              </div>
              <p class="small" style="margin:6px 0 4px;"><strong>${esc(s.meaning)}</strong></p>
              <p class="small muted" style="margin:0;line-height:1.5;">${esc(s.detail)}</p>
            </article>`;
          }).join("")}
        </div>
      </section>

      <!-- 3. Interactive Horse Grimace Scale (HGS) Educational Simulator -->
      <section class="card" style="margin-top:16px;">
        <h2>${DE ? "3. Horse Grimace Scale (HGS) – Schmerzmimik verstehen (Dalla Costa et al., 2014)" : "3. Horse Grimace Scale (HGS) — recognising facial pain cues (Dalla Costa et al., 2014)"}</h2>
        <p class="muted small">${DE ? "Pferde verbergen Schmerzen als Fluchttiere lange. Die wissenschaftlich validierte Horse Grimace Scale bewertet 6 mimische Einheiten von 0 (nicht vorhanden) bis 2 (deutlich ausgeprägt). Klicke die Stufen an, um die Merkmale kennenzulernen (reines Lernwerkzeug, kein Diagnose-Ersatz)." : "As prey animals, horses often hide pain. The peer-reviewed Horse Grimace Scale scores 6 facial action units from 0 (not present) to 2 (obviously present). Click through the scores below to learn what veterinarians look for (educational reference only)."}</p>
        <div class="hgs-grid">
          ${data.hgs.map((u) => {
            const val = st.hgs[u.id];
            const desc = val === 0 ? u.s0 : val === 1 ? u.s1 : u.s2;
            return `<div class="hgs-row">
              <div class="hgs-head">
                <strong>${esc(u.name)}</strong>
                <div class="hgs-btns" role="group">
                  ${[0, 1, 2].map((v) => `<button type="button" class="hgs-btn ${val === v ? "is-on" : ""}" data-hgs="${u.id}" data-val="${v}">${v}</button>`).join("")}
                </div>
              </div>
              <p class="small muted" style="margin:6px 0 0;">${esc(desc)}</p>
            </div>`;
          }).join("")}
        </div>
        <div class="bcs-detail" style="border-left-color:${hgsBand.color};margin-top:12px;">
          <strong style="color:color-mix(in srgb, ${hgsBand.color} 55%, var(--ink));">${esc(hgsBand.txt)}</strong>
          <p class="small muted" style="margin:6px 0 0;">${DE ? "Ridden Horse Pain Ethogram (Dyson et al., 2018): Auch beim Reiten deuten 8 oder mehr von 24 spezifischen Verhaltenszeichen (z. B. dauerhaft zurückgelegte Ohren, häufiges Schweifschlagen, aufgesperrtes Maul, Kopfschlagen oder Taktfehler) sehr zuverlässig auf körperlichen Schmerz hin – nicht auf ‚Ungehorsam‘." : "Ridden Horse Pain Ethogram (Dyson et al., 2018): Under saddle, displaying 8 or more of 24 validated behaviours (including ears back ≥5 s, intense tail swishing, open mouth, head tossing or gait irregularity) strongly indicates musculoskeletal pain—not 'naughtiness'."}</p>
        </div>
      </section>

      <!-- 4. Interactive Barn Safety & Body Language Quiz -->
      <section class="card" style="margin-top:16px;">
        <h2>${DE ? "4. Praxis-Quiz: Kannst du Pferde sicher lesen?" : "4. Barn safety quiz: can you read a horse safely?"}</h2>
        ${st.quizDone ? `
          <div class="bcs-detail" style="border-left-color:#15803d;">
            <strong>${DE ? `Ergebnis: ${st.quizScore} von ${data.quiz.length} richtig!` : `Score: ${st.quizScore} out of ${data.quiz.length} correct!`}</strong>
            <p class="small muted" style="margin:6px 0 10px;">${DE ? "Kombiniere immer Ohren, Augen, Maul, Schweif und Kontext – und lasse unklare Abwehrreaktionen (z. B. beim Satteln) stets tierärztlich abklären." : "Always read ears, eye tension, mouth, tail and context together—and investigate sudden resistance (such as girthiness) for physical discomfort first."}</p>
            <button type="button" class="btn-primary" id="bq-restart">${DE ? "Quiz neu starten" : "Restart quiz"}</button>
          </div>
        ` : `
          <p class="small muted" style="margin:0 0 8px;">${DE ? `Frage ${st.quizIdx + 1} von ${data.quiz.length}` : `Question ${st.quizIdx + 1} of ${data.quiz.length}`}</p>
          <p style="font-weight:700;margin:0 0 10px;">${esc(q.q)}</p>
          <div class="quiz-opts">
            ${q.opts.map((opt, idx) => {
              let cls = "quiz-opt";
              if (st.quizPick !== null) {
                if (idx === q.ans) cls += " is-right";
                else if (idx === st.quizPick) cls += " is-wrong";
              }
              return `<button type="button" class="${cls}" data-qopt="${idx}" ${st.quizPick !== null ? "disabled" : ""}>${esc(opt)}</button>`;
            }).join("")}
          </div>
          ${st.quizPick !== null ? `
            <div class="bcs-detail" style="border-left-color:${st.quizPick === q.ans ? "#15803d" : "#b91c1c"};margin-top:10px;">
              <strong>${st.quizPick === q.ans ? (DE ? "Richtig!" : "Correct!") : (DE ? "Nicht ganz:" : "Not quite:")}</strong>
              <p class="small" style="margin:4px 0 10px;">${esc(q.exp)}</p>
              <button type="button" class="btn-primary" id="bq-next">${st.quizIdx + 1 < data.quiz.length ? (DE ? "Nächste Frage →" : "Next question →") : (DE ? "Auswertung anzeigen →" : "See results →")}</button>
            </div>
          ` : ""}
        `}
      </section>
    `;

    root.querySelectorAll("[data-ear]").forEach((btn) =>
      btn.addEventListener("click", () => { st.earId = btn.dataset.ear; render(); })
    );
    root.querySelectorAll("[data-mood]").forEach((btn) =>
      btn.addEventListener("click", () => { st.mood = btn.dataset.mood; render(); })
    );
    root.querySelectorAll("[data-hgs]").forEach((btn) =>
      btn.addEventListener("click", () => { st.hgs[btn.dataset.hgs] = +btn.dataset.val; render(); })
    );
    root.querySelectorAll("[data-qopt]").forEach((btn) =>
      btn.addEventListener("click", () => {
        const pick = +btn.dataset.qopt;
        st.quizPick = pick;
        if (pick === q.ans) st.quizScore++;
        render();
      })
    );
    const nextBtn = document.getElementById("bq-next");
    if (nextBtn) nextBtn.addEventListener("click", () => {
      if (st.quizIdx + 1 < data.quiz.length) { st.quizIdx++; st.quizPick = null; }
      else st.quizDone = true;
      render();
    });
    const rstBtn = document.getElementById("bq-restart");
    if (rstBtn) rstBtn.addEventListener("click", () => {
      st.quizIdx = 0; st.quizPick = null; st.quizScore = 0; st.quizDone = false;
      render();
    });
  }

  render();
})();

/*
 * Interactive Tack, Saddle & Bridle Lab + Exam Quiz (/tack/ & /de/ausruestung/).
 * Switches between English Saddle (12), Western Saddle (10) & Snaffle Bridle (9),
 * with Explore, Click-on-the-diagram Quiz, and Multiple-Choice Exam modes.
 */
(function () {
  "use strict";

  const root = document.getElementById("tack-studio");
  const data = window.TACK_DATA;
  if (!root || !data || !data.sets) return;

  const DE = document.documentElement.lang === "de";
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

  const sets = data.sets;
  const setById = Object.fromEntries(sets.map((s) => [s.id, s]));

  const hp = new URLSearchParams(location.hash.replace(/^#/, ""));
  let activeSet = setById[hp.get("set")] ? hp.get("set") : "english";
  let mode = "explore"; // explore | pinpoint | mc
  let activePointId = setById[activeSet].points[0].id;
  let quizOrder = [];
  let quizIdx = 0;
  let quizScore = 0;
  let quizLocked = false;

  const shuffle = (arr) => {
    const a = [...arr];
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
  };

  function currentSet() { return setById[activeSet]; }

  function startQuiz(newMode) {
    mode = newMode;
    quizOrder = shuffle(currentSet().points);
    quizIdx = 0;
    quizScore = 0;
    quizLocked = false;
    render();
  }

  function renderInfoCard() {
    const s = currentSet();
    const pts = s.points;
    if (mode === "explore") {
      const p = pts.find((x) => x.id === activePointId) || pts[0];
      const idx = pts.indexOf(p);
      return `<div class="anat-card-head">
          <span class="anat-badge" style="background:${s.color}">#${p.n} · ${esc(s.name)}</span>
        </div>
        <h3>${esc(p.name)}</h3>
        <p class="anat-role">${esc(p.role)}</p>
        <p class="small muted">${esc(p.note)}</p>
        <div class="anat-nav-row">
          <button type="button" class="btn-ghost" id="t-prev">← ${DE ? "Vorheriges Teil" : "Previous"}</button>
          <button type="button" class="btn-ghost" id="t-next">${DE ? "Nächstes Teil" : "Next"} →</button>
        </div>`;
    }

    if (quizIdx >= quizOrder.length) {
      const pct = Math.round((quizScore / quizOrder.length) * 100);
      return `<span class="anat-badge" style="background:#15803d">${DE ? "Quiz beendet" : "Quiz complete"}</span>
        <h3>${quizScore} / ${quizOrder.length} (${pct}%)</h3>
        <p class="small muted">${pct >= 85
          ? (DE ? "Ausgezeichnet – bereit für Reitabzeichen & Sattelkunde!" : "Outstanding—ready for Pony Club & BHS tack exams!")
          : (DE ? "Guter Anfang! Im Entdecken-Modus kannst du die fehlenden Teile gezielt nachschlagen." : "Solid start! Switch back to Explore to review any missed parts.")}</p>
        <div class="anat-nav-row">
          <button type="button" class="btn" id="t-restart">${DE ? "Nochmal spielen" : "Play again"}</button>
          <button type="button" class="btn-ghost" id="t-back-exp">${DE ? "Zurück zum Entdecken" : "Back to Explore"}</button>
        </div>`;
    }

    const q = quizOrder[quizIdx];
    const header = `<div class="quiz-meta"><span class="control-label">${DE ? `Frage ${quizIdx + 1} von ${quizOrder.length}` : `Question ${quizIdx + 1} of ${quizOrder.length}`}</span><span class="small muted">${DE ? "Punkte" : "Score"}: <strong>${quizScore}</strong></span></div>`;

    if (mode === "pinpoint") {
      return `${header}
        <p class="muted small" style="margin:0 0 4px;">${DE ? "Klicke auf diesen Teil in der Grafik:" : "Click this part on the diagram:"}</p>
        <h3 style="margin-top:0;">${esc(q.name)}</h3>
        <p class="small muted">${esc(q.role)}</p>
        <div id="t-fb" style="margin-top:10px;"></div>`;
    }

    // Multiple-choice: highlight pin #q.n on diagram and ask what it is called
    const distractors = shuffle(pts.filter((x) => x.id !== q.id)).slice(0, 3);
    const opts = shuffle([q, ...distractors]);
    return `${header}
      <p class="muted small" style="margin:0 0 8px;">${DE ? "Wie heißt das hervorgehobene Ausrüstungsteil?" : "What is the highlighted piece of tack called?"}</p>
      <div class="quiz-opts">${opts.map((o) => `<button type="button" class="quiz-opt" data-mc="${o.id}">${esc(o.name)}</button>`).join("")}</div>
      <div id="t-fb" style="margin-top:10px;"></div>`;
  }

  function render() {
    const s = currentSet();
    const pts = s.points;

    root.innerHTML = `
      <div class="studio-tabs" role="tablist">
        ${sets.map((x) => `<button type="button" role="tab" data-set="${x.id}" aria-selected="${x.id === activeSet}">${esc(x.short)}</button>`).join("")}
      </div>

      <section class="card">
        <div class="atlas-toolbar">
          <div class="atlas-ctl-group">
            <span class="control-label">${DE ? "Lernmodus" : "Study mode"}</span>
            <div class="presets">
              <button type="button" data-tmode="explore" aria-pressed="${mode === "explore"}">${DE ? "Entdecken" : "Explore diagram"}</button>
              <button type="button" data-tmode="pinpoint" aria-pressed="${mode === "pinpoint"}">${DE ? "Quiz: Am Bild zeigen" : "Quiz: click on tack"}</button>
              <button type="button" data-tmode="mc" aria-pressed="${mode === "mc"}">${DE ? "Quiz: Multiple Choice" : "Quiz: multiple choice"}</button>
            </div>
          </div>
        </div>

        <div class="anat-grid">
          <div class="anat-stage" id="tack-svg-wrap">${s.svg}</div>
          <div class="anat-info" id="tack-info" aria-live="polite">${renderInfoCard()}</div>
        </div>

        <div style="margin-top:16px;padding-top:14px;border-top:1px solid var(--line);">
          <div class="hoof-pills">
            ${pts.map((p) => `<button type="button" class="hoof-pill ${mode === "explore" && p.id === activePointId ? "is-active" : ""}" data-tjump="${p.id}"><span>${p.n}</span>${esc(p.name)}</button>`).join("")}
          </div>
        </div>
      </section>
    `;

    // Sync SVG pin states
    const q = mode !== "explore" && quizIdx < quizOrder.length ? quizOrder[quizIdx] : null;
    root.querySelectorAll("[data-tack-pin]").forEach((g) => {
      const id = g.dataset.tackPin;
      const isAct = (mode === "explore" && id === activePointId) || (mode === "mc" && q && id === q.id);
      g.classList.toggle("is-active", !!isAct);
      g.classList.toggle("is-quiz-hide-num", mode === "pinpoint" && !!q);
      if (mode === "mc" && q) g.classList.toggle("is-dim", id !== q.id);

      const handlePick = () => {
        if (mode === "explore") {
          activePointId = id;
          render();
        } else if (mode === "pinpoint" && q && !quizLocked) {
          quizLocked = true;
          const ok = id === q.id;
          if (ok) quizScore++;
          g.classList.add(ok ? "is-right" : "is-wrong");
          const correctEl = root.querySelector(`[data-tack-pin="${q.id}"]`);
          if (correctEl) correctEl.classList.add("is-right");
          const fb = document.getElementById("t-fb");
          if (fb) {
            fb.innerHTML = `<p class="small" style="font-weight:700;color:color-mix(in srgb, ${ok ? "#15803d" : "#b91c1c"} 55%, var(--ink));margin:0 0 8px;">${ok
              ? (DE ? `✓ Richtig! (#${q.n} ${esc(q.name)})` : `✓ Correct! (#${q.n} ${esc(q.name)})`)
              : (DE ? `✗ Das richtige Teil ist grün markiert (#${q.n} ${esc(q.name)}).` : `✗ The right part is highlighted in green (#${q.n} ${esc(q.name)}).`)}</p>
              <button type="button" class="btn" id="t-qnext">${DE ? "Nächste Frage →" : "Next question →"}</button>`;
            document.getElementById("t-qnext").addEventListener("click", () => { quizIdx++; quizLocked = false; render(); });
          }
        }
      };
      g.addEventListener("click", handlePick);
      g.addEventListener("keydown", (e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); handlePick(); } });
    });

    // Tab switches
    root.querySelectorAll("[data-set]").forEach((btn) =>
      btn.addEventListener("click", () => {
        activeSet = btn.dataset.set;
        activePointId = currentSet().points[0].id;
        mode = "explore";
        render();
      })
    );
    root.querySelectorAll("[data-tmode]").forEach((btn) =>
      btn.addEventListener("click", () => {
        const m = btn.dataset.tmode;
        if (m === "explore") { mode = "explore"; render(); }
        else startQuiz(m);
      })
    );
    root.querySelectorAll("[data-tjump]").forEach((btn) =>
      btn.addEventListener("click", () => {
        mode = "explore";
        activePointId = btn.dataset.tjump;
        render();
      })
    );

    const prev = document.getElementById("t-prev");
    const next = document.getElementById("t-next");
    if (prev) prev.addEventListener("click", () => {
      const i = pts.findIndex((x) => x.id === activePointId);
      activePointId = pts[(i - 1 + pts.length) % pts.length].id;
      render();
    });
    if (next) next.addEventListener("click", () => {
      const i = pts.findIndex((x) => x.id === activePointId);
      activePointId = pts[(i + 1) % pts.length].id;
      render();
    });

    const restart = document.getElementById("t-restart");
    if (restart) restart.addEventListener("click", () => startQuiz(mode));
    const backExp = document.getElementById("t-back-exp");
    if (backExp) backExp.addEventListener("click", () => { mode = "explore"; render(); });

    root.querySelectorAll("[data-mc]").forEach((btn) =>
      btn.addEventListener("click", () => {
        if (quizLocked || !q) return;
        quizLocked = true;
        const ok = btn.dataset.mc === q.id;
        if (ok) quizScore++;
        root.querySelectorAll("[data-mc]").forEach((x) => {
          x.disabled = true;
          if (x.dataset.mc === q.id) x.classList.add("is-right");
          else if (x === btn) x.classList.add("is-wrong");
        });
        const fb = document.getElementById("t-fb");
        if (fb) {
          fb.innerHTML = `<p class="small muted" style="margin:0 0 8px;">${esc(q.role)}</p><button type="button" class="btn" id="t-qnext">${DE ? "Nächste Frage →" : "Next question →"}</button>`;
          document.getElementById("t-qnext").addEventListener("click", () => { quizIdx++; quizLocked = false; render(); });
        }
      })
    );
  }

  render();
})();

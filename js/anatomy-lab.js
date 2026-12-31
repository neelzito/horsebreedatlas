/*
 * Interactive Equine Anatomy & Exam Study Lab (/anatomy/ & /de/anatomie/).
 * Supports Explore Mode (click/hover 32 points + region filters),
 * Exam Quiz Mode (Pinpoint on the horse + Multiple Choice, Pony Club / Reitabzeichen),
 * and Interactive Hoof Cross-Section Explorer.
 */
(function () {
  "use strict";

  const data = window.ANATOMY_DATA;
  const svg = document.getElementById("anatomy-svg");
  const card = document.getElementById("anatomy-card");
  if (!data || !svg || !card) return;

  const DE = document.documentElement.lang === "de";
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

  const points = data.points;
  const byId = Object.fromEntries(points.map((p) => [p.id, p]));
  const pins = [...svg.querySelectorAll(".anat-pin")];
  const listBtns = [...document.querySelectorAll("[data-anat-jump]")];

  let mode = "explore"; // explore | pinpoint | mc
  let regionFilter = "";
  let activeId = "withers";
  let score = 0;
  let total = 0;
  let streak = 0;
  let quizTarget = null;
  let quizAnswered = false;
  let quizChoices = [];

  function pool() {
    return regionFilter ? points.filter((p) => p.r === regionFilter) : points;
  }

  function updatePins() {
    for (const g of pins) {
      const id = g.dataset.id;
      const p = byId[id];
      const hidden = regionFilter && p.r !== regionFilter;
      g.classList.toggle("is-dim", Boolean(hidden));
      g.classList.toggle("is-active", (mode === "explore" && id === activeId) || (mode === "mc" && quizTarget && id === quizTarget.id));
      g.classList.toggle("is-quiz-hide-num", mode === "pinpoint");
      if (mode !== "pinpoint") g.classList.remove("is-right", "is-wrong");
    }
    for (const b of listBtns) {
      b.classList.toggle("is-active", mode === "explore" && b.dataset.anatJump === activeId);
    }
  }

  function renderExplore() {
    const p = byId[activeId] || points[0];
    const reg = data.regions.find((r) => r.id === p.r);
    card.innerHTML = `
      <div class="anat-card-head">
        <span class="anat-badge" style="background:${reg.color}">#${p.n} · ${esc(reg.label)}</span>
        <span class="geno-pill">${esc(p.latin)}</span>
      </div>
      <h3>${esc(p.name)}</h3>
      <p class="anat-role">${esc(p.role)}</p>
      <p class="muted small" style="margin:6px 0 0;line-height:1.55;">${esc(p.note)}</p>
      <div class="anat-nav-row">
        <button type="button" class="btn-ghost" id="anat-prev">← ${DE ? "Vorheriger Punkt" : "Previous"}</button>
        <button type="button" class="btn-ghost" id="anat-next">${DE ? "Nächster Punkt" : "Next"} →</button>
      </div>`;
    const pl = pool();
    const idx = Math.max(0, pl.findIndex((x) => x.id === p.id));
    document.getElementById("anat-prev").addEventListener("click", () => {
      activeId = pl[(idx - 1 + pl.length) % pl.length].id;
      updatePins();
      renderExplore();
    });
    document.getElementById("anat-next").addEventListener("click", () => {
      activeId = pl[(idx + 1) % pl.length].id;
      updatePins();
      renderExplore();
    });
  }

  function nextQuiz() {
    const pl = pool();
    quizTarget = pl[Math.floor(Math.random() * pl.length)];
    quizAnswered = false;
    pins.forEach((g) => g.classList.remove("is-right", "is-wrong"));
    const distractors = pl.filter((x) => x.id !== quizTarget.id).sort(() => Math.random() - 0.5).slice(0, 3);
    quizChoices = [quizTarget, ...distractors].sort(() => Math.random() - 0.5);
    updatePins();
    renderQuiz();
  }

  function renderQuiz(chosenId = null) {
    const scoreStr = DE ? `Punkte: ${score} / ${total} · Serie: ${streak}` : `Score: ${score} / ${total} · Streak: ${streak}`;
    if (mode === "pinpoint") {
      const ok = chosenId && chosenId === quizTarget.id;
      card.innerHTML = `
        <div class="anat-card-head">
          <span class="anat-badge" style="background:#a7421d">${DE ? "Prüfungs-Modus · Zeigen" : "Exam mode · Pinpoint"}</span>
          <span class="muted small">${scoreStr}</span>
        </div>
        <h3>${DE ? "Finde am Pferd:" : "Click on the horse:"} <span style="color:var(--accent)">${esc(quizTarget.name)}</span></h3>
        <p class="small muted">${DE ? "Klicke den passenden Punkt direkt auf der Pferdezeichnung an." : "Tap the matching pin directly on the horse diagram."}</p>
        ${quizAnswered ? `<p class="small" style="font-weight:700;color:color-mix(in srgb, ${ok ? "#15803d" : "#b91c1c"} 55%, var(--ink));margin:8px 0 4px;">${ok ? (DE ? "Richtig!" : "Correct!") : (DE ? `Knapp daneben – das war ${byId[chosenId].name}. Der grüne Punkt zeigt ${quizTarget.name}.` : `Not quite — you clicked ${byId[chosenId].name}. The green pin shows ${quizTarget.name}.`)}</p>
        <p class="muted small" style="margin:0 0 10px;">${esc(quizTarget.role)}</p>
        <button type="button" class="btn" id="anat-q-next">${DE ? "Nächste Frage →" : "Next point →"}</button>` : ""}`;
      const nb = document.getElementById("anat-q-next");
      if (nb) nb.addEventListener("click", nextQuiz);
    } else {
      card.innerHTML = `
        <div class="anat-card-head">
          <span class="anat-badge" style="background:#2f6db5">${DE ? "Prüfungs-Modus · Multiple Choice" : "Exam mode · Multiple choice"}</span>
          <span class="muted small">${scoreStr}</span>
        </div>
        <h3>${DE ? "Welcher Körperteil ist markiert?" : "Which anatomical point is highlighted?"}</h3>
        <div class="quiz-opts" style="margin-top:10px;">
          ${quizChoices.map((c) => {
            let cls = "quiz-opt";
            if (quizAnswered) {
              if (c.id === quizTarget.id) cls += " is-right";
              else if (c.id === chosenId) cls += " is-wrong";
            }
            return `<button type="button" class="${cls}" data-mc="${c.id}"${quizAnswered ? " disabled" : ""}>${esc(c.name)}</button>`;
          }).join("")}
        </div>
        ${quizAnswered ? `<p class="muted small" style="margin:10px 0 8px;">${esc(quizTarget.role)}</p><button type="button" class="btn" id="anat-q-next">${DE ? "Nächste Frage →" : "Next point →"}</button>` : ""}`;
      card.querySelectorAll("[data-mc]").forEach((btn) =>
        btn.addEventListener("click", () => {
          if (quizAnswered) return;
          quizAnswered = true;
          total++;
          if (btn.dataset.mc === quizTarget.id) { score++; streak++; } else { streak = 0; }
          renderQuiz(btn.dataset.mc);
        })
      );
      const nb = document.getElementById("anat-q-next");
      if (nb) nb.addEventListener("click", nextQuiz);
    }
  }

  function handlePinClick(id) {
    if (mode === "explore") {
      activeId = id;
      updatePins();
      renderExplore();
    } else if (mode === "pinpoint" && !quizAnswered) {
      quizAnswered = true;
      total++;
      const ok = id === quizTarget.id;
      if (ok) { score++; streak++; } else { streak = 0; }
      pins.forEach((g) => {
        if (g.dataset.id === quizTarget.id) g.classList.add("is-right");
        else if (!ok && g.dataset.id === id) g.classList.add("is-wrong");
      });
      renderQuiz(id);
    }
  }

  svg.addEventListener("click", (e) => {
    const g = e.target.closest(".anat-pin");
    if (g) handlePinClick(g.dataset.id);
  });
  svg.addEventListener("keydown", (e) => {
    if (e.key !== "Enter" && e.key !== " ") return;
    const g = e.target.closest(".anat-pin");
    if (g) { e.preventDefault(); handlePinClick(g.dataset.id); }
  });

  listBtns.forEach((btn) =>
    btn.addEventListener("click", () => {
      mode = "explore";
      document.querySelectorAll("[data-anat-mode]").forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.anatMode === "explore")));
      activeId = btn.dataset.anatJump;
      updatePins();
      renderExplore();
      svg.scrollIntoView({ behavior: "smooth", block: "nearest" });
    })
  );

  document.querySelectorAll("[data-anat-mode]").forEach((btn) =>
    btn.addEventListener("click", () => {
      mode = btn.dataset.anatMode;
      document.querySelectorAll("[data-anat-mode]").forEach((b) => b.setAttribute("aria-pressed", String(b === btn)));
      if (mode === "explore") { updatePins(); renderExplore(); }
      else { score = 0; total = 0; streak = 0; nextQuiz(); }
    })
  );

  document.querySelectorAll("[data-anat-region]").forEach((btn) =>
    btn.addEventListener("click", () => {
      regionFilter = btn.dataset.anatRegion;
      document.querySelectorAll("[data-anat-region]").forEach((b) => b.setAttribute("aria-pressed", String(b === btn)));
      if (mode === "explore") {
        const pl = pool();
        if (!pl.some((p) => p.id === activeId)) activeId = pl[0].id;
        updatePins();
        renderExplore();
      } else {
        nextQuiz();
      }
    })
  );

  updatePins();
  renderExplore();

  // =========================================================================
  // Hoof cross-section interactive explorer
  // =========================================================================
  const hoofSvg = document.getElementById("hoof-svg");
  const hoofCard = document.getElementById("hoof-card");
  if (hoofSvg && hoofCard && data.hoof) {
    const hoofById = Object.fromEntries(data.hoof.map((h) => [h.id, h]));
    let activeHoof = "coffin-bone";

    function renderHoof() {
      const h = hoofById[activeHoof] || data.hoof[0];
      hoofSvg.querySelectorAll(".hoof-pin").forEach((g) => g.classList.toggle("is-active", g.dataset.hoofId === h.id));
      document.querySelectorAll("[data-hoof-jump]").forEach((b) => b.classList.toggle("is-active", b.dataset.hoofJump === h.id));
      hoofCard.innerHTML = `
        <span class="anat-badge" style="background:#a7421d">#${h.n} · ${DE ? "Huf-Anatomie" : "Hoof structure"}</span>
        <h3 style="margin:8px 0 6px;">${esc(h.name)}</h3>
        <p class="small" style="margin:0;color:var(--ink-2);line-height:1.6;">${esc(h.text)}</p>`;
    }

    hoofSvg.addEventListener("click", (e) => {
      const g = e.target.closest(".hoof-pin");
      if (g) { activeHoof = g.dataset.hoofId; renderHoof(); }
    });
    document.querySelectorAll("[data-hoof-jump]").forEach((b) =>
      b.addEventListener("click", () => { activeHoof = b.dataset.hoofJump; renderHoof(); })
    );
    renderHoof();
  }
})();

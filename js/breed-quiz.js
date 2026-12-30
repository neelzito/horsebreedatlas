/*
 * Interactive "Guess the Horse Breed!" Visual & Silhouette Recognition Game
 * (/quiz/ & /de/rassen-quiz/) powered by all 121 field-guide illustrations.
 */
(function () {
  "use strict";

  const root = document.getElementById("breed-quiz-studio");
  const data = window.BREED_QUIZ_DATA;
  if (!root || !data || !data.breeds) return;

  const DE = document.documentElement.lang === "de";
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const BEST_KEY = "hba_breed_quiz_best_v1";

  const ICONIC_25 = new Set([
    "arabian", "thoroughbred", "quarter-horse", "friesian", "shire", "clydesdale",
    "andalusian", "appaloosa", "american-paint", "shetland-pony", "icelandic", "fjord",
    "haflinger", "lipizzan", "hanoverian", "percheron", "belgian-draught", "mustang",
    "akhal-teke", "gypsy-vanner", "falabella", "marwari", "knabstrupper", "morgan", "connemara",
  ]);

  const ROUND_LEN = 10;
  let best = 0;
  try { best = parseInt(localStorage.getItem(BEST_KEY) || "0", 10) || 0; } catch (_) {}

  const st = {
    diff: "beginner", // beginner | all
    silhouette: false,
    pool: [],
    idx: 0,
    opts: [],
    picked: null,
    score: 0,
    streak: 0,
    maxStreak: 0,
    done: false,
  };

  function shuffle(arr) {
    const a = [...arr];
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
  }

  function startRound() {
    const base = st.diff === "beginner"
      ? data.breeds.filter((b) => ICONIC_25.has(b.id))
      : data.breeds;
    st.pool = shuffle(base).slice(0, ROUND_LEN);
    st.idx = 0;
    st.score = 0;
    st.streak = 0;
    st.maxStreak = 0;
    st.done = false;
    setupQuestion();
  }

  function setupQuestion() {
    st.picked = null;
    const target = st.pool[st.idx];
    // Pick 3 plausible distractors from same pool (prefer similar group when available)
    const others = data.breeds.filter((b) => b.id !== target.id);
    const sameGrp = shuffle(others.filter((b) => b.group === target.group));
    const diffGrp = shuffle(others.filter((b) => b.group !== target.group));
    const distractors = [...sameGrp.slice(0, 2), ...diffGrp].slice(0, 3);
    st.opts = shuffle([target, ...distractors]);
    render();
  }

  function render() {
    const target = st.pool[st.idx];
    const revealed = st.picked !== null;
    const isSil = st.silhouette && !revealed;

    root.innerHTML = `
      <section class="card">
        <div class="bq-top">
          <div class="finder-chips" role="group" aria-label="${DE ? "Schwierigkeitsgrad" : "Difficulty"}">
            <button type="button" class="f-chip ${st.diff === "beginner" ? "is-on" : ""}" data-diff="beginner">${DE ? "Einsteiger (25 Klassiker)" : "Beginner (25 iconic breeds)"}</button>
            <button type="button" class="f-chip ${st.diff === "all" ? "is-on" : ""}" data-diff="all">${DE ? `Experte (alle ${data.breeds.length} Rassen)` : `Master (all ${data.breeds.length} breeds)`}</button>
            <button type="button" class="f-chip ${st.silhouette ? "is-on" : ""}" id="bq-sil" style="--cc:#7b4fb5">${DE ? "Schattenriss-Modus" : "Silhouette challenge"}</button>
          </div>
          <div class="bq-stats small">
            <span>${DE ? "Punkte:" : "Score:"} <strong>${st.score}</strong>/${ROUND_LEN}</span>
            <span>${DE ? "Serie:" : "Streak:"} <strong>${st.streak}</strong></span>
            <span>${DE ? "Bestwert:" : "Best:"} <strong>${best}</strong>/${ROUND_LEN}</span>
          </div>
        </div>

        ${st.done ? `
          <div class="bq-finish">
            <h2>${DE ? `Runde beendet: ${st.score} von ${ROUND_LEN} richtig!` : `Round complete: ${st.score} out of ${ROUND_LEN} correct!`}</h2>
            <p class="muted">${st.score >= 9
              ? (DE ? "Herausragend! Echte Pferdekenner-Leistung – versuche es jetzt im Experten- oder Schattenriss-Modus." : "Outstanding! True equine expert score—try Master mode or the Silhouette challenge next.")
              : st.score >= 6
                ? (DE ? "Starkes Ergebnis! Noch ein paar Runden und du erkennst jede Rasse auf einen Blick." : "Great job! A couple more rounds and you'll spot breeds at a glance.")
                : (DE ? "Guter Einstieg – schau dir nach jeder Frage Stockmaß und Herkunft an, um dir die Rassen einzuprägen." : "Solid start—check the height and origin clue after each question to build your eye quickly.")}</p>
            <p class="small muted">${DE ? `Längste Serie: ${st.maxStreak} · Persönlicher Bestwert: ${best}/${ROUND_LEN}` : `Longest streak: ${st.maxStreak} · Personal best: ${best}/${ROUND_LEN}`}</p>
            <button type="button" class="btn-primary" id="bq-again">${DE ? "Neue 10er-Runde starten →" : "Play another 10-breed round →"}</button>
          </div>
        ` : `
          <div class="bq-progress small muted">${DE ? `Frage ${st.idx + 1} von ${ROUND_LEN}` : `Question ${st.idx + 1} of ${ROUND_LEN}`} · ${esc(target.group)} · ${esc(target.height)}</div>
          <div class="bq-stage">
            <img src="/img/horses/web/${esc(target.id)}.webp" alt="${revealed ? esc(target.name) : (DE ? "Welche Pferderasse ist das?" : "Mystery horse breed")}" class="bq-img ${isSil ? "is-sil" : ""}">
          </div>
          <div class="bq-opts">
            ${st.opts.map((o) => {
              let cls = "quiz-opt";
              if (revealed) {
                if (o.id === target.id) cls += " is-right";
                else if (o.id === st.picked) cls += " is-wrong";
              }
              return `<button type="button" class="${cls}" data-pick="${esc(o.id)}" ${revealed ? "disabled" : ""}>${esc(o.name)}</button>`;
            }).join("")}
          </div>
          ${revealed ? `
            <div class="bcs-detail" style="border-left-color:${st.picked === target.id ? "#15803d" : "#b91c1c"};margin-top:12px;">
              <div class="bq-rev-row">
                <div>
                  <strong>${st.picked === target.id ? (DE ? "Richtig!" : "Correct!") : (DE ? `Gesucht war: ${target.name}` : `It's the ${target.name}`)}</strong>
                  <p class="small muted" style="margin:4px 0 0;">${esc(target.origin)} · ${esc(target.height)} · <a href="${esc(target.url)}">${DE ? "Rasseporträt öffnen →" : "Open full breed profile →"}</a></p>
                </div>
                <button type="button" class="btn-primary" id="bq-next">${st.idx + 1 < ROUND_LEN ? (DE ? "Nächstes Pferd →" : "Next horse →") : (DE ? "Ergebnis anzeigen →" : "See final score →")}</button>
              </div>
            </div>
          ` : ""}
        `}
      </section>
    `;

    root.querySelectorAll("[data-diff]").forEach((btn) =>
      btn.addEventListener("click", () => { st.diff = btn.dataset.diff; startRound(); })
    );
    document.getElementById("bq-sil").addEventListener("click", () => { st.silhouette = !st.silhouette; render(); });
    root.querySelectorAll("[data-pick]").forEach((btn) =>
      btn.addEventListener("click", () => {
        st.picked = btn.dataset.pick;
        if (st.picked === target.id) {
          st.score++;
          st.streak++;
          if (st.streak > st.maxStreak) st.maxStreak = st.streak;
        } else {
          st.streak = 0;
        }
        if (st.score > best) {
          best = st.score;
          try { localStorage.setItem(BEST_KEY, String(best)); } catch (_) {}
        }
        render();
      })
    );
    const nextBtn = document.getElementById("bq-next");
    if (nextBtn) nextBtn.addEventListener("click", () => {
      if (st.idx + 1 < ROUND_LEN) { st.idx++; setupQuestion(); }
      else { st.done = true; render(); }
    });
    const againBtn = document.getElementById("bq-again");
    if (againBtn) againBtn.addEventListener("click", startRound);
  }

  startRound();
})();

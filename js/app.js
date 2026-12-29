// Draws the chosen horses to scale, with an optional person, into #stage.
(function () {
  const { BREEDS, fmt } = window.HORSES;
  const IMG = window.HORSE_IMAGES; // id: [aspect, withersY, withersX]
  const tool = document.getElementById("tool");
  const stage = document.getElementById("stage");
  const slider = document.getElementById("person-h");
  const params = new URLSearchParams(location.search);
  const known = (s) => (s || "").split(",").filter((id) => BREEDS.some((b) => b.id === id));
  let chosen = known(params.get("b"));
  if (!chosen.length) chosen = known(tool.dataset.start);
  chosen = chosen.slice(0, 6);
  let person = params.has("p") ? Math.min(200, Math.max(0, +params.get("p") || 0)) : 175;

  const MAX = 6; // more than this and the labels collide
  const search = document.getElementById("breed-search");
  const list = document.getElementById("chosen");
  const note = document.getElementById("breed-note");
  function add() {
    const typed = search.value.trim().toLowerCase();
    const b = BREEDS.find((x) => x.name.toLowerCase() === typed);
    if (!b) return;
    search.value = "";
    if (chosen.includes(b.id)) return;
    chosen = [...chosen, b.id].slice(-MAX);
    update();
  }
  search.addEventListener("input", add);
  search.addEventListener("change", add);
  document.querySelectorAll("#person button").forEach((el) => el.addEventListener("click", () => { person = +el.dataset.h; update(); }));
  slider.addEventListener("input", () => { person = +slider.value; update(); });

  // Standing figure, 1 unit tall, feet at y = 0, y pointing up.
  const FIGURE = '<circle cx="0" cy="0.925" r="0.068"/><g fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round">' +
    '<path d="M0 .86V.82" stroke-width=".05"/><path d="M-.085 .77H.085L.065 .52H-.065Z" fill="currentColor" stroke-width=".06"/>' +
    '<path d="M-.045 .5L-.052 .04M.045 .5L.052 .04" stroke-width=".075"/><path d="M-.12 .77L-.15 .6L-.145 .44M.12 .77L.15 .6L.145 .44" stroke-width=".048"/></g>';

  function draw() {
    const W = stage.clientWidth || 800;
    const items = BREEDS.filter((b) => chosen.includes(b.id)).sort((a, b) => a.draw - b.draw).map((b) => {
      const [aspect, wy] = IMG[b.id];
      const h = b.draw / wy; // full picture height in cm
      return { b, w: h * aspect, h };
    });
    if (person) items.unshift({ person: true, w: person * 0.36, h: person });
    if (!items.length) { stage.innerHTML = "<p>Pick a breed above.</p>"; return; }

    const left = 36, gap = 10; // cm
    const totalW = items.reduce((s, i) => s + i.w, 0) + gap * (items.length - 1);
    const tallest = Math.max(...items.map((i) => i.h), 180);
    const k = Math.min((W - left - 8) / totalW, 460 / tallest); // px per cm
    const ground = tallest * k + 16;
    let out = "";
    for (let v = 50; v <= tallest; v += 50) {
      out += `<line class="grid" x1="${left}" x2="${W}" y1="${ground - v * k}" y2="${ground - v * k}"/><text class="axis" x="0" y="${ground - v * k + 4}">${v}</text>`;
    }
    let x = left + Math.max(0, (W - left - 8 - totalW * k) / 2);
    items.forEach((i, n) => {
      const w = i.w * k;
      const mid = x + w / 2;
      const labelY = ground + 18 + (n % 2) * 30; // stagger, so narrow columns don't collide
      if (i.person) {
        out += `<g class="person" transform="translate(${mid} ${ground}) scale(${person * k} ${-person * k})">${FIGURE}</g>`;
      } else {
        out += `<image href="/img/horses/web/${i.b.id}.webp" x="${x}" y="${ground - i.h * k}" width="${w}" height="${i.h * k}" preserveAspectRatio="none"/>`;
      }
      const name = i.person ? "Person" : i.b.name;
      const size = i.person ? `${person} cm` : `${i.b.draw} cm · ${fmt.hands(i.b.draw)} hh`;
      const tx = Math.min(W - 55, Math.max(55, mid));
      out += `<text class="name" x="${tx}" y="${labelY}">${name}</text><text class="size" x="${tx}" y="${labelY + 13}">${size}</text>`;
      x += w + gap * k;
    });
    const H = ground + 66;
    const label = items.map((i) => (i.person ? `a person of ${person} cm` : `${i.b.name} at ${i.b.draw} cm`)).join(", ");
    stage.innerHTML = `<svg viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" role="img" aria-label="Drawn to scale: ${label}">${out}<line class="ground" x1="${left}" x2="${W}" y1="${ground}" y2="${ground}"/></svg>`;
  }

  function update() {
    list.replaceChildren(...chosen.map((id) => {
      const b = BREEDS.find((x) => x.id === id);
      const el = document.createElement("button");
      el.textContent = `${b.name} ×`;
      el.setAttribute("aria-label", `Remove ${b.name}`);
      el.addEventListener("click", () => { chosen = chosen.filter((x) => x !== id); update(); });
      return el;
    }));
    note.textContent = chosen.length === MAX ? `${MAX} shown; adding another removes the first.` : "";
    document.querySelectorAll("#person button").forEach((el) => el.setAttribute("aria-pressed", person === +el.dataset.h));
    slider.value = person || 175;
    slider.disabled = !person;
    document.getElementById("person-out").textContent = person ? `${person} cm` : "off";
    const q = new URLSearchParams();
    if (chosen.join(",") !== tool.dataset.start) q.set("b", chosen.join(","));
    if (person !== 175) q.set("p", person);
    history.replaceState(null, "", location.pathname + (q.size ? "?" + q.toString().replace(/%2C/g, ",") : ""));
    draw();
  }

  addEventListener("resize", draw);
  update();
})();

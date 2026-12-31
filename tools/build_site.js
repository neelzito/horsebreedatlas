#!/usr/bin/env node
/*
 * Builds all static pages (English + German /de/) for Horse Breed Atlas (horsebreedatlas.com):
 *   /, /breeds/, /breeds/<id>/, /compare/, /compare/<a-vs-b>/,
 *   /articles/, /articles/<slug>/, /colours/, /colours/<id>/,
 *   /photo-credits/, /legal-notice/,
 *   plus the complete German edition under /de/ (via tools/site/de/build.js),
 *   img/og/... (via tools/build_og.py), js/i18n-de.js, sitemap.xml, robots.txt.
 *
 * Run: node tools/build_site.js
 */
const fs = require("fs");
const path = require("path");
const crypto = require("crypto");
const { spawnSync } = require("child_process");

const ROOT = path.join(__dirname, "..");
const SITE = "https://horsebreedatlas.com";
const SITE_NAME = "Horse Breed Atlas";
const today = new Date().toISOString().slice(0, 10);

global.window = global.window || {};
const { BREEDS, WILD_HORSES, fmt } = require("../js/breeds.js");
require("../js/horse-images.js");
const IMAGES = global.window.HORSE_IMAGES || {};
const { COLOUR_FAMILIES, COLOURS, breedsIn, mayAlso } = require("../js/colours.js");
const { FACE_MARKINGS, LEG_MARKINGS, faceSvg, legSvg } = require("./site/markings.js");
const ORIGINS = require("./site/origins.js");
const ANATOMY = require("./site/anatomy.js");
const { GAITS } = require("./site/gaits.js");
const CALCULATORS = require("./site/calculators.js");
const LINEAGE = require("./site/lineage.js");
const CONSERVATION = require("./site/conservation.js");
const EQUIDS = require("./site/equids.js");
const GENETICS_HEALTH = require("./site/genetics-health.js");
const TACK = require("./site/tack.js");
const VITALS = require("./site/vitals.js");
const GLOSSARY = require("./site/glossary.js");
const DISCIPLINES = require("./site/disciplines.js");
const CARE = require("./site/care.js");
const BEHAVIOUR = require("./site/behaviour.js");
const START_HERE = require("./site/start-here.js");
const { PAIRS_CURATED, PAIR_NOTES, SMALL_HORSES } = require("./site/content-data.js");
const D = require("./site/de/lang.js");
const buildDe = require("./site/de/build.js");

const WILD = require("./site/wild");
const HERDS = require("./site/wild-herds");
const HISTORY = require("./site/history");
for (const x of WILD_HORSES) {
  const w = WILD.find((v) => v.id === x.id);
  if (!w || w.draw !== x.draw) throw new Error(`${x.id}: js/breeds.js and tools/site/wild.js disagree`);
}
const LAND = require("./site/world-land.json");
const PHOTOS_PATH = path.join(ROOT, "content/photos.json");
const PHOTOS = fs.existsSync(PHOTOS_PATH) ? JSON.parse(fs.readFileSync(PHOTOS_PATH, "utf8")) : {};
const PD_MARK = "https://creativecommons.org/publicdomain/mark/1.0/";

// Articles show an "Updated" date. Keep the published date unless the article itself changed,
// so read the current pages before they are removed below.
const OLD_ARTICLES = {};
for (const dir of ["articles", "de/ratgeber", "wild-horses", "de/wildpferde"]) {
  const abs = path.join(ROOT, dir);
  if (!fs.existsSync(abs)) continue;
  for (const s of fs.readdirSync(abs)) {
    const file = `${dir}/${s}/index.html`;
    if (fs.existsSync(path.join(ROOT, file))) OLD_ARTICLES[file] = fs.readFileSync(path.join(ROOT, file), "utf8");
  }
}
for (const file of ["wild-horses/index.html", "de/wildpferde/index.html"]) {
  if (fs.existsSync(path.join(ROOT, file))) OLD_ARTICLES[file] = fs.readFileSync(path.join(ROOT, file), "utf8");
}
const MODIFIED_RE = /"dateModified":"(\d{4}-\d{2}-\d{2})"/;
const BYLINE_DATE_RE = /(<p class="byline">\D*)\d{4}-\d{2}-\d{2}/;
// The article's own content: heading to end of <main>, without its date or asset version hashes
const articleContent = (html) =>
  html.slice(html.indexOf("<h1"), html.indexOf("</main>")).replace(BYLINE_DATE_RE, "$1").replace(/\?v=[0-9a-f]+/g, "");

function keepArticleDate(file, html) {
  const old = OLD_ARTICLES[file];
  const date = old && (old.match(MODIFIED_RE) || [])[1];
  if (!date || articleContent(old) !== articleContent(html)) return html;
  return html.replace(MODIFIED_RE, `"dateModified":"${date}"`).replace(BYLINE_DATE_RE, `$1${date}`);
}

// Clean generated content directories before rebuilding so removed slugs don't linger
for (const dir of ["breeds", "compare", "articles", "wild-horses", "colours", "origins", "anatomy", "gaits", "calculators", "lineage", "about", "conservation", "equids", "embed", "widget", "finder", "genetics-health", "tack", "vitals", "photo-credits", "legal-notice", "de"]) {
  fs.rmSync(path.join(ROOT, dir), { recursive: true, force: true });
}

// ---------- basic helpers ----------
const slug = (s) => s.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "");
const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const round = (v, d = 0) => Math.round(v * 10 ** d) / 10 ** d;
const list = (xs) => (xs.length < 2 ? xs.join("") : xs.slice(0, -1).join(", ") + " and " + xs[xs.length - 1]);
const pct = (v) => `${Math.round(v * 100)}%`;
const article = (w) => (/^[aeiou]/i.test(w) && !/^(eu|uni|one)/i.test(w) ? "an" : "a");
const aName = (b) => `${article(b.name)} ${b.name}`;
const place = (o) => (/^(United States|Western United|Netherlands|Middle East|Shetland|New Forest|Yorkshire Dales|Scottish Highlands|Carpathian|Camargue|Pyrenees|Austrian Alps|Black Forest|Maghreb|Ardennes|Rostov|Voronezh|Boulogne|Rhineland)/.test(o) ? `the ${o}` : o);
const ordinal = (n) => n + (n % 100 >= 11 && n % 100 <= 13 ? "th" : ["th", "st", "nd", "rd"][n % 10] || "th");

function clipDesc(s, max = 155) {
  const clean = String(s).replace(/\s+/g, " ").trim();
  if (clean.length <= max) return clean;
  const cut = clean.slice(0, max - 1);
  const sp = cut.lastIndexOf(" ");
  return (sp > 90 ? cut.slice(0, sp) : cut).replace(/[,;:\-–—]+$/, "") + "…";
}

function fitDesc(candidates, max = 155) {
  for (const s of candidates) {
    const clean = String(s).replace(/\s+/g, " ").trim();
    if (clean.length <= max) return clean;
  }
  return clipDesc(candidates[candidates.length - 1], max);
}

const GROUP_ORDER = ["Ponies & miniature", "Cob & mountain", "Light & riding", "Warmblood", "Draught"];
const GROUP_BLURBS = {
  "Ponies & miniature": "True native mountain and moorland ponies under 14.2 hands (148 cm), plus riding and show ponies from around the world and miniature horses such as the Falabella.",
  "Cob & mountain": "Sturdy, sure-footed small horses and heavy-boned feathered cobs bred for mountain trails, harness and family riding.",
  "Light & riding": "Hot-blooded desert horses, Iberian baroque mounts, versatile American stock horses and classic saddle breeds.",
  "Warmblood": "Athletic sport-horse studbooks bred for Olympic dressage, show jumping and three-day eventing.",
  "Draught": "Heavy harness and farm horses built for pulling power, from about 500 kg to well over a tonne.",
};

for (const b of BREEDS) {
  b.url = `/breeds/${b.id}/`;
  b.wAvg = b.weight ? (b.weight[0] + b.weight[1]) / 2 : null;
  b.hLo = b.height[0] != null ? b.height[0] : Math.min(b.draw, b.height[1] - 10);
  b.hHi = b.height[1] != null ? b.height[1] : b.draw;
  b.groupSlug = slug(b.group);
  const p = PHOTOS[b.id];
  b.photo = p
    ? {
        ...p,
        licenseUrl: p.licenseUrl || (p.license === "Public domain" ? PD_MARK : undefined),
        src: `/img/photos/${b.id}.webp`,
        thumb: `/img/photos/thumb/${b.id}.webp`,
      }
    : null;
}

// Breeds without a sourced weight get an estimate from same-group neighbours, used only to find
// breeds of a similar size. It is never printed.
for (const b of BREEDS) {
  if (b.weight) { b.wEst = b.wAvg; continue; }
  const near = BREEDS.filter((x) => x.weight && x.group === b.group).sort((x, y) => Math.abs(x.draw - b.draw) - Math.abs(y.draw - b.draw)).slice(0, 4);
  b.wEst = near.reduce((s, x) => s + (x.weight[0] + x.weight[1]) / 2, 0) / near.length;
}
const wTag = (b) => (b.weight ? ` · ~${Math.round(b.wAvg)} kg` : "");

const N = BREEDS.length;
const BY_ID = Object.fromEntries(BREEDS.map((b) => [b.id, b]));
const byName = [...BREEDS].sort((a, b) => a.name.localeCompare(b.name));
const byHeightDesc = [...BREEDS].sort((a, b) => b.draw - a.draw || b.wEst - a.wEst);
const byHeightAsc = [...BREEDS].sort((a, b) => a.draw - b.draw || a.wEst - b.wEst);
const byWeightDesc = BREEDS.filter((b) => b.weight).sort((a, b) => b.wAvg - a.wAvg || b.draw - a.draw);

// ---------- similarity & comparison pairs ----------
function distance(a, b) {
  return Math.abs(Math.log(a.wEst / b.wEst)) * 0.7 + (1.8 * Math.abs(a.draw - b.draw)) / ((a.draw + b.draw) / 2);
}
const nearest = (b, n, filter = () => true) =>
  BREEDS.filter((x) => x !== b && filter(x))
    .sort((x, y) => distance(b, x) - distance(b, y))
    .slice(0, n);

const PAIRS = [];
const seenPairs = new Set();
function addPair(a, b, curated) {
  if (!BY_ID[a] || !BY_ID[b]) throw new Error(`Unknown breed in pair ${a} / ${b}`);
  const k = [a, b].sort().join("|");
  if (a === b || seenPairs.has(k)) return;
  seenPairs.add(k);
  PAIRS.push({ a: BY_ID[a], b: BY_ID[b], curated, url: `/compare/${a}-vs-${b}/` });
}
PAIRS_CURATED.forEach(([a, b]) => addPair(a, b, true));
// Automatic matchups that are already published stay fixed, so a corrected height or weight never
// removes a live page. Only breeds without any matchup get a new one; add it to the file once live.
require("./site/pairs-published.json").forEach(([a, b]) => addPair(a, b, false));
for (const b of BREEDS) {
  if (PAIRS.some((p) => p.a === b || p.b === b)) continue;
  const [nb] = nearest(b, 1, (x) => x.group === b.group);
  if (nb) addPair(...[b.id, nb.id].sort(), false);
}
const PAIRS_BY_BREED = {};
for (const p of PAIRS) for (const x of [p.a, p.b]) (PAIRS_BY_BREED[x.id] ||= []).push(p);
const other = (p, b) => (p.a === b ? p.b : p.a);

// ---------- Markdown & front-matter ----------
function frontMatter(src) {
  const m = src.match(/^---\n([\s\S]*?)\n---\n?/);
  if (!m) return { meta: {}, body: src };
  const meta = {};
  for (const line of m[1].split("\n")) {
    const i = line.indexOf(":");
    if (i > 0) meta[line.slice(0, i).trim()] = line.slice(i + 1).trim();
  }
  return { meta, body: src.slice(m[0].length) };
}
function inline(s) {
  return esc(s)
    .replace(/\*\*(.+?)\*\*/g, "<strong>$1</strong>")
    .replace(/\*(.+?)\*/g, "<em>$1</em>")
    .replace(/`(.+?)`/g, "<code>$1</code>")
    .replace(/\[(.+?)\]\((.+?)\)/g, (_, t, u) => `<a href="${u}"${/^https?:/.test(u) ? ' rel="noopener"' : ""}>${t}</a>`);
}
function markdown(src, blocks = {}) {
  const lines = src.replace(/\r/g, "").split("\n");
  const out = [];
  let i = 0;
  const headingId = (t) => slug(t.replace(/[*`]/g, ""));
  while (i < lines.length) {
    const l = lines[i];
    if (!l.trim()) { i++; continue; }
    let m;
    if ((m = l.match(/^\{\{(\w+)\}\}$/))) {
      if (!(m[1] in blocks)) throw new Error(`Unknown Markdown block {{${m[1]}}}`);
      out.push(blocks[m[1]]);
      i++;
      continue;
    }
    if ((m = l.match(/^(#{2,4}) (.+)$/))) {
      const n = m[1].length;
      out.push(`<h${n} id="${headingId(m[2])}">${inline(m[2])}</h${n}>`);
      i++;
      continue;
    }
    if (/^\|/.test(l)) {
      const rows = [];
      while (i < lines.length && /^\|/.test(lines[i])) rows.push(lines[i++]);
      const cells = (r) => r.replace(/^\||\|$/g, "").split("|").map((c) => c.trim());
      const head = cells(rows[0]);
      const body = rows.slice(2).map(cells);
      out.push(`<div class="table-scroll"><table class="data-table"><thead><tr>${head.map((c) => `<th>${inline(c)}</th>`).join("")}</tr></thead><tbody>${body.map((r) => `<tr>${r.map((c) => `<td>${inline(c)}</td>`).join("")}</tr>`).join("")}</tbody></table></div>`);
      continue;
    }
    if (/^[-*] /.test(l) || /^\d+\. /.test(l)) {
      const ordered = /^\d+\. /.test(l);
      const items = [];
      while (i < lines.length && (ordered ? /^\d+\. /.test(lines[i]) : /^[-*] /.test(lines[i]))) {
        items.push(lines[i++].replace(/^([-*]|\d+\.) /, ""));
      }
      out.push(`<${ordered ? "ol" : "ul"}>${items.map((t) => `<li>${inline(t)}</li>`).join("")}</${ordered ? "ol" : "ul"}>`);
      continue;
    }
    if (/^> /.test(l)) {
      const q = [];
      while (i < lines.length && /^> /.test(lines[i])) q.push(lines[i++].slice(2));
      out.push(`<aside class="note">${inline(q.join(" "))}</aside>`);
      continue;
    }
    const p = [];
    while (i < lines.length && lines[i].trim() && !/^(#{2,4} |\||[-*] |\d+\. |> |\{\{)/.test(lines[i])) p.push(lines[i++]);
    out.push(`<p>${inline(p.join(" "))}</p>`);
  }
  return out.join("\n");
}

// ---------- shapes & server-rendered to-scale scene SVG ----------
const COLORS = ["#a7421d", "#2f6db5", "#3d8b5a", "#8a4fbf", "#c9962a", "#1f8a8a", "#c2457a", "#5b5bd6"];
const HUMAN_MARKUP =
  '<g fill="currentColor" stroke="currentColor" stroke-width="0.004" stroke-linecap="round" stroke-linejoin="round">' +
  '<circle cx="0" cy="0.925" r="0.068"/>' +
  '<path d="M0 0.86L0 0.82" fill="none" stroke-width="0.05"/>' +
  '<path d="M-0.105 0.79Q0 0.83 0.105 0.79L0.085 0.5L-0.085 0.5Z" stroke-width="0.04"/>' +
  '<path d="M-0.045 0.5L-0.052 0.03" fill="none" stroke-width="0.075"/>' +
  '<path d="M0.045 0.5L0.052 0.03" fill="none" stroke-width="0.075"/>' +
  '<path d="M-0.12 0.78L-0.15 0.6L-0.145 0.43" fill="none" stroke-width="0.048"/>' +
  '<path d="M0.12 0.78L0.15 0.6L0.145 0.43" fill="none" stroke-width="0.048"/></g>';

function shapeOf(b) {
  const im = IMAGES[b.id];
  if (!im) throw new Error(`Missing HORSE_IMAGES entry for ${b.id}`);
  const [aspect, wy, wx] = im;
  const h = 1 / wy;
  const w = aspect * h;
  return { img: `/img/horses/web/${b.id}.webp`, minX: 0, maxX: w, maxY: h, withersX: wx * w };
}

function renderSceneSvg(horses, { human = 175, width = 780, height = 390, title = "", lang = "en" } = {}) {
  const de = lang === "de";
  const objs = [];
  if (human) objs.push({ kind: "human", minX: -0.17, maxX: 0.17, maxY: 1, hCm: human });
  for (const h of horses) objs.push({ kind: "horse", ...h, shape: shapeOf(h.b) });

  const maxTop = Math.max(...objs.map((o) => (o.kind === "human" ? o.hCm : o.shape.maxY * o.hCm)), 160);
  const gap = Math.max(12, maxTop * 0.065);
  let wCm = 0;
  objs.forEach((o, i) => {
    o.wCm = o.kind === "human" ? (o.maxX - o.minX) * o.hCm : o.shape.maxX * o.hCm;
    o.gap = i ? gap : 0;
    wCm += o.wCm + o.gap;
  });

  const padL = 44, padR = 48, padT = 26, padB = 52;
  const k = Math.min((width - padL - padR) / wCm, (height - padT - padB) / (maxTop * 1.05));
  const groundY = Math.min(height, Math.ceil(maxTop * 1.05 * k + padT + padB)) - padB;
  let x = padL + Math.max(0, (width - padL - padR - wCm * k) / 2);

  let grid = "";
  const visCm = (groundY - padT + 10) / k;
  for (let v = 0; v <= visCm; v += 50) {
    const y = groundY - v * k;
    if (y < padT) break; // keep clear of the unit headers
    if (v > 0) grid += `<line class="sc-grid" x1="${padL - 4}" x2="${width - padR + 4}" y1="${round(y, 2)}" y2="${round(y, 2)}"/>`;
    grid += `<text class="sc-axis" x="${padL - 8}" y="${round(y + 4, 2)}" text-anchor="end">${v}</text>`;
  }
  for (let hh = 4; hh * 10.16 <= visCm; hh += 4) {
    const y = groundY - hh * 10.16 * k;
    if (y < padT) break;
    grid += `<text class="sc-axis" x="${width - padR + 8}" y="${round(y + 4, 2)}">${hh} hh</text>`;
  }
  grid += `<text class="sc-axis" x="${padL - 8}" y="${padT - 10}" text-anchor="end">cm</text>`;
  grid += `<text class="sc-axis" x="${width - padR + 8}" y="${padT - 10}">hands</text>`;

  let body = "", labels = "";
  const slots = [];
  for (const o of objs) {
    x += o.gap * k;
    const s = o.hCm * k;
    const cx = x + (o.wCm * k) / 2;
    if (o.kind === "human") {
      body += `<g class="sc-human" transform="translate(${round(cx, 2)} ${groundY}) scale(${round(s, 3)} ${round(-s, 3)})">${HUMAN_MARKUP}</g>`;
      labels += `<text class="sc-sub" x="${round(cx, 1)}" y="${groundY + 19}" text-anchor="middle">${de ? "Mensch" : "Person"} · ${o.hCm} cm</text>`;
      slots.push({ x: cx, w: 96, row: 0 });
    } else {
      const iw = o.shape.maxX * s, ih = o.shape.maxY * s;
      const tName = o.label || (de ? D.n(o.b) : o.b.name);
      body += `<image href="${o.shape.img}" x="${round(x, 2)}" y="${round(groundY - ih, 2)}" width="${round(iw, 2)}" height="${round(ih, 2)}" preserveAspectRatio="none"><title>${esc(tName)}</title></image>`;
      body += `<line class="sc-key" x1="${round(x + iw * 0.12, 1)}" x2="${round(x + iw * 0.88, 1)}" y1="${groundY + 3}" y2="${groundY + 3}" stroke="${o.color}"/>`;
      const sub = o.sub || "";
      const estW = Math.max(tName.length * 7 + 12, sub.length * 6 + 10, 82);
      const lx = Math.min(Math.max(cx, estW / 2 + 4), width - estW / 2 - 4);
      let row = 0;
      while (slots.some((sl) => sl.row === row && Math.abs(sl.x - lx) < (sl.w + estW) / 2 + 5)) row++;
      slots.push({ x: lx, w: estW, row });
      const ly = groundY + 19 + row * 30;
      labels += `<text class="sc-name" x="${round(lx, 1)}" y="${ly}" text-anchor="middle">${esc(tName)}</text>`;
      if (sub) labels += `<text class="sc-sub" x="${round(lx, 1)}" y="${ly + 13}" text-anchor="middle">${esc(sub)}</text>`;
    }
    x += o.wCm * k;
  }
  const rows = Math.max(1, ...slots.map((s) => s.row + 1));
  const totalH = groundY + 16 + rows * 30;
  return `<figure class="scene"><svg class="sc-svg" viewBox="0 0 ${width} ${totalH}" role="img" aria-label="${esc(title || (de ? "Pferde maßstabsgetreu" : "Horses drawn to scale"))}">${grid}<line class="sc-ground" x1="${padL - 4}" x2="${width - padR + 4}" y1="${groundY}" y2="${groundY}"/>${body}${labels}</svg></figure>`;
}

// ---------- Record horse section (heaviest and tallest articles, EN + DE) ----------
// Sampson: 219.7 cm by 1850, peak weight estimated at 3,360 lb (Guinness World Records, via Wikipedia)
function sampsonSectionHtml(lang, kind) {
  const de = lang === "de";
  const shire = BY_ID["shire"];
  const shireUrl = de ? `/de/rassen/${D.BREED_SLUG_DE["shire"] || "shire"}/` : shire.url;
  const belgianUrl = de ? `/de/rassen/${D.BREED_SLUG_DE["belgian-draught"] || "belgian-draught"}/` : BY_ID["belgian-draught"].url;
  const scene = renderSceneSvg(
    [
      { b: shire, hCm: 219.7, label: "Sampson", sub: de ? "219,7 cm" : "219.7 cm · 21.2½ hh", color: COLORS[0] },
      { b: shire, hCm: shire.draw, label: de ? "Typisches Shire Horse" : "Typical Shire", sub: de ? `${shire.draw} cm` : `${shire.draw} cm · ${fmt.hands(shire.draw)} hh`, color: COLORS[1] },
    ],
    { human: 175, lang, title: de ? "Sampson neben einem typischen Shire Horse und einem Menschen, maßstabsgetreu" : "Sampson beside a typical Shire and a person, drawn to scale" }
  );
  const note = de
    ? "Maßstabsgetreu neben einem 175 cm großen Erwachsenen. Für Sampson steht unsere Shire-Zeichnung, sie ist kein Porträt."
    : "Drawn to scale beside a 175 cm (5′9″) adult. Sampson is shown with our Shire drawing, not a portrait of him.";
  const heavy = kind === "heaviest";
  const sources = (withBrooklyn) => `<p class="scene-note">${de ? "Quellen" : "Sources"}: <a href="https://en.wikipedia.org/wiki/Sampson_(horse)">Wikipedia: Sampson</a>${withBrooklyn ? `, <a href="https://en.wikipedia.org/wiki/Brooklyn_Supreme">Wikipedia: Brooklyn Supreme</a>` : ""}</p>`;
  if (de) {
    return `<h2 id="sampson">${heavy ? "Das schwerste Pferd aller Zeiten: Sampson" : "Das größte Pferd aller Zeiten: Sampson"}</h2>
<p>Die Rangliste vergleicht ${heavy ? "Durchschnittsgewichte" : "typische Größen"} ganzer Rassen. Den Rekord für ein einzelnes Pferd hält <strong>Sampson</strong>, ein <a href="${shireUrl}">Shire</a>-Wallach, der 1846 in Toddington Mills in der englischen Grafschaft Bedfordshire geboren wurde. ${heavy
      ? "Sein Höchstgewicht wurde auf <strong>1.524 kg</strong> geschätzt, gut die Hälfte mehr als bei einem typischen Shire Horse. 1850 maß er <strong>219,7 cm</strong> am Widerrist."
      : "1850 maß er <strong>219,7 cm</strong> am Widerrist. Schon seine Schulter lag damit rund 45 cm über dem Scheitel eines 175 cm großen Menschen."}</p>
${scene}<p class="scene-note">${note}</p>
${heavy
      ? `<p>Später wurde er passenderweise in „Mammoth“ umbenannt. Er gilt auch als <a href="/de/ratgeber/groesste-pferderassen/#sampson">größtes Pferd aller Zeiten</a>.</p>
<p>Ein weiterer Riese war Brooklyn Supreme, ein <a href="${belgianUrl}">Belgischer Kaltbluthengst</a> aus den USA. Er wog 1.451 kg bei 198 cm Stockmaß. Schaulustige zahlten in den USA 10 Cent, um ihn zu sehen.</p>`
      : `<p>Später wurde er passenderweise in „Mammoth“ umbenannt. Mit geschätzten 1.524 kg gilt er auch als <a href="/de/ratgeber/schwerste-pferderassen/#sampson">schwerstes Pferd aller Zeiten</a>.</p>`}
${sources(heavy)}`;
  }
  return `<h2 id="sampson">${heavy ? "The heaviest horse ever recorded: Sampson" : "The tallest horse ever recorded: Sampson"}</h2>
<p>The ranking compares ${heavy ? "average weights" : "typical heights"} for whole breeds. The record for a single horse belongs to <strong>Sampson</strong>, a <a href="${shireUrl}">Shire</a> gelding born in 1846 at Toddington Mills in Bedfordshire, England. ${heavy
    ? "His peak weight was estimated at <strong>1,524 kg (3,360 lb)</strong>, over half as much again as a typical Shire. By 1850 he stood <strong>219.7 cm (21.2½ hands)</strong> at the withers."
    : "By 1850 he stood <strong>219.7 cm (21.2½ hands)</strong> at the withers. His shoulder alone was about 45 cm (18 in) above the head of a 175 cm adult."}</p>
${scene}<p class="scene-note">${note}</p>
${heavy
    ? `<p>He was later renamed Mammoth, which suited him. He is also the <a href="/articles/tallest-horse-breeds/#sampson">tallest horse on record</a>.</p>
<p>Another giant was Brooklyn Supreme, a <a href="${belgianUrl}">Belgian</a> stallion in the United States. He weighed 1,451 kg (3,200 lb) and stood 198 cm (19.2 hands). Spectators paid 10 cents to see him.</p>`
    : `<p>He was later renamed Mammoth, which suited him. At an estimated 1,524 kg (3,360 lb) he is also the <a href="/articles/heaviest-horse-breeds/#sampson">heaviest horse on record</a>.</p>`}
${sources(heavy)}`;
}

// ---------- Dynamic article blocks (hands table, pony cutoff scene, measure diagram) ----------
function handsTableHtml(lang = "en") {
  const de = lang === "de";
  const rows = [];
  const examples = {
    "7.2": "falabella",
    "9.2": "shetland-pony",
    "11.2": "welsh-pony",
    "13.2": "icelandic",
    "14.0": "fjord",
    "14.1": "haflinger",
    "14.2": "connemara",
    "14.3": "arabian",
    "15.0": "quarter-horse",
    "15.1": "andalusian",
    "15.3": "friesian",
    "16.0": "thoroughbred",
    "16.2": "hanoverian",
    "17.0": "shire",
    "17.1": "clydesdale",
    "18.0": "percheron",
  };
  const keyHands = [
    [6, 0], [7, 0], [7, 2], [8, 0], [8, 2], [9, 0], [9, 2], [10, 0], [10, 2],
    [11, 0], [11, 2], [12, 0], [12, 2], [13, 0], [13, 2],
    [14, 0], [14, 1], [14, 2], [14, 3],
    [15, 0], [15, 1], [15, 2], [15, 3],
    [16, 0], [16, 1], [16, 2], [16, 3],
    [17, 0], [17, 1], [17, 2], [17, 3],
    [18, 0], [18, 2], [19, 0],
  ];
  for (const [h, sub] of keyHands) {
    const inches = h * 4 + sub;
    const cmExact = (inches * 2.54).toFixed(1);
    const cmDisp = de ? cmExact.replace(".", ",") : cmExact;
    const ft = Math.floor(inches / 12), rem = inches % 12;
    const ftStr = `${ft} ft${rem ? ` ${rem} in` : ""}`;
    const hhKey = `${h}.${sub}`;
    const exId = examples[hhKey];
    const exB = exId ? BY_ID[exId] : null;
    const exLink = exB
      ? `<a href="${de ? D.breedUrlDe(exB) : exB.url}">${esc(de ? D.n(exB) : exB.name)}</a>`
      : hhKey === "14.2"
        ? (de ? "Pony-Obergrenze (148 cm FEI)" : "Traditional pony cutoff")
        : "—";
    rows.push(`<tr><td><strong>${hhKey} hh</strong></td><td><strong>${cmDisp} cm</strong></td><td>${inches} in (${ftStr})</td><td>${exLink}</td></tr>`);
  }
  return `<div class="table-scroll"><table class="data-table"><thead><tr><th>Hands (hh)</th><th>${de ? "Stockmaß (cm)" : "Centimetres"}</th><th>${de ? "Zoll / Fuß" : "Inches / Feet"}</th><th>${de ? "Typisches Beispiel" : "Breed / benchmark"}</th></tr></thead><tbody>${rows.join("")}</tbody></table></div>`;
}

function ponyCutoffSceneHtml(lang = "en") {
  const de = lang === "de";
  const ids = ["falabella", "shetland-pony", "welsh-pony", "icelandic", "connemara", "arabian", "thoroughbred"];
  return renderSceneSvg(
    ids.map((id, i) => ({
      b: BY_ID[id],
      hCm: BY_ID[id].draw,
      label: de ? D.n(BY_ID[id]) : BY_ID[id].name,
      sub: `${BY_ID[id].draw} cm · ${fmt.hands(BY_ID[id].draw)} hh`,
      color: COLORS[i % COLORS.length],
    })),
    { human: 175, lang, title: de ? "Miniaturpferd, Ponys, Islandpferd und Großpferde im Größenvergleich" : "Miniature horse, ponies, Icelandic horse and riding horses drawn to scale" }
  );
}

function measureDiagramHtml(lang = "en") {
  const de = lang === "de";
  const b = BY_ID["thoroughbred"];
  const s = shapeOf(b);
  const k = 190; // px per withers unit
  const w = s.maxX * k, h = s.maxY * k;
  const gx = 95, gy = 38 + h;
  const wx = gx + s.withersX * k, wy = gy - k;
  const viewW = Math.round(gx + w + 150), viewH = Math.round(gy + 54);
  return `<figure class="scene diagram"><svg viewBox="0 0 ${viewW} ${viewH}" role="img" aria-label="${de ? "Wo ein Pferd gemessen wird: Stockmaß am Widerrist, Kopfhöhe und Rumpflänge" : "Where to measure a horse: height at the withers, poll height and body length"}">
    <image href="${s.img}" x="${gx}" y="${round(gy - h, 1)}" width="${round(w, 1)}" height="${round(h, 1)}" preserveAspectRatio="none"/>
    <line class="sc-ground" x1="24" x2="${viewW - 24}" y1="${round(gy, 1)}" y2="${round(gy, 1)}"/>
    <line class="dg-line" x1="${round(wx, 1)}" x2="${round(wx, 1)}" y1="${round(gy, 1)}" y2="${round(wy, 1)}"/>
    <line class="dg-line" x1="${round(wx - 34, 1)}" x2="${round(wx + 34, 1)}" y1="${round(wy, 1)}" y2="${round(wy, 1)}"/>
    <text class="dg-text" x="${round(wx - 40, 1)}" y="${round(wy + 4, 1)}" text-anchor="end">${de ? "Stockmaß (Widerrist)" : "Withers height (hands / cm)"}</text>
    <line class="dg-line dg-alt" x1="${round(gx + w + 22, 1)}" x2="${round(gx + w + 22, 1)}" y1="${round(gy, 1)}" y2="${round(gy - h + 6, 1)}"/>
    <text class="dg-text" x="${round(gx + w + 30, 1)}" y="${round(gy - h + 20, 1)}">${de ? "Kopfhöhe" : "Poll / head height"}</text>
    <line class="dg-line dg-alt2" x1="${round(gx + w * 0.12, 1)}" x2="${round(gx + w * 0.78, 1)}" y1="${round(gy + 22, 1)}" y2="${round(gy + 22, 1)}"/>
    <text class="dg-text" x="${round(gx + w * 0.45, 1)}" y="${round(gy + 42, 1)}" text-anchor="middle">${de ? "Körperlänge: Buggelenk bis Sitzbeinhöcker" : "Body length: point of shoulder to buttock"}</text>
  </svg></figure>`;
}

// ---------- OG image jobs ----------
const OG_JOBS = [];
function ogHorse(b, color, muted = false) {
  const s = shapeOf(b);
  return {
    img: `img/horses/web/${b.id}.webp`,
    maxX: +s.maxX.toFixed(4),
    maxY: +s.maxY.toFixed(4),
    hCm: b.draw,
    name: b.name,
    sub: `${b.draw} cm · ${fmt.hands(b.draw)} hh`,
    color,
    muted,
  };
}
function breedOg(b, ref) {
  const out = `img/og/breeds/${b.id}.png`;
  OG_JOBS.push({
    out,
    kind: "breed",
    kicker: "Horse breed size",
    title: b.name,
    lines: [
      [`Height  ${fmt.height(b)}`, "fact"],
      ...(b.weight ? [[`Weight  ${fmt.weight(b)}`, "fact"]] : []),
      [`${b.group} · ${b.origin}`, "small"],
    ],
    horses: [ogHorse(b, "#a7421d", false), ogHorse(ref, "#8c857a", true)],
  });
  return "/" + out;
}
function compareOg(A, B, url) {
  const out = `img/og${url.replace(/\/$/, "")}.png`;
  OG_JOBS.push({
    out,
    kind: "compare",
    kicker: "",
    title: `${A.name} vs ${B.name}`,
    lines: [["Drawn to scale", "fact"], ["heights in hands & cm · weights", "fact"]],
    horses: [ogHorse(A, COLORS[0], false), ogHorse(B, COLORS[1], false)],
  });
  return "/" + out;
}
OG_JOBS.push({
  out: "img/og-image.png",
  kind: "site",
  kicker: "",
  title: "Horse Breed Size Comparison",
  lines: [[`${N} breeds drawn to scale`, "fact"], ["heights in hands & cm · coat colours", "fact"]],
  horses: ["falabella", "shetland-pony", "arabian", "friesian", "shire"].map((id, i) => ogHorse(BY_ID[id], COLORS[i], false)),
});

// ---------- layout, hreflang & asset versioning ----------
const HREFLANG = "<!--hreflang-->";
const LANG_ALT = "__LANG_ALT__";
const NAV_EN = [
  ["/breeds/", "Breeds"],
  ["/origins/", "World Atlas"],
  ["/compare/", "Comparisons"],
  ["/colours/", "Coat colours"],
  ["/articles/", "Guides"],
];

function familyLinks(de = false) {
  const world = de ? "https://www.explainmyworld.com/de/" : "https://www.explainmyworld.com/en/";
  return `<a href="${world}">Explain my World</a>
    <a href="${world}${de ? "entdecken" : "explore"}/">${de ? "Themen entdecken" : "Explore topics"}</a>
    <a href="${world}tools/">${de ? "Zum Ausprobieren" : "Interactive tools"}</a>
    <a href="https://dogsizecomparison.com/${de ? "de/" : ""}">${de ? "Hundegrößen-Vergleich" : "Dog Size Comparison"}</a>
    <a href="https://animalsize.com/${de ? "de/" : ""}">Animal Size</a>`;
}

function topbar(current = "", nav = NAV_EN, siteName = SITE_NAME, de = false) {
  const home = de ? "/de/" : "/";
  const alt = de ? "en" : "de";
  return `<a class="skip" href="#main">${de ? "Zum Inhalt springen" : "Skip to content"}</a>
  <header class="topbar"><div class="wrap topbar-in">
    <div class="identity">
      <a class="brand" href="${home}"><img src="/img/star.svg" width="30" height="30" alt="" />${esc(siteName)}</a>
      <details class="family">
        <summary>${de ? "Ein Projekt von Explain my World" : "An Explain my World project"}</summary>
        <nav aria-label="${de ? "Unsere Welt entdecken" : "Explore our world"}"><strong>${de ? "Unsere Welt entdecken" : "Explore our world"}</strong>${familyLinks(de)}</nav>
      </details>
    </div>
    <button class="menu-btn" type="button" aria-controls="sections" aria-expanded="false">${de ? "Menü" : "Menu"}</button>
    <nav class="topnav" id="sections" aria-label="${de ? "Hauptmenü" : "Main"}">
      <a href="${home}"${current === home ? ' aria-current="page"' : ""}>${de ? "Vergleichstool" : "Compare tool"}</a>
      ${nav.map(([u, t]) => `<a href="${u}"${current.startsWith(u) ? ' aria-current="page"' : ""}>${esc(t)}</a>`).join("")}
    </nav>
    <div class="nav-search">
      <svg class="search-icon" viewBox="0 0 24 24" aria-hidden="true"><path d="M10.5 3a7.5 7.5 0 0 1 5.9 12.13l4.24 4.23-1.42 1.42-4.23-4.24A7.5 7.5 0 1 1 10.5 3Zm0 2a5.5 5.5 0 1 0 0 11 5.5 5.5 0 0 0 0-11Z"/></svg>
      <input id="nav-search" type="search" role="combobox" placeholder="${de ? "Rasse oder Farbe…" : "Find breed or colour…"}" aria-label="${de ? "Zu Rasse oder Fellfarbe springen" : "Jump to breed or coat colour"}" autocomplete="off" aria-autocomplete="list" aria-controls="nav-results" aria-expanded="false" />
      <ul id="nav-results" class="quick-results" role="listbox" hidden></ul>
    </div>
    <button type="button" class="theme-btn" id="theme-toggle" aria-label="${de ? "Design wechseln" : "Switch theme"}" title="${de ? "Design wechseln" : "Switch theme"}"></button>
    <a class="lang-switch" href="${LANG_ALT}" hreflang="${alt}" lang="${alt}" title="${de ? "This page in English" : "Diese Seite auf Deutsch"}">${alt.toUpperCase()}</a>
  </div></header>`;
}

function siteFooter(de = false) {
  const col = (title, links) => `<div><h3>${esc(title)}</h3><ul>${links.map(([u, t]) => `<li><a href="${u}">${esc(t)}</a></li>`).join("")}</ul></div>`;
  if (de) {
    return `<footer class="site-foot"><div class="wrap family-strip">
      <div><a class="brand" href="https://www.explainmyworld.com/de/"><img src="/img/star.svg" width="28" height="28" alt="" />Explain my World</a>
        <p>Komplexes, einfach gezeigt.</p>
        <div class="app-promo">
          <img src="/img/app-space-160.webp" width="56" height="56" alt="" loading="lazy" />
          <div>
            <strong>Explain my World: Weltraum</strong>
            <p>Flieg durchs Sonnensystem und schau in einen Planeten hinein. Für 5- bis 10-Jährige, offline, ohne Werbung. Für iPad, iPhone und Mac.</p>
            <a class="store-btn" href="https://apps.apple.com/app/apple-store/id6845380141?pt=127791179&amp;ct=horsebreedatlas-web-de&amp;mt=8">Im App Store ansehen <span aria-hidden="true">↗</span></a>
          </div>
        </div>
      </div>
      <nav aria-label="Unsere Welt entdecken">${familyLinks(true)}</nav>
    </div><div class="wrap foot-grid">
      ${col("Nach Kategorie", [...GROUP_ORDER.map((g) => [`/de/rassen/#group-${D.GROUP_DE[g].slug}`, D.GROUP_DE[g].name]), ["/de/herkunft/", "Weltkarte nach Herkunft →"]])}
      ${col("Beliebte Vergleiche", [["shire", "clydesdale"], ["hanoverian", "holsteiner"], ["haflinger", "fjord"], ["quarter-horse", "american-paint"], ["arabian", "thoroughbred"], ["shetland-pony", "falabella"]].map(([a, b]) => [`/de/vergleich/${D.BREED_SLUG_DE[a]}-vs-${D.BREED_SLUG_DE[b]}/`, `${D.n(BY_ID[a])} vs. ${D.n(BY_ID[b])}`]).concat([["/de/vergleich/", "Alle Vergleiche →"]]))}
      ${col("Fellfarben", [["/de/fellfarben/farbrechner/", "Fohlenfarben-Rechner"], ["/de/fellfarben/abzeichen/", "Kopf- & Beinabzeichen"], ...COLOURS.slice(0, 6).map((c) => [`/de/fellfarben/${D.COLOURS_DE[c.id].slug}/`, D.COLOURS_DE[c.id].name]), ["/de/fellfarben/", `Alle ${COLOURS.length} Fellfarben →`]])}
      ${col("Ratgeber & Infos", [["/de/rassenfinder/", `Pferderassen-Finder (${N} Rassen)`], ["/de/rechner/", "Pferde-Rechner (5 Tools)"], ["/de/stammbaum/", `Rassen-Stammbaum (${N} Rassen)`], ["/de/anatomie/", "Pferde-Anatomie & Huf (Quiz)"], ["/de/ausruestung/", "Sattel & Trense (Quiz)"], ["/de/gangarten/", "Gangarten-Labor (animiert)"], ["/de/erbkrankheiten/", "Gentests & Erbkrankheiten"], ["/de/bedrohte-rassen/", "Bedrohte Pferderassen"], ["/de/pferdeverwandte/", "Esel, Maultiere & Zebras"], ["/de/einbetten/", "Widget & Druck-Poster"], ["/de/ueber-uns/", "Methodik & Quellen"], ["/de/impressum/", "Impressum & Datenschutz"]])}
    </div><div class="wrap foot-note">
      <p>Stockmaße werden am Widerrist gemessen (1 Hand = 4 Zoll = 10,16 cm). Jedes Rasseporträt nennt seine Quellen; einzelne Pferde können außerhalb der angegebenen Bereiche liegen.</p>
      <p>Alle Inhalte dienen der allgemeinen Information und ersetzen keine tierärztliche oder fachliche Beratung.</p>
      <p class="copyright">© 2026 <a href="https://milivon.com">MILIVON</a>. Texte, Datenzusammenstellung und Maßstabs-Illustrationen sind urheberrechtlich geschützt (Illustrationen KI-generiert). Rassefotos stammen von Wikimedia Commons unter freien Lizenzen (CC BY, CC BY-SA oder gemeinfrei); Vorschaubilder sind zugeschnitten. <a href="/de/bildnachweise/">Bildnachweise</a> · <a href="/de/impressum/">Impressum &amp; Datenschutz</a>.</p>
    </div></footer>`;
  }
  return `<footer class="site-foot"><div class="wrap family-strip">
    <div><a class="brand" href="https://www.explainmyworld.com/en/"><img src="/img/star.svg" width="28" height="28" alt="" />Explain my World</a>
      <p>Complex things, simply shown.</p>
      <div class="app-promo">
        <img src="/img/app-space-160.webp" width="56" height="56" alt="" loading="lazy" />
        <div>
          <strong>Explain my World: Space</strong>
          <p>Fly through the solar system and peek inside a planet. For ages 5–10, offline, no ads. For iPad, iPhone and Mac.</p>
          <a class="store-btn" href="https://apps.apple.com/app/apple-store/id6845380141?pt=127791179&amp;ct=horsebreedatlas-web&amp;mt=8">View on the App Store <span aria-hidden="true">↗</span></a>
        </div>
      </div>
    </div>
    <nav aria-label="Explore our world">${familyLinks(false)}</nav>
  </div><div class="wrap foot-grid">
    ${col("By category", [...GROUP_ORDER.map((g) => [`/breeds/#group-${slug(g)}`, g]), ["/origins/", "World Atlas by country →"]])}
    ${col("Popular comparisons", [["shire", "clydesdale"], ["hanoverian", "holsteiner"], ["haflinger", "fjord"], ["quarter-horse", "american-paint"], ["arabian", "thoroughbred"], ["shetland-pony", "falabella"]].map(([a, b]) => [`/compare/${a}-vs-${b}/`, `${BY_ID[a].name} vs ${BY_ID[b].name}`]).concat([["/compare/", "All comparisons →"]]))}
    ${col("Coat colours", [["/colours/calculator/", "Foal colour calculator"], ["/colours/markings/", "Face & leg markings"], ...COLOURS.slice(0, 6).map((c) => [`/colours/${c.id}/`, `${c.name} horses`]), ["/colours/", `All ${COLOURS.length} coat colours →`]])}
    ${col("Guides & data", [["/finder/", `Horse breed finder (${N} breeds)`], ["/calculators/", "Rider calculators (5 tools)"], ["/lineage/", `Breed family tree (${N} breeds)`], ["/anatomy/", "Horse anatomy & hoof quiz"], ["/tack/", "Saddle & bridle parts (quiz)"], ["/gaits/", "Horse gaits lab (animated)"], ["/genetics-health/", "Equine genetic health panels"], ["/conservation/", "Endangered heritage breeds"], ["/equids/", "Donkeys, mules & zebras"], ["/embed/", "Embed widget & print posters"], ["/about/", "Editorial methodology & sources"], ["/legal-notice/", "Legal notice & privacy"]])}
  </div><div class="wrap foot-note">
    <p>Heights are measured at the withers (top of the shoulder) in centimetres and hands (1 hand = 4 inches = 10.16 cm). Every breed page lists the sources behind its figures; individual horses can fall outside any typical or studbook range.</p>
    <p>All information on this site is general reference guidance only and not veterinary or equestrian safety advice. Always consult a qualified veterinarian, trainer or breed society before making decisions.</p>
    <p class="copyright">© 2026 <a href="https://milivon.com">MILIVON</a>. Text, data compilation and custom scale illustrations are copyright MILIVON (scale illustrations are AI-generated). Breed photographs on profile pages come from Wikimedia Commons contributors under their own licences (CC BY, CC BY-SA or public domain); card thumbnails are cropped. <a href="/photo-credits/">Photo credits</a> · <a href="/legal-notice/">Legal notice &amp; privacy</a>.</p>
  </div></footer>`;
}

function crumbs(items) {
  const html = `<nav class="crumbs" aria-label="Breadcrumb"><ol>${items.map(([u, t], i) => `<li>${i === items.length - 1 ? `<span aria-current="page">${esc(t)}</span>` : `<a href="${u}">${esc(t)}</a>`}</li>`).join("")}</ol></nav>`;
  const ld = { "@type": "BreadcrumbList", itemListElement: items.map(([u, t], i) => ({ "@type": "ListItem", position: i + 1, name: t, item: SITE + u })) };
  return { html, ld };
}

function faqBlock(faq, title = "Frequently asked questions") {
  const html = `<section class="faq-block"><h2>${esc(title)}</h2>${faq.map(([q, a]) => `<details><summary>${esc(q)}</summary><p>${esc(a)}</p></details>`).join("")}</section>`;
  const ld = { "@type": "FAQPage", mainEntity: faq.map(([q, a]) => ({ "@type": "Question", name: q, acceptedAnswer: { "@type": "Answer", text: a } })) };
  return { html, ld };
}

function shareChartCard(og, alt, lang = "en") {
  if (!og) return "";
  const de = lang === "de";
  return `<figure class="card share-chart"><img src="${og}" alt="${esc(alt)}" width="1200" height="630" loading="lazy" decoding="async"><figcaption><span>${esc(alt)}</span><a class="btn-ghost" href="${og}" download>${de ? "Grafik speichern (PNG)" : "Save chart (PNG)"}</a></figcaption></figure>`;
}

const ANALYTICS_SNIPPET = `<!-- Cloudflare Web Analytics --><script type='module' src='https://static.cloudflareinsights.com/beacon.min.js' data-cf-beacon='{"token": "d2dd2d9c17b34959bc233665b6be4c6f"}'></script><!-- End Cloudflare Web Analytics -->`;

function page({
  url,
  title,
  description,
  body,
  hero = "",
  current = "",
  ld = [],
  ogImage = "/img/og-image.png",
  ogAlt = "Illustrated horse breeds from Falabella to Shire standing side by side to scale",
  scripts = [],
  noindex = false,
  lang = "en",
  siteName = SITE_NAME,
  nav = NAV_EN,
}) {
  const de = lang === "de";
  const legalUrl = de ? "/de/impressum/" : "/legal-notice/";
  const chartLd =
    ogImage && ogImage !== "/img/og-image.png" && ogImage !== "/img/og-image-de.png"
      ? {
          "@type": "ImageObject",
          contentUrl: SITE + ogImage,
          width: 1200,
          height: 630,
          name: ogAlt || title,
          license: `${SITE}${legalUrl}`,
          acquireLicensePage: `${SITE}${legalUrl}`,
          creditText: siteName,
          copyrightNotice: "© 2026 MILIVON",
          creator: { "@type": "Organization", name: "MILIVON" },
        }
      : null;
  const graph = { "@context": "https://schema.org", "@graph": [...ld, ...(chartLd ? [chartLd] : [])] };
  return `<!doctype html>
<html lang="${lang}">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <title>${esc(title)}</title>
  <meta name="description" content="${esc(clipDesc(description))}" />
  <meta name="copyright" content="© 2026 MILIVON" />
  <link rel="canonical" href="${SITE}${url}" />
  ${HREFLANG}${noindex ? '\n  <meta name="robots" content="noindex" />' : ""}
  <meta name="theme-color" content="#091529" />
  <link rel="icon" href="/img/favicon.svg" type="image/svg+xml" />
  <link rel="icon" href="/favicon.ico" sizes="any" />
  <link rel="icon" href="/img/favicon-32.png" type="image/png" sizes="32x32" />
  <link rel="apple-touch-icon" href="/img/apple-touch-icon.png" />
  <meta property="og:type" content="website" />
  <meta property="og:site_name" content="${esc(siteName)}" />${de ? '\n  <meta property="og:locale" content="de_DE" />' : ""}
  <meta property="og:url" content="${SITE}${url}" />
  <meta property="og:title" content="${esc(title)}" />
  <meta property="og:description" content="${esc(clipDesc(description))}" />
  <meta property="og:image" content="${SITE}${ogImage}" />
  <meta property="og:image:width" content="1200" />
  <meta property="og:image:height" content="630" />
  <meta property="og:image:alt" content="${esc(ogAlt)}" />
  <meta name="twitter:card" content="summary_large_image" />
  ${graph["@graph"].length ? `<script type="application/ld+json">${JSON.stringify(graph).replace(/</g, "\\u003c")}</script>` : ""}
  <link rel="stylesheet" href="/css/styles.css" />
  <script>try{var t=localStorage.getItem("hba_theme");if(t==="light"||t==="dark")document.documentElement.dataset.theme=t;}catch(e){}</script>
</head>
<body>
  ${topbar(current, nav, siteName, de)}
  ${hero}
  <main id="main" class="wrap${hero ? "" : " content"}">
${body}
  </main>
  ${siteFooter(de)}
  <script src="/js/site.js" defer></script>
${scripts.map((s) => `  <script src="${s}"></script>`).join("\n")}
  ${ANALYTICS_SNIPPET}
</body>
</html>
`;
}

const write = (file, content) => {
  const full = path.join(ROOT, file);
  fs.mkdirSync(path.dirname(full), { recursive: true });
  fs.writeFileSync(full, content);
};

const PAGES = []; // { file, url, html, noindex }
function registerPage(file, url, html, { noindex = false } = {}) {
  PAGES.push({ file, url, html: keepArticleDate(file, html), noindex });
}

// ---------- English helpers ----------
function bodyLandmark(hCm, personCm = 175) {
  const f = hCm / personCm;
  if (f < 0.42) return "around mid-thigh";
  if (f < 0.52) return "around hip height";
  if (f < 0.61) return "around waist height";
  if (f < 0.72) return "around mid-chest";
  if (f < 0.82) return "around shoulder height";
  if (f < 0.90) return "around chin level";
  if (f < 0.97) return "around eye level";
  if (f <= 1.03) return "right level with the top of the head";
  return `${Math.round(hCm - personCm)} cm above the top of the head`;
}

function horseOrPonyClass(b) {
  if (b.id === "falabella") return { short: "Miniature horse", detail: "Despite standing only 63–86 cm (6.1–8.2 hands), the Falabella is classified as a miniature horse rather than a pony because it shares the fine bone and proportions of a full-sized riding horse." };
  if (b.id === "american-miniature") return { short: "Miniature horse", detail: "The American Miniature Horse is registered as a miniature horse, bred to look like a full-sized horse on a small scale. Genetically it is no different from pony breeds such as the Shetland." };
  if (SMALL_HORSES.includes(b.id)) return { short: "Horse (pony height)", detail: `Although many individuals stand at or under the 14.2-hand (147 cm) height cutoff used in competition rules to define ponies, the ${b.name} is traditionally called a horse.` };
  if (b.group === "Ponies & miniature") return { short: "Pony (under 14.2 hh)", detail: `Under international equestrian rules, equines maturing at or under 148 cm (14.2 hands) without shoes are ponies, and the ${b.name} is an established true pony breed.` };
  if (b.hLo < 147 && b.hHi >= 148) return { short: "Horse", detail: `The ${b.name} is classified as a horse breed across registries, even when smaller individuals measure slightly under the 14.2-hand (147 cm) show-ring pony threshold.` };
  return { short: "Horse", detail: `Standing well above the 14.2-hand (148 cm) pony cutoff at maturity, the ${b.name} is a full-sized horse breed.` };
}

function photoTitle(p) {
  return `Photo: ${p.artist}, ${p.license}, Wikimedia Commons (cropped)`;
}
function photoCredit(p) {
  const lic = p.licenseUrl ? `<a href="${esc(p.licenseUrl)}" rel="license noopener" target="_blank">${esc(p.license)}</a>` : esc(p.license);
  return `Photo: <a href="${esc(p.source)}" rel="noopener" target="_blank">${esc(p.artist)}</a>, ${lic}, via Wikimedia Commons`;
}
function photoLd(b) {
  return (
    b.photo && {
      "@type": "ImageObject",
      contentUrl: SITE + b.photo.src,
      width: b.photo.width,
      height: b.photo.height,
      name: b.name,
      creditText: b.photo.artist,
      creator: { "@type": "Person", name: b.photo.artist },
      license: b.photo.licenseUrl || undefined,
      acquireLicensePage: b.photo.source,
      copyrightNotice: `${b.photo.artist}, ${b.photo.license}`,
    }
  );
}

// Blocks for the wild horse pages: photos, to-scale scene, FAQ and share image
function wildBlocks(w, lang, credit) {
  const de = lang === "de";
  const name = de ? w.nameDe : w.name;
  const hLabel = (cm) => (de ? `${cm} cm` : `${cm} cm · ${fmt.hands(cm)} hh`);
  const fig = (p, eager) => `<figure class="breed-photo"><img src="${p.src}" width="${p.width}" height="${p.height}" alt="${esc(de ? p.altDe : p.alt)}" loading="${eager ? "eager" : "lazy"}" decoding="async"><figcaption>${credit(p)}</figcaption></figure>`;
  const scene = renderSceneSvg(
    [
      { b: { id: w.id, name }, hCm: w.draw, label: name, sub: hLabel(w.draw), color: COLORS[0] },
      ...w.compare.map((id, i) => ({ b: BY_ID[id], hCm: BY_ID[id].draw, sub: hLabel(BY_ID[id].draw), color: COLORS[i + 1] })),
    ],
    { human: 175, lang, title: de ? `${name} maßstabsgetreu neben Hauspferden und einem Menschen` : `${name} drawn to scale beside domestic horses and a person` }
  );
  const note = de
    ? `Maßstabsgetreu neben einem 175 cm großen Erwachsenen. Das ${name} ist mit ${w.draw} cm gezeichnet, zwischen den Durchschnittswerten für Hengste und Stuten.`
    : `Drawn to scale beside a 175 cm (5′9″) adult. ${name} is drawn at ${w.draw} cm, between the averages for stallions and mares.`;
  const faq = faqBlock(de ? w.faqDe : w.faq, de ? `Häufige Fragen zum ${name}` : `${name}: common questions`);
  const out = `img/og/wild/${w.id}${de ? "-de" : ""}.png`;
  const lines = de ? w.ogDe : w.og;
  OG_JOBS.push({
    out,
    kind: "breed",
    kicker: de ? "Wildpferd im Größenvergleich" : "Wild horse size",
    title: name,
    lines: lines.map((t, i) => [t, i === lines.length - 1 ? "small" : "fact"]),
    horses: [ogHorse({ id: w.id, name, draw: w.draw }, COLORS[0]), { ...ogHorse(BY_ID["thoroughbred"], "#8c857a", true), ...(de ? { name: D.n(BY_ID["thoroughbred"]) } : {}) }],
  });
  return {
    faq,
    ogImage: "/" + out,
    blocks: { photo: fig(w.photos[0], true), photo2: fig(w.photos[1], false), scene: `${scene}<p class="scene-note">${note}</p>`, faq: faq.html },
  };
}

const herdPhoto = (h) => h.photo || (h.photoOf === "przewalski" ? WILD[0].photos[0] : h.photoOf && BY_ID[h.photoOf].photo);

// Blocks for the wild horses overview: map, table, herd entries and FAQ
function wildIndexBlocks(lang, credit) {
  const de = lang === "de";
  const t = (h, k) => (de && h[k + "De"]) || h[k];
  const KIND = de ? { wild: "vielleicht echte Wildpferde", feral: "verwildert", managed: "frei im Schutzgebiet" } : { wild: "possibly truly wild", feral: "feral", managed: "free in a reserve" };
  const px = (h) => [round((h.lon - LAND.lon0) * LAND.kx, 1), round((LAND.lat0 - h.lat) * LAND.ky, 1)];
  const marks = HERDS.map((h, i) => {
    const [x, y] = px(h);
    const mx = round(x + (h.dx || 0), 1), my = round(y + (h.dy || 0), 1);
    const lead = h.dx || h.dy ? `<path class="wm-lead" d="M${x} ${y}L${mx} ${my}"/><circle class="wm-dot" cx="${x}" cy="${y}" r="3.5"/>` : "";
    return `${lead}<a href="#${h.id}" class="wm-mark wm-${h.kind}" aria-label="${i + 1}: ${esc(t(h, "name"))}, ${esc(t(h, "place"))}"><title>${esc(t(h, "name"))} · ${esc(t(h, "place"))}</title><circle cx="${mx}" cy="${my}" r="15"/><text x="${mx}" y="${my}" dy=".35em">${i + 1}</text></a>`;
  }).join("");
  const map = `<figure class="wild-map"><svg viewBox="0 0 ${LAND.width} ${LAND.height}" role="group" aria-label="${de ? "Weltkarte mit 12 Wildpferdherden" : "World map of 12 wild horse herds"}"><path class="wm-land" d="${LAND.path}"/>${marks}</svg>
<figcaption>${Object.entries(KIND).map(([k, v]) => `<span><i class="wm-key wm-${k}"></i>${v}</span>`).join("")}<span>${de ? "Tippe auf eine Nummer, um zur Herde zu springen." : "Pick a number to jump to the herd."}</span></figcaption></figure>`;
  const head = de ? ["Nr.", "Herde", "Ort", "Pferde", "Jahr", "Wie sie dorthin kamen"] : ["No.", "Herd", "Place", "Horses", "Year", "How they got there"];
  const table = `<div class="table-scroll"><table class="data-table"><thead><tr>${head.map((x) => `<th>${x}</th>`).join("")}</tr></thead><tbody>${HERDS.map((h, i) => `<tr><td class="no">${i + 1}</td><td><a href="#${h.id}">${esc(t(h, "name"))}</a></td><td>${esc(t(h, "place"))}</td><td>${esc(t(h, "count"))}</td><td>${esc(t(h, "year"))}</td><td>${esc(t(h, "how"))}</td></tr>`).join("")}</tbody></table></div>`;
  const srcLabel = (s) => (de ? s.replace(/^Wikipedia:/, "Wikipedia (Englisch):").replace(" (German)", "").replace("(Japanese)", "(Japanisch)").replace("December", "Dezember").replace("February", "Februar").replace("May ", "Mai ").replace("2026 estimates", "Schätzung 2026").replace("March 2026 census", "Zählung März 2026") : s);
  const herds = HERDS.map((h, i) => {
    const p = herdPhoto(h);
    const note = t(h, "photoNote");
    const fig = p ? `<figure class="breed-photo"><img src="${p.src}" width="${p.width}" height="${p.height}" alt="${esc((de ? p.altDe : p.alt) || t(h, "name"))}" loading="lazy" decoding="async"><figcaption>${note ? esc(note) + " " : ""}${credit(p)}</figcaption></figure>` : "";
    return `<section class="herd" id="${h.id}">${fig}<h3><span class="wm-key wm-num wm-${h.kind}">${i + 1}</span>${esc(t(h, "name"))}</h3>
<p class="herd-facts"><strong>${esc(t(h, "place"))}</strong> · ${esc(t(h, "count"))} (${esc(t(h, "year"))}) · ${KIND[h.kind]}</p>
${markdown(t(h, "text"))}
<p class="src-note">${de ? "Quellen" : "Sources"}: ${h.sources.map(([l, u]) => `<a href="${esc(u)}" rel="noopener">${esc(srcLabel(l))}</a>`).join(", ")}</p></section>`;
  }).join("\n");
  const faq = faqBlock(
    de
      ? [
          ["Gibt es noch echte Wildpferde?", "Vielleicht nur noch das Przewalski-Pferd. Alle anderen frei lebenden Pferde stammen von Hauspferden ab und gelten als verwildert. Auch beim Przewalski-Pferd ist sich die Forschung nicht ganz einig."],
          ["Wo leben die meisten Wildpferde?", "In Australien. Dort wurden 2011 mindestens 400.000 verwilderte Pferde gezählt, die Brumbys. Im Westen der USA leben rund 61.500 Mustangs auf den Flächen der Behörde BLM."],
          ["Gibt es in Deutschland Wildpferde?", "Im Merfelder Bruch bei Dülmen in Westfalen leben 300 bis 400 Dülmener frei in einem Schutzgebiet. Sie stammen von Hauspferden ab. In einigen Reservaten wie der Döberitzer Heide leben außerdem Przewalski-Pferde."],
          ["Was ist der Unterschied zwischen wild und verwildert?", "Wildtiere haben Vorfahren, die nie von Menschen gehalten wurden. Verwilderte Tiere stammen von Haustieren ab, die entlaufen sind oder freigelassen wurden."],
        ]
      : [
          ["Are there any truly wild horses left?", "Perhaps only Przewalski's horse. All other free-living horses descend from domestic horses, so they are feral. Scientists don't fully agree on Przewalski's horse either."],
          ["Which country has the most wild horses?", "Australia. A 2011 survey found at least 400,000 feral horses there, known as brumbies. The western United States has about 61,500 Mustangs on Bureau of Land Management land."],
          ["Are Mustangs wild horses?", "Strictly speaking they are feral. Their ancestors were domestic horses, first brought by the Spanish and later by other settlers. United States law calls them wild free-roaming horses and protects them."],
          ["What is the difference between wild and feral?", "Wild animals have ancestors that people never kept. Feral animals descend from domestic ones that escaped or were set free."],
        ],
    de ? "Häufige Fragen zu Wildpferden" : "Wild horses: common questions"
  );
  const out = `img/og/wild/overview${de ? "-de" : ""}.png`;
  const [prz, mus] = [WILD[0], BY_ID["mustang"]];
  OG_JOBS.push({
    out,
    kind: "breed",
    kicker: de ? "Karte mit 12 Herden" : "Map of 12 herds",
    title: de ? "Wildpferde der Welt" : "Wild horses of the world",
    lines: de ? [["Wo sie leben und wie viele es sind", "fact"], ["Wie sie in die Freiheit kamen", "fact"]] : [["Where they live and how many", "fact"], ["How each herd came to run free", "fact"]],
    horses: [ogHorse({ id: prz.id, name: de ? prz.nameDe : prz.name, draw: prz.draw }, COLORS[0]), ogHorse(mus, COLORS[1])],
  });
  return { faq, ogImage: "/" + out, blocks: { map, table, herds, faq: faq.html } };
}

// Photo credit rows for the history guide
const HISTORY_ROWS = (lang) => Object.values(HISTORY.photos).map((p) => `\n<tr><td><img src="${p.thumb}" alt="" loading="lazy" decoding="async" width="80" height="60"></td><td class="breed"><a href="${lang === "de" ? `/de/ratgeber/${HISTORY.slugDe}/` : `/articles/${HISTORY.slug}/`}">${lang === "de" ? "Geschichte des Pferdes" : "History of the horse"}</a></td><td>${esc(p.artist)}</td><td><a href="${p.licenseUrl}" rel="license noopener" target="_blank">${p.license}</a></td><td><a href="${esc(p.source)}" rel="noopener" target="_blank">${esc(p.file.replace(/^File:/, ""))}</a></td></tr>`).join("");

// Blocks for the history guide: map, timeline, size chart, photos, FAQ and share image
function historyBlocks(lang, credit) {
  const de = lang === "de";
  const t = (e, k) => (de && e[k + "De"]) || e[k];
  const KIND = de ? { feral: "Urpferde", managed: "frühe Spuren von Pferdehaltung", wild: "Hauspferde und ihre Ausbreitung" } : { feral: "early horses", managed: "early signs of horse keeping", wild: "domestic horses and their spread" };
  const px = (e) => [round((e.lon - LAND.lon0) * LAND.kx, 1), round((LAND.lat0 - e.lat) * LAND.ky, 1)];
  const marks = HISTORY.events.filter((e) => e.no).map((e) => {
    const [x, y] = px(e);
    const mx = round(x + (e.dx || 0), 1), my = round(y + (e.dy || 0), 1);
    const lead = e.dx || e.dy ? `<path class="wm-lead" d="M${x} ${y}L${mx} ${my}"/><circle class="wm-dot" cx="${x}" cy="${y}" r="3.5"/>` : "";
    return `${lead}<a href="#${e.id}" class="wm-mark wm-${e.kind}" aria-label="${e.no}: ${esc(t(e, "date"))}, ${esc(t(e, "text"))}"><title>${esc(t(e, "date"))}: ${esc(t(e, "text"))}</title><circle cx="${mx}" cy="${my}" r="15"/><text x="${mx}" y="${my}" dy=".35em">${e.no}</text></a>`;
  }).join("");
  const arrow = (kind, d, head = true) => `<path class="wm-route wm-${kind}" d="${d}"${head ? ` marker-end="url(#wm-head-${kind})"` : ""}/>`;
  const head = (kind) => `<marker id="wm-head-${kind}" class="wm-head wm-${kind}" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="5" markerHeight="5" orient="auto"><path d="M0 0L10 5L0 10z"/></marker>`;
  // Early horses leave the map at the Bering Strait on the left and come back in on the right
  const routes = [
    arrow("feral", "M165 114C120 60 60 45 2 46", false),
    arrow("feral", "M998 46C930 50 850 66 795 84"),
    arrow("wild", "M628 114C690 140 740 150 795 151"),
    arrow("wild", "M606 126C602 140 595 150 586 157"),
    arrow("wild", "M598 122C560 142 530 132 502 112"),
    arrow("wild", "M468 146C420 150 350 170 305 199"),
  ].join("");
  const map = `<figure class="wild-map"><svg viewBox="0 0 ${LAND.width} 300" role="group" aria-label="${de ? "Weltkarte: Herkunft und Ausbreitung des Pferdes" : "World map: where horses came from and how they spread"}"><defs>${head("feral")}${head("wild")}</defs><path class="wm-land" d="${LAND.path}"/>${routes}${marks}</svg>
<figcaption>${Object.entries(KIND).map(([k, v]) => `<span><i class="wm-key wm-${k}"></i>${v}</span>`).join("")}<span>${de ? "Pfeile zeigen grob die Richtung. Tippe auf eine Nummer, um zur Zeittafel zu springen." : "Arrows show rough directions. Pick a number to jump to the timeline."}</span></figcaption></figure>`;
  const timeline = `<ol class="timeline">${HISTORY.events.map((e) => `<li id="${e.id}"><span class="tl-date">${esc(t(e, "date"))}</span><span class="tl-text">${e.no ? `<span class="wm-key wm-num wm-${e.kind}">${e.no}</span>` : ""}${esc(t(e, "text"))} <a class="tl-src" href="${esc(e.src[1])}" rel="noopener">${esc(e.src[0])}</a></span></li>`).join("")}</ol>`;
  const arab = BY_ID["arabian"];
  const bars = [...HISTORY.sizes, { name: de ? D.n(arab) : arab.name, cm: arab.draw, label: `${arab.draw} cm`, when: "today", whenDe: "heute", toes: "1 toe: the hoof", toesDe: "1 Zehe: der Huf" }];
  const sizes = `<figure class="hsize"><div class="hsize-row">${bars.map((b, i) => `<div class="hsize-col"><div class="hsize-plot"><span>${b.label}</span><i style="height:${round(b.cm * 1.2)}px"${i === bars.length - 1 ? ' class="now"' : ""}></i></div><strong>${esc(b.name)}</strong><span>${t(b, "when")}</span><span>${t(b, "toes")}</span></div>`).join("")}</div>
<figcaption>${de ? "Schulterhöhe im selben Maßstab. Eohippus ist mit 35 cm gezeichnet. Die drei frühen Pferde sind Beispiele und keine direkte Ahnenreihe." : "Shoulder height, all to the same scale. Eohippus is drawn at 35 cm. The three early horses are examples, not a direct line of ancestors."}</figcaption></figure>`;
  const fig = (p) => `<figure class="breed-photo"><img src="${p.src}" width="${p.width}" height="${p.height}" alt="${esc(de ? p.altDe : p.alt)}" loading="lazy" decoding="async"><figcaption>${esc(de ? p.altDe : p.alt)}. ${credit(p)}</figcaption></figure>`;
  const faq = faqBlock(de ? HISTORY.faqDe : HISTORY.faq, de ? "Häufige Fragen zur Geschichte des Pferdes" : "History of the horse: common questions");
  const out = `img/og/wild/history${de ? "-de" : ""}.png`;
  const prz = WILD[0];
  OG_JOBS.push({
    out,
    kind: "breed",
    kicker: de ? "Karte und Zeittafel" : "Map and timeline",
    title: de ? "Geschichte des Pferdes" : "History of the horse",
    lines: de ? [["Entstanden in Nordamerika", "fact"], ["Gezüchtet ab etwa 2200 v. Chr.", "fact"]] : [["Began in North America", "fact"], ["Bred by people from about 2200 BC", "fact"]],
    horses: [ogHorse({ id: prz.id, name: de ? prz.nameDe : prz.name, draw: prz.draw }, COLORS[0]), { ...ogHorse(arab, COLORS[1]), ...(de ? { name: D.n(arab) } : {}) }],
  });
  return { faq, ogImage: "/" + out, blocks: { map, timeline, sizes, photo_eohippus: fig(HISTORY.photos.eohippus), photo_lascaux: fig(HISTORY.photos.lascaux), photo_chariot: fig(HISTORY.photos.chariot), faq: faq.html } };
}

function breedCard(b) {
  const img = b.photo
    ? `<img class="bcard-photo" src="${b.photo.thumb}" alt="" title="${esc(photoTitle(b.photo))}" loading="lazy" decoding="async" width="80" height="60">`
    : `<img class="bcard-ill" src="/img/horses/thumb/${b.id}.webp" alt="" loading="lazy" decoding="async" width="76" height="54">`;
  const wTxt = fmt.weightShort(b);
  return `<a class="bcard" href="${b.url}">${img}<span class="bcard-meta"><span class="bcard-name">${esc(b.name)}</span><span class="bcard-st">${esc(fmt.height(b))}</span><span class="bcard-x">${esc([wTxt, b.group].filter(Boolean).join(" · "))}</span></span></a>`;
}
const breedGrid = (items) => `<div class="bgrid">${items.map(breedCard).join("")}</div>`;

function colourGrid(skipId) {
  return `<div class="colour-grid">${COLOURS.filter((c) => c.id !== skipId).map((c) =>
    `<a class="colour-card" href="/colours/${c.id}/"><img class="coat-thumb" src="/img/colours/web/${c.id}.webp" alt="${esc(c.name)} coat colour illustration" loading="lazy" decoding="async"><strong>${esc(c.name)}</strong><span>${esc(c.text)}</span></a>`
  ).join("")}</div>`;
}

// ======================================================================
// 1. English Home Page (/)
// ======================================================================
function buildHomePage() {
  const homeFaq = faqBlock([
    ["How is a horse’s height measured?", "Horse height is measured vertically from level ground to the highest point of the withers—the ridge between the shoulder blades at the base of the neck—because the withers stay at a fixed height while the head and neck move up and down. Every horse on this site is scaled by its withers height."],
    ["What is a hand (hh) in horse height?", "One hand equals 4 inches (10.16 cm). Digits after the decimal point count whole inches from 0 to 3, not tenths: 15.2 hands (written 15.2 hh, for 'hands high') means 15 hands plus 2 inches, or 62 inches (157 cm). Adding two more inches brings the measurement to 16.0 hands (163 cm)."],
    ["What is the difference between a horse and a pony?", "In international equestrian competition rules (such as the FEI), an equine measuring 148 cm (14.2 hands) or under at the withers without shoes is a pony, while taller animals are horses. However, breed tradition also matters: the Icelandic horse, Fjord horse and Haflinger often measure under 14.2 hands yet are always classified as horses, and the tiny Falabella (63–86 cm) is a miniature horse rather than a pony."],
    ["What are the tallest and smallest horse breeds here?", `Among the ${N} breeds on this site, the Clydesdale (167–183 cm / 16.2–18.0 hands), Shire (163–178+ cm / 16.0–17.2+ hands) and Percheron (up to 185 cm in France) are the tallest, weighing up to 1,000–1,200 kg. The smallest is the Argentine Falabella at 63–86 cm (6.1–8.2 hands) and 70–80 kg, followed by the American Miniature Horse and the Shetland pony (up to 107 cm / 10.2 hands).`],
    ["Where do the height and weight figures come from?", "Every breed profile lists its own sources. Some figures come from breed societies (such as the Shire Horse Society and the Shetland Pony Stud-Book Society), university extension publications and Equi-Analytical breed tables. For many rarer breeds we rely on Wikipedia, in several languages, and on conservation bodies. Where we found no weight we could trust, we say so instead of guessing."],
  ], "Horse breed sizes: common questions");

  const defaultScene = renderSceneSvg(
    ["shetland-pony", "arabian", "friesian", "shire"].map((id, i) => ({
      b: BY_ID[id],
      hCm: BY_ID[id].draw,
      label: `${i + 1}. ${BY_ID[id].name}`,
      sub: `${BY_ID[id].draw} cm · ${fmt.hands(BY_ID[id].draw)} hh`,
      color: COLORS[i],
    })),
    { human: 175, width: 920, height: 420, title: "Shetland pony, Arabian, Friesian and Shire drawn to scale next to a 175 cm person" }
  ).replace(/^<figure class="scene">|<\/figure>$/g, "");

  const hero = `<header class="site-header">
    <div class="wrap">
      <div class="horse-lineup" aria-hidden="true">
        <img src="/img/horses/web/shetland-pony.webp" alt="" />
        <img src="/img/horses/web/arabian.webp" alt="" />
        <img src="/img/horses/web/shire.webp" alt="" />
      </div>
      <h1>Horse Breed Size Comparison</h1>
      <p class="lede">Put up to 8 horse and pony breeds side by side, drawn to scale next to an adult or child. Compare heights in hands and centimetres, weights and coat colours.</p>
    </div>
  </header>`;

  const allSorted = [...BREEDS].sort((a, b) => a.draw - b.draw);
  const fullTable = `<div class="table-scroll"><table class="data-table"><thead><tr><th>Breed</th><th>Category</th><th>Height (cm &amp; hands)</th><th>Weight</th><th>Origin</th></tr></thead><tbody>${allSorted.map((b) =>
    `<tr><td class="breed"><a href="${b.url}">${esc(b.name)}</a></td><td>${esc(b.group)}</td><td>${esc(fmt.height(b))}</td><td>${esc(fmt.weight(b))}</td><td>${esc(b.origin)}</td></tr>`
  ).join("")}</tbody></table></div>`;

  const body = `<section class="panel" aria-label="Selected breeds and settings">
  <div class="add-row">
    <div class="search-box">
      <svg class="search-icon" viewBox="0 0 24 24" aria-hidden="true"><path d="M10.5 3a7.5 7.5 0 0 1 5.9 12.13l4.24 4.23-1.42 1.42-4.23-4.24A7.5 7.5 0 1 1 10.5 3Zm0 2a5.5 5.5 0 1 0 0 11 5.5 5.5 0 0 0 0-11Z"/></svg>
      <input id="quick-search" type="search" role="combobox" placeholder="Add a horse breed… (e.g. Clydesdale, Quarter Horse, Icelandic)" aria-label="Add a horse breed" autocomplete="off" aria-autocomplete="list" aria-controls="quick-results" aria-expanded="false" />
      <ul id="quick-results" class="quick-results" role="listbox" hidden></ul>
    </div>
    <div class="presets" id="presets" aria-label="Preset comparisons"></div>
  </div>
  <ul id="chips" class="chips" aria-label="Breeds being compared"></ul>
  <div class="controls">
    <div class="control">
      <span class="control-label">Units</span>
      <div class="seg" id="units" role="group" aria-label="Units">
        <button type="button" data-v="metric" aria-pressed="true">cm · hh · kg</button>
        <button type="button" data-v="imperial" aria-pressed="false">hh · in · lb</button>
      </div>
    </div>
    <div class="control">
      <span class="control-label">Draw at</span>
      <div class="seg" id="size-mode" role="group" aria-label="Which height in range to draw">
        <button type="button" data-v="min" aria-pressed="false">Min</button>
        <button type="button" data-v="avg" aria-pressed="true">Typical</button>
        <button type="button" data-v="max" aria-pressed="false">Max</button>
      </div>
    </div>
    <div class="control">
      <span class="control-label">Human reference</span>
      <div class="human-ctl">
        <label class="switch"><input type="checkbox" id="human-on" checked aria-label="Show a person for scale" /><span></span></label>
        <input type="range" id="human-h" min="90" max="210" step="1" value="175" aria-label="Human height" />
        <output id="human-h-out">175 cm (5 ft 9 in)</output>
      </div>
      <div class="human-presets" id="human-presets" aria-label="Reference height presets">
        <button type="button" data-h="175" aria-pressed="true">Adult (175 cm)</button>
        <button type="button" data-h="130" aria-pressed="false">Child (130 cm)</button>
        <button type="button" data-h="190" aria-pressed="false">Tall adult (190 cm)</button>
      </div>
    </div>
    <div class="control">
      <span class="control-label">Withers &amp; range</span>
      <label class="switch"><input type="checkbox" id="ranges-on" aria-label="Show withers line and height range markers" /><span></span></label>
    </div>
  </div>
</section>

<section class="stage-card" aria-label="Size visualisation">
  <div class="stage-actions">
    <span class="stage-kicker">Click any breed label to open its full profile</span>
    <button type="button" id="dl-png" class="btn-ghost">⤓ Download image (PNG)</button>
  </div>
  <div id="stage" class="stage">${defaultScene}</div>
  <p class="stage-note">Each horse is scaled by its height at the withers (top of the shoulder). Heads and necks rise above that line, just as on a real horse. Illustrations show a representative build and coat for the breed.</p>
</section>

<section id="insight" class="insight" aria-live="polite"></section>

<section class="data-grid" aria-label="Range charts">
  <div class="card"><h2>Height at the withers</h2><div id="height-bars" class="bars"></div></div>
  <div class="card"><h2>Adult weight</h2><div id="weight-bars" class="bars"></div></div>
</section>

<section class="card">
  <div class="card-head"><h2>Selected breeds side by side</h2><a class="btn-ghost" href="/breeds/">Browse all ${N} breed profiles →</a></div>
  <div class="table-scroll"><table class="data-table"><thead><tr><th>Breed</th><th>Category</th><th>Height</th><th>Weight</th><th>Origin</th></tr></thead><tbody id="selected-tbody"></tbody></table></div>
</section>

<section class="card">
  <div class="start-banner">
    <div>
      <h2>New to horses? Follow our 8-step Beginner's Roadmap</h2>
      <p class="small muted" style="margin:0;">Learn hands &amp; size, 32 body parts, safe body language, gaits, coat colours, tack, vital signs and toxic plants in order—with a saveable checklist.</p>
    </div>
    <div style="display:flex;flex-wrap:wrap;gap:8px;">
      <a class="btn-primary" href="/start-here/">Start Here (8-step guide) →</a>
      <a class="btn-ghost" href="/quiz/">Play Breed Quiz (${N}) →</a>
    </div>
  </div>
  <div class="card-head"><h2>Explore the interactive horse encyclopedia</h2><a class="btn-ghost" href="/articles/">All guides &amp; rankings →</a></div>
  <div class="hub-grid">
    ${START_HERE.HOME_SHOWCASE.map((h) => `<a class="hub-card" href="${h.urlEn}"><span class="hub-tag">${esc(h.tagEn)}</span><strong>${esc(h.en.title)}</strong><span class="muted">${esc(h.en.desc)}</span></a>`).join("")}
  </div>
</section>

<section class="card">
  <div class="card-head"><h2>Breed library (${N} breeds + 1 wild horse)</h2><span class="muted small">Click a card to add/remove from the stage, or <em>i</em> for its full breed guide</span></div>
  <div class="lib-filters">
    <input type="search" id="lib-search" placeholder="Filter by breed name, alias or country…" aria-label="Filter breed library" autocomplete="off" />
    <select id="lib-group" aria-label="Filter by category">
      <option value="">All categories</option>
      ${GROUP_ORDER.map((g) => `<option value="${esc(g)}">${esc(g)} (${BREEDS.filter((b) => b.group === g).length})</option>`).join("")}
      <option value="Wild horse">Wild horse (${WILD_HORSES.length})</option>
    </select>
  </div>
  <div id="lib-list" class="lib-list"></div>
</section>

<section class="card">
  <div class="card-head"><h2>Popular head-to-head comparisons</h2><a class="btn-ghost" href="/compare/">All ${PAIRS.length} comparisons →</a></div>
  <ul class="link-cols">${PAIRS.filter((p) => p.curated).slice(0, 15).map((p) => `<li><a href="${p.url}">${esc(p.a.name)} vs ${esc(p.b.name)}</a></li>`).join("")}</ul>
</section>

<section class="card">
  <h2>All ${N} horse breeds: heights and weights</h2>
  <p class="muted small" style="margin:0 0 10px;">Sorted from smallest typical withers height to tallest. Open any breed for its full history, human comparison and sources.</p>
  ${fullTable}
</section>

<section>
  <h2 class="sec-h">Horse coat colours</h2>
  <p class="lede" style="margin-bottom:14px;">The same reference horse illustrated across ${COLOURS.length} coats so colour is the only variable. Pick a coat to learn how to recognise it and which breeds come in it.</p>
  ${colourGrid()}
</section>

${homeFaq.html}`;

  const homeLd = [
    { "@type": "WebSite", "@id": `${SITE}/#website`, name: SITE_NAME, url: `${SITE}/`, publisher: { "@id": `${SITE}/#org` } },
    { "@type": "Organization", "@id": `${SITE}/#org`, name: "MILIVON", url: `${SITE}/`, logo: `${SITE}/img/apple-touch-icon.png` },
    {
      "@type": "WebApplication",
      name: SITE_NAME,
      url: `${SITE}/`,
      image: `${SITE}/img/og-image.png`,
      applicationCategory: "ReferenceApplication",
      operatingSystem: "Any",
      browserRequirements: "Requires JavaScript for interactive comparison",
      offers: { "@type": "Offer", price: "0", priceCurrency: "USD" },
      description: `Compare ${N} horse and pony breeds side by side, drawn to scale next to a human, with heights in hands and cm, weights and coat colours.`,
    },
    homeFaq.ld,
  ];

  registerPage(
    "index.html",
    "/",
    page({
      url: "/",
      current: "/",
      title: `Horse Breed Size Comparison: ${N} Breeds Side by Side, to Scale | Horse Breed Atlas`,
      description: `Compare ${N} horse and pony breeds side by side, drawn to scale next to an adult or child. Heights in hands and cm, weights, coat colours and sources.`,
      hero,
      body,
      ld: homeLd,
      scripts: ["/js/breeds.js", "/js/horse-images.js", "/js/app.js"],
    })
  );
}

// ======================================================================
// 2. English Breeds Directory (/breeds/)
// ======================================================================
function buildBreedsIndex() {
  const url = "/breeds/";
  const cr = crumbs([["/", "Home"], [url, "Breeds"]]);
  const lineupIds = ["clydesdale", "hanoverian", "friesian", "arabian", "icelandic", "falabella"];
  const lineupScene = renderSceneSvg(
    lineupIds.map((id, i) => ({
      b: BY_ID[id],
      hCm: BY_ID[id].draw,
      label: BY_ID[id].name,
      sub: `${BY_ID[id].draw} cm · ${fmt.hands(BY_ID[id].draw)} hh`,
      color: COLORS[i],
    })),
    { human: 175, title: "Six horse breeds from tallest to smallest drawn to scale next to a 175 cm person" }
  );
  const letters = [...new Set(byName.map((b) => b.name[0].toUpperCase()))];

  const body = `${cr.html}
<header class="page-head">
  <h1>All ${N} horse breeds by size</h1>
  <p class="lede">Every horse and pony breed on the site with its height at the withers (in centimetres and hands), adult weight, photo and full breed guide.</p>
</header>

<section class="card">
  ${lineupScene}
  <p class="scene-note">A cross-section from the tallest heavy draught breeds down to the Falabella miniature horse, drawn to scale next to a 175 cm (5′9″) adult.</p>
  <div class="cta-row"><a class="btn" href="/#b=${lineupIds.join(",")}">Open this lineup in the comparison tool →</a></div>
</section>

<section class="card">
  <h2>Browse by category</h2>
  <div class="pill-row">${GROUP_ORDER.map((g) => `<a class="pill-link" href="#group-${slug(g)}">${esc(g)} <span>${BREEDS.filter((b) => b.group === g).length}</span></a>`).join("")}</div>
  <h2>Browse by coat colour</h2>
  <div class="pill-row">${COLOURS.map((c) => `<a class="pill-link" href="/colours/${c.id}/">${esc(c.name)}</a>`).join("")}</div>
</section>

${GROUP_ORDER.map((g) => {
  const bs = [...BREEDS].filter((b) => b.group === g).sort((a, b) => b.draw - a.draw);
  return `<section id="group-${slug(g)}" class="az-sec">
  <h2 class="sec-h">${esc(g)} (${bs.length})</h2>
  <p class="muted" style="margin:-6px 0 12px;max-width:74ch;">${esc(GROUP_BLURBS[g])}</p>
  ${breedGrid(bs)}
</section>`;
}).join("\n")}

<h2 class="sec-h">All breeds A–Z</h2>
<nav class="az" aria-label="Jump to letter">${letters.map((l) => `<a href="#az-${l}">${l}</a>`).join("")}</nav>
${letters.map((l) => `<section id="az-${l}" class="az-sec"><h3 class="sec-h" style="font-size:18px;margin:18px 0 8px;">${l}</h3>${breedGrid(byName.filter((b) => b.name[0].toUpperCase() === l))}</section>`).join("\n")}`;

  registerPage(
    "breeds/index.html",
    url,
    page({
      url,
      current: url,
      title: `All ${N} Horse Breeds by Size: Heights in Hands & Weights A–Z | Horse Breed Atlas`,
      description: `Browse all ${N} horse and pony breeds A–Z and by category, with heights in hands and cm, weights in kg and lb, photos and to-scale size charts.`,
      body,
      ld: [
        cr.ld,
        {
          "@type": "ItemList",
          itemListElement: byHeightDesc.map((b, i) => ({ "@type": "ListItem", position: i + 1, url: SITE + b.url, name: b.name })),
        },
      ],
    })
  );
}

// ======================================================================
// 3. English Dedicated Breed Pages (/breeds/<id>/)
// ======================================================================
function refHorseFor(b) {
  return b.id === "thoroughbred" ? BY_ID["arabian"] : BY_ID["thoroughbred"];
}

function breedSizeIntro(b) {
  const s = [];
  const hRankIdx = byHeightDesc.indexOf(b) + 1;
  const wRankIdx = byWeightDesc.indexOf(b) + 1;
  const tallerThan = BREEDS.filter((x) => x !== b && x.draw < b.draw).length;
  const heavierThan = BREEDS.filter((x) => x !== b && x.weight && b.weight && x.wAvg < b.wAvg).length;

  const buildLc = b.build.charAt(0).toLowerCase() + b.build.slice(1);
  s.push(`The ${b.name} is ${article(b.build)} ${buildLc} originating in ${place(b.origin)}, grouped here under ${b.group.toLowerCase()} breeds.`);
  if (b.height[0] === null) {
    s.push(`Under its breed standard it measures ${fmt.height(b)} — ${fmt.heightImperial(b)} — at the withers${b.weight ? `, with a typical adult weight of ${fmt.weight(b)}` : ""}.`);
  } else if (b.height[0] === b.height[1]) {
    s.push(`Adults average ${fmt.height(b)} — ${fmt.heightImperial(b)} — at the withers${b.weight ? ` and weigh ${fmt.weight(b)}` : ""}.`);
  } else {
    s.push(`Mature horses stand ${fmt.height(b)} at the withers — ${fmt.heightImperial(b)}${b.weight ? ` — and typically weigh ${fmt.weight(b)}` : ""}.`);
  }

  if (hRankIdx === 1) s.push(`By typical withers height (${b.draw} cm / ${fmt.hands(b.draw)} hands), that makes it the tallest of the ${N} breeds on this site.`);
  else if (hRankIdx === N) s.push(`By typical withers height (${b.draw} cm / ${fmt.hands(b.draw)} hands), that makes it the smallest of the ${N} breeds on this site.`);
  else if (hRankIdx <= 4) s.push(`That places it as the ${ordinal(hRankIdx)} tallest of the ${N} breeds profiled on this site.`);
  else if (hRankIdx >= N - 3) s.push(`That makes it the ${ordinal(N - hRankIdx + 1)} shortest of the ${N} breeds profiled on this site.`);
  else s.push(`Across the ${N} breeds on this site, its typical height is taller than ${pct(tallerThan / (N - 1))} of breeds${wRankIdx === 1 ? ", and by average weight it is the heaviest of all" : b.weight ? `, and its average weight is heavier than ${pct(heavierThan / (byWeightDesc.length - 1))} of those with a sourced weight (ranked ${ordinal(wRankIdx)} heaviest)` : ""}.`);

  return s.join(" ");
}

function breedHumanText(b) {
  const s = [];
  const shape = shapeOf(b);
  const pollCm = Math.round(shape.maxY * b.draw);
  const ratio = b.draw / 175;
  s.push(`Standing beside a 175 cm (5 ft 9 in) adult, ${aName(b)} at its typical height of ${b.draw} cm (${fmt.hands(b.draw)} hands / ${fmt.feetIn(b.draw)}) reaches ${pct(ratio)} of the person’s height at the withers — ${bodyLandmark(b.draw, 175)}.`);
  s.push(`Because a horse’s neck and head rise well above the shoulder blades, its poll and ears sit closer to ${pollCm} cm (${fmt.feetIn(pollCm)}) off the ground in a natural standing posture, making the animal feel noticeably larger in person than its withers measurement alone suggests.`);
  s.push(`Next to a 130 cm (4 ft 3 in) child, the withers stand ${bodyLandmark(b.draw, 130)}.`);
  if (b.weight) {
    const mult = b.wAvg / 75;
    s.push(`By mass, an average ${b.name} (around ${Math.round(b.wAvg)} kg / ${fmt.lb(b.wAvg).toLocaleString("en-US")} lb) weighs ${mult < 1.3 ? "roughly the same as" : `about ${round(mult, 1)}× as much as`} a 75 kg (165 lb) human.`);
  }
  return s.join(" ");
}

function buildBreedPage(b) {
  const url = b.url;
  const ref = refHorseFor(b);
  const mdFile = path.join(ROOT, "content/breeds", `${b.id}.md`);
  if (!fs.existsSync(mdFile)) throw new Error(`Missing hand-written breed guide: content/breeds/${b.id}.md`);
  const handWritten = markdown(fs.readFileSync(mdFile, "utf8"));

  const cr = crumbs([
    ["/", "Home"],
    ["/breeds/", "Breeds"],
    [`/breeds/#group-${b.groupSlug}`, b.group],
    [url, b.name],
  ]);

  const og = breedOg(b, ref);
  const sceneHtml = renderSceneSvg(
    [
      { b, hCm: b.draw, label: b.name, sub: `${b.draw} cm · ${fmt.hands(b.draw)} hh${wTag(b)}`, color: "#a7421d" },
      { b: ref, hCm: ref.draw, label: `${ref.name} (ref.)`, sub: `${ref.draw} cm · ${fmt.hands(ref.draw)} hh`, color: "#8c857a" },
    ],
    { human: 175, title: `${b.name} drawn to scale next to a 175 cm person and ${aName(ref)}` }
  );

  const hp = horseOrPonyClass(b);
  const hRank = byHeightDesc.indexOf(b) + 1;
  const matchedColours = COLOURS.filter((c) => breedsIn(c, [b]).length || mayAlso(c, [b]).length);
  const directColours = COLOURS.filter((c) => breedsIn(c, [b]).length);

  const pIso = ORIGINS.primaryCountryOf(b);
  const origPage = pIso && ORIGINS.ORIGIN_PAGE_BY_ISO[pIso];
  const originFactVal = origPage
    ? `<a href="/origins/${origPage.slugEn}/">${esc(b.origin)}</a>`
    : `<a href="/origins/">${esc(b.origin)}</a>`;
  const facts = [
    ["Height (hands)", `${esc(fmt.heightHands(b))}<span class="fact-sub">${esc(fmt.heightImperial(b))}</span>`],
    ["Height (metric)", `${b.height[0] === null ? `up to ${b.height[1]} cm` : b.height[0] === b.height[1] ? `~${b.height[1]} cm` : `${b.height[0]}–${b.height[1]} cm`}<span class="fact-sub">Drawn at ${b.draw} cm (${fmt.hands(b.draw)} hh)</span>`],
    ["Adult weight", b.weight ? `${fmt.weightShort(b)}<span class="fact-sub">${fmt.weightLb(b)}</span>` : `Not given<span class="fact-sub">no reliable figure found</span>`],
    ["Category", `<a href="/breeds/#group-${b.groupSlug}">${esc(b.group)}</a>`],
    ["Classification", esc(hp.short)],
    ["Origin", originFactVal],
    ["Height rank", `${ordinal(hRank)} of ${N}<span class="fact-sub">among breeds on this site</span>`],
  ];

  const bPairs = PAIRS_BY_BREED[b.id] || [];
  const similar = nearest(b, 6);
  const sameGroup = BREEDS.filter((x) => x.group === b.group && x !== b).sort((x, y) => distance(b, x) - distance(b, y));

  const colourText = b.colours.join(b.colours.some((c) => c.includes(",") || c.includes(";")) ? ". " : ", ");
  const faq = faqBlock(
    [
      [
        `How tall is ${aName(b)} in hands and cm?`,
        `A mature ${b.name} stands ${fmt.height(b)} at the withers (${fmt.heightImperial(b)}).${b.heightNote ? ` ${b.heightNote}` : ""} On our comparison chart it is drawn at a representative ${b.draw} cm (${fmt.hands(b.draw)} hands).`,
      ],
      [
        `How much does ${aName(b)} weigh?`,
        !b.weight ? `We have not found a weight for the ${b.name} that we can trace to a reliable source, so we don’t give one. Its height is ${fmt.height(b)}.` : `Typical adult weight for ${aName(b)} is ${fmt.weight(b)}.${b.weightNote ? ` ${b.weightNote}` : ""} That is roughly ${round(b.wAvg / 75, 1)}× the weight of a 75 kg (165 lb) person.`,
      ],
      [`Is the ${b.name} classified as a horse or a pony?`, hp.detail],
      [
        `What coat colours does ${aName(b)} come in?`,
        `${colourText.endsWith(".") ? colourText : colourText + "."}`,
      ],
      [
        `Where does the ${b.name} come from?`,
        `The ${b.name} originated in ${place(b.origin)} and is used today for ${b.uses.toLowerCase()}.`,
      ],
    ],
    `${b.name}: common questions`
  );

  const photoHtml = b.photo
    ? `<figure class="breed-photo">
    <img src="${b.photo.src}" width="${b.photo.width}" height="${b.photo.height}" alt="${esc(`${b.name} — ${b.build.charAt(0).toLowerCase() + b.build.slice(1)}`)}" loading="eager" decoding="async">
    <figcaption>${photoCredit(b.photo)}</figcaption>
  </figure>`
    : "";

  const specsTable = `<div class="table-scroll"><table class="data-table"><thead><tr><th>Measurement</th><th>${esc(b.name)}</th><th>Notes</th></tr></thead><tbody>
    <tr><td>Height in hands</td><td><strong>${esc(fmt.heightHands(b))}</strong></td><td>1 hand = 4 in (10.16 cm), measured at the withers</td></tr>
    <tr><td>Height in centimetres</td><td><strong>${b.height[0] === null ? `Up to ${b.height[1]} cm` : b.height[0] === b.height[1] ? `About ${b.height[1]} cm` : `${b.height[0]}–${b.height[1]} cm`}</strong></td><td>${esc(b.heightNote || "Typical adult range at maturity")}</td></tr>
    <tr><td>Height in feet &amp; inches</td><td>${esc(fmt.heightImperial(b))}</td><td>Drawn at ${b.draw} cm (${fmt.hands(b.draw)} hh) in scale charts</td></tr>
    <tr><td>Adult weight</td><td><strong>${esc(fmt.weight(b))}</strong></td><td>${esc(b.weightNote || (b.weight ? "Typical mature working/condition range" : "We leave a figure out when we can’t trace it to a reliable source"))}</td></tr>
    <tr><td>Origin</td><td>${esc(b.origin)}</td><td>${esc(b.group)} category</td></tr>
  </tbody></table></div>`;

  const colourCardsMini = (directColours.length ? directColours : matchedColours).length
    ? `<div class="colour-mini-list">${(directColours.length ? directColours : matchedColours)
        .map((c) => `<a class="colour-mini" href="/colours/${c.id}/"><img src="/img/colours/web/${c.id}.webp" alt="" loading="lazy"><span>${esc(c.name)}</span></a>`)
        .join("")}</div>`
    : "";

  const body = `${cr.html}
<header class="page-head">
  <h1>${esc(b.name)} size compared to a human</h1>
  <p class="lede">${esc(b.name)}: ${esc(b.build.charAt(0).toLowerCase() + b.build.slice(1))} from ${esc(place(b.origin))}.${b.aliases && b.aliases.length ? ` Also known as ${esc(list(b.aliases))}.` : ""} Height in hands and cm, weight, coat colours and history, drawn to scale.</p>
</header>

<section class="card">
  ${sceneHtml}
  <p class="scene-note">Drawn to scale at a typical ${b.draw} cm (${fmt.hands(b.draw)} hands) at the withers, beside a 175 cm (5′9″) person and a ${ref.draw} cm (${fmt.hands(ref.draw)} hh) ${esc(ref.name)} for reference.</p>
  <div class="cta-row">
    <a class="btn" href="/#b=${b.id},${ref.id}">Compare the ${esc(b.name)} with other breeds →</a>
    <a class="btn-ghost" href="${og}" download>Download chart (PNG)</a>
  </div>
</section>

<section class="facts">${facts.map(([k, v]) => `<div class="fact"><span class="fact-k">${esc(k)}</span><span class="fact-v">${v}</span></div>`).join("")}</section>

${(() => {
  const c = CONSERVATION.CONSERVATION_BY_ID[b.id];
  if (!c) return "";
  const t = CONSERVATION.CONSERVATION_TIERS.find((x) => x.id === c.tier);
  return `<aside class="cons-banner" style="border-left-color:${t.color};">
  <div><span class="anat-badge" style="background:${t.color};">${esc(t.en)}</span> <strong>${esc(c.authority)}</strong></div>
  <p>${esc(c.en)} <a href="/conservation/">See all ${CONSERVATION.CONSERVATION_LIST.length} heritage breeds on our Conservation Watchlist →</a></p>
</aside>`;
})()}
<nav class="page-toc" aria-label="On this page">
  <a href="#size">Size &amp; specs</a>
  <a href="#vs-human">vs Human</a>
  <a href="#colours">Coat colours</a>
  <a href="#about">About &amp; history</a>
  <a href="#sources">Sources</a>
  <a href="#similar">Similar breeds</a>
  <a href="#faq">FAQ</a>
</nav>

<div class="cols">
<article class="prose">
  ${photoHtml}
  <h2 id="size">How big is ${aName(b)}?</h2>
  <p>${esc(breedSizeIntro(b))}</p>
  ${specsTable}
  ${bPairs.length ? `<p class="inline-links">Head to head: ${bPairs.slice(0, 4).map((p) => `<a href="${p.url}">${esc(p.a.name)} vs ${esc(p.b.name)}</a>`).join(" · ")}</p>` : ""}

  <h2 id="vs-human">${esc(b.name)} compared to a human</h2>
  <p>${esc(breedHumanText(b))}</p>
  <p class="inline-links">Guides: <a href="/articles/horse-vs-pony-size/">horse vs pony (14.2-hand rule)</a> · <a href="/articles/horse-hands-to-cm-chart/">hands (hh) to cm chart</a></p>

  <h2 id="colours">${esc(b.name)} coat colours</h2>
  <p>${esc(colourText.endsWith(".") ? colourText : colourText + ".")} ${directColours.length ? "Explore the individual coat colour guides below to see how each shade is identified:" : matchedColours.length ? "Because this breed accepts a wide palette of coats, many of the colours below appear in it:" : ""}</p>
  ${colourCardsMini}
  <p class="inline-links"><a href="/colours/">See all ${COLOURS.length} horse coat colours compared on one horse →</a></p>

  <h2 id="about">About the ${esc(b.name)}</h2>
  ${handWritten}

  <h2 id="sources">Sources</h2>
  <ul class="src-note">${b.sources.map(([t, u]) => `<li><a href="${esc(u)}" rel="noopener" target="_blank">${esc(t)}</a></li>`).join("")}</ul>

  ${shareChartCard(og, `${b.name} size chart drawn to scale next to ${aName(ref)}`)}
</article>

<aside class="side">
  <div class="card">
    <h2>${esc(b.name)} at a glance</h2>
    <ul class="trait-list">
      <li><span class="tr-k">Category</span><span class="tr-v">${esc(b.group)}</span></li>
      <li><span class="tr-k">Classification</span><span class="tr-v">${esc(hp.short)}</span></li>
      <li><span class="tr-k">Build</span><span class="tr-v">${esc(b.build)}</span></li>
      <li><span class="tr-k">Height</span><span class="tr-v">${esc(fmt.heightHands(b))} (${b.draw} cm typ.)</span></li>
      <li><span class="tr-k">Weight</span><span class="tr-v">${esc(fmt.weightShort(b) || "no reliable figure")}</span></li>
      <li><span class="tr-k">Coat &amp; legs</span><span class="tr-v">${esc(b.feathering)}</span></li>
      <li><span class="tr-k">Common uses</span><span class="tr-v">${esc(b.uses)}</span></li>
    </ul>
  </div>

  ${bPairs.length ? `<div class="card">
    <h2>${esc(b.name)} comparisons</h2>
    <ul class="link-list">
      ${bPairs.slice(0, 7).map((p) => `<li><a href="${p.url}">${esc(p.a.name)} vs ${esc(p.b.name)}</a></li>`).join("")}
    </ul>
    <p><a href="/compare/">All head-to-head comparisons →</a></p>
  </div>` : ""}

  <div class="card">
    <h2>More ${esc(b.group.toLowerCase())} breeds</h2>
    <ul class="link-list">
      ${sameGroup.slice(0, 12).map((x) => `<li><a href="${x.url}">${esc(x.name)}</a><span class="meta">${esc(fmt.heightHands(x))}</span></li>`).join("")}
    </ul>
    <p><a href="/breeds/#group-${b.groupSlug}">All ${esc(b.group.toLowerCase())} breeds →</a></p>
  </div>
</aside>
</div>

<section id="similar">
  <h2 class="sec-h">Breeds of a similar size</h2>
  ${breedGrid(similar)}
  <p><a href="/#b=${[b.id, ...similar.map((x) => x.id)].join(",")}">See all ${similar.length + 1} side by side in the comparison tool →</a></p>
</section>

<div id="faq">${faq.html}</div>

<aside class="disclaimer" role="note">Heights and weights are breed-standard or published typical ranges for mature animals; individual horses, regional studbooks and working vs sport lines can fall outside these ranges. Illustrations are drawn to scale at a representative height within the breed’s range. <a href="/legal-notice/">Legal notice &amp; disclaimer</a>.</aside>`;

  registerPage(
    `breeds/${b.id}/index.html`,
    url,
    page({
      url,
      current: "/breeds/",
      title: `${b.name} Size, Height in Hands & Weight: vs Human | Horse Breed Atlas`,
      description: fitDesc([
        `How big is ${aName(b)}? ${fmt.height(b)}${b.weight ? `, ${fmt.weightShort(b)}` : ""}. Drawn to scale beside a human, with coat colours, history and sources.`,
        `How big is ${aName(b)}? ${fmt.height(b)}${b.weight ? `, ${fmt.weightShort(b)}` : ""}. Drawn to scale with coat colours, history and sources.`,
        `${b.name} size: ${fmt.height(b)}${b.weight ? `, ${fmt.weightShort(b)}` : ""}. Drawn to scale next to a human with coat colours and sources.`,
      ]),
      body,
      ld: [cr.ld, faq.ld, photoLd(b)].filter(Boolean),
      ogImage: og,
      ogAlt: `${b.name} drawn to scale next to ${aName(ref)}`,
    })
  );
}

// ======================================================================
// 4. English Head-to-Head Comparison Pages (/compare/ & /compare/<a-vs-b>/)
// ======================================================================
function buildComparisons() {
  for (const p of PAIRS) {
    const { a: A, b: B, url, curated } = p;
    const cr = crumbs([["/", "Home"], ["/compare/", "Comparisons"], [url, `${A.name} vs ${B.name}`]]);
    const og = curated ? compareOg(A, B, url) : "/img/og-image.png";

    const [tall, short] = A.draw >= B.draw ? [A, B] : [B, A];
    const diffCm = Math.abs(A.draw - B.draw);
    const [heavy, light] = A.wAvg >= B.wAvg ? [A, B] : [B, A];
    const bothW = A.weight && B.weight;
    const wRatio = heavy.wAvg / light.wAvg;

    const sentences = [];
    if (diffCm <= 2) {
      sentences.push(`The ${A.name} and the ${B.name} stand virtually the same height at the withers: a typical ${A.name} measures around ${A.draw} cm (${fmt.hands(A.draw)} hands; full range ${fmt.height(A)}) and a typical ${B.name} around ${B.draw} cm (${fmt.hands(B.draw)} hands; ${fmt.height(B)}).`);
    } else {
      sentences.push(`The ${tall.name} is the taller breed. At a representative ${tall.draw} cm (${fmt.hands(tall.draw)} hands) at the withers, it stands ${diffCm} cm (${round(diffCm / 2.54, 1)} in) higher than a typical ${short.name} at ${short.draw} cm (${fmt.hands(short.draw)} hands)${tall.draw / short.draw >= 1.25 ? ` — roughly ${round(tall.draw / short.draw, 1)}× the withers height` : ""}.`);
    }
    if (!bothW) {
      sentences.push(`We have no reliable weight for ${list([A, B].filter((x) => !x.weight).map((x) => `the ${x.name}`))}, so the two can only be compared by height here.`);
    } else if (wRatio < 1.08) {
      sentences.push(`They also weigh very similarly as mature adults: ${fmt.weight(A)} for the ${A.name} versus ${fmt.weight(B)} for the ${B.name}.`);
    } else {
      sentences.push(`By body weight, the ${heavy.name} is ${wRatio >= 1.95 ? `around ${round(wRatio, 1)}× as heavy` : `about ${pct(wRatio - 1)} heavier`}: ${fmt.weight(heavy)} compared with ${fmt.weight(light)} for the ${light.name}.`);
    }
    if (A.group === B.group) {
      sentences.push(`Both belong to the ${A.group.toLowerCase()} category (${A.name} from ${place(A.origin)}; ${B.name} from ${place(B.origin)}).`);
    } else {
      sentences.push(`The ${A.name} is grouped under ${A.group.toLowerCase()} breeds from ${place(A.origin)}, whereas the ${B.name} belongs to ${B.group.toLowerCase()} breeds from ${place(B.origin)}.`);
    }

    const pairKey = [A.id, B.id].sort().join("|");
    const extraNote = PAIR_NOTES[pairKey] ? PAIR_NOTES[pairKey].en : "";

    const sceneHtml = renderSceneSvg(
      [
        { b: A, hCm: A.draw, label: A.name, sub: `${A.draw} cm · ${fmt.hands(A.draw)} hh${wTag(A)}`, color: COLORS[0] },
        { b: B, hCm: B.draw, label: B.name, sub: `${B.draw} cm · ${fmt.hands(B.draw)} hh${wTag(B)}`, color: COLORS[1] },
      ],
      { human: 175, title: `${A.name} and ${B.name} drawn to scale next to a 175 cm person` }
    );

    const photosHtml =
      A.photo && B.photo
        ? `<div class="cmp-photos">
        ${[A, B].map((x) => `<figure><a href="${x.url}"><img src="${x.photo.src}" width="${x.photo.width}" height="${x.photo.height}" alt="${esc(x.name)}" loading="lazy" decoding="async"></a><span class="cmp-name"><a href="${x.url}">${esc(x.name)}</a></span><figcaption>${photoCredit(x.photo)}</figcaption></figure>`).join("")}
      </div>`
        : "";

    const row = (k, va, vb) => `<tr><td>${k}</td><td>${va}</td><td>${vb}</td></tr>`;
    const colStr = (x) => x.colours.join("; ");
    const table = `<div class="table-scroll"><table class="data-table cmp-table"><thead><tr><th>Attribute</th><th><a href="${A.url}">${esc(A.name)}</a></th><th><a href="${B.url}">${esc(B.name)}</a></th></tr></thead><tbody>
      ${row("Height in hands", esc(fmt.heightHands(A)), esc(fmt.heightHands(B)))}
      ${row("Height in cm", esc(fmt.height(A)), esc(fmt.height(B)))}
      ${row("Typical drawn height", `${A.draw} cm (${fmt.hands(A.draw)} hh)`, `${B.draw} cm (${fmt.hands(B.draw)} hh)`)}
      ${row("Adult weight", esc(fmt.weight(A)), esc(fmt.weight(B)))}
      ${row("Category", `<a href="/breeds/#group-${A.groupSlug}">${esc(A.group)}</a>`, `<a href="/breeds/#group-${B.groupSlug}">${esc(B.group)}</a>`)}
      ${row("Classification", esc(horseOrPonyClass(A).short), esc(horseOrPonyClass(B).short))}
      ${row("Origin", esc(A.origin), esc(B.origin))}
      ${row("Coat colours", esc(colStr(A)), esc(colStr(B)))}
      ${row("Coat &amp; leg feathering", esc(A.feathering), esc(B.feathering))}
      ${row("Common uses", esc(A.uses), esc(B.uses))}
    </tbody></table></div>`;

    const faq = faqBlock([
      [`Which is bigger, the ${A.name} or the ${B.name}?`, sentences[0]],
      ...(bothW ? [[`How much does ${aName(A)} weigh compared with ${aName(B)}?`, `A mature ${A.name} weighs ${fmt.weight(A)}, while a mature ${B.name} weighs ${fmt.weight(B)}.`]] : []),
    ], `${A.name} vs ${B.name}: quick answers`);

    const moreFor = (x) => (PAIRS_BY_BREED[x.id] || []).filter((q) => q !== p).slice(0, 6);
    const moreCard = (x) =>
      moreFor(x).length
        ? `<div class="card"><h2>More ${esc(x.name)} comparisons</h2><ul class="link-list">${moreFor(x).map((q) => `<li><a href="${q.url}">${esc(x.name)} vs ${esc(other(q, x).name)}</a></li>`).join("")}</ul></div>`
        : "";

    const body = `${cr.html}
<header class="page-head">
  <h1>${esc(A.name)} vs ${esc(B.name)}: size comparison</h1>
  <p class="lede">${esc(tall.name)} or ${esc(short.name)}? Withers heights in hands and centimetres, adult weights, coat differences and both breeds drawn to scale beside a 175 cm person.</p>
</header>
<section class="card">
  ${sceneHtml}
  <p class="scene-note">Both breeds drawn to scale at their typical withers height next to a 175 cm (5′9″) adult.</p>
  <div class="cta-row">
    <a class="btn" href="/#b=${A.id},${B.id}">Open in the comparison tool →</a>
    ${curated ? `<a class="btn-ghost" href="${og}" download>Download chart (PNG)</a>` : ""}
  </div>
</section>
<div class="cols">
  <article class="prose">
    ${photosHtml}
    <h2>How the two breeds compare</h2>
    ${sentences.map((s) => `<p>${esc(s)}</p>`).join("")}
    ${extraNote ? `<aside class="note"><strong>How to tell them apart:</strong> ${esc(extraNote)}</aside>` : ""}
    <h2>Side by side</h2>
    ${table}
    ${curated ? shareChartCard(og, `${A.name} vs ${B.name} size comparison drawn to scale`) : ""}
  </article>
  <aside class="side">
    <div class="card"><h2>Breed profiles</h2>${breedCard(A)}${breedCard(B)}</div>
    ${moreCard(A)}${moreCard(B)}
  </aside>
</div>
${faq.html}`;

    registerPage(
      `compare/${A.id}-vs-${B.id}/index.html`,
      url,
      page({
        url,
        current: "/compare/",
        title: `${A.name} vs ${B.name}: Which Is Bigger? (To-Scale Chart)`,
        description: `${A.name} vs ${B.name}: compare height (${fmt.hands(A.draw)} vs ${fmt.hands(B.draw)} hh / ${A.draw} vs ${B.draw} cm), weight, colours & build drawn to scale.`,
        body,
        ld: [cr.ld, faq.ld, photoLd(A), photoLd(B)].filter(Boolean),
        ogImage: og,
        ogAlt: `${A.name} and ${B.name} drawn to scale side by side`,
        noindex: !curated,
      }),
      { noindex: !curated }
    );
  }

  // /compare/ index
  const url = "/compare/";
  const cr = crumbs([["/", "Home"], [url, "Comparisons"]]);
  const li = (p) => `<li><a href="${p.url}">${esc(p.a.name)} vs ${esc(p.b.name)}</a></li>`;
  const autoPairs = PAIRS.filter((p) => !p.curated);
  const body = `${cr.html}
<header class="page-head">
  <h1>Horse breed size comparisons</h1>
  <p class="lede">${PAIRS.length} head-to-head matchups of popular and look-alike horse and pony breeds, each drawn to scale. Want any other combination? <a href="/">Build your own comparison</a> with up to 8 breeds.</p>
</header>
<section class="card"><h2>Popular &amp; look-alike matchups</h2><ul class="link-cols">${PAIRS.filter((p) => p.curated).map(li).join("")}</ul></section>
${autoPairs.length ? `<section class="card"><h2>More close-neighbour matchups</h2><ul class="link-cols">${autoPairs.map(li).join("")}</ul></section>` : ""}`;

  registerPage(
    "compare/index.html",
    url,
    page({
      url,
      current: url,
      title: "Horse Breed Size Comparisons: Which Breed Is Bigger? | Horse Breed Atlas",
      description: `${PAIRS.length} side-by-side horse and pony breed size comparisons, drawn to scale next to a human, with heights in hands and cm, weights and photos.`,
      body,
      ld: [cr.ld],
    })
  );
}

// ======================================================================
// 5. English Ranked & Practical Articles (/articles/ & /articles/<slug>/)
// ======================================================================
const ARTICLES = [];
function buildArticles() {

  function rankedArticle({ slug: s, title, h1, description, lede, intro, ranked, count = 10, itemText, outro = "" }) {
    const url = `/articles/${s}/`;
    const top = ranked.slice(0, count);
    const cr = crumbs([["/", "Home"], ["/articles/", "Guides"], [url, h1]]);
    const sc = renderSceneSvg(
      top.slice(0, 5).map((b, i) => ({
        b,
        hCm: b.draw,
        label: `${i + 1}. ${b.name}`,
        sub: `${b.draw} cm · ${fmt.hands(b.draw)} hh`,
        color: COLORS[i],
      })),
      { human: 175, title: h1 }
    );
    const items = top.map((b, i) => `<li class="rank-item" id="${b.id}">
      <div class="rank-head"><span class="rank-n">${i + 1}</span><h3><a href="${b.url}">${esc(b.name)}</a></h3></div>
      <div class="rank-body"><img src="/img/horses/web/${b.id}.webp" alt="${esc(b.name)}" loading="lazy" decoding="async" width="144" height="100">
        <div><p class="rank-st">${esc([fmt.height(b), b.weight && fmt.weight(b), b.origin].filter(Boolean).join(" · "))}</p><p>${esc(itemText(b, i))}</p></div>
      </div>
    </li>`).join("");

    const body = `${cr.html}
<header class="page-head"><h1>${esc(h1)}</h1><p class="lede">${esc(lede)}</p><p class="byline">Updated ${today} · Sources are listed on each breed page</p></header>
<section class="card">${sc}<p class="scene-note">The top 5 drawn to scale at typical withers height beside a 175 cm (5′9″) adult.</p>
<div class="cta-row"><a class="btn" href="/#b=${top.slice(0, 8).map((b) => b.id).join(",")}">Compare the top breeds in the tool →</a></div></section>
<article class="prose">${intro}<ol class="rank-list">${items}</ol>${outro}</article>`;

    ARTICLES.push({ url, title: h1, description });
    registerPage(
      `articles/${s}/index.html`,
      url,
      page({
        url,
        current: "/articles/",
        title,
        description,
        body,
        ld: [
          cr.ld,
          { "@type": "Article", headline: h1, dateModified: today, author: { "@type": "Organization", name: SITE_NAME }, publisher: { "@type": "Organization", name: "MILIVON" } },
          { "@type": "ItemList", itemListElement: top.map((b, i) => ({ "@type": "ListItem", position: i + 1, url: SITE + b.url, name: b.name })) },
        ],
      })
    );
  }

  rankedArticle({
    slug: "tallest-horse-breeds",
    title: "The 10 Tallest Horse Breeds, Ranked by Height (To-Scale Chart)",
    h1: "The 10 tallest horse breeds",
    description: `The tallest horse breeds ranked by height at the withers, led by the ${byHeightDesc[0].name} and ${byHeightDesc[1].name}, drawn to scale next to a human.`,
    lede: "Ranked by typical adult height at the withers in centimetres and hands—from giant British draught breeds down to Olympic German warmbloods.",
    intro: `<p>Horse height is measured at the <strong>withers</strong> (top of the shoulder), not the head. On a 175–183 cm (17.1–18.0 hh) draught horse, the withers alone match the top of a standing adult’s head, while the poll and ears tower well above two metres. The tallest single horse on record was a Shire called <a href="#sampson">Sampson</a>.</p>`,
    ranked: byHeightDesc,
    itemText: (b, i) => `${i === 0 ? "The tallest breed on this site on average. " : ""}A mature ${b.name} stands ${fmt.height(b)} (drawn at ${b.draw} cm / ${fmt.hands(b.draw)} hh), placing its withers ${bodyLandmark(b.draw, 175)} on a 175 cm adult. ${b.build} from ${place(b.origin)}.`,
    outro: `${sampsonSectionHtml("en", "tallest")}<h2>Tall vs heavy</h2><p>Warmbloods like the <a href="/breeds/hanoverian/">Hanoverian</a> and <a href="/breeds/holsteiner/">Holsteiner</a> stand nearly as tall at the shoulder as some draught breeds while weighing hundreds of kilograms less. Compare pure body mass in <a href="/articles/heaviest-horse-breeds/">the heaviest horse breeds</a>.</p>`,
  });

  rankedArticle({
    slug: "smallest-horse-breeds",
    title: "The 10 Smallest Horse & Pony Breeds in the World, Ranked",
    h1: "The 10 smallest horse and pony breeds",
    description: `The smallest horse and pony breeds ranked by height at the withers, from the ${byHeightAsc[0].name} (63–86 cm) and Shetland pony up to sturdy mountain horses.`,
    lede: "Ranked from smallest typical withers height up—from the 76 cm Argentine Falabella to the hardy ponies of Britain and northern Europe.",
    intro: `<p>Not every small equine is a pony: while the <a href="/breeds/shetland-pony/">Shetland pony</a> and <a href="/breeds/welsh-pony/">Welsh Mountain Pony</a> are true native ponies, the even tinier <a href="/breeds/falabella/">Falabella</a> is a fine-boned miniature horse—and the <a href="/breeds/icelandic/">Icelandic horse</a>, <a href="/breeds/fjord/">Fjord horse</a> and <a href="/breeds/haflinger/">Haflinger</a> are always classified as horses despite standing below 14.2 hands.</p>`,
    ranked: byHeightAsc,
    itemText: (b, i) => `${i === 0 ? "The smallest breed profiled on Horse Breed Atlas. " : ""}Standing ${fmt.height(b)} (drawn at ${b.draw} cm / ${fmt.hands(b.draw)} hh)${b.weight ? ` and weighing ${fmt.weight(b)}` : ""}, its withers reach ${bodyLandmark(b.draw, 175)} on a 175 cm person. Used for ${b.uses.toLowerCase()}.`,
    outro: `<h2>Horse, pony or miniature?</h2><p>See how the 14.2-hand (148 cm) competition cutoff works—and why several breeds ignore it—in <a href="/articles/horse-vs-pony-size/">horse vs pony size explained</a>.</p>`,
  });

  rankedArticle({
    slug: "heaviest-horse-breeds",
    title: "The 10 Heaviest Horse Breeds, Ranked by Weight",
    h1: "The 10 heaviest horse breeds",
    description: `The heaviest horse breeds ranked by average adult weight, led by the ${byWeightDesc[0].name}, ${byWeightDesc[1].name} and ${byWeightDesc[2].name} at around a tonne.`,
    lede: "Ranked by average adult weight: the one-tonne European draught breeds built to haul drays and plough heavy clay. Breeds without a sourced weight are left out.",
    intro: `<p>A full-grown heavy draught horse weighs 11 to 14 times as much as an average human. Depth of body matters as much as height: compact breeds like the <a href="/breeds/ardennes/">Ardennes</a>, the <a href="/breeds/belgian-draught/">Belgian Draught</a> and the feathered <a href="/breeds/gypsy-vanner/">Gypsy Vanner</a> outweigh much taller light riding horses. For the heaviest single horse ever recorded, see <a href="#sampson">Sampson</a>.</p>`,
    ranked: byWeightDesc,
    itemText: (b) => `Adult weight: ${fmt.weight(b)} at ${fmt.height(b)} tall. ${b.weightNote || b.build + "."}`,
    outro: sampsonSectionHtml("en", "heaviest"),
  });

  const blocksEn = {
    hands_table: handsTableHtml("en"),
    pony_cutoff_scene: ponyCutoffSceneHtml("en"),
    measure_diagram: measureDiagramHtml("en"),
  };

  const artDir = path.join(ROOT, "content/articles");
  if (fs.existsSync(artDir)) {
    for (const f of fs.readdirSync(artDir).filter((x) => x.endsWith(".md")).sort()) {
      const { meta, body: md } = frontMatter(fs.readFileSync(path.join(artDir, f), "utf8"));
      const s = f.replace(/\.md$/, "");
      const url = `/articles/${s}/`;
      const h1 = meta.h1 || meta.title;
      const cr = crumbs([["/", "Home"], ["/articles/", "Guides"], [url, h1]]);
      const extra = s === HISTORY.slug ? historyBlocks("en", photoCredit) : null;
      const body = `${cr.html}
<header class="page-head"><h1>${esc(h1)}</h1>${meta.lede ? `<p class="lede">${esc(meta.lede)}</p>` : ""}<p class="byline">Updated ${today}</p></header>
<article class="prose prose-wide">${markdown(md, extra ? extra.blocks : blocksEn)}</article>`;
      ARTICLES.push({ url, title: h1, description: meta.description });
      registerPage(
        `articles/${s}/index.html`,
        url,
        page({
          url,
          current: "/articles/",
          title: `${meta.title} | Horse Breed Atlas`,
          description: meta.description,
          body,
          ...(extra ? { ogImage: extra.ogImage, ogAlt: "Przewalski's horse and an Arabian drawn to scale" } : {}),
          ld: [
            cr.ld,
            { "@type": "Article", headline: h1, ...(extra ? { image: SITE + extra.ogImage } : {}), dateModified: today, author: { "@type": "Organization", name: SITE_NAME }, publisher: { "@type": "Organization", name: "MILIVON" } },
            ...(extra ? [extra.faq.ld] : []),
          ],
        })
      );
    }
  }

  // Wild horses: their own section, listed with the guides
  {
    const { meta, body: md } = frontMatter(fs.readFileSync(path.join(ROOT, "content/wild/index.md"), "utf8"));
    const url = "/wild-horses/";
    const cr = crumbs([["/", "Home"], [url, "Wild horses"]]);
    const { blocks, faq, ogImage } = wildIndexBlocks("en", photoCredit);
    const body = `${cr.html}
<header class="page-head"><h1>${esc(meta.h1)}</h1><p class="lede">${esc(meta.lede)}</p><p class="byline">Updated ${today}</p></header>
<article class="prose prose-wide">${markdown(md, blocks)}</article>`;
    ARTICLES.push({ url, title: meta.h1, description: meta.description });
    registerPage(
      "wild-horses/index.html",
      url,
      page({
        url,
        current: "/articles/",
        title: `${meta.title} | Horse Breed Atlas`,
        description: meta.description,
        body,
        ogImage,
        ogAlt: "Przewalski's horse and a Mustang drawn to scale",
        ld: [
          cr.ld,
          { "@type": "Article", headline: meta.h1, image: SITE + ogImage, dateModified: today, author: { "@type": "Organization", name: SITE_NAME }, publisher: { "@type": "Organization", name: "MILIVON" } },
          faq.ld,
        ],
      })
    );
  }
  for (const w of WILD) {
    const { meta, body: md } = frontMatter(fs.readFileSync(path.join(ROOT, `content/wild/${w.id}.md`), "utf8"));
    const url = `/wild-horses/${w.id}/`;
    const cr = crumbs([["/", "Home"], ["/wild-horses/", "Wild horses"], [url, meta.h1]]);
    const { blocks, faq, ogImage } = wildBlocks(w, "en", photoCredit);
    const body = `${cr.html}
<header class="page-head"><h1>${esc(meta.h1)}</h1><p class="lede">${esc(meta.lede)}</p><p class="byline">Updated ${today}</p></header>
<article class="prose prose-wide">${markdown(md, blocks)}</article>`;
    ARTICLES.push({ url, title: meta.h1, description: meta.description });
    registerPage(
      `wild-horses/${w.id}/index.html`,
      url,
      page({
        url,
        current: "/articles/",
        title: `${meta.title} | Horse Breed Atlas`,
        description: meta.description,
        body,
        ogImage,
        ogAlt: `${meta.h1} drawn to scale beside a person`,
        ld: [
          cr.ld,
          { "@type": "Article", headline: meta.h1, image: SITE + w.photos[0].src, dateModified: today, author: { "@type": "Organization", name: SITE_NAME }, publisher: { "@type": "Organization", name: "MILIVON" } },
          faq.ld,
        ],
      })
    );
  }

  // /articles/ index
  // Add interactive labs, calculators & encyclopedic hubs to the Guides index cards
  ARTICLES.unshift(
    { url: "/finder/", title: `Interactive horse breed finder (${N} breeds)`, description: `Filter all ${N} horse and pony breeds by height, riding discipline, smooth 4-beat gaits, coat colour, continent and conservation status.` },
    { url: "/calculators/", title: "Practical rider calculators (5 interactive tools)", description: "Hands-to-cm converter, Carroll & Huntington weight estimator, US/UK/EU blanket size converter, horse age & teeth guide, and rider size match." },
    { url: "/lineage/", title: "Horse breed family tree & lineage explorer", description: `Interactive phylogenetic and historical map connecting all ${N} horse breeds across 8 foundation lineages, with clickable parents and descendants.` },
    { url: "/anatomy/", title: "Parts of a horse: interactive anatomy & hoof quiz", description: "32 clickable external anatomical points of the horse, internal hoof cross-section diagram, and Pony Club / BHS interactive exam quiz." },
    { url: "/tack/", title: "Parts of a saddle & bridle: interactive tack lab & quiz", description: "Clickable diagrams of an English saddle (12 parts), Western saddle (10 parts) and snaffle bridle (9 parts) plus bit types and Pony Club / BHS quiz." },
    { url: "/gaits/", title: "Horse gaits lab: animated footfall & beat visualizer", description: "Interactive animated guide to all 4 natural gaits (walk, trot, canter, gallop) and 6 gaited-breed specialties (tölt, pace, running walk, fox trot, paso fino, rack) with hoofbeat audio." },
    { url: "/genetics-health/", title: "Equine genetic health & DNA panels guide", description: "UC Davis VGL-sourced reference to the Stock Horse 6-panel (HYPP, PSSM1, GBED, HERDA, MH, MYHM), Warmblood WFFS, Arabian CA/SCID, Friesian dwarfism and coat-linked genes." },
    { url: "/quiz/", title: `Guess the Horse Breed! Visual & Silhouette Quiz (${N} breeds)`, description: `Test your eye across 25 iconic classics or all ${N} horse breeds—with an optional Silhouette Challenge mode and instant height/origin clues.` },
    { url: "/start-here/", title: "Start Here: Complete beginner's 8-step horse roadmap", description: "Brand new to horses? Follow our structured 8-step path across size, anatomy, body language, gaits, coat colours, tack, vital signs, toxic plants and breeds." },
    { url: "/behaviour/", title: "Horse body language, behaviour & Horse Grimace Scale lab", description: "Illustrated 5-position ear decoder, 12 posture/tail/vocal signals, interactive Horse Grimace Scale (HGS) pain cues and barn safety quiz." },
    { url: "/care/", title: "Horse care, toxic plants (18 hazards) & first-time owner guide", description: "Interactive toxic-plant lookup for horses (yew, sycamore maple, ragwort, red maple, black walnut), annual farrier/vet calendar and beginner checklist." },
    { url: "/disciplines/", title: "Equestrian disciplines & best horse breeds (10 sports)", description: "Explore Dressage, Jumping, Eventing, Endurance, Western, Driving, Working Equitation, Racing, Gaited & Baroque riding—and compare top breeds to scale." },
    { url: "/glossary/", title: `Equestrian glossary: ${GLOSSARY.GLOSSARY_TERMS.length} essential horse terms A–Z`, description: "Searchable bilingual A–Z horse dictionary covering anatomy, gaits, coat genetics, tack, vital signs and disciplines with German translations." },
    { url: "/vitals/", title: "Horse vital signs, Body Condition Score (1–9) & hay estimator", description: "Normal equine temperature, pulse, respiration, gums and gut sounds (AAEP), interactive Henneke BCS 1–9 selector and NRC daily forage/water calculator." },
    { url: "/conservation/", title: "Endangered & rare heritage horse breeds watchlist", description: `${CONSERVATION.CONSERVATION_LIST.length} rare horse and pony breeds monitored by RBST, The Livestock Conservancy and Germany's GEH Red List, grouped by conservation urgency.` },
    { url: "/equids/", title: "Donkeys, mules, zebras & extinct equids", description: "How domestic horses relate to donkeys, mules, hinnies, zebras, wild asses, the Tarpan and the Quagga—with shoulder height and chromosome charts." },
    { url: "/embed/", title: "Embeddable size widget & printable barn posters", description: "Free to-scale horse size comparison widget for blogs and clubs, plus one-click printable study sheets for equine anatomy, markings and hands charts." }
  );

  const url = "/articles/";
  const cr = crumbs([["/", "Home"], [url, "Guides"]]);
  const body = `${cr.html}
<header class="page-head">
  <h1>Horse size guides &amp; rankings</h1>
  <p class="lede">Rankings built from studbook and equine reference data, plus practical guides to hands (hh), the 14.2-hand pony rule and measuring a horse at the withers.</p>
</header>
<div class="art-grid">${ARTICLES.map((a) => `<a class="art-card" href="${a.url}"><h2>${esc(a.title)}</h2><p>${esc(a.description)}</p></a>`).join("")}</div>`;

  registerPage(
    "articles/index.html",
    url,
    page({
      url,
      current: url,
      title: "Horse Size Guides & Rankings: Tallest, Smallest & Hands Chart | Horse Breed Atlas",
      description: "Tallest, smallest and heaviest horse breeds ranked, complete hands (hh) to cm conversion chart, horse vs pony rules and how to measure a horse.",
      body,
      ld: [cr.ld],
    })
  );
}

// ======================================================================
// 6. English Coat Colours, Photo Credits & Legal Notice
// ======================================================================
function buildColoursPages() {
  const byCid = Object.fromEntries(COLOURS.map((c) => [c.id, c]));
  const familyGrid = (famId) =>
    `<div class="colour-grid">${COLOURS.filter((c) => c.family === famId).map((c) => `<a class="colour-card" href="/colours/${c.id}/"><img class="coat-thumb" src="/img/colours/web/${c.id}.webp" alt="${esc(c.name)} coat colour illustration" loading="lazy" decoding="async"><div class="colour-card-top"><strong>${esc(c.name)}</strong><span class="geno-pill">${esc(c.genotype)}</span></div><span>${esc(c.text)}</span></a>`).join("")}</div>`;

  const idxUrl = "/colours/";
  const crIdx = crumbs([["/", "Home"], [idxUrl, "Coat colours"]]);
  const idxFaq = faqBlock([
    ["What are the base colours of all horses?", "Genetically, every horse coat starts from just two base pigments controlled by the Extension (MC1R) and Agouti (ASIP) genes: chestnut (red pigment only, with no black points) and black, which the Agouti gene restricts to the mane, tail, ear rims and lower legs to produce bay. Dilution genes (cream, dun, silver, champagne), white-spotting patterns and progressive greying build every other coat colour on top of those foundations."],
    ["What is the difference between a grey horse, a cremello and a dominant white horse?", "A grey horse is born dark with dark skin and progressively turns white with age. A cremello carries two Cream alleles over chestnut, giving pale ivory-cream hair, pink skin and blue eyes from birth. A true dominant white horse is born pure snow-white with pink skin and typically dark brown eyes."],
    ["How do you tell bay, chestnut, buckskin and dun apart?", "Check the points (mane, tail, lower legs, ear rims) and spine. Bay has a reddish body with black points; chestnut has zero black hair; buckskin dilutes bay to gold with black points and no dorsal stripe; bay dun adds a crisp dark dorsal stripe down the back and often leg barring."],
    ["Can two palominos always produce a palomino foal?", "No. Palomino is heterozygous for the Cream gene (ee Cr/n). Crossing two palominos statistically yields 50% palomino, 25% chestnut (nn) and 25% cremello (Cr/Cr). To guarantee 100% palomino foals, breeders cross a cremello with a chestnut."],
  ], "Horse coat colours: common questions");

  registerPage(
    "colours/index.html",
    idxUrl,
    page({
      url: idxUrl,
      current: idxUrl,
      title: `Horse Coat Colours & Genetics: ${COLOURS.length} Coats Explained | Horse Breed Atlas`,
      description: `All ${COLOURS.length} horse coat colours illustrated on one horse—from bay and chestnut to grullo, silver dapple and champagne—plus foal calculator and markings.`,
      body: `${crIdx.html}
<header class="page-head">
  <h1>Horse coat colours &amp; genetics</h1>
  <p class="lede">The same reference horse illustrated in ${COLOURS.length} coats across every major genetic family, so colour, dilution and markings are the only difference.</p>
</header>
<div class="colour-tools-grid">
  <a class="tool-banner" href="/colours/calculator/">
    <span class="kicker">Interactive genetics lab</span>
    <strong>Foal Coat Colour Calculator &amp; Gene Builder →</strong>
    <span>Cross any two horse coats across 11 DNA loci (Extension, Agouti, Cream, Dun, Silver, Champagne, Grey, Roan, Tobiano, Overo, Leopard) with visual foal previews and OLWS alerts.</span>
  </a>
  <a class="tool-banner" href="/colours/markings/">
    <span class="kicker">Illustrated guide &amp; quiz</span>
    <strong>Horse Face &amp; Leg Markings Guide →</strong>
    <span>Learn star, stripe, blaze, snip, bald face, coronet, pastern, fetlock, sock and stocking with clear diagrams and an interactive identification quiz.</span>
  </a>
</div>
${COLOUR_FAMILIES.map((f) => `<section class="az-sec" id="family-${f.id}"><h2 class="sec-h">${esc(f.title)}</h2><p class="muted" style="margin:-6px 0 12px;max-width:76ch;">${esc(f.blurb)}</p>${familyGrid(f.id)}</section>`).join("")}
${idxFaq.html}`,
      ld: [crIdx.ld, idxFaq.ld],
    })
  );

  // Interactive Foal Coat Colour Genetics Calculator (/colours/calculator/)
  {
    const url = "/colours/calculator/";
    const cr = crumbs([["/", "Home"], ["/colours/", "Coat colours"], [url, "Foal colour calculator"]]);
    const calcFaq = faqBlock([
      ["How accurate is a horse coat colour calculator?", "Mendelian probabilities for single-gene traits (Extension, Agouti, Cream, Dun, Silver, Champagne, Grey, Tobiano, Frame Overo and Leopard Complex) are mathematically exact when both parents' genotypes are known via DNA testing. Without DNA tests, heterozygous defaults (such as Ee Aa for bay) show the full range of hidden alleles a horse can carry."],
      ["Why does Frame Overo × Frame Overo trigger an OLWS warning?", "Frame Overo is caused by a mutation in the EDNRB gene. One copy (O/n) produces the healthy overo pattern, but two copies (O/O) cause Overo Lethal White Syndrome—foals are born white with an underdeveloped digestive tract and do not survive. Breeders avoid crossing two O/n carriers."],
      ["Why can a chestnut horse carry Silver or Agouti invisibly?", "Chestnut horses (ee) produce only red pigment. Because Agouti (ASIP) and Silver (PMEL17) act exclusively on black pigment, a chestnut shows no visual sign of carrying them—yet can still pass them to a foal that inherits a dominant E allele from the other parent."],
    ], "Equine coat genetics: common questions");

    const ogRel = "img/og/colours/calculator.png";
    OG_JOBS.push({
      out: ogRel,
      kind: "colour",
      kicker: "Interactive genetics studio",
      title: "Horse Coat Colour Calculator",
      lines: [
        ["Predict foal coat colours across 11 equine DNA loci with visual previews.", "fact"],
        ["Mendelian probabilities · OLWS & MCOA checks", "small"],
      ],
      img: "img/colours/web/palomino.webp",
    });

    registerPage(
      "colours/calculator/index.html",
      url,
      page({
        url,
        current: "/colours/",
        title: "Horse Coat Colour Calculator: Visual Foal Genetics Predictor | Horse Breed Atlas",
        description: "Predict foal coat colours from Sire × Dam across 11 equine DNA loci (Cream, Dun, Silver, Champagne, Grey, Pinto, Leopard) with visual previews.",
        ogImage: `/${ogRel}`,
        ogAlt: "Horse Coat Colour Calculator — visual foal genetics predictor",
        scripts: ["/js/coat-calc.js"],
        body: `${cr.html}
<header class="page-head">
  <h1>Horse coat colour calculator &amp; genetics studio</h1>
  <p class="lede">Pick any stallion and mare—or toggle exact DNA alleles across 11 equine coat loci—to calculate exact Mendelian foal colour probabilities with visual previews.</p>
</header>
<div id="coat-studio"><noscript><p class="card">Enable JavaScript to use the interactive foal coat colour calculator.</p></noscript></div>
<section class="card prose prose-wide" style="margin-top:22px;">
  <h2>How equine coat colour inheritance works</h2>
  <p>Every horse inherits one allele from its sire and one from its dam at each genetic locus. Two base genes—<strong>Extension (MC1R)</strong> and <strong>Agouti (ASIP)</strong>—decide whether the foundation coat is <a href="/colours/chestnut/">chestnut</a> (<code>ee</code>), <a href="/colours/black/">black</a> (<code>E_ aa</code>) or <a href="/colours/bay/">bay</a> (<code>E_ A_</code>). Dilution genes such as <a href="/colours/palomino/">Cream</a> (<code>SLC45A2</code>), <a href="/colours/dun/">Dun</a> (<code>TBX3</code>), <a href="/colours/silver-dapple/">Silver</a> (<code>PMEL17</code>) and <a href="/colours/champagne/">Champagne</a> (<code>SLC36A1</code>) lighten that base coat, while <a href="/colours/grey/">Grey</a> (<code>STX17</code>), <a href="/colours/roan/">Roan</a> and white-spotting genes layer white hair over top.</p>
  <p class="small muted">Reference sources: <a href="https://vgl.ucdavis.edu/resources/horse-coat-color" rel="noopener" target="_blank">UC Davis Veterinary Genetics Laboratory</a> · Marklund et al. (1996) · Rieder et al. (2001) · Mariat et al. (2003) · Brunberg et al. (2006) · Cook et al. (2008) · Pielberg et al. (2008) · Bellone et al. (2013) · Imsland et al. (2016).</p>
</section>
${calcFaq.html}`,
        ld: [
          cr.ld,
          { "@type": "WebApplication", name: "Horse Coat Colour Calculator", url: SITE + url, applicationCategory: "ReferenceApplication", operatingSystem: "Any", offers: { "@type": "Offer", price: "0", priceCurrency: "USD" } },
          calcFaq.ld,
        ],
      })
    );
  }

  // Illustrated Face & Leg Markings Guide + Quiz (/colours/markings/)
  {
    const url = "/colours/markings/";
    const cr = crumbs([["/", "Home"], ["/colours/", "Coat colours"], [url, "Face & leg markings"]]);
    const markFaq = faqBlock([
      ["What is the difference between a stripe, a blaze and a bald face?", "Width is the key test. A stripe is a narrow vertical line down the nasal bone; a blaze is a wider band covering most of the bridge of the nose without reaching the eyes; a bald face is so wide that it extends out to or past at least one eye and often covers the nostrils."],
      ["How do you tell a sock from a stocking on a horse?", "Measure against the leg joints. A sock rises above the fetlock partway up the cannon bone but stops clearly below the knee or hock; a stocking extends all the way up to or above the knee (front leg) or hock (hind leg)."],
      ["Why are white markings recorded on horse passports?", "White hair grows over unpigmented pink skin and stays permanent for life (unlike seasonal coat shade changes or progressive greying). Breed registries, FEI passports and veterinary ID charts map every face and leg marking to verify a horse's identity."],
    ], "Horse markings: common questions");

    const ogRel = "img/og/colours/markings.png";
    OG_JOBS.push({
      out: ogRel,
      kind: "colour",
      kicker: "Illustrated guide & quiz",
      title: "Horse Face & Leg Markings",
      lines: [
        ["Star, stripe, blaze, snip, bald face, coronet, pastern, fetlock, sock and stocking.", "fact"],
        ["14 standard identification diagrams + quiz", "small"],
      ],
      img: "img/colours/web/bay.webp",
    });

    registerPage(
      "colours/markings/index.html",
      url,
      page({
        url,
        current: "/colours/",
        title: "Horse Face & Leg Markings Explained (Diagrams + Quiz) | Horse Breed Atlas",
        description: "Illustrated guide to horse face markings (star, stripe, blaze, snip, bald face) and leg markings (coronet, pastern, fetlock, sock, stocking) with quiz.",
        ogImage: `/${ogRel}`,
        ogAlt: "Horse face and leg markings identification guide",
        scripts: ["/js/coat-calc.js"],
        body: `${cr.html}
<header class="page-head">
  <h1>Horse face &amp; leg markings</h1>
  <p class="lede">Standard white identification markings used on equine passports, breed registries and Pony Club / BHS exams—illustrated side by side with an interactive quiz below.</p>
</header>

<section class="az-sec">
  <h2 class="sec-h">Face markings (7 standard types)</h2>
  <p class="muted" style="margin:-6px 0 14px;max-width:76ch;">Facial markings are classified by position (forehead, nasal bone, muzzle) and width relative to the eyes. Multiple markings on the same horse are listed from top to bottom.</p>
  <div class="mark-grid">
    ${FACE_MARKINGS.map((m) => `<article class="mark-card" data-mark-id="${m.id}" data-mark-kind="face" data-mark-name="${esc(m.en.name)}">
      ${faceSvg(m)}
      <h3>${esc(m.en.name)}</h3>
      <p class="mark-short">${esc(m.en.short)}</p>
      <p class="muted small">${esc(m.en.detail)}</p>
    </article>`).join("")}
  </div>
</section>

<section class="az-sec">
  <h2 class="sec-h">Leg markings (from lowest to highest)</h2>
  <p class="muted" style="margin:-6px 0 14px;max-width:76ch;">Leg markings are named strictly by which anatomical joint the white hair reaches—from the coronary band right above the hoof up to the knee (front leg) or hock (hind leg).</p>
  <div class="mark-grid">
    ${LEG_MARKINGS.map((m) => `<article class="mark-card" data-mark-id="${m.id}" data-mark-kind="leg" data-mark-name="${esc(m.en.name)}">
      ${legSvg(m, "en")}
      <h3>${esc(m.en.name)}</h3>
      <p class="mark-short">${esc(m.en.short)}</p>
      <p class="muted small">${esc(m.en.detail)}</p>
    </article>`).join("")}
  </div>
</section>

<section class="card" id="quiz">
  <div class="card-head">
    <h2>Test yourself: horse markings quiz</h2>
    <span class="muted small">Identify all 14 face &amp; leg markings</span>
  </div>
  <div id="markings-quiz"><noscript><p class="muted">Enable JavaScript to take the interactive markings quiz.</p></noscript></div>
</section>

<p class="inline-links" style="margin-top:16px;">Explore more: <a href="/colours/">All ${COLOURS.length} horse coat colours</a> · <a href="/colours/calculator/">Foal coat colour genetics calculator →</a></p>
${markFaq.html}`,
        ld: [cr.ld, markFaq.ld],
      })
    );
  }

  for (const c of COLOURS) {
    const url = `/colours/${c.id}/`;
    const cr = crumbs([["/", "Home"], ["/colours/", "Coat colours"], [url, c.name]]);
    const named = breedsIn(c, byName);
    const also = mayAlso(c, byName);
    const faq = faqBlock([
      [`What does ${article(c.name)} ${c.name.toLowerCase()} horse look like?`, `${c.text} ${c.tell}`],
      [`What genes cause ${c.name.toLowerCase()} in horses?`, `${c.geneLabel} (${c.genotype}). ${c.genetics}`],
      [
        `Which horse breeds come in ${c.name.toLowerCase()}?`,
        named.length
          ? `Breeds on this site that specifically list ${c.name.toLowerCase()} include ${list(named.slice(0, 8).map((b) => b.name))}${named.length > 8 ? " and others" : ""}${also.length ? `, alongside breeds that accept almost all colours such as ${list(also.map((b) => b.name))}` : ""}.`
          : also.length
            ? `Among the breeds on this site, ${c.name.toLowerCase()} appears in breeds that accept most horse colours, including ${list(also.map((b) => b.name))}.`
            : `${c.name} is relatively rare and appears selectively in breeds carrying the ${c.geneLabel} allele.`,
      ],
    ], `${c.name} horses: quick answers`);

    const ogRel = `img/og/colours/${c.id}.png`;
    OG_JOBS.push({
      out: ogRel,
      kind: "colour",
      kicker: `Horse coat colour · ${c.genotype}`,
      title: `${c.name} horses`,
      lines: [
        [c.text, "fact"],
        [c.geneLabel, "small"],
      ],
      img: `img/colours/web/${c.id}.webp`,
    });

    const confusedHtml = (c.confusedWith || []).length
      ? `<h2>Often confused with</h2><div class="confused-list">${c.confusedWith.map(([oid, diff]) => {
          const o = byCid[oid];
          if (!o) return "";
          return `<a class="confused-item" href="/colours/${o.id}/"><img src="/img/colours/web/${o.id}.webp" alt="" loading="lazy" width="84" height="74"><div><strong>vs. ${esc(o.name)}</strong><p>${esc(diff)}</p></div></a>`;
        }).join("")}</div>`
      : "";

    const srcList = (c.sources || [[`Wikipedia: ${c.wiki.replace(/_/g, " ")}`, `https://en.wikipedia.org/wiki/${c.wiki}`]])
      .map(([lbl, href]) => `<li><a href="${esc(href)}" rel="noopener" target="_blank">${esc(lbl)}</a></li>`).join("");

    const calcPreset = c.id === "dominant-white" ? "grey" : c.id;

    registerPage(
      `colours/${c.id}/index.html`,
      url,
      page({
        url,
        current: "/colours/",
        title: `${c.name} Horse: Coat Colour, Genetics & Breeds | Horse Breed Atlas`,
        description: fitDesc([
          `${c.name} horses (${c.genotype}): ${c.text} Identification, genetics and breeds.`,
          `${c.name} horses: ${c.text} Identification, genetics and breeds.`,
          `What is ${article(c.name)} ${c.name.toLowerCase()} horse? Coat identification, genetics (${c.genotype}) and breeds.`,
        ]),
        ogImage: `/${ogRel}`,
        ogAlt: `${c.name} horse coat colour illustration`,
        body: `${cr.html}
<header class="page-head">
  <span class="geno-pill" style="margin-bottom:8px;display:inline-block;">${esc(c.genotype)} · ${esc(c.geneLabel)}</span>
  <h1>${esc(c.name)} horses</h1>
  <p class="lede">${esc(c.text)}</p>
</header>
<div class="cols">
  <article class="prose">
    <figure class="coat-stage"><img src="/img/colours/web/${c.id}.webp" alt="${article(c.name).replace(/^./, (x) => x.toUpperCase())} ${esc(c.name.toLowerCase())} horse seen from the side" loading="eager" decoding="async"></figure>
    <h2>How to recognise ${article(c.name)} ${esc(c.name.toLowerCase())} horse</h2>
    <p>${esc(c.tell)}</p>
    <h2>Genetics &amp; inheritance</h2>
    <p>${esc(c.genetics)}</p>
    ${c.shades ? `<h2>Shades &amp; variations</h2><p>${esc(c.shades)}</p>` : ""}
    ${c.healthNote ? `<aside class="alert-warn"><strong>Health &amp; breeding note:</strong> ${esc(c.healthNote)}</aside>` : ""}
    ${confusedHtml}
    <h2>Sources</h2>
    <ul class="src-note">${srcList}</ul>
  </article>
  <aside class="side">
    <div class="card">
      <h2>Genetics at a glance</h2>
      <ul class="trait-list">
        <li><span class="tr-k">Genotype</span><span class="tr-v"><code>${esc(c.genotype)}</code></span></li>
        <li><span class="tr-k">Gene locus</span><span class="tr-v">${esc(c.geneLabel)}</span></li>
        <li><span class="tr-k">Family</span><span class="tr-v"><a href="/colours/#family-${c.family}">${esc(COLOUR_FAMILIES.find((f) => f.id === c.family).title)}</a></span></li>
      </ul>
      <div style="margin-top:12px;"><a class="btn" style="width:100%;text-align:center;" href="/colours/calculator/#sire=${calcPreset}&amp;dam=bay">Test ${esc(c.name)} in Foal Calculator →</a></div>
    </div>
    <div class="card">
      <h2>Face &amp; leg markings</h2>
      <p class="small muted">White markings (star, blaze, sock, stocking) can appear over any ${esc(c.name.toLowerCase())} coat without changing its base colour.</p>
      <p style="margin:8px 0 0;"><a href="/colours/markings/">See all 14 markings + quiz →</a></p>
    </div>
  </aside>
</div>
${named.length ? `<section><h2 class="sec-h">Breeds that come in ${esc(c.name.toLowerCase())} (${named.length})</h2>${breedGrid(named)}</section>` : ""}
${also.length ? `<section><h2 class="sec-h">${named.length ? "Also possible in" : "Possible in"}</h2><p class="muted" style="margin:-6px 0 12px;">These breeds accept almost every horse coat colour:</p>${breedGrid(also)}</section>` : ""}
${faq.html}
<section><h2 class="sec-h">All ${COLOURS.length} horse coat colours</h2>${colourGrid(c.id)}</section>`,
        ld: [cr.ld, faq.ld],
      })
    );
  }
}

function buildPhotoCreditsPage() {
  const url = "/photo-credits/";
  const cr = crumbs([["/", "Home"], [url, "Photo credits"]]);
  const rows = byName.filter((b) => b.photo);
  const table = `<div class="table-scroll"><table class="data-table credits-table">
    <thead><tr><th>Photo</th><th>Breed</th><th>Author</th><th>Licence</th><th>Source</th></tr></thead>
    <tbody>${rows.map((b) => {
      const p = b.photo;
      const lic = p.licenseUrl ? `<a href="${esc(p.licenseUrl)}" rel="license noopener" target="_blank">${esc(p.license)}</a>` : esc(p.license);
      return `<tr id="${b.id}"><td><img src="${p.thumb}" alt="" loading="lazy" decoding="async" width="80" height="60"></td><td class="breed"><a href="${b.url}">${esc(b.name)}</a></td><td>${esc(p.artist)}</td><td>${lic}</td><td><a href="${esc(p.source)}" rel="noopener" target="_blank">${esc(p.file.replace(/^File:/, ""))}</a></td></tr>`;
    }).join("\n")}${WILD.flatMap((w) => w.photos.map((p) => `\n<tr><td><img src="${p.thumb}" alt="" loading="lazy" decoding="async" width="80" height="60"></td><td class="breed"><a href="/wild-horses/${w.id}/">${esc(w.name)}</a> (wild horse)</td><td>${esc(p.artist)}</td><td><a href="${p.licenseUrl}" rel="license noopener" target="_blank">${p.license}</a></td><td><a href="${esc(p.source)}" rel="noopener" target="_blank">${esc(p.file.replace(/^File:/, ""))}</a></td></tr>`)).join("")}${HERDS.filter((h) => h.photo).map((h) => { const p = h.photo; return `\n<tr><td><img src="${p.thumb}" alt="" loading="lazy" decoding="async" width="80" height="60"></td><td class="breed"><a href="/wild-horses/#${h.id}">${esc(h.name)}</a></td><td>${esc(p.artist)}</td><td><a href="${p.licenseUrl}" rel="license noopener" target="_blank">${p.license}</a></td><td><a href="${esc(p.source)}" rel="noopener" target="_blank">${esc(p.file.replace(/^File:/, ""))}</a></td></tr>`; }).join("")}${HISTORY_ROWS("en")}</tbody>
  </table></div>`;

  registerPage(
    "photo-credits/index.html",
    url,
    page({
      url,
      title: `Photo Credits · Horse Breed Atlas`,
      description: `Authors, Creative Commons licences and Wikimedia Commons sources for the ${rows.length} breed photographs on Horse Breed Atlas.`,
      body: `${cr.html}
<header class="page-head">
  <h1>Photo credits</h1>
  <p class="lede">The ${rows.length} real breed photographs on our breed profile pages come from Wikimedia Commons. Thank you to the photographers who shared them.</p>
</header>
<section class="card prose prose-wide">
  <p>Each photograph is used under the free licence listed below: Creative Commons Attribution (CC BY), Attribution-ShareAlike (CC BY-SA) or public domain. Follow the source link to view the original file on Wikimedia Commons, full author details and licence terms. These photographs are not covered by MILIVON’s copyright and may be reused under their respective licences.</p>
  <p><strong>Adaptations:</strong> photographs are resized to 800 px wide and converted to WebP; small thumbnails on breed cards are centre-cropped to a 4:3 frame. Where a file is licensed under CC BY-SA, these adapted versions are shared under the same licence as the original.</p>
  <p>If you took one of these photographs and would like an updated credit line or removal, please email <a href="mailto:support@milivon.com">support@milivon.com</a>.</p>
</section>
<section class="card">${table}</section>`,
      ld: [cr.ld],
    })
  );
}

function buildLegalNoticePage() {
  const url = "/legal-notice/";
  const cr = crumbs([["/", "Home"], [url, "Legal notice"]]);
  registerPage(
    "legal-notice/index.html",
    url,
    page({
      url,
      title: "Legal Notice and Privacy | Horse Breed Atlas",
      description: "Legal notice, publisher, copyright and privacy information for Horse Breed Atlas (MILIVON, Singapore).",
      body: `${cr.html}
<header class="page-head">
  <h1>Legal notice &amp; privacy</h1>
  <p class="lede">Horse Breed Atlas is published by MILIVON.</p>
</header>
<article class="card prose prose-wide">
  <h2>Publisher</h2>
  <p><strong>MILIVON</strong><br>Sole proprietorship registered in Singapore</p>
  <p>60 Paya Lebar Road, #06-28<br>Paya Lebar Square<br>Singapore 409051</p>

  <h2>Contact</h2>
  <p>Email: <a href="mailto:support@milivon.com">support@milivon.com</a></p>
  <p>Found an inaccuracy in a breed figure or missing a breed? Please let us know by email and we will check it against published studbook standards.</p>

  <h2 id="privacy">Privacy</h2>
  <p>Horse Breed Atlas runs without ads or user accounts and sets no cookies. Your comparison choices are kept in the page address. If you switch the light/dark theme or preferred units, your browser stores that preference locally on your device (clear site data in your browser to reset it).</p>
  <p>We count visits with Cloudflare Web Analytics, which sets no cookies and stores nothing on your device. For each page view, Cloudflare receives technical request data such as the page address, referring site, browser type and IP address, and reports aggregated totals only. See <a href="https://www.cloudflare.com/privacypolicy/" rel="noopener">Cloudflare’s privacy policy</a>.</p>
  <p>Our hosting provider, GitHub Pages, receives ordinary web requests including your IP address. See <a href="https://docs.github.com/en/site-policy/privacy-policies/github-general-privacy-statement" rel="noopener">GitHub’s privacy statement</a>. Linked external websites have their own privacy policies.</p>

  <h2 id="copyright">Copyright &amp; disclaimer</h2>
  <p>Text, data compilation and custom scale and coat-colour illustrations are copyright © 2026 MILIVON. Scale and coat-colour illustrations are AI-generated. Breed photographs on profile pages are used under Wikimedia Commons free licences and credited individually on each page and on <a href="/photo-credits/">Photo credits</a>.</p>
  <p>Breed figures come from the sources listed on each breed page. Individual horses, regional studbooks and bloodlines differ, so treat all figures as general reference guidance and consult a veterinarian, trainer or breeder before relying on them.</p>

  <h2>Sister sites</h2>
  <p>MILIVON also publishes <a href="https://dogsizecomparison.com/">Dog Size Comparison</a>, <a href="https://animalsize.com/">Animal Size</a> and <a href="https://www.explainmyworld.com/en/">Explain my World</a>.</p>
</article>`,
      ld: [cr.ld],
    })
  );
}

// ======================================================================
// Execute full EN + DE build
// ======================================================================
// ======================================================================
// 6b. Interactive World Horse Atlas (/origins/ & /origins/<country>/)
// ======================================================================
function buildOriginsPages() {
  const byIso = ORIGINS.buildOriginIndex(BREEDS, WILD_HORSES);
  const activeCountries = [...byIso.values()].filter((r) => r.breeds.length > 0);
  const totalCountries = activeCountries.length;

  // Compact client payload for interactive map dossier & filters
  const clientCountries = {};
  for (const r of activeCountries) {
    const pg = ORIGINS.ORIGIN_PAGE_BY_ISO[r.id];
    clientCountries[r.id] = {
      name: r.en,
      pageUrl: pg ? `/origins/${pg.slugEn}/` : null,
      breeds: r.breeds.map((b) => ({
        id: b.id,
        name: b.name,
        url: b.url,
        draw: b.draw,
        height: fmt.height(b),
        group: b.group,
        groupLabel: b.group,
        thumb: b.photo ? b.photo.thumb : null,
      })),
    };
  }

  const idxUrl = "/origins/";
  const crIdx = crumbs([["/", "Home"], [idxUrl, "World Atlas"]]);
  const mapSvg = ORIGINS.renderAtlasSvg(byIso, "en");
  const idxOg = "img/og/origins/world-atlas.png";
  OG_JOBS.push({
    out: idxOg,
    kind: "site",
    kicker: "",
    title: "World Horse Breed Atlas",
    lines: [[`${N} breeds across ${totalCountries} countries`, "fact"], ["Interactive world map by origin & size", "fact"]],
    horses: ["arabian", "hanoverian", "quarter-horse", "shire", "mongolian"].map((id, i) => ogHorse(BY_ID[id], COLORS[i], false)),
  });

  const countryCards = ORIGINS.ORIGIN_PAGES.map((p) => {
    const listB = (byIso.get(p.iso) || { breeds: [] }).breeds.sort((a, b) => b.draw - a.draw);
    const sample = listB.slice(0, 4).map((b) => b.name).join(", ");
    return `<a class="country-card" href="/origins/${p.slugEn}/">
      <div class="country-card-head"><strong>${esc(p.en.name)}</strong><span class="geno-pill">${listB.length} breeds</span></div>
      <p class="small muted">${esc(sample)}${listB.length > 4 ? ` + ${listB.length - 4} more` : ""}</p>
    </a>`;
  }).join("");

  const singleBreeds = activeCountries
    .filter((r) => !ORIGINS.ORIGIN_PAGE_BY_ISO[r.id])
    .sort((a, b) => a.en.localeCompare(b.en, "en"));

  const idxFaq = faqBlock([
    ["Which countries have the most horse breeds on Horse Breed Atlas?", "The United Kingdom leads with 18 profiled breeds (including nine native mountain and moorland ponies plus the Thoroughbred, Shire and Clydesdale), followed by the United States (16), Germany (12 including the Trakehner), and France (10 including the shared Ardennes)."],
    ["How did horses spread to every continent?", "Domestic horses trace back to the Volga–Don steppe around 2200 BC. From there they spread across Eurasia and North Africa, returned to the Americas with Spanish ships starting in 1493, and reached Australia with British settlers in 1788."],
    ["Can I compare all horse breeds from one country side by side?", "Yes. Click any shaded country on the World Atlas map to see its breeds and open them directly in the interactive to-scale comparison tool."],
  ], "World horse origins: common questions");

  registerPage(
    "origins/index.html",
    idxUrl,
    page({
      url: idxUrl,
      current: idxUrl,
      title: `World Horse Breed Atlas: Interactive Map of ${N} Breeds by Country | Horse Breed Atlas`,
      description: `Explore ${N} horse and pony breeds on an interactive world map by country of origin, continent and breed type, plus historical horse dispersal routes.`,
      ogImage: `/${idxOg}`,
      ogAlt: "World Horse Breed Atlas — interactive map of horse breeds by country",
      scripts: ["/js/atlas-map.js"],
      body: `${crIdx.html}
<header class="page-head">
  <h1>World horse breed atlas</h1>
  <p class="lede">Explore where ${N} horse and pony breeds originated across ${totalCountries} countries. Click any shaded country to inspect its native breeds, filter by horse type, or overlay historical migration routes.</p>
</header>

<section class="card atlas-card">
  <div class="atlas-toolbar">
    <div class="atlas-ctl-group">
      <span class="control-label">Region zoom</span>
      <div class="presets">
        ${ORIGINS.CONTINENT_VIEWS.map((v, i) => `<button type="button" data-zoom-vb="${v.vb}" aria-pressed="${i === 0}">${esc(v.en)}</button>`).join("")}
      </div>
    </div>
    <div class="atlas-ctl-group">
      <span class="control-label">Filter by type</span>
      <div class="presets">
        <button type="button" data-atlas-group="" aria-pressed="true">All (${N})</button>
        ${GROUP_ORDER.map((g) => `<button type="button" data-atlas-group="${esc(g)}" aria-pressed="false">${esc(g)}</button>`).join("")}
      </div>
    </div>
    <label class="atlas-routes-lbl"><input type="checkbox" id="atlas-routes-toggle" /> <span>Show historical horse dispersal routes</span></label>
  </div>

  <div class="atlas-wrap">
    ${mapSvg}
    <div id="atlas-tip" class="atlas-tip" hidden></div>
  </div>

  <div class="atlas-legend">
    <span class="small muted">Breeds per country:</span>
    <span class="leg-chip"><i class="sw c-h1"></i>1</span>
    <span class="leg-chip"><i class="sw c-h2"></i>2–3</span>
    <span class="leg-chip"><i class="sw c-h3"></i>4–9</span>
    <span class="leg-chip"><i class="sw c-h4"></i>10+</span>
  </div>

  <div id="atlas-route-legend" class="route-legend" hidden>
    ${ORIGINS.DISPERSAL_ROUTES.map((r) => `<div class="route-item"><span class="route-line" style="border-color:${r.color}"></span><span>${esc(r.en)}</span></div>`).join("")}
  </div>
</section>

<section id="atlas-dossier" class="card dossier-card" aria-live="polite">
  <p class="muted">Click any shaded country on the map above to inspect its horse breeds.</p>
</section>

<section class="az-sec">
  <h2 class="sec-h">Major horse-breeding nations (${ORIGINS.ORIGIN_PAGES.length})</h2>
  <p class="muted" style="margin:-6px 0 12px;max-width:76ch;">Open any country guide to see its native horse and pony breeds lined up to scale next to a human.</p>
  <div class="country-grid">${countryCards}</div>
</section>

<section class="card">
  <h2>More countries &amp; historic regions</h2>
  <div class="table-scroll"><table class="data-table"><thead><tr><th>Country</th><th>Breed(s)</th><th>Typical height</th></tr></thead><tbody>
    ${singleBreeds.map((r) => `<tr><td class="breed">${esc(r.en)}</td><td>${r.breeds.map((b) => `<a href="${b.url}">${esc(b.name)}</a>`).join(", ")}</td><td>${r.breeds.map((b) => `${b.draw} cm (${fmt.hands(b.draw)} hh)`).join(" · ")}</td></tr>`).join("")}
  </tbody></table></div>
</section>

<p class="inline-links">Related: <a href="/articles/history-of-the-horse/">Where horses come from (domestication history)</a> · <a href="/wild-horses/">Wild horses of the world map</a></p>
${idxFaq.html}
<script>window.ATLAS_DATA=${JSON.stringify({ defaultIso: "GB", countries: clientCountries }).replace(/</g, "\\u003c")};</script>`,
      ld: [crIdx.ld, idxFaq.ld],
    })
  );

  // Dedicated Country Pages (/origins/<slug>/)
  for (const p of ORIGINS.ORIGIN_PAGES) {
    const entry = byIso.get(p.iso);
    const listB = [...(entry ? entry.breeds : [])].sort((a, b) => b.draw - a.draw || b.wEst - a.wEst);
    if (!listB.length) continue;
    const url = `/origins/${p.slugEn}/`;
    const cr = crumbs([["/", "Home"], ["/origins/", "World Atlas"], [url, p.en.name]]);

    // Pick up to 6 representative breeds across the size spectrum for the to-scale lineup
    const picks = listB.length <= 6
      ? listB
      : [listB[0], listB[Math.floor(listB.length * 0.2)], listB[Math.floor(listB.length * 0.4)], listB[Math.floor(listB.length * 0.6)], listB[Math.floor(listB.length * 0.8)], listB[listB.length - 1]];
    const uniquePicks = [...new Set(picks)];

    const sc = renderSceneSvg(
      uniquePicks.map((b, i) => ({
        b,
        hCm: b.draw,
        label: b.name,
        sub: `${b.draw} cm · ${fmt.hands(b.draw)} hh`,
        color: COLORS[i % COLORS.length],
      })),
      { human: 175, title: `${p.en.adj} horse breeds drawn to scale next to a 175 cm person` }
    );

    const ogRel = `img/og/origins/${p.slugEn}.png`;
    OG_JOBS.push({
      out: ogRel,
      kind: "site",
      kicker: "",
      title: `${p.en.adj} Horse Breeds`,
      lines: [[`${listB.length} breeds drawn to scale`, "fact"], [`From ${listB[listB.length - 1].draw} cm to ${listB[0].draw} cm`, "fact"]],
      horses: uniquePicks.slice(0, 5).map((b, i) => ogHorse(b, COLORS[i % COLORS.length], false)),
    });

    const compareIds = listB.slice(0, 8).map((b) => b.id).join(",");
    const faq = faqBlock([
      [`Which horse breeds come from ${p.en.name}?`, `Horse Breed Atlas profiles ${listB.length} breeds associated with ${p.en.name}: ${list(listB.map((b) => b.name))}.`],
      [`What is the tallest and smallest ${p.en.adj} horse breed here?`, `The tallest is the ${listB[0].name} (typical ${listB[0].draw} cm / ${fmt.hands(listB[0].draw)} hands) and the smallest is the ${listB[listB.length - 1].name} (typical ${listB[listB.length - 1].draw} cm / ${fmt.hands(listB[listB.length - 1].draw)} hands).`],
    ], `${p.en.adj} horse breeds: quick answers`);

    registerPage(
      `origins/${p.slugEn}/index.html`,
      url,
      page({
        url,
        current: "/origins/",
        title: `${p.en.title} | Horse Breed Atlas`,
        description: fitDesc([
          `${p.en.adj} horse breeds (${listB.length}): ${listB.slice(0, 4).map((b) => b.name).join(", ")} and more, drawn to scale beside a human with heights and weights.`,
          `${p.en.adj} horse breeds drawn to scale: heights in hands and cm, weights, photos and full breed guides.`,
        ]),
        ogImage: `/${ogRel}`,
        ogAlt: `${p.en.adj} horse breeds drawn to scale`,
        body: `${cr.html}
<header class="page-head">
  <h1>${esc(p.en.h1)}</h1>
  <p class="lede">${esc(p.en.lede)}</p>
</header>

<section class="card">
  ${sc}
  <p class="scene-note">Representative ${esc(p.en.adj)} breeds drawn to scale at typical withers height beside a 175 cm (5′9″) adult.</p>
  <div class="cta-row">
    <a class="btn" href="/#b=${compareIds}">Compare ${esc(p.en.adj)} breeds in the tool →</a>
    <a class="btn-ghost" href="/origins/">Back to World Atlas</a>
  </div>
</section>

<article class="prose prose-wide">
  <h2>Equine heritage of ${esc(p.en.name)}</h2>
  <p>${esc(p.en.intro)}</p>
</article>

<section class="az-sec">
  <h2 class="sec-h">All ${listB.length} ${esc(p.en.adj)} breeds (tallest to smallest)</h2>
  ${breedGrid(listB)}
</section>

${faq.html}
<section class="az-sec">
  <h2 class="sec-h">Explore other countries</h2>
  <div class="pill-row">${ORIGINS.ORIGIN_PAGES.filter((o) => o.iso !== p.iso).map((o) => `<a class="pill-link" href="/origins/${o.slugEn}/">${esc(o.en.name)}</a>`).join("")}<a class="pill-link" href="/origins/">Interactive World Map →</a></div>
</section>`,
        ld: [
          cr.ld,
          { "@type": "ItemList", itemListElement: listB.map((b, i) => ({ "@type": "ListItem", position: i + 1, url: SITE + b.url, name: b.name })) },
          faq.ld,
        ],
      })
    );
  }
}

// ======================================================================
// 6c. Interactive Equine Anatomy & Hoof Lab (/anatomy/) + Gaits Lab (/gaits/)
// ======================================================================
function buildAnatomyAndGaitsPages() {
  // --- 1. /anatomy/ ---
  {
    const url = "/anatomy/";
    const cr = crumbs([["/", "Home"], ["/articles/", "Guides"], [url, "Horse anatomy"]]);
    const regColors = Object.fromEntries(ANATOMY.ANATOMY_REGIONS.map((r) => [r.id, r.color]));
    const anatSvg = `<svg id="anatomy-svg" class="anat-svg" viewBox="0 0 720 634" role="img" aria-label="Interactive diagram of 32 external anatomical points of the horse">
      <image href="/img/colours/web/bay.webp" x="0" y="0" width="720" height="634" />
      ${ANATOMY.ANATOMY_POINTS.map((p) => `<g class="anat-pin" data-id="${p.id}" tabindex="0" role="button" aria-label="${p.n}. ${esc(p.en.name)}">
        <circle class="pin-halo" cx="${p.x}" cy="${p.y}" r="18" fill="${regColors[p.r]}" opacity="0"/>
        <circle class="pin-dot" cx="${p.x}" cy="${p.y}" r="12.5" fill="${regColors[p.r]}" stroke="#fffbf3" stroke-width="2.2"/>
        <text class="pin-num" x="${p.x}" y="${p.y + 4}" text-anchor="middle" fill="#fffbf3" font-size="11.5" font-weight="700">${p.n}</text>
      </g>`).join("")}
    </svg>`;

    const anatPayload = {
      regions: ANATOMY.ANATOMY_REGIONS.map((r) => ({ id: r.id, color: r.color, label: r.en })),
      points: ANATOMY.ANATOMY_POINTS.map((p) => ({ id: p.id, n: p.n, r: p.r, latin: p.latin, name: p.en.name, role: p.en.role, note: p.en.note })),
      hoof: ANATOMY.HOOF_PARTS.map((h) => ({ id: h.id, n: h.n, name: h.en.name, text: h.en.text })),
    };

    const ogRel = "img/og/anatomy/horse-anatomy.png";
    OG_JOBS.push({
      out: ogRel,
      kind: "colour",
      kicker: "Interactive study lab & quiz",
      title: "Parts of a Horse",
      lines: [
        ["32 clickable anatomical landmarks + internal hoof cross-section diagram.", "fact"],
        ["Pony Club & BHS interactive exam quiz", "small"],
      ],
      img: "img/colours/web/bay.webp",
    });

    const faq = faqBlock([
      ["Why is a horse measured at the withers instead of the head?", "The withers are formed by the fixed thoracic vertebral spines between the shoulder blades, so their height never changes when a horse raises or lowers its head and neck."],
      ["Which horse joints match human joints?", "A horse's 'knee' (carpus) is anatomically equivalent to the human wrist, its hock (tarsus) matches the human ankle and heel, its fetlock matches the middle knuckle, and its single hoof is equivalent to the fingernail of the middle finger."],
      ["Does a horse have muscles in its lower legs?", "No. Below the knee (carpus) and hock (tarsus), a horse's lower legs contain only bone, ligaments and long tendons driven by muscles higher up in the forearm and gaskin—keeping the lower limbs light for speed."],
    ], "Equine anatomy: common questions");

    registerPage(
      "anatomy/index.html",
      url,
      page({
        url,
        current: "/articles/",
        title: "Parts of a Horse: Interactive Anatomy Diagram, Hoof & Exam Quiz | Horse Breed Atlas",
        description: "Learn all 32 external points of the horse and internal hoof anatomy with interactive diagrams and a Pony Club / BHS exam quiz.",
        ogImage: `/${ogRel}`,
        ogAlt: "Parts of a horse — interactive equine anatomy diagram",
        scripts: ["/js/anatomy-lab.js"],
        body: `${cr.html}
<header class="page-head">
  <h1>Parts of a horse: interactive anatomy lab</h1>
  <p class="lede">Click any of the 32 numbered landmarks on the horse to explore its anatomy and equestrian role, inspect the internal hoof cross-section below, or switch to Exam Quiz mode for Pony Club &amp; BHS practice.</p>
</header>

<section class="card">
  <div class="atlas-toolbar">
    <div class="atlas-ctl-group">
      <span class="control-label">Study mode</span>
      <div class="presets">
        <button type="button" data-anat-mode="explore" aria-pressed="true">Explore diagram</button>
        <button type="button" data-anat-mode="pinpoint" aria-pressed="false">Quiz: click on the horse</button>
        <button type="button" data-anat-mode="mc" aria-pressed="false">Quiz: multiple choice</button>
      </div>
    </div>
    <div class="atlas-ctl-group">
      <span class="control-label">Body region</span>
      <div class="presets">
        <button type="button" data-anat-region="" aria-pressed="true">All (32)</button>
        ${ANATOMY.ANATOMY_REGIONS.map((r) => `<button type="button" data-anat-region="${r.id}" aria-pressed="false">${esc(r.en)}</button>`).join("")}
      </div>
    </div>
  </div>

  <div class="anat-grid">
    <div class="anat-stage">${anatSvg}</div>
    <div id="anatomy-card" class="anat-info" aria-live="polite"></div>
  </div>
</section>

<section class="card" style="margin-top:18px;">
  <div class="card-head">
    <h2>Inside the horse hoof (interactive cross-section)</h2>
    <span class="muted small">Click any numbered structure to inspect</span>
  </div>
  <div class="hoof-grid">
    <div class="hoof-stage">${ANATOMY.renderHoofSvg("en")}</div>
    <div>
      <div id="hoof-card" class="anat-info" aria-live="polite"></div>
      <div class="hoof-pills">
        ${ANATOMY.HOOF_PARTS.map((h) => `<button type="button" class="hoof-pill" data-hoof-jump="${h.id}"><span>${h.n}</span>${esc(h.en.name)}</button>`).join("")}
      </div>
    </div>
  </div>
</section>

<section class="az-sec">
  <h2 class="sec-h">Complete 32-point anatomical glossary</h2>
  <div class="anat-glossary">
    ${ANATOMY.ANATOMY_REGIONS.map((r) => `<div class="card">
      <h3 style="margin-top:0;color:color-mix(in srgb, ${r.color} 55%, var(--ink));">${esc(r.en)}</h3>
      <ul class="anat-list">
        ${ANATOMY.ANATOMY_POINTS.filter((p) => p.r === r.id).map((p) => `<li><button type="button" data-anat-jump="${p.id}"><strong>${p.n}. ${esc(p.en.name)}</strong><span>${esc(p.en.role)}</span></button></li>`).join("")}
      </ul>
    </div>`).join("")}
  </div>
</section>

<p class="inline-links">Next: <a href="/gaits/">Animated horse gaits &amp; footfall lab →</a> · <a href="/articles/how-to-measure-a-horse/">How to measure a horse at the withers</a> · <a href="/colours/markings/">Horse face &amp; leg markings</a></p>
${faq.html}
<script>window.ANATOMY_DATA=${JSON.stringify(anatPayload).replace(/</g, "\\u003c")};</script>`,
        ld: [
          cr.ld,
          { "@type": "WebApplication", name: "Interactive Equine Anatomy Lab", url: SITE + url, applicationCategory: "EducationalApplication", operatingSystem: "Any", offers: { "@type": "Offer", price: "0", priceCurrency: "USD" } },
          faq.ld,
        ],
      })
    );
  }

  // --- 2. /gaits/ ---
  {
    const url = "/gaits/";
    const cr = crumbs([["/", "Home"], ["/articles/", "Guides"], [url, "Horse gaits"]]);
    const gaitsPayload = {
      gaits: GAITS.map((g) => ({
        id: g.id,
        group: g.group,
        beats: g.beats,
        cycleMs: g.cycleMs,
        suspension: g.suspension,
        speedKmh: g.speedKmh,
        speedMph: g.speedMph,
        stance: g.stance,
        name: g.en.name,
        subtitle: g.en.subtitle,
        pattern: g.en.pattern,
        feel: g.en.feel,
        mechanics: g.en.mechanics,
        breedLinks: g.breeds.filter((id) => BY_ID[id]).map((id) => ({ name: BY_ID[id].name, url: BY_ID[id].url, height: `${BY_ID[id].draw} cm · ${fmt.hands(BY_ID[id].draw)} hh` })),
      })),
    };

    const ogRel = "img/og/gaits/horse-gaits.png";
    OG_JOBS.push({
      out: ogRel,
      kind: "site",
      kicker: "",
      title: "Horse Gaits & Footfall Lab",
      lines: [["Walk, trot, canter, gallop + 6 gaited specialties", "fact"], ["Animated leg kinematics, beat timeline & audio", "fact"]],
      horses: ["icelandic", "tennessee-walking-horse", "paso-fino", "thoroughbred"].map((id, i) => ogHorse(BY_ID[id], COLORS[i], false)),
    });

    const faq = faqBlock([
      ["What are the four natural gaits of a horse?", "Virtually every horse naturally performs four gaits: the 4-beat walk, the 2-beat diagonal trot, the 3-beat asymmetrical canter (lope), and the 4-beat high-speed gallop."],
      ["Why are gaited breeds like the Icelandic horse or Paso Fino so smooth to ride?", "Gaited breeds perform intermediate-speed 4-beat gaits—such as tölt, running walk, fox trot and paso fino—where at least one hoof stays on the ground at every instant. Eliminating the airborne suspension phase eliminates the vertical bounce of a standard trot."],
      ["What is the DMRT3 'gait keeper' gene?", "In 2012 researchers published in Nature (Andersson et al., 2012) that a single mutation in the DMRT3 gene alters spinal cord neuron circuits that coordinate limb movement, enabling alternative ambling and pacing gaits in Icelandic horses, Standardbreds, Tennessee Walking Horses and Paso Finos."],
    ], "Horse gaits: common questions");

    registerPage(
      "gaits/index.html",
      url,
      page({
        url,
        current: "/articles/",
        title: "Horse Gaits Explained: Animated Footfall Lab (Walk, Trot, Canter, Tölt & More) | Horse Breed Atlas",
        description: "Animated horse gaits visualizer with Hildebrand footfall diagrams and hoofbeat audio for walk, trot, canter, gallop, tölt, pace, fox trot and paso fino.",
        ogImage: `/${ogRel}`,
        ogAlt: "Horse gaits and footfall animated biomechanics lab",
        scripts: ["/js/gaits-lab.js"],
        body: `${cr.html}
<header class="page-head">
  <h1>Horse gaits &amp; footfall lab</h1>
  <p class="lede">Watch all 4 natural gaits and 6 famous gaited-breed specialties in slow motion, follow live 4-hoof ground contact on the Hildebrand stride timeline, and toggle optional hoofbeat rhythm audio.</p>
</header>

<div id="gaits-studio"><noscript><p class="card">Enable JavaScript to use the interactive animated horse gaits lab.</p></noscript></div>

<section class="card" style="margin-top:20px;">
  <h2>All 10 horse gaits at a glance</h2>
  <div class="table-scroll"><table class="data-table"><thead><tr><th>Gait</th><th>Beats</th><th>Suspension?</th><th>Typical speed</th><th>Footfall sequence</th></tr></thead><tbody>
    ${GAITS.map((g) => `<tr><td class="breed">${esc(g.en.name)}</td><td>${g.beats}-beat</td><td>${g.suspension ? "Yes" : "No (smooth)"}</td><td>${esc(g.speedKmh)} (${esc(g.speedMph)})</td><td>${esc(g.en.pattern)}</td></tr>`).join("")}
  </tbody></table></div>
  <p class="small muted" style="margin:10px 0 0;">Sources: Hildebrand, M. (1965), <em>Symmetrical gaits of horses</em>, Science (<a href="https://doi.org/10.1126/science.150.3697.701" rel="noopener" target="_blank">DOI: 10.1126/science.150.3697.701</a>) · Andersson et al. (2012), <em>Mutations in DMRT3 affect locomotion in horses</em>, Nature (<a href="https://doi.org/10.1038/nature11399" rel="noopener" target="_blank">DOI: 10.1038/nature11399</a>).</p>
</section>

<p class="inline-links">Explore more: <a href="/anatomy/">Interactive equine anatomy &amp; hoof lab →</a> · <a href="/breeds/icelandic/">Icelandic horse</a> · <a href="/breeds/tennessee-walking-horse/">Tennessee Walking Horse</a> · <a href="/breeds/paso-fino/">Paso Fino</a></p>
${faq.html}
<script>window.GAITS_DATA=${JSON.stringify(gaitsPayload).replace(/</g, "\\u003c")};</script>`,
        ld: [
          cr.ld,
          { "@type": "WebApplication", name: "Animated Horse Gaits & Footfall Lab", url: SITE + url, applicationCategory: "EducationalApplication", operatingSystem: "Any", offers: { "@type": "Offer", price: "0", priceCurrency: "USD" } },
          faq.ld,
        ],
      })
    );
  }
}

// ======================================================================
// 9. Wave 3: Rider Calculators (/calculators/), Breed Lineage Tree (/lineage/) & Editorial Methodology (/about/)
// ======================================================================
function buildWave3Pages() {
  // --- 1. /calculators/ ---
  {
    const url = "/calculators/";
    const cr = crumbs([["/", "Home"], ["/articles/", "Guides"], [url, "Rider calculators"]]);
    const calcPayload = {
      rugSizes: CALCULATORS.RUG_SIZES,
      breeds: BREEDS.map((b) => ({
        id: b.id,
        name: b.name,
        url: b.url,
        draw: b.draw,
        hMin: b.height[0] || b.draw,
        hMax: b.height[1] || b.draw,
        wMin: b.weight ? b.weight[0] : null,
        wMax: b.weight ? b.weight[1] : null,
        withersRatio: IMAGES[b.id] ? IMAGES[b.id][1] : 0.78,
      })),
    };
    const ogRel = "img/og/calculators/horse-calculators.png";
    OG_JOBS.push({
      out: ogRel,
      kind: "site",
      kicker: "",
      title: "Horse Rider Calculators",
      lines: [["Hands ↔ cm · Weight · Blanket sizes", "fact"], ["Horse age & teeth · Rider size match", "fact"]],
      horses: ["shetland-pony", "quarter-horse", "hanoverian", "shire"].map((id, i) => ogHorse(BY_ID[id], COLORS[i], false)),
    });
    const faq = faqBlock([
      ["How accurate is the Carroll & Huntington horse weight formula?", "In Carroll & Huntington's 1988 study (Equine Veterinary Journal), multiplying heart girth squared by body length and dividing by 11,877 (metric) or 330 (imperial) estimated adult horse body weight within roughly ±5% of a livestock scale—far more accurate than visual guessing, though heavy draught and pregnant mares can vary more."],
      ["How do US, UK and European horse blanket sizes differ?", "US (inches) and UK/AU (feet and inches) rugs are measured horizontally from the centre of the chest along the side to the edge of the tail. European (EU) rugs are measured along the topline from the withers to the base of the tail in centimetres."],
      ["What is the 15–20% rider weight guideline?", "Equine biomechanics studies (Powell et al., 2008; Dyson et al., 2020) found that carrying up to 15% of a horse's healthy body weight (rider plus saddle and tack) produced minimal strain, 15–20% required good horse fitness and saddle fit, and loads above 20% were linked to gait asymmetry and behavioural signs of discomfort."],
    ], "Horse calculators: common questions");

    registerPage(
      "calculators/index.html",
      url,
      page({
        url,
        current: "/articles/",
        title: "Horse Calculators: Hands to cm, Weight, Blanket Size, Age & Rider Match | Horse Breed Atlas",
        description: "Five free horse calculators: hands to cm converter, Carroll & Huntington weight estimator, US/UK/EU blanket sizes, horse age & teeth, and rider ratio.",
        ogImage: `/${ogRel}`,
        ogAlt: "Horse rider calculators — hands converter, weight estimator, blanket sizes and rider match",
        scripts: ["/js/calculators.js"],
        body: `${cr.html}
<header class="page-head">
  <h1>Practical horse &amp; rider calculators</h1>
  <p class="lede">Five evidence-based equestrian tools in one place: convert hands to centimetres, estimate horse weight without a scale, convert US/UK/EU blanket sizes, check horse age &amp; dental milestones, and visualise rider-to-horse size ratios.</p>
</header>

<div id="calc-studio"><noscript><p class="card">Enable JavaScript to use the interactive horse calculators.</p></noscript></div>

<section class="card" style="margin-top:18px;">
  <h2>Primary scientific sources &amp; formulas</h2>
  <ul class="link-list">
    ${CALCULATORS.CALC_SOURCES.map((s) => `<li><a href="${esc(s.url)}" rel="noopener" target="_blank">${esc(s.labelEn)}</a></li>`).join("")}
  </ul>
</section>

<p class="inline-links">Explore more: <a href="/">Interactive horse size comparison tool →</a> · <a href="/anatomy/">Equine anatomy &amp; hoof lab</a> · <a href="/lineage/">Horse breed family tree</a></p>
${faq.html}
<script>window.CALC_DATA=${JSON.stringify(calcPayload).replace(/</g, "\\u003c")};</script>`,
        ld: [
          cr.ld,
          { "@type": "WebApplication", name: "Horse & Rider Calculators Suite", url: SITE + url, applicationCategory: "UtilitiesApplication", operatingSystem: "Any", offers: { "@type": "Offer", price: "0", priceCurrency: "USD" } },
          faq.ld,
        ],
      })
    );
  }

  // --- 2. /lineage/ ---
  {
    const url = "/lineage/";
    const cr = crumbs([["/", "Home"], ["/breeds/", "Breeds"], [url, "Breed family tree"]]);
    // Verify all 104 breeds are mapped cleanly
    const mapped = new Set(LINEAGE.LINEAGE_GROUPS.flatMap((g) => g.breeds));
    for (const b of BREEDS) {
      if (!mapped.has(b.id)) throw new Error(`Breed missing from tools/site/lineage.js: ${b.id}`);
    }
    const linPayload = {
      groups: LINEAGE.LINEAGE_GROUPS.map((g) => ({
        id: g.id, color: g.color, name: g.en.name, short: g.en.short, summary: g.en.summary, breeds: g.breeds,
      })),
      parents: LINEAGE.BREED_PARENTS,
      breeds: BREEDS.map((b) => ({
        id: b.id, name: b.name, url: b.url, height: fmt.height(b), origin: b.origin,
      })),
    };
    const ogRel = "img/og/lineage/horse-breed-lineage.png";
    OG_JOBS.push({
      out: ogRel,
      kind: "site",
      kicker: "",
      title: "Horse Breed Family Tree",
      lines: [[`All ${N} breeds across 8 foundation lineages`, "fact"], ["Arabian · Iberian · Thoroughbred · Warmblood · Draught · Pony", "small"]],
      horses: ["arabian", "andalusian", "thoroughbred", "hanoverian", "shire"].map((id, i) => ogHorse(BY_ID[id], COLORS[i], false)),
    });
    const faq = faqBlock([
      ["Do all modern domestic horse breeds share a single origin?", "Ancient DNA research published in Nature (Librado et al., 2021) shows that all modern domestic horse breeds descend from the DOM2 lineage that expanded rapidly from the Pontic-Caspian steppe (near the lower Volga and Don rivers) starting around 2200 BC. Przewalski's horse belongs to a separate sister branch linked to the earlier Botai horses."],
      ["Which horse breeds influenced the most other breeds?", `Among the ${N} breeds in Horse Breed Atlas, the Thoroughbred, Arabian, Andalusian (PRE) and Trakehner appear most frequently as documented foundation parents—shaping modern sport warmbloods, American stock and gaited breeds, and European baroque horses.`],
      ["Is a breed family tree strictly biological or historical?", "Modern horse breeds are closed or semi-closed populations created by human selection and crossbreeding—so their relationships form an interconnected network rather than a strict branching evolutionary tree. Our explorer separates archaeogenetic foundation clusters (Petersen et al., 2013) from documented studbook crosses."],
    ], "Horse breed lineages: common questions");

    registerPage(
      "lineage/index.html",
      url,
      page({
        url,
        current: "/breeds/",
        title: `Horse Breed Family Tree: How All ${N} Breeds Are Related | Horse Breed Atlas`,
        description: `Interactive family tree connecting all ${N} horse breeds across 8 lineages—from Arabian, Iberian and Thoroughbred foundations to warmbloods and ponies.`,
        ogImage: `/${ogRel}`,
        ogAlt: `Horse breed family tree connecting all ${N} breeds across 8 foundation lineages`,
        scripts: ["/js/lineage-tree.js"],
        body: `${cr.html}
<header class="page-head">
  <h1>Horse breed family tree &amp; lineage explorer</h1>
  <p class="lede">Trace how all ${N} horse and pony breeds descend from the Pontic-Caspian steppe (DOM2, ~2200 BC) across 8 foundation clusters—and click any breed to inspect its documented parent breeds and descendants.</p>
</header>

<div id="lineage-studio"><noscript><p class="card">Enable JavaScript to use the interactive breed family tree explorer.</p></noscript></div>

<section class="card" style="margin-top:18px;">
  <h2>Genetic &amp; studbook references</h2>
  <ul class="link-list">
    ${LINEAGE.LINEAGE_SOURCES.map((s) => `<li><a href="${esc(s.url)}" rel="noopener" target="_blank">${esc(s.labelEn)}</a></li>`).join("")}
  </ul>
</section>

<p class="inline-links">Read the full backstory: <a href="/articles/history-of-the-horse/">Where horses come from and how they were tamed →</a> · <a href="/origins/">World Horse Breed Atlas</a> · <a href="/wild-horses/przewalskis-horse/">Przewalski's horse</a></p>
${faq.html}
<script>window.LINEAGE_DATA=${JSON.stringify(linPayload).replace(/</g, "\\u003c")};</script>`,
        ld: [
          cr.ld,
          { "@type": "WebApplication", name: "Horse Breed Family Tree Explorer", url: SITE + url, applicationCategory: "EducationalApplication", operatingSystem: "Any", offers: { "@type": "Offer", price: "0", priceCurrency: "USD" } },
          faq.ld,
        ],
      })
    );
  }

  // --- 3. /about/ ---
  {
    const url = "/about/";
    const cr = crumbs([["/", "Home"], [url, "Editorial methodology"]]);
    const primaryCount = BREEDS.filter((b) => (b.sources || []).some((s) => s[1] && !s[1].includes("wikipedia.org"))).length;
    const wikiOnlyCount = N - primaryCount;
    const weightCount = BREEDS.filter((b) => b.weight).length;
    const photoCount = BREEDS.filter((b) => b.photo).length;

    registerPage(
      "about/index.html",
      url,
      page({
        url,
        current: "",
        title: "Editorial Standards, Methodology & Sources | Horse Breed Atlas",
        description: "How Horse Breed Atlas verifies breed measurements, genetics and biomechanics using studbooks, peer-reviewed DOIs, transparent source tiers and corrections.",
        body: `${cr.html}
<header class="page-head">
  <h1>Editorial standards &amp; data methodology</h1>
  <p class="lede">Horse Breed Atlas is an independent visual equine reference by MILIVON. Every number, coat-genetics rule, gait sequence and historical claim is tied to a recorded source—and where reliable figures do not exist, we say so plainly instead of guessing.</p>
</header>

<section class="facts" aria-label="Live dataset transparency">
  <div class="fact"><span class="fact-k">Documented breeds</span><span class="fact-v">${N} breeds + 1 wild horse</span><span class="fact-sub">100% with recorded citations</span></div>
  <div class="fact"><span class="fact-k">Primary studbook / registry links</span><span class="fact-v">${primaryCount} of ${N} breeds (${Math.round((primaryCount / N) * 100)}%)</span><span class="fact-sub">${wikiOnlyCount} currently cross-referenced via Wikipedia</span></div>
  <div class="fact"><span class="fact-k">Verified breed weights</span><span class="fact-v">${weightCount} of ${N} breeds</span><span class="fact-sub">${N - weightCount} intentionally left blank where unsourced</span></div>
  <div class="fact"><span class="fact-k">Licensed breed photographs</span><span class="fact-v">${photoCount} Wikimedia Commons photos</span><span class="fact-sub">Full attribution in Photo Credits</span></div>
</section>

<article class="card prose prose-wide">
  <h2>Our 3-tier source hierarchy</h2>
  <p>We prioritise primary scientific and breed-authority sources over secondary summaries, and we disclose every source right on the page where a figure appears:</p>
  <div class="tier-grid">
    <div class="tier-card">
      <span class="anat-badge" style="background:#15803d;">Tier 1 · Primary authority</span>
      <h3>Studbooks, registries &amp; peer-reviewed DOIs</h3>
      <p>Official breed societies (e.g. Shire Horse Society, AQHA, ANCCE, FEIF, KWPN, APSL, SWB), international equestrian bodies (FEI, USEF, FN), university genetics labs (UC Davis VGL), government wildlife agencies (BLM, NPS, Parks Canada) and peer-reviewed journals (<em>Nature</em>, <em>Science</em>, <em>PLoS ONE</em>, <em>Equine Veterinary Journal</em>).</p>
    </div>
    <div class="tier-card">
      <span class="anat-badge" style="background:#2f6db5;">Tier 2 · Academic &amp; extension</span>
      <h3>University extension &amp; reference databases</h3>
      <p>Published equine extension tables (Equi-Analytical typical body weights, Extension Horses, Oklahoma State Breeds of Livestock), UN FAO DAD-IS livestock records, and standard equine reference encyclopedias.</p>
    </div>
    <div class="tier-card">
      <span class="anat-badge" style="background:#9e6717;">Tier 3 · Cross-checked secondary</span>
      <h3>Multi-language Wikipedia (flagged &amp; actively upgraded)</h3>
      <p>Used for rarer regional breeds where official English/German studbook PDFs are not publicly online. Whenever sources disagree on a height or weight range, we note the discrepancy explicitly, and we continuously upgrade breeds to Tier 1 studbooks.</p>
    </div>
  </div>

  <h2>How our scale drawings work</h2>
  <ul>
    <li><strong>Measured at the withers:</strong> Every horse silhouette is calibrated to its exact pixel withers coordinate (the bony ridge between the shoulder blades), matching how horses are measured worldwide in centimetres and hands (1 hand = 4 inches = 10.16 cm).</li>
    <li><strong>Consistent ground line:</strong> In both the interactive comparison tool and static comparison charts, every horse and human silhouette shares one ground plane and uniform cm-per-pixel scale.</li>
    <li><strong>AI-generated illustrations disclosed:</strong> Our side-profile scale silhouettes and 18 coat-colour diagrams are custom AI-generated and/or colour-derived studio illustrations created for visual clarity and consistent pose. Real breed photographs come from Wikimedia Commons under free licences (<a href="/photo-credits/">Photo credits</a>).</li>
  </ul>

  <h2>Non-veterinary &amp; safety policy</h2>
  <p>Horse Breed Atlas is an educational reference resource. Our coat-genetics alerts (such as Lethal White Overo, MCOA and CSNB), weight estimator, rider-to-horse ratio check and dental aging guide summarise published veterinary research for general learning only. They are <strong>never</strong> a substitute for a qualified equine veterinarian, certified saddle fitter, farrier or breeding laboratory DNA test.</p>

  <h2>Submit a correction or primary studbook</h2>
  <p>Spot an outdated studbook standard, a broken citation or a breed whose official registry we should add? Email <a href="mailto:support@milivon.com">support@milivon.com</a> with the breed name and a link to the official breed society or published paper. Verified corrections are updated across both the English and German editions.</p>
</article>`,
        ld: [cr.ld, { "@type": "AboutPage", name: "Editorial Standards & Data Methodology", url: SITE + url }],
      })
    );
  }
}

// ======================================================================
// 10. Wave 4: Conservation Watchlist (/conservation/), Equids (/equids/), Embed & Posters (/embed/, /widget/)
// ======================================================================
function buildWave4Pages() {
  // --- 1. /conservation/ ---
  {
    const url = "/conservation/";
    const cr = crumbs([["/", "Home"], ["/breeds/", "Breeds"], [url, "Endangered breeds"]]);
    const list = CONSERVATION.CONSERVATION_LIST;
    const tiers = CONSERVATION.CONSERVATION_TIERS;
    const tierById = Object.fromEntries(tiers.map((t) => [t.id, t]));
    const ogRel = "img/og/conservation/endangered-horse-breeds.png";
    OG_JOBS.push({
      out: ogRel,
      kind: "site",
      kicker: "",
      title: "Endangered Horse Breeds",
      lines: [[`${list.length} rare heritage breeds monitored`, "fact"], ["RBST Watchlist · Livestock Conservancy · GEH Red List", "small"]],
      horses: ["suffolk-punch", "cleveland-bay", "exmoor-pony", "caspian"].map((id, i) => ogHorse(BY_ID[id], COLORS[i], false)),
    });
    const faq = faqBlock([
      ["Why are heavy draught horses like the Suffolk Punch and Shire endangered?", "Before tractors replaced horses on farms in the mid-20th century, hundreds of thousands of heavy draught horses worked across Britain, Europe and North America. Rapid post-WWII agricultural mechanisation collapsed demand within a single generation, shrinking breeding pools to a few hundred mares in breeds like the Suffolk Punch and American Cream Draft."],
      ["How do RBST, The Livestock Conservancy and GEH decide which breeds are endangered?", "Conservation charities track annual foal registrations, the number of active breeding females (dams) and stallions, and the effective population size (genetic diversity / inbreeding rate). A breed can look famous in parades or advertisements—like the Clydesdale or Shire—yet still have dangerously few active breeding mares."],
      ["Can rare horse breeds recover?", "Yes. Targeted breed society grants, conservation grazing projects (such as Exmoor and Konik herds managing wetlands and heathland) and dedicated amateur breeders have helped breeds like the Dartmoor, Fell Pony and Belgian Draught stabilize or graduate off priority lists."],
    ], "Endangered horse breeds: common questions");

    const cardsHtml = list.map((c) => {
      const b = BY_ID[c.id];
      const t = tierById[c.tier];
      return `<article class="cons-card card" data-tier="${c.tier}">
        <div class="cons-head">
          <img src="/img/horses/thumb/${b.id}.webp" alt="${esc(b.name)}" width="76" height="54" loading="lazy">
          <div>
            <span class="anat-badge" style="background:${t.color};">${esc(t.en)}</span>
            <h3><a href="${b.url}">${esc(b.name)}</a></h3>
            <p class="muted small" style="margin:0;">${esc(fmt.height(b))} · ${esc(b.origin)}</p>
          </div>
        </div>
        <p class="small" style="margin:8px 0 6px;font-weight:650;color:var(--ink-2);">${esc(c.authority)}</p>
        <p class="small muted" style="margin:0;">${esc(c.en)}</p>
      </article>`;
    }).join("");

    registerPage(
      "conservation/index.html",
      url,
      page({
        url,
        current: "/breeds/",
        title: "Endangered & Rare Heritage Horse Breeds Watchlist (RBST, TLC, GEH) | Horse Breed Atlas",
        description: "Rare and endangered heritage horse breeds tracked by RBST, The Livestock Conservancy and GEH—including Suffolk Punch, Shire, Caspian, Exmoor and Dülmen.",
        ogImage: `/${ogRel}`,
        ogAlt: "Rare and endangered heritage horse breeds watchlist",
        body: `${cr.html}
<header class="page-head">
  <h1>Endangered &amp; rare heritage horse breeds</h1>
  <p class="lede">Mechanised farming and modern sport-horse specialisation pushed dozens of historic farm, carriage and moorland breeds to the brink. Here are ${list.length} heritage breeds in our atlas actively monitored by RBST (UK), The Livestock Conservancy (US) and GEH (Germany).</p>
</header>

<section class="card">
  <div class="atlas-toolbar" style="margin-bottom:0;">
    <div class="atlas-ctl-group">
      <span class="control-label">Filter by conservation urgency</span>
      <div class="presets" id="cons-filters">
        <button type="button" data-tf="all" aria-pressed="true">All (${list.length})</button>
        ${tiers.map((t) => `<button type="button" data-tf="${t.id}" aria-pressed="false">${esc(t.en)} (${list.filter((x) => x.tier === t.id).length})</button>`).join("")}
      </div>
    </div>
  </div>
</section>

<div class="cons-grid" id="cons-grid">${cardsHtml}</div>

<section class="card" style="margin-top:18px;">
  <h2>Official conservation watchlists &amp; sources</h2>
  <ul class="link-list">
    ${CONSERVATION.CONSERVATION_SOURCES.map((s) => `<li><a href="${esc(s.url)}" rel="noopener" target="_blank">${esc(s.labelEn)}</a></li>`).join("")}
  </ul>
</section>

<p class="inline-links">Explore more: <a href="/wild-horses/przewalskis-horse/">Przewalski's horse (saved from zoo extinction) →</a> · <a href="/lineage/">Horse breed family tree</a> · <a href="/origins/">World Horse Breed Atlas</a></p>
${faq.html}
<script>(function(){var b=document.querySelectorAll('#cons-filters button'),c=document.querySelectorAll('#cons-grid .cons-card');b.forEach(function(btn){btn.addEventListener('click',function(){var f=btn.dataset.tf;b.forEach(function(x){x.setAttribute('aria-pressed',String(x===btn));});c.forEach(function(card){card.hidden=f!=='all'&&card.dataset.tier!==f;});});});})();</script>`,
        ld: [cr.ld, faq.ld],
      })
    );
  }

  // --- 2. /equids/ ---
  {
    const url = "/equids/";
    const cr = crumbs([["/", "Home"], ["/articles/", "Guides"], [url, "Equid relatives & extinct horses"]]);
    const ogRel = "img/og/equids/horse-relatives-equids.png";
    OG_JOBS.push({
      out: ogRel,
      kind: "site",
      kicker: "",
      title: "Horses, Donkeys, Mules & Zebras",
      lines: [["The Equidae family: heights & chromosomes (2n=32–66)", "fact"], ["Plus extinct equids: Tarpan, Quagga & Ice Age horses", "small"]],
      horses: [
        ogHorse({ id: WILD[0].id, name: WILD[0].name, draw: WILD[0].draw }, COLORS[0], false),
        ...["mongolian", "arabian", "shire"].map((id, i) => ogHorse(BY_ID[id], COLORS[i + 1], false)),
      ],
    });
    const faq = faqBlock([
      ["What is the difference between a mule and a hinny?", "A mule is the offspring of a male donkey (jack) and a female horse (mare); a hinny is the reverse cross between a male horse (stallion) and a female donkey (jenny). Mules are more common and typically larger because a horse mare carries a larger foal."],
      ["Why are mules almost always sterile?", "Domestic horses have 64 chromosomes (32 pairs) and domestic donkeys have 62 chromosomes (31 pairs). Their hybrid offspring—mules and hinnies—inherit 63 chromosomes. Because an odd number of structurally mismatched chromosomes cannot pair evenly during meiosis, viable sperm or eggs almost never form."],
      ["How many chromosomes do zebras have compared to horses?", "Equids show extraordinary chromosomal variation across the same genus (Equus): Mountain Zebras have 32 chromosomes, Plains Zebras have 44, Grévy's Zebras have 46, Asiatic Wild Asses have 52–56, Donkeys have 62, Domestic Horses have 64, and Przewalski's Horses have 66."],
    ], "Equids, mules and zebras: common questions");

    registerPage(
      "equids/index.html",
      url,
      page({
        url,
        current: "/articles/",
        title: "Donkeys, Mules, Zebras & Extinct Equids: The Horse Family Explained | Horse Breed Atlas",
        description: "Compare horses with donkeys, mules, hinnies, zebras, wild asses and extinct equids (Tarpan, Quagga) by shoulder height, chromosomes (2n=32–66) and IUCN.",
        ogImage: `/${ogRel}`,
        ogAlt: "Equid relatives — horses, donkeys, mules, zebras and extinct equids compared",
        body: `${cr.html}
<header class="page-head">
  <h1>Donkeys, mules, zebras &amp; extinct equids</h1>
  <p class="lede">Every domestic horse belongs to a compact biological family—<strong>Equidae</strong> (genus <em>Equus</em>)—shared with donkeys, wild asses, three zebra species and Przewalski's horse. Compare their shoulder heights, chromosome counts (from 32 to 66) and extinct cousins.</p>
</header>

${EQUIDS.renderEquidScaleChart("en")}

<section class="card">
  <h2>All living equids &amp; hybrids at a glance</h2>
  <div class="table-scroll"><table class="data-table">
    <thead><tr><th>Species / Hybrid</th><th>Scientific name</th><th>Chromosomes (2n)</th><th>Height range</th><th>IUCN status</th></tr></thead>
    <tbody>
      ${EQUIDS.EQUID_SPECIES.map((e) => `<tr><td class="breed">${e.linkEn ? `<a href="${e.linkEn}">${esc(e.en.name)}</a>` : esc(e.en.name)}</td><td><em>${esc(e.latin)}</em></td><td><strong>${esc(e.chrom)}</strong></td><td>${esc(e.hRange)}</td><td>${esc(e.iucnEn)}</td></tr>`).join("")}
    </tbody>
  </table></div>
</section>

<h2 class="sec-h">Living species &amp; hybrids</h2>
<div class="equid-grid">
  ${EQUIDS.EQUID_SPECIES.map((e) => `<article class="equid-card card">
    <div class="colour-card-top">
      <h3 style="margin:0;font-family:var(--font-display);font-size:19px;">${e.linkEn ? `<a href="${e.linkEn}">${esc(e.en.name)}</a>` : esc(e.en.name)}</h3>
      <span class="geno-pill">2n = ${esc(e.chrom)}</span>
    </div>
    <p class="small muted" style="margin:2px 0 8px;"><em>${esc(e.latin)}</em> · ${esc(e.hRange)} · ${esc(e.iucnEn)}</p>
    <p class="small" style="margin:0 0 6px;font-weight:650;">${esc(e.en.role)}</p>
    <p class="small muted" style="margin:0;">${esc(e.en.note)}</p>
  </article>`).join("")}
</div>

<h2 class="sec-h">Famous extinct equids</h2>
<div class="equid-grid">
  ${EQUIDS.EXTINCT_EQUIDS.map((x) => `<article class="equid-card card">
    <h3 style="margin:0 0 3px;font-family:var(--font-display);font-size:19px;">${esc(x.en.name)}</h3>
    <p class="small muted" style="margin:0 0 8px;"><em>${esc(x.latin)}</em> · ${esc(x.whenEn)}</p>
    <p class="small muted" style="margin:0;">${esc(x.en.text)}</p>
  </article>`).join("")}
</div>

<section class="card" style="margin-top:18px;">
  <h2>Primary scientific sources</h2>
  <ul class="link-list">
    ${EQUIDS.EQUID_SOURCES.map((s) => `<li><a href="${esc(s.url)}" rel="noopener" target="_blank">${esc(s.labelEn)}</a></li>`).join("")}
  </ul>
</section>

<p class="inline-links">Explore more: <a href="/wild-horses/przewalskis-horse/">Przewalski's horse →</a> · <a href="/articles/history-of-the-horse/">History &amp; evolution of the horse</a> · <a href="/lineage/">Horse breed family tree</a></p>
${faq.html}`,
        ld: [cr.ld, faq.ld],
      })
    );
  }

  // --- 3. /embed/ (Widget Builder + Printable Posters Hub) ---
  {
    const url = "/embed/";
    const cr = crumbs([["/", "Home"], ["/articles/", "Guides"], [url, "Embed & print posters"]]);
    const embedPayload = {
      breeds: [...BREEDS].sort((a, b) => a.name.localeCompare(b.name)).map((b) => ({ id: b.id, name: b.name, draw: b.draw })),
    };
    const posters = [
      { title: "Parts of a horse (32-point anatomy + hoof)", url: "/anatomy/", desc: "Clean barn-aisle & Pony Club study sheet with numbered exterior landmarks and internal hoof cross-section." },
      { title: "Horse hands (hh) to cm conversion chart", url: "/articles/horse-hands-to-cm-chart/", desc: "Complete quick-reference wall chart from 8.0 hh (81 cm) to 20.0 hh (203 cm) with the 14.2 hh pony cutoff." },
      { title: "Horse face & leg markings chart (14 diagrams)", url: "/colours/markings/", desc: "Star, stripe, blaze, snip, bald face, coronet, pastern, sock and stocking identification sheet." },
      { title: "18 illustrated horse coat colours & genotypes", url: "/colours/", desc: "Visual coat reference grouped by genetic family with DNA locus badges (MC1R, ASIP, Cream, Dun, Silver, Grey)." },
      { title: `Horse breed family tree (${N} breeds)`, url: "/lineage/", desc: "Visual overview of all 8 equine foundation lineages descending from DOM2 domestication." },
    ];

    registerPage(
      "embed/index.html",
      url,
      page({
        url,
        current: "/articles/",
        title: "Embed Horse Size Comparison Widget & Printable Barn Posters | Horse Breed Atlas",
        description: "Embed a free to-scale horse breed size comparison widget on your website or print free barn and classroom study posters for horse anatomy and markings.",
        scripts: ["/js/embed-builder.js"],
        body: `${cr.html}
<header class="page-head">
  <h1>Embeddable size widget &amp; printable study posters</h1>
  <p class="lede">Add a live to-scale horse breed size chart to your equestrian blog, breed club site or lesson page—or print clean, ad-free study handouts for your tack room, Pony Club or classroom.</p>
</header>

<div id="embed-builder"><noscript><p class="card">Enable JavaScript to configure and copy the interactive embed widget.</p></noscript></div>

<section class="card" style="margin-top:18px;">
  <h2>Printable barn &amp; classroom study sheets (A4 / US Letter)</h2>
  <p class="muted small" style="margin-top:-4px;">Every guide below includes a dedicated print stylesheet that removes navigation bars, footers and controls—just open any sheet and press <strong>Ctrl+P / ⌘P</strong> (or save as PDF).</p>
  <div class="poster-grid">
    ${posters.map((p) => `<a class="poster-card" href="${p.url}"><strong>${esc(p.title)}</strong><span>${esc(p.desc)}</span><span class="poster-cta">Open printable sheet →</span></a>`).join("")}
  </div>
</section>

<script>window.EMBED_DATA=${JSON.stringify(embedPayload).replace(/</g, "\\u003c")};</script>`,
        ld: [cr.ld],
      })
    );
  }

  // --- 4. /widget/ (Standalone chrome-free embeddable iframe target, noindex) ---
  {
    const widgetHtml = `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <meta name="robots" content="noindex, follow" />
  <title>Horse Breed Size Comparison Widget · Horse Breed Atlas</title>
  <style>
    * { box-sizing: border-box; }
    body { margin: 0; font-family: system-ui, -apple-system, "Segoe UI", sans-serif; background: #fffdf9; color: #1f1a15; }
    .hba-w-box { padding: 8px 10px 6px; }
    .hba-w-foot { display: flex; flex-wrap: wrap; justify-content: space-between; align-items: center; gap: 6px; margin-top: 6px; padding-top: 6px; border-top: 1px solid #e4dbc9; font-size: 11.5px; color: #5c5349; }
    .hba-w-foot a { color: #a7421d; font-weight: 700; text-decoration: none; }
    .hba-w-foot a:hover { text-decoration: underline; }
  </style>
</head>
<body>
  <div id="hba-widget"></div>
  <script src="/js/breeds.js"></script>
  <script src="/js/horse-images.js"></script>
  <script src="/js/i18n-de.js"></script>
  <script src="/js/embed-builder.js"></script>
</body>
</html>`;
    registerPage("widget/index.html", "/widget/", widgetHtml, { noindex: true });
  }
}

// ======================================================================
// 11. Wave 5: Interactive Breed Finder (/finder/) & Equine Genetic Health Panels (/genetics-health/)
// ======================================================================
const GAITED_IDS = new Set(GAITS.filter((g) => g.group === "gaited").flatMap((g) => g.breeds));
const ISO_CONTINENT = {
  GB: "Europe", IE: "Europe", DE: "Europe", FR: "Europe", NL: "Europe", BE: "Europe", ES: "Europe", PT: "Europe",
  AT: "Europe", CH: "Europe", IT: "Europe", PL: "Europe", SE: "Europe", NO: "Europe", DK: "Europe", IS: "Europe",
  CZ: "Europe", SI: "Europe", HU: "Europe", RU: "Europe",
  US: "North America", CA: "North America", MX: "North America",
  AR: "South America", BR: "South America", PE: "South America",
  AU: "Oceania",
  TM: "Asia", MN: "Asia", IR: "Asia", IN: "Asia",
};
function breedDisciplineTags(b) {
  const tags = new Set();
  const u = (b.uses || "").toLowerCase();
  if (b.group === "Warmblood" || /dressage|jumping|eventing|sport|classical|school/.test(u)) tags.add("sport");
  if (/western|ranch|cattle|stock|rodeo|reining|rodeo|cow/.test(u)) tags.add("western");
  if (/trail|endurance|trekking|pleasure|leisure|riding|all-round/.test(u)) tags.add("trail");
  if (GAITED_IDS.has(b.id) || /gaited|tölt|paso|marcha|rack|fox trot/.test(u)) tags.add("gaited");
  if (/driv|harness|carriage|coach|trot/.test(u)) tags.add("driving");
  if (b.group === "Draught" || /draught|draft|farm|forestry|logging|pull|heavy/.test(u)) tags.add("draught");
  if (b.group === "Ponies & miniature" || /children|family|youth|pony club/.test(u)) tags.add("pony");
  return [...tags];
}
function breedContinent(b) {
  const iso = b.country;
  if (iso && ISO_CONTINENT[iso]) return ISO_CONTINENT[iso];
  const o = (b.origin || "").toLowerCase();
  if (/america|caribbean|puerto|colombia|united states/.test(o)) return "North America";
  if (/south america|argentin|uruguay|brazil/.test(o)) return "South America";
  if (/middle east|arabia|asia|steppe|iran/.test(o)) return "Asia";
  if (/maghreb|africa|morocco/.test(o)) return "Africa";
  return "Europe";
}

function buildWave5Pages() {
  // --- 1. /finder/ ---
  {
    const url = "/finder/";
    const cr = crumbs([["/", "Home"], ["/breeds/", "Breeds"], [url, "Breed finder"]]);
    const colourMap = {};
    for (const c of COLOURS) {
      const ids = new Set([...breedsIn(c, BREEDS).map((x) => x.id), ...mayAlso(c, BREEDS).map((x) => x.id)]);
      for (const id of ids) {
        if (!colourMap[id]) colourMap[id] = [];
        colourMap[id].push(c.id);
      }
    }
    const payload = {
      colours: COLOURS.map((c) => ({ id: c.id, name: c.name })),
      breeds: BREEDS.map((b) => ({
        id: b.id,
        name: b.name,
        url: b.url,
        draw: b.draw,
        height: fmt.height(b),
        weight: fmt.weightShort(b),
        origin: b.origin,
        continent: breedContinent(b),
        tags: breedDisciplineTags(b),
        gaited: GAITED_IDS.has(b.id),
        colours: colourMap[b.id] || [],
        rareTier: CONSERVATION.CONSERVATION_BY_ID[b.id] ? CONSERVATION.CONSERVATION_BY_ID[b.id].tier : null,
        primary: (b.sources || []).some((s) => s[1] && !s[1].includes("wikipedia.org")),
      })),
    };
    const ogRel = "img/og/finder/horse-breed-finder.png";
    OG_JOBS.push({
      out: ogRel,
      kind: "site",
      kicker: "",
      title: "Horse Breed Finder",
      lines: [[`Filter all ${N} breeds by height, gait & discipline`, "fact"], ["Coat colour · Continent · Conservation status", "small"]],
      horses: ["welsh-pony", "icelandic", "quarter-horse", "hanoverian"].map((id, i) => ogHorse(BY_ID[id], COLORS[i], false)),
    });
    const faq = faqBlock([
      ["How does the horse breed finder match breeds?", `Every filter pulls directly from our verified ${N}-breed dataset: recorded withers heights, documented uses, DMRT3 gaited-breed classifications, coat-colour genetics, country of origin and RBST/TLC/GEH conservation listings.`],
      ["Can I compare my matching breeds side by side?", "Yes—whenever two or more breeds match your filters, click 'Compare top matches to scale' to open them immediately inside our interactive height comparison tool next to a human silhouette."],
    ], "Horse breed finder: common questions");

    registerPage(
      "finder/index.html",
      url,
      page({
        url,
        current: "/breeds/",
        title: `Interactive Horse Breed Finder: Filter All ${N} Breeds by Size, Gait & Style | Horse Breed Atlas`,
        description: `Filter all ${N} horse and pony breeds by height, discipline, smooth 4-beat gaits, coat colour, continent and rarity—then compare top matches to scale.`,
        ogImage: `/${ogRel}`,
        ogAlt: `Interactive horse breed finder across ${N} breeds`,
        scripts: ["/js/breed-finder.js"],
        body: `${cr.html}
<header class="page-head">
  <h1>Interactive horse breed finder</h1>
  <p class="lede">Narrow down all ${N} horse and pony breeds by withers height, riding purpose, smooth 4-beat gaits, coat colour, continent of origin or rare-breed conservation status—then compare your shortlist to scale.</p>
</header>

<div id="finder-studio"><noscript><p class="card">Enable JavaScript to use the interactive horse breed finder, or <a href="/breeds/">browse all ${N} breeds A–Z</a>.</p></noscript></div>

<p class="inline-links" style="margin-top:20px;">Helpful tools: <a href="/calculators/#tab=rider">Rider-to-horse size &amp; weight match →</a> · <a href="/gaits/">Animated horse gaits lab</a> · <a href="/lineage/">Breed family tree</a></p>
${faq.html}
<script>window.FINDER_DATA=${JSON.stringify(payload).replace(/</g, "\\u003c")};</script>`,
        ld: [
          cr.ld,
          { "@type": "WebApplication", name: "Interactive Horse Breed Finder", url: SITE + url, applicationCategory: "UtilitiesApplication", operatingSystem: "Any", offers: { "@type": "Offer", price: "0", priceCurrency: "USD" } },
          faq.ld,
        ],
      })
    );
  }

  // --- 2. /genetics-health/ ---
  {
    const url = "/genetics-health/";
    const cr = crumbs([["/", "Home"], ["/articles/", "Guides"], [url, "Equine genetic health panels"]]);
    const groups = GENETICS_HEALTH.PANEL_GROUPS;
    const conds = GENETICS_HEALTH.GENETIC_CONDITIONS;
    const gById = Object.fromEntries(groups.map((g) => [g.id, g]));
    const ogRel = "img/og/genetics/equine-genetic-panels.png";
    OG_JOBS.push({
      out: ogRel,
      kind: "site",
      kicker: "",
      title: "Equine Genetic Health Panels",
      lines: [["Stock Horse 6-Panel · Warmblood WFFS · Arabian CA/SCID", "fact"], ["Friesian Panel · Coat-linked OLWS, MCOA & CSNB", "small"]],
      horses: ["quarter-horse", "hanoverian", "arabian", "friesian"].map((id, i) => ogHorse(BY_ID[id], COLORS[i], false)),
    });
    const faq = faqBlock([
      ["What is included in the Quarter Horse 6-panel genetic test?", "The current UC Davis VGL and AQHA 6-panel screens for HYPP (SCN4A), PSSM1 (GYS1), GBED (GBE1), HERDA (PPIB), MH (RYR1) and MYHM/IMM (MYH1). Many breeders also add Frame Overo / OLWS (EDNRB) for spotted stock horses."],
      ["Can a healthy carrier of a recessive gene like WFFS or GBED still be bred safely?", "For strictly recessive disorders (such as WFFS, GBED, HERDA, CA, SCID and Friesian Dwarfism), a heterozygous carrier (N/Mutation) is clinically healthy. Mating a carrier exclusively to an N/N (tested clear) partner produces zero affected foals, while preserving valuable genetic diversity across the breed."],
      ["Does this guide replace veterinary genetic counselling?", "No. Horse Breed Atlas summarises published equine genetics literature and UC Davis VGL test descriptions for general education only. Always order accredited lab DNA tests and consult an equine veterinarian before making breeding or clinical decisions."],
    ], "Equine genetic panels: common questions");

    registerPage(
      "genetics-health/index.html",
      url,
      page({
        url,
        current: "/articles/",
        title: "Equine Genetic Health Panels: 6-Panel (HYPP, PSSM1, GBED, HERDA, MH, MYHM), WFFS & More | Horse Breed Atlas",
        description: "Guide to equine genetic health panels: Stock Horse 6-panel (HYPP, PSSM1, GBED, HERDA, MH, MYHM), Warmblood WFFS, Arabian CA/SCID, Friesian & coat genes.",
        ogImage: `/${ogRel}`,
        ogAlt: "Equine genetic health panels guide — 6-panel, WFFS, CA, SCID and coat-linked traits",
        body: `${cr.html}
<header class="page-head">
  <h1>Equine genetic health &amp; DNA panels</h1>
  <p class="lede">A clear, research-backed guide to the 12 major testable hereditary conditions screened by breed registries and university laboratories (such as UC Davis VGL)—from the Stock Horse 6-panel and Warmblood WFFS to coat-linked Lethal White Overo.</p>
</header>

<aside class="alert-warn"><strong>Educational reference only:</strong> Summaries below reflect published equine genetics research and laboratory test definitions. Always use accredited DNA testing (e.g. UC Davis VGL, Animal Genetics, Generatio) and consult an equine veterinarian before making breeding or care decisions.</aside>

<section class="card">
  <div class="atlas-toolbar" style="margin-bottom:0;">
    <div class="atlas-ctl-group">
      <span class="control-label">Filter by breed panel</span>
      <div class="presets" id="gen-filters">
        <button type="button" data-gf="all" aria-pressed="true">All panels (${conds.length})</button>
        ${groups.map((g) => `<button type="button" data-gf="${g.id}" aria-pressed="false">${esc(g.en)} (${conds.filter((c) => c.group === g.id).length})</button>`).join("")}
      </div>
    </div>
  </div>
</section>

<div class="gen-grid" id="gen-grid">
  ${conds.map((c) => {
    const g = gById[c.group];
    const links = c.breeds.filter((id) => BY_ID[id]).map((id) => `<a href="${BY_ID[id].url}">${esc(BY_ID[id].name)}</a>`).join(" · ");
    return `<article class="gen-card card" data-group="${c.group}">
      <div class="colour-card-top">
        <span class="anat-badge" style="background:${g.color};">${esc(c.code)}</span>
        <span class="geno-pill">${esc(c.gene)}</span>
      </div>
      <h2 style="margin:8px 0 4px;font-size:19px;">${esc(c.en.name)}</h2>
      <p class="small" style="margin:0 0 8px;font-weight:650;color:var(--ink-2);">${esc(c.modeEn)}</p>
      <p class="small muted" style="margin:0 0 8px;">${esc(c.en.summary)}</p>
      <p class="small" style="margin:0 0 10px;line-height:1.45;"><strong>Breeding note:</strong> ${esc(c.en.breeding)}</p>
      <p class="small muted" style="margin:0;border-top:1px solid var(--line);padding-top:8px;"><strong>Key breeds:</strong> ${links}</p>
    </article>`;
  }).join("")}
</div>

<section class="card" style="margin-top:18px;">
  <h2>Understanding DNA test genotypes</h2>
  <div class="table-scroll"><table class="data-table">
    <thead><tr><th>Lab code</th><th>Meaning</th><th>Recessive disorder (e.g. WFFS, GBED, HERDA)</th><th>Dominant disorder (e.g. HYPP, PSSM1, MH)</th></tr></thead>
    <tbody>
      <tr><td><strong>N/N</strong></td><td>Clear (homozygous normal)</td><td>Healthy; cannot pass the mutation to foals</td><td>Clear; cannot pass the mutation to foals</td></tr>
      <tr><td><strong>N/Mutation</strong></td><td>Carrier / Heterozygous</td><td>Clinically healthy; 50% chance to pass allele — breed only to N/N</td><td>May express symptoms; 50% chance to pass allele</td></tr>
      <tr><td><strong>Mut/Mut</strong></td><td>Homozygous affected</td><td>Affected (often fatal in WFFS, GBED, SCID, OLWS)</td><td>Affected (often severe); 100% pass rate to foals</td></tr>
    </tbody>
  </table></div>
</section>

<section class="card" style="margin-top:16px;">
  <h2>Primary genetics laboratories &amp; peer-reviewed sources</h2>
  <ul class="link-list">
    ${GENETICS_HEALTH.GENETICS_HEALTH_SOURCES.map((s) => `<li><a href="${esc(s.url)}" rel="noopener" target="_blank">${esc(s.labelEn)}</a></li>`).join("")}
  </ul>
</section>

<p class="inline-links">Try our interactive genetics tool: <a href="/colours/calculator/">Foal coat colour &amp; OLWS/MCOA/CSNB predictor →</a> · <a href="/colours/">18 illustrated horse coat colours</a> · <a href="/about/">Editorial methodology</a></p>
${faq.html}
<script>(function(){var b=document.querySelectorAll('#gen-filters button'),c=document.querySelectorAll('#gen-grid .gen-card');b.forEach(function(btn){btn.addEventListener('click',function(){var f=btn.dataset.gf;b.forEach(function(x){x.setAttribute('aria-pressed',String(x===btn));});c.forEach(function(card){card.hidden=f!=='all'&&card.dataset.group!==f;});});});})();</script>`,
        ld: [cr.ld, faq.ld],
      })
    );
  }

  // --- 3. /tack/ (Wave 6: Interactive Tack, Saddle & Bridle Lab + Quiz) ---
  {
    const url = "/tack/";
    const cr = crumbs([["/", "Home"], ["/articles/", "Guides"], [url, "Saddle & bridle parts"]]);
    const tackPayload = {
      sets: TACK.TACK_SETS.map((s) => ({
        id: s.id,
        name: s.en.name,
        short: s.en.short,
        color: s.id === "english" ? "#a7421d" : s.id === "western" ? "#8c5222" : "#2f6db5",
        svg: TACK.renderTackSvg(s.id, "en"),
        points: s.points.map((p) => ({ id: p.id, n: p.n, name: p.en.name, role: p.en.role, note: p.en.note })),
      })),
    };
    const ogRel = "img/og/tack/horse-saddle-bridle.png";
    OG_JOBS.push({
      out: ogRel,
      kind: "site",
      kicker: "",
      title: "Parts of a Saddle & Bridle",
      lines: [["English saddle · Western saddle · Snaffle bridle", "fact"], ["31 clickable parts · Bit types · Pony Club & BHS quiz", "small"]],
      horses: ["quarter-horse", "hanoverian", "thoroughbred", "arabian"].map((id, i) => ogHorse(BY_ID[id], COLORS[i], false)),
    });
    const faq = faqBlock([
      ["What is the main difference between an English saddle and a Western saddle?", "An English saddle is lightweight and close-contact to let the rider feel subtle seat and leg cues in dressage, jumping and eventing. A Western saddle is built on a heavier wooden or fibreglass tree with a horn, wide skirt and broad fenders to distribute weight over long ranch rides and support cattle roping."],
      ["How tight should a horse's noseband and throatlatch be?", "International equestrian welfare standards (FEI, BHS, FN) specify fitting at least two upright fingers cleanly between the nasal bone and the noseband (cavesson), and four upright fingers (a hand's width) under the throatlatch so breathing and jaw relaxation are never restricted."],
      ["How does a snaffle bit differ from a curb bit?", "A snaffle bit applies direct 1:1 rein pressure to the lips, tongue and bars without leverage. A curb bit (such as a Weymouth or Western shanked bit) uses shanks and a curb chain under the chin groove to multiply rein pressure on the poll, chin and mouth."],
    ], "Horse tack, saddles & bridles: common questions");

    registerPage(
      "tack/index.html",
      url,
      page({
        url,
        current: "/articles/",
        title: "Parts of a Saddle & Bridle: Interactive English, Western & Bridle Lab | Horse Breed Atlas",
        description: "Interactive parts of an English saddle, Western saddle and snaffle bridle with clickable diagrams, bit types guide and Pony Club / BHS exam quiz.",
        ogImage: `/${ogRel}`,
        ogAlt: "Interactive parts of an English saddle, Western saddle and snaffle bridle",
        scripts: ["/js/tack-lab.js"],
        body: `${cr.html}
<header class="page-head">
  <h1>Parts of a saddle &amp; bridle: interactive tack lab</h1>
  <p class="lede">Switch between an English saddle (12 parts), a Western saddle (10 parts) and an English snaffle bridle (9 parts), click any numbered component to learn its fitting &amp; welfare role, or test yourself in Pony Club / BHS Exam Quiz mode.</p>
</header>

<div id="tack-studio"><noscript><p class="card">Enable JavaScript to use the interactive saddle and bridle study lab.</p></noscript></div>

<section class="card" style="margin-top:18px;">
  <h2>Bit families &amp; how they work</h2>
  <div class="tier-grid" style="margin-top:10px;">
    ${TACK.BIT_TYPES.map((bt) => `<article class="tier-card">
      <span class="geno-pill">${esc(bt.en.mech)}</span>
      <h3 style="margin:8px 0 6px;font-family:var(--font-display);font-size:18px;">${esc(bt.en.name)}</h3>
      <p class="small muted" style="margin:0;">${esc(bt.en.text)}</p>
    </article>`).join("")}
  </div>
</section>

<section class="card" style="margin-top:16px;">
  <h2>Equestrian welfare &amp; exam references</h2>
  <ul class="link-list">
    ${TACK.TACK_SOURCES.map((s) => `<li><a href="${esc(s.url)}" rel="noopener" target="_blank">${esc(s.labelEn)}</a></li>`).join("")}
  </ul>
</section>

<p class="inline-links">Study next: <a href="/anatomy/">Parts of a horse (32-point anatomy &amp; hoof quiz) →</a> · <a href="/calculators/#tab=blanket">Horse blanket / rug size converter</a> · <a href="/embed/">Printable barn study sheets</a></p>
${faq.html}
<script>window.TACK_DATA=${JSON.stringify(tackPayload).replace(/</g, "\\u003c")};</script>`,
        ld: [
          cr.ld,
          { "@type": "WebApplication", name: "Interactive Saddle & Bridle Study Lab", url: SITE + url, applicationCategory: "EducationalApplication", operatingSystem: "Any", offers: { "@type": "Offer", price: "0", priceCurrency: "USD" } },
          faq.ld,
        ],
      })
    );
  }

  // --- 4. /vitals/ (Wave 8: Vital Signs, Henneke BCS 1-9 & Daily Forage Estimator) ---
  {
    const url = "/vitals/";
    const cr = crumbs([["/", "Home"], ["/articles/", "Guides"], [url, "Horse vital signs & BCS"]]);
    const payload = {
      scores: VITALS.HENNEKE_SCORES.map((s) => ({ n: s.n, band: s.band, color: s.color, short: s.en.short, label: s.en.label, desc: s.en.desc })),
    };
    const ogRel = "img/og/vitals/horse-vital-signs-bcs.png";
    OG_JOBS.push({
      out: ogRel,
      kind: "site",
      kicker: "",
      title: "Horse Vital Signs & BCS (1–9)",
      lines: [["Normal TPR, gums & gut sounds (AAEP reference)", "fact"], ["Interactive Henneke 1–9 selector · NRC hay & water", "small"]],
      horses: ["quarter-horse", "arabian", "hanoverian", "shire"].map((id, i) => ogHorse(BY_ID[id], COLORS[i], false)),
    });
    const faq = faqBlock([
      ["What are normal TPR (temperature, pulse, respiration) values for an adult horse?", "According to the AAEP, a healthy resting adult horse typically has a rectal temperature of 37.2–38.3 °C (99.0–101.0 °F), a resting heart rate of 28–44 beats per minute, and a resting respiratory rate of 8–16 breaths per minute."],
      ["What is the ideal Henneke Body Condition Score for a horse?", "On the 1–9 Henneke scale (1983), scores of 5 (Moderate) to 6 (Moderately Fleshy) are considered ideal for most riding horses. Scores of 7–9 indicate overweight or obesity with elevated risk of laminitis and metabolic disease, while scores of 1–3 indicate underweight."],
      ["How much hay and water does a horse need per day?", "Under National Research Council (NRC, 2007) guidelines, healthy adult horses require a minimum of ~1.5% of their body weight in forage dry matter daily (roughly 8.5–10 kg of hay for a 500 kg horse) and typically drink 25–45 litres (6–12 US gallons) of fresh water per day—more in hot weather or heavy exercise."],
    ], "Horse vital signs & nutrition: common questions");

    registerPage(
      "vitals/index.html",
      url,
      page({
        url,
        current: "/articles/",
        title: "Normal Horse Vital Signs (TPR), Henneke Body Condition Score (1–9) & Hay Guide | Horse Breed Atlas",
        description: "Normal horse vital signs (temperature, pulse, respiration, gums, gut sounds), interactive Henneke Body Condition Score (1–9) and daily hay/water guide.",
        ogImage: `/${ogRel}`,
        ogAlt: "Normal horse vital signs, Henneke Body Condition Score 1-9 and daily hay guide",
        scripts: ["/js/vitals-lab.js"],
        body: `${cr.html}
<header class="page-head">
  <h1>Horse vital signs, Body Condition Score (1–9) &amp; daily forage</h1>
  <p class="lede">Bookmark-ready barn reference for normal adult horse vital signs (AAEP), an interactive Henneke Body Condition Score (1–9) explorer, and an NRC daily hay &amp; water estimator—print cleanly with Ctrl+P / ⌘P for your tack room.</p>
</header>

<aside class="alert-warn"><strong>Not veterinary advice:</strong> Every horse has its own healthy baseline—record your horse's normal resting TPR on calm days and contact a qualified equine veterinarian immediately whenever you suspect colic, fever, choking or laminitis.</aside>

<section class="card">
  <h2>Normal adult horse vital signs (at rest)</h2>
  <div class="vital-grid">
    ${VITALS.VITAL_SIGNS.map((v) => `<article class="vital-card">
      <h3>${esc(v.en.name)}</h3>
      <div class="vital-val">${esc(v.valueEn)}</div>
      <p class="small muted" style="margin:6px 0 8px;">${esc(v.en.how)}</p>
      <div class="vital-alert">⚠ ${esc(v.alertEn)}</div>
    </article>`).join("")}
  </div>
</section>

<div id="vitals-studio"><noscript><p class="card">Enable JavaScript to use the interactive Henneke BCS (1–9) selector and daily hay/water estimator.</p></noscript></div>

<section class="card" style="margin-top:16px;">
  <h2>Primary veterinary &amp; nutrition references</h2>
  <ul class="link-list">
    ${VITALS.VITAL_SOURCES.map((s) => `<li><a href="${esc(s.url)}" rel="noopener" target="_blank">${esc(s.labelEn)}</a></li>`).join("")}
  </ul>
</section>

<p class="inline-links">Related tools: <a href="/calculators/#tab=weight">Estimate horse weight (Carroll &amp; Huntington) →</a> · <a href="/anatomy/">32-point equine anatomy &amp; hoof lab</a> · <a href="/genetics-health/">Equine genetic health panels</a></p>
${faq.html}
<script>window.VITALS_DATA=${JSON.stringify(payload).replace(/</g, "\\u003c")};</script>`,
        ld: [
          cr.ld,
          { "@type": "WebApplication", name: "Equine Vital Signs, BCS 1-9 & Forage Reference", url: SITE + url, applicationCategory: "EducationalApplication", operatingSystem: "Any", offers: { "@type": "Offer", price: "0", priceCurrency: "USD" } },
          faq.ld,
        ],
      })
    );
  }

  // --- 5. /glossary/ (Wave 10A: Bilingual Equestrian Glossary A-Z) ---
  {
    const url = "/glossary/";
    const cr = crumbs([["/", "Home"], ["/articles/", "Guides"], [url, "Equestrian glossary"]]);
    const payload = {
      cats: GLOSSARY.GLOSSARY_CATS.map((c) => ({ id: c.id, color: c.color, label: c.en })),
      terms: GLOSSARY.GLOSSARY_TERMS.map((t) => ({ id: t.id, cat: t.cat, term: t.en.term, other: t.de.term, def: t.en.def, link: t.linkEn })),
    };
    const ogRel = "img/og/glossary/equestrian-glossary.png";
    OG_JOBS.push({
      out: ogRel,
      kind: "site",
      kicker: "",
      title: `Equestrian Glossary (${GLOSSARY.GLOSSARY_TERMS.length} Terms)`,
      lines: [["Anatomy, gaits, coat genetics, tack & horse health", "fact"], ["Instant A–Z search · English & German counterparts", "small"]],
      horses: ["arabian", "hanoverian", "icelandic", "friesian"].map((id, i) => ogHorse(BY_ID[id], COLORS[i], false)),
    });
    const faq = faqBlock([
      ["What are the most important horse terms for a complete beginner?", "Start with height and anatomy (withers, hands, fetlock, hock, poll), the four basic gaits (walk, trot, canter, gallop), sex terms (mare, stallion, gelding, foal), basic tack (snaffle bridle, pommel, cantle, girth) and core vital signs (TPR, colic, laminitis)."],
      ["Why are horses measured in 'hands'?", "Historically, horse height was measured by stacking the breadth of an adult human hand from the ground to the withers. Today 1 hand is standardised at exactly 4 inches (10.16 cm), so 15.2 hh equals 62 inches or 157.5 cm."],
      ["What is the difference between a warmblood, hotblood and coldblood?", "These terms describe breed type and temperament—not blood temperature. Hotbloods (Arabian, Thoroughbred) are lean speed/endurance athletes; coldbloods (Shire, Percheron, Belgian) are heavy calm draught breeds; warmbloods (Hanoverian, Dutch Warmblood) blend both for Olympic sport."],
    ], "Equestrian terminology: common questions");

    registerPage(
      "glossary/index.html",
      url,
      page({
        url,
        current: "/articles/",
        title: `Equestrian Glossary: ${GLOSSARY.GLOSSARY_TERMS.length} Essential Horse Terms A–Z | Horse Breed Atlas`,
        description: `Searchable A–Z horse dictionary of ${GLOSSARY.GLOSSARY_TERMS.length} equestrian terms covering anatomy, gaits, coat genetics, tack, vital signs and riding disciplines.`,
        ogImage: `/${ogRel}`,
        ogAlt: "Searchable bilingual A-Z equestrian glossary of horse terms",
        scripts: ["/js/glossary-lab.js"],
        body: `${cr.html}
<header class="page-head">
  <h1>Equestrian glossary: ${GLOSSARY.GLOSSARY_TERMS.length} essential horse terms A–Z</h1>
  <p class="lede">Plain-language dictionary of anatomy, gaits, coat colour genetics, tack, veterinary vital signs and riding terminology—searchable in English or German, with direct links into our interactive labs.</p>
</header>

<div id="glossary-studio"><noscript>
  <section class="card">
    <dl>${GLOSSARY.GLOSSARY_TERMS.map((t) => `<dt><strong>${esc(t.en.term)}</strong> <span class="muted">(${esc(t.de.term)})</span></dt><dd style="margin:0 0 10px;">${esc(t.en.def)}</dd>`).join("")}</dl>
  </section>
</noscript></div>

<section class="card" style="margin-top:16px;">
  <h2>Terminology &amp; standards references</h2>
  <ul class="link-list">
    ${GLOSSARY.GLOSSARY_SOURCES.map((s) => `<li><a href="${esc(s.url)}" rel="noopener" target="_blank">${esc(s.labelEn)}</a></li>`).join("")}
  </ul>
</section>

<p class="inline-links">Explore next: <a href="/disciplines/">10 equestrian disciplines &amp; matching breeds →</a> · <a href="/anatomy/">32-point anatomy lab</a> · <a href="/gaits/">Animated gaits lab</a> · <a href="/tack/">Saddle &amp; bridle lab</a></p>
${faq.html}
<script>window.GLOSSARY_DATA=${JSON.stringify(payload).replace(/</g, "\\u003c")};</script>`,
        ld: [
          cr.ld,
          { "@type": "DefinedTermSet", name: "Horse Breed Atlas Equestrian Glossary", url: SITE + url },
          faq.ld,
        ],
      })
    );
  }

  // --- 6. /disciplines/ (Wave 10B: Equestrian Disciplines & Breeds Matrix) ---
  {
    const url = "/disciplines/";
    const cr = crumbs([["/", "Home"], ["/articles/", "Guides"], [url, "Equestrian disciplines"]]);
    const payload = {
      disciplines: DISCIPLINES.DISCIPLINES.map((d) => ({
        id: d.id,
        badge: d.badge,
        color: d.color,
        name: d.en.name,
        short: d.en.short,
        summary: d.en.summary,
        lookFor: d.en.lookFor,
        height: d.heightEn,
        bodyUrl: d.bodyUrl,
        bodyLabel: d.bodyLabel,
        breeds: d.breeds.filter((id) => BY_ID[id]).map((id) => {
          const b = BY_ID[id];
          return { id: b.id, name: b.name, url: b.url, height: fmt.height(b), origin: b.origin };
        }),
      })),
    };
    const ogRel = "img/og/disciplines/equestrian-disciplines.png";
    OG_JOBS.push({
      out: ogRel,
      kind: "site",
      kicker: "",
      title: "Equestrian Disciplines & Breeds",
      lines: [["Dressage, Jumping, Eventing, Endurance & Western", "fact"], [`10 riding sports mapped to our ${N} breeds to scale`, "small"]],
      horses: ["holsteiner", "arabian", "quarter-horse", "icelandic"].map((id, i) => ogHorse(BY_ID[id], COLORS[i], false)),
    });
    const faq = faqBlock([
      ["What are the three Olympic equestrian disciplines?", "The three Olympic equestrian sports governed by the FEI are Dressage, Show Jumping and Eventing (a three-phase triathlon of Dressage, Cross-Country and Jumping). Para-Dressage is held at the Paralympic Games."],
      ["Which horse breeds are best for Dressage and Show Jumping?", "European sport warmbloods—such as the Dutch Warmblood (KWPN), Hanoverian, Holsteiner, Oldenburg, Selle Français, Belgian Warmblood and Westphalian—dominate modern Olympic arenas, alongside Lusitanos and Andalusians in dressage and Irish Sport Horses in eventing."],
      ["What is the difference between English and Western riding?", "English disciplines (dressage, jumping, eventing) use a lightweight flat saddle and two-handed elastic rein contact. Western disciplines (reining, cutting, ranch trail) use a deep-seated horned saddle originally built for cattle work, typically ridden one-handed on a looser rein."],
    ], "Equestrian disciplines: common questions");

    registerPage(
      "disciplines/index.html",
      url,
      page({
        url,
        current: "/articles/",
        title: "Equestrian Disciplines & Best Horse Breeds: 10 Riding Sports Explained | Horse Breed Atlas",
        description: "Guide to 10 major equestrian disciplines—Dressage, Jumping, Eventing, Endurance, Western, Driving, Working Equitation & Gaited—with matching breeds to scale.",
        ogImage: `/${ogRel}`,
        ogAlt: "Equestrian disciplines and best matching horse breeds drawn to scale",
        scripts: ["/js/disciplines-lab.js"],
        body: `${cr.html}
<header class="page-head">
  <h1>Equestrian disciplines &amp; best horse breeds</h1>
  <p class="lede">From Olympic Dressage, Show Jumping and Eventing to 160 km Endurance, Western Reining, Combined Driving and Working Equitation—explore 10 major riding sports and compare standout breeds to scale.</p>
</header>

<div id="disciplines-studio"><noscript><p class="card">Enable JavaScript to browse interactive discipline tabs and breed cards.</p></noscript></div>

<section class="card" style="margin-top:16px;">
  <h2>All 10 disciplines at a glance</h2>
  <div class="table-wrap">
    <table class="data-table">
      <thead><tr><th>Discipline</th><th>Governing body</th><th>Typical height</th><th>Standout breeds</th></tr></thead>
      <tbody>
        ${DISCIPLINES.DISCIPLINES.map((d) => `<tr>
          <td><strong><a href="#${esc(d.id)}">${esc(d.en.name)}</a></strong></td>
          <td>${esc(d.bodyLabel)}</td>
          <td>${esc(d.heightEn)}</td>
          <td>${d.breeds.slice(0, 4).filter((id) => BY_ID[id]).map((id) => `<a href="${BY_ID[id].url}">${esc(BY_ID[id].name)}</a>`).join(", ")}</td>
        </tr>`).join("")}
      </tbody>
    </table>
  </div>
</section>

<section class="card" style="margin-top:16px;">
  <h2>Governing bodies &amp; primary sources</h2>
  <ul class="link-list">
    ${DISCIPLINES.DISCIPLINE_SOURCES.map((s) => `<li><a href="${esc(s.url)}" rel="noopener" target="_blank">${esc(s.labelEn)}</a></li>`).join("")}
  </ul>
</section>

<p class="inline-links">Related tools: <a href="/finder/">Filter all ${N} breeds by discipline &amp; height →</a> · <a href="/glossary/">Equestrian glossary A–Z</a> · <a href="/tack/">English vs. Western tack lab</a></p>
${faq.html}
<script>window.DISCIPLINES_DATA=${JSON.stringify(payload).replace(/</g, "\\u003c")};</script>`,
        ld: [
          cr.ld,
          { "@type": "WebApplication", name: "Equestrian Disciplines & Breeds Explorer", url: SITE + url, applicationCategory: "EducationalApplication", operatingSystem: "Any", offers: { "@type": "Offer", price: "0", priceCurrency: "USD" } },
          faq.ld,
        ],
      })
    );
  }

  // --- 7. /care/ (Wave 11: Horse Care, Toxic Plants & First-Time Owner Guide) ---
  {
    const url = "/care/";
    const cr = crumbs([["/", "Home"], ["/articles/", "Guides"], [url, "Horse care & toxic plants"]]);
    const payload = {
      risks: CARE.RISK_LEVELS.map((r) => ({ id: r.id, color: r.color, label: r.en })),
      plants: CARE.TOXIC_PLANTS.map((p) => ({
        id: p.id, risk: p.risk, hayToxic: p.hayToxic, latin: p.latin,
        name: p.en.name, other: p.de.name, parts: p.en.parts, toxin: p.en.toxin, signs: p.en.signs,
      })),
    };
    const ogRel = "img/og/care/horse-care-toxic-plants.png";
    OG_JOBS.push({
      out: ogRel,
      kind: "site",
      kicker: "",
      title: "Horse Care & Toxic Plants",
      lines: [["18 poisonous pasture & hay plants (ASPCA / CliniTox)", "fact"], ["Annual vet/farrier calendar · First-time owner guide", "small"]],
      horses: ["haflinger", "quarter-horse", "fjord", "welsh-cob"].map((id, i) => ogHorse(BY_ID[id], COLORS[i], false)),
    });
    const faq = faqBlock([
      ["Which plants are most deadly to horses?", "Yew (Taxus), sycamore maple / box elder seeds (causing Atypical Myopathy), wilted red maple leaves, oleander, water hemlock, autumn crocus, deadly nightshade and rhododendron can all be rapidly fatal—sometimes from a single mouthful."],
      ["Do poisonous plants become safe once dried in hay?", "No—many of the worst hazards stay fully toxic when dried in hay, including tansy ragwort, autumn crocus, sycamore maple, yew, bracken fern, horsetail and hoary alyssum. Even black walnut wood shavings in stall bedding can trigger acute laminitis through hoof contact alone."],
      ["How often does a horse need the farrier, dentist and vet?", "Most horses require hoof trimming or shoeing every 6–8 weeks, an equine dental exam every 6–12 months, annual/biannual core vaccinations (always including tetanus) and 2–4 targeted fecal egg counts per year under veterinary guidance."],
    ], "Horse care & toxic plants: common questions");

    registerPage(
      "care/index.html",
      url,
      page({
        url,
        current: "/articles/",
        title: "Horse Care, Toxic Plants Lookup (18 Hazards) & First-Time Owner Guide | Horse Breed Atlas",
        description: "Interactive toxic plants guide for horses (yew, sycamore, ragwort, red maple, black walnut), annual farrier/vet/dental calendar and beginner owner checklist.",
        ogImage: `/${ogRel}`,
        ogAlt: "Horse care guide, toxic plants lookup and annual preventive calendar",
        scripts: ["/js/care-lab.js"],
        body: `${cr.html}
<header class="page-head">
  <h1>Horse care, toxic plants &amp; first-time owner guide</h1>
  <p class="lede">Essential beginner and barn reference: search 18 poisonous pasture and hay plants (ASPCA &amp; CliniTox Zurich), review the annual farrier, dental and veterinary calendar, and check the core welfare pillars before buying your first horse.</p>
</header>

<aside class="alert-warn"><strong>Emergency notice:</strong> If you suspect your horse has eaten yew, sycamore seeds, red maple, oleander or another toxic plant—or shows colic, dark urine, trembling or a bounding digital pulse—call an equine veterinarian immediately and save a sample of the plant or hay.</aside>

<div id="toxic-plants-studio"><noscript>
  <section class="card">
    <h2>18 major toxic plants for horses</h2>
    <ul>${CARE.TOXIC_PLANTS.map((p) => `<li><strong>${esc(p.en.name)}</strong> (<em>${esc(p.latin)}</em>) — ${esc(p.en.toxin)}: ${esc(p.en.signs)}</li>`).join("")}</ul>
  </section>
</noscript></div>

<section class="card" style="margin-top:16px;">
  <h2>Annual horse care &amp; preventive maintenance calendar</h2>
  <p class="muted small">Healthy horsekeeping relies on consistent, scheduled basics—the '3 Fs' (Friends, Forage, Freedom) paired with regular hoof, dental and veterinary care.</p>
  <div class="care-cal-grid" style="margin-top:12px;">
    ${CARE.ANNUAL_CARE.map((c) => `<article class="care-cal-card">
      <span class="care-freq">${esc(c.freqEn)}</span>
      <h3>${esc(c.en.title)}</h3>
      <p class="small muted" style="margin:0;line-height:1.5;">${esc(c.en.desc)}</p>
    </article>`).join("")}
  </div>
</section>

<section class="card" style="margin-top:16px;">
  <h2>First-time horse owner essentials</h2>
  <div class="owner-grid" style="margin-top:10px;">
    ${CARE.FIRST_OWNER_CHECKLIST.map((x) => `<article class="owner-card">
      <h3>${esc(x.en.title)}</h3>
      <p class="small muted" style="margin:0;line-height:1.5;">${esc(x.en.desc)}</p>
    </article>`).join("")}
  </div>
</section>

<section class="card" style="margin-top:16px;">
  <h2>Veterinary toxicology &amp; welfare references</h2>
  <ul class="link-list">
    ${CARE.CARE_SOURCES.map((s) => `<li><a href="${esc(s.url)}" rel="noopener" target="_blank">${esc(s.labelEn)}</a></li>`).join("")}
  </ul>
</section>

<p class="inline-links">Related tools: <a href="/vitals/">Normal horse vital signs (TPR), BCS 1–9 &amp; hay calculator →</a> · <a href="/glossary/">Equestrian glossary A–Z</a> · <a href="/finder/">Find a beginner-friendly breed</a></p>
${faq.html}
<script>window.CARE_DATA=${JSON.stringify(payload).replace(/</g, "\\u003c")};</script>`,
        ld: [
          cr.ld,
          { "@type": "WebApplication", name: "Horse Care & Toxic Plants Lookup", url: SITE + url, applicationCategory: "EducationalApplication", operatingSystem: "Any", offers: { "@type": "Offer", price: "0", priceCurrency: "USD" } },
          faq.ld,
        ],
      })
    );
  }

  // --- 8. /behaviour/ (Wave 12: Equine Body Language, Behaviour & Pain Grimace Scale Lab) ---
  {
    const url = "/behaviour/";
    const cr = crumbs([["/", "Home"], ["/articles/", "Guides"], [url, "Horse body language & behaviour"]]);
    const payload = {
      moods: BEHAVIOUR.MOOD_ZONES.map((m) => ({ id: m.id, color: m.color, label: m.en })),
      ears: BEHAVIOUR.EAR_SIGNALS.map((e) => ({ id: e.id, mood: e.mood, earAngle: e.earAngle, earShape: e.earShape, name: e.en.name, summary: e.en.summary, detail: e.en.detail })),
      signals: BEHAVIOUR.BODY_SIGNALS.map((s) => ({ id: s.id, part: s.part, mood: s.mood, name: s.en.name, meaning: s.en.meaning, detail: s.en.detail })),
      hgs: BEHAVIOUR.HGS_UNITS.map((u) => ({ id: u.id, name: u.en.name, s0: u.en.s0, s1: u.en.s1, s2: u.en.s2 })),
      quiz: BEHAVIOUR.BEHAVIOUR_QUIZ.map((q) => ({ q: q.qEn, opts: q.optsEn, ans: q.ans, exp: q.expEn })),
    };
    const ogRel = "img/og/behaviour/horse-body-language.png";
    OG_JOBS.push({
      out: ogRel,
      kind: "site",
      kicker: "",
      title: "Horse Body Language & Behaviour",
      lines: [["Ear positions, posture, vocal cues & safety quiz", "fact"], ["Horse Grimace Scale (HGS) & Ridden Pain Ethogram", "small"]],
      horses: ["arabian", "andalusian", "quarter-horse", "icelandic"].map((id, i) => ogHorse(BY_ID[id], COLORS[i], false)),
    });
    const faq = faqBlock([
      ["What does it mean when a horse pins its ears flat against its neck?", "Flattened ears pressed tight into the mane line are a clear high-level warning signal meaning 'back off'—often preceding a bite or kick, or reflecting acute pain such as saddle/girth pinching, gastric ulcers or colic."],
      ["What is the Horse Grimace Scale (HGS)?", "Developed and validated by Dalla Costa et al. (2014) in PLoS ONE, the Horse Grimace Scale evaluates 6 facial action units (stiffly backward ears, orbital tightening, tension above the eye, strained chewing muscles, tight mouth/chin, strained nostrils) on a 0–2 scale to recognise equine pain objectively."],
      ["Why do horses curl their upper lip (Flehmen response)?", "The Flehmen response draws interesting scents or pheromones into the vomeronasal organ above the palate so the horse can analyse them closely. It is completely normal and is neither smiling nor aggression."],
    ], "Horse body language & behaviour: common questions");

    registerPage(
      "behaviour/index.html",
      url,
      page({
        url,
        current: "/articles/",
        title: "Horse Body Language, Ear Positions & Horse Grimace Scale (HGS) Lab | Horse Breed Atlas",
        description: "Learn to read horse body language safely: 5 illustrated ear positions, 12 posture/tail/vocal signals, interactive Horse Grimace Scale (HGS) and safety quiz.",
        ogImage: `/${ogRel}`,
        ogAlt: "Interactive equine body language decoder, ear positions and Horse Grimace Scale lab",
        scripts: ["/js/behaviour-lab.js"],
        body: `${cr.html}
<header class="page-head">
  <h1>Horse body language, behaviour &amp; pain recognition lab</h1>
  <p class="lede">Learn to read a horse safely before stepping into the paddock or saddle: 5 illustrated ear positions, 12 posture, tail and vocal cues, an interactive Horse Grimace Scale (Dalla Costa et al., 2014) explorer, and a 6-scenario barn safety quiz.</p>
</header>

<aside class="alert-warn"><strong>Safety &amp; veterinary note:</strong> Always read the whole horse—ears, eye tension, posture and environment together. The Horse Grimace Scale module below is an educational guide and never replaces a hands-on veterinary examination.</aside>

<div id="behaviour-studio"><noscript><p class="card">Enable JavaScript to use the interactive ear decoder, Horse Grimace Scale simulator and barn safety quiz.</p></noscript></div>

<section class="card" style="margin-top:16px;">
  <h2>Peer-reviewed behaviour &amp; welfare science</h2>
  <ul class="link-list">
    ${BEHAVIOUR.BEHAVIOUR_SOURCES.map((s) => `<li><a href="${esc(s.url)}" rel="noopener" target="_blank">${esc(s.labelEn)}</a></li>`).join("")}
  </ul>
</section>

<p class="inline-links">Related hubs: <a href="/care/">Horse care, toxic plants &amp; first-time owner guide →</a> · <a href="/vitals/">Normal horse vital signs (TPR) &amp; BCS 1–9</a> · <a href="/glossary/">Equestrian glossary A–Z</a></p>
${faq.html}
<script>window.BEHAVIOUR_DATA=${JSON.stringify(payload).replace(/</g, "\\u003c")};</script>`,
        ld: [
          cr.ld,
          { "@type": "WebApplication", name: "Equine Body Language & Horse Grimace Scale Lab", url: SITE + url, applicationCategory: "EducationalApplication", operatingSystem: "Any", offers: { "@type": "Offer", price: "0", priceCurrency: "USD" } },
          faq.ld,
        ],
      })
    );
  }

  // --- 9. /start-here/ (Wave 13: Beginner's 8-Step Horse Mastery Roadmap) ---
  {
    const url = "/start-here/";
    const cr = crumbs([["/", "Home"], ["/articles/", "Guides"], [url, "Start here"]]);
    const ogRel = "img/og/start-here/beginner-horse-roadmap.png";
    OG_JOBS.push({
      out: ogRel,
      kind: "site",
      kicker: "",
      title: "Start Here: Horse Beginner Roadmap",
      lines: [["8 interactive steps from zero to confident horse knowledge", "fact"], [`Size · Anatomy · Body language · Gaits · Care · ${N} breeds`, "small"]],
      horses: ["shetland-pony", "arabian", "quarter-horse", "shire"].map((id, i) => ogHorse(BY_ID[id], COLORS[i], false)),
    });
    const faq = faqBlock([
      ["I know nothing about horses—where should I begin?", "Start with Step 1 (how horse size and hands work) and Step 3 (reading horse ear and body language safely), then explore anatomy, gaits, tack and horse care at your own pace. The full 8-step roadmap takes about an hour."],
      ["Are all tools and quizzes on Horse Breed Atlas free?", "Yes—all 119 to-scale breed profiles, interactive labs (Anatomy, Gaits, Behaviour, Tack, Coat Genetics, Vitals, Toxic Plants, Calculators, World Atlas and Family Tree) and printable sheets are completely free to use."],
    ], "Getting started with horses: common questions");

    registerPage(
      "start-here/index.html",
      url,
      page({
        url,
        current: "/articles/",
        title: "Start Here: Complete Beginner's 8-Step Horse Guide & Roadmap | Horse Breed Atlas",
        description: `New to horses? Follow our interactive 8-step beginner roadmap covering size & hands, anatomy, body language, gaits, coat colours, tack, care and ${N} breeds.`,
        ogImage: `/${ogRel}`,
        ogAlt: "Start Here: Complete Beginner's 8-Step Horse Roadmap",
        scripts: ["/js/start-here.js"],
        body: `${cr.html}
<header class="page-head">
  <h1>Start here: complete beginner's guide to horses</h1>
  <p class="lede">Know nothing about horses yet? Follow these 8 bite-sized interactive steps—from measuring height in hands and reading ear signals safely to coat genetics, vital signs, toxic plants and finding your favourite breed among ${N} horses and ponies.</p>
</header>

<div id="roadmap-tracker" class="rm-tracker"><noscript><strong>8-step horse mastery roadmap</strong> — work through each step below in order.</noscript></div>

<div class="rm-list">
  ${START_HERE.ROADMAP_STEPS.map((s) => `<article class="rm-card" data-step-id="${s.id}" style="--rc:${s.color};">
    <div class="rm-head">
      <div class="rm-title-wrap">
        <span class="rm-num">${s.num}</span>
        <div>
          <h2>${esc(s.en.title)}</h2>
          <span class="small muted">Estimated time: ${esc(s.timeEn)}</span>
        </div>
      </div>
      <label class="rm-check"><input type="checkbox" aria-label="Mark step ${s.num} completed"> Completed</label>
    </div>
    <p class="small" style="margin:10px 0 0;line-height:1.55;">${esc(s.en.summary)}</p>
    <div class="rm-links">
      ${s.en.links.map(([lbl, href]) => `<a href="${href}">${esc(lbl)}</a>`).join("")}
    </div>
  </article>`).join("")}
</div>

<p class="inline-links" style="margin-top:16px;">Want a quick reference sheet? <a href="/glossary/">Open the A–Z horse glossary (84 terms) →</a> · <a href="/embed/">Printable barn &amp; classroom posters</a> · <a href="/about/">How we verify our sources</a></p>
${faq.html}`,
        ld: [
          cr.ld,
          { "@type": "HowTo", name: "Complete Beginner's 8-Step Guide to Horses", step: START_HERE.ROADMAP_STEPS.map((s) => ({ "@type": "HowToStep", position: s.num, name: s.en.title, text: s.en.summary })) },
          faq.ld,
        ],
      })
    );
  }

  // --- 10. /quiz/ (Wave 15: Guess the Horse Breed Visual & Silhouette Quiz) ---
  {
    const url = "/quiz/";
    const cr = crumbs([["/", "Home"], ["/articles/", "Guides"], [url, "Guess the breed quiz"]]);
    const payload = {
      breeds: BREEDS.map((b) => ({ id: b.id, name: b.name, group: b.group, height: fmt.height(b), origin: b.origin, url: b.url })),
    };
    const ogRel = "img/og/quiz/guess-the-horse-breed-quiz.png";
    OG_JOBS.push({
      out: ogRel,
      kind: "site",
      kicker: "",
      title: `Guess the Horse Breed Quiz (${N})`,
      lines: [[`25 iconic classics or all ${N} breeds in Master mode`, "fact"], ["Includes Silhouette Challenge · Free visual horse trivia", "small"]],
      horses: ["arabian", "friesian", "appaloosa", "shire"].map((id, i) => ogHorse(BY_ID[id], COLORS[i], false)),
    });
    const faq = faqBlock([
      ["How do you identify a horse breed by sight?", "Look at four clues together: height and frame (tiny pony, lean desert horse, tall athletic warmblood or massive feathered draught), head profile (dished Arabian vs. Roman-nosed Kladruber/Shire), leg feathering, and signature breed colours (Friesian black, Fjord dun, Appaloosa spotted, Haflinger flaxen chestnut)."],
      ["How many breeds are included in Master mode?", `Master mode draws randomly from all ${N} illustrated horse and pony breeds on Horse Breed Atlas—from the 76 cm Falabella to the towering Clydesdale and rare heritage breeds like the Japanese Kiso and Portuguese Garrano.`],
    ], "Horse breed identification quiz: common questions");

    registerPage(
      "quiz/index.html",
      url,
      page({
        url,
        current: "/articles/",
        title: `Guess the Horse Breed Quiz: Visual & Silhouette Challenge (${N} Breeds) | Horse Breed Atlas`,
        description: `Can you identify horse breeds by sight or silhouette? Play our free 10-round visual horse quiz across 25 iconic classics or all ${N} breeds.`,
        ogImage: `/${ogRel}`,
        ogAlt: "Guess the Horse Breed visual and silhouette recognition quiz",
        scripts: ["/js/breed-quiz.js"],
        body: `${cr.html}
<header class="page-head">
  <h1>Guess the horse breed: visual &amp; silhouette quiz</h1>
  <p class="lede">Put your eye to the test across 25 iconic classics or all ${N} illustrated breeds—toggle <strong>Silhouette challenge</strong> to identify horses purely by conformation and outline.</p>
</header>

<div id="breed-quiz-studio"><noscript><p class="card">Enable JavaScript to play the interactive horse breed recognition quiz.</p></noscript></div>

<p class="inline-links" style="margin-top:16px;">Want more interactive quizzes? <a href="/anatomy/">32-point anatomy quiz →</a> · <a href="/tack/">Saddle &amp; bridle quiz</a> · <a href="/colours/markings/">Face &amp; leg markings quiz</a> · <a href="/behaviour/">Barn safety quiz</a></p>
${faq.html}
<script>window.BREED_QUIZ_DATA=${JSON.stringify(payload).replace(/</g, "\\u003c")};</script>`,
        ld: [
          cr.ld,
          { "@type": "Quiz", name: "Guess the Horse Breed Visual & Silhouette Quiz", url: SITE + url },
          faq.ld,
        ],
      })
    );
  }
}

buildHomePage();
buildBreedsIndex();
for (const b of BREEDS) buildBreedPage(b);
buildComparisons();
buildArticles();
buildColoursPages();
buildOriginsPages();
buildAnatomyAndGaitsPages();
buildWave3Pages();
buildWave4Pages();
buildWave5Pages();
buildPhotoCreditsPage();
buildLegalNoticePage();

const urlPairs = buildDe({
  ROOT, SITE, BREEDS, BY_ID, N, GROUP_ORDER, COLOUR_FAMILIES, COLOURS, breedsIn, mayAlso,
  FACE_MARKINGS, LEG_MARKINGS, faceSvg, legSvg, ORIGINS, ANATOMY, GAITS, CALCULATORS, LINEAGE, CONSERVATION, EQUIDS, GENETICS_HEALTH, TACK, VITALS, GLOSSARY, DISCIPLINES, CARE, BEHAVIOUR, START_HERE, IMAGES,
  GAITED_IDS, breedDisciplineTags, breedContinent,
  PAIRS, PAIRS_BY_BREED, fmt, esc, round, pct, COLORS,
  shapeOf, renderSceneSvg, sampsonSectionHtml, nearest, distance,
  markdown, frontMatter, crumbs, faqBlock, shareChartCard,
  ogHorse, OG_JOBS, page, registerPage, write, today, fitDesc,
  handsTableHtml, ponyCutoffSceneHtml, measureDiagramHtml, WILD, WILD_HORSES, HERDS, HISTORY, HISTORY_ROWS, historyBlocks, wildBlocks, wildIndexBlocks,
});

// Render all OG charts (EN + DE breed, compare & site charts)
const pyVenv = path.join(ROOT, ".venv/bin/python");
const pyCmd = fs.existsSync(pyVenv) ? pyVenv : "python3";
const ogRes = spawnSync(pyCmd, [path.join(__dirname, "build_og.py")], {
  input: JSON.stringify(OG_JOBS),
  encoding: "utf8",
  stdio: ["pipe", "inherit", "inherit"],
});
if (ogRes.status !== 0) {
  console.warn("Warning: tools/build_og.py exited with status", ogRes.status);
}

// Asset versioning (computed after js/i18n-de.js is written!)
const ASSET_VER = new Map();
function assetVersion(rel) {
  if (!ASSET_VER.has(rel)) {
    const f = path.join(ROOT, rel);
    ASSET_VER.set(rel, fs.existsSync(f) ? crypto.createHash("sha1").update(fs.readFileSync(f)).digest("hex").slice(0, 8) : null);
  }
  return ASSET_VER.get(rel);
}
const versionAssets = (html) =>
  html.replace(/(src|href)="(\/?)((?:js|css)\/[^"?#]+\.(?:js|css))(?:\?v=[0-9a-f]+)?"/g, (m, attr, slash, rel) => {
    const v = assetVersion(rel);
    return v ? `${attr}="${slash}${rel}?v=${v}"` : m;
  });

const deToEn = Object.fromEntries(Object.entries(urlPairs).map(([en, de]) => [de, en]));
function finalizeHtml(html, url) {
  const isDe = url === "/de/" || url.startsWith("/de/");
  const en = isDe ? deToEn[url] : url;
  const de = isDe ? url : urlPairs[url];
  const alt = isDe ? (en || "/") : (de || "/de/");
  const hreflang =
    en && de
      ? `<link rel="alternate" hreflang="en" href="${SITE}${en}" />\n  <link rel="alternate" hreflang="de" href="${SITE}${de}" />\n  <link rel="alternate" hreflang="x-default" href="${SITE}${en}" />`
      : "";
  return versionAssets(html.split(HREFLANG).join(hreflang).split(LANG_ALT).join(alt));
}

for (const p of PAGES) {
  write(p.file, finalizeHtml(p.html, p.url));
}

const sitemapUrls = PAGES.filter((p) => !p.noindex)
  .map((p) => p.url)
  .sort((a, b) => (a === "/" ? -1 : b === "/" ? 1 : a.localeCompare(b)));

write(
  "sitemap.xml",
  `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${sitemapUrls.map((u) => `<url><loc>${SITE}${u}</loc></url>`).join("\n")}
</urlset>
`
);
write("robots.txt", `User-agent: *\nAllow: /\nSitemap: ${SITE}/sitemap.xml\n`);

const llmsLines = [
  "# Horse Breed Atlas",
  "",
  `> Bilingual (English and German) to-scale visual reference comparing ${N} horse and pony breeds plus ${WILD_HORSES.length} wild horse (Przewalski's horse), along with ${COLOURS.length} illustrated coat colours, head-to-head comparisons, wild herds of the world and the history of horse domestication. Every horse illustration is scaled by height at the withers from recorded studbook, equine extension and reference sources.`,
  "",
  "## Interactive Tools",
  `- [Horse Breed Size Comparison Tool (EN)](${SITE}/): Compare up to 8 horse breeds or Przewalski's horse side by side, drawn to scale next to a configurable human (90–210 cm), with heights in hands (hh) and cm, weights, and PNG export.`,
  `- [Pferderassen-Größenvergleich (DE)](${SITE}/de/): German version of the interactive to-scale comparison tool.`,
  `- [Horse Coat Colour Calculator & Genetics Studio (EN)](${SITE}/colours/calculator/) | [Fohlenfarben-Rechner (DE)](${SITE}/de/fellfarben/farbrechner/): Predict Mendelian foal coat probabilities across 11 equine DNA loci with visual previews and OLWS/MCOA safety checks.`,
  `- [Horse Face & Leg Markings Guide + Quiz (EN)](${SITE}/colours/markings/) | [Kopf- & Beinabzeichen (DE)](${SITE}/de/fellfarben/abzeichen/): 14 illustrated identification markings with interactive quiz.`,
  `- [Interactive Equine Anatomy & Hoof Exam Lab (EN)](${SITE}/anatomy/) | [Pferde-Anatomie & Huf (DE)](${SITE}/de/anatomie/): 32 clickable anatomical points of the horse, internal hoof cross-section, and Pony Club / Reitabzeichen quiz mode.`,
  `- [Interactive Saddle & Bridle Tack Lab (EN)](${SITE}/tack/) | [Sattel & Trense Labor (DE)](${SITE}/de/ausruestung/): 31 clickable parts across English saddle, Western saddle and snaffle bridle plus bit types and exam quiz.`,
  `- [Animated Horse Gaits & Footfall Lab (EN)](${SITE}/gaits/) | [Gangarten-Labor (DE)](${SITE}/de/gangarten/): Live animated kinematics, Hildebrand footfall timelines and optional hoofbeat audio for 10 natural and gaited-breed gaits.`,
  `- [Practical Horse & Rider Calculators (EN)](${SITE}/calculators/) | [Pferde-Rechner (DE)](${SITE}/de/rechner/): 5 interactive tools — hands-to-cm converter, Carroll & Huntington weight estimator, US/UK/EU blanket size converter, horse age & dental aging guide, and rider size match.`,
  `- [Horse Breed Family Tree & Lineage Explorer (EN)](${SITE}/lineage/) | [Rassen-Stammbaum (DE)](${SITE}/de/stammbaum/): Interactive family tree connecting all ${N} horse breeds across 8 foundation lineages from DOM2 domestication.`,
  `- [Interactive Horse Breed Finder (EN)](${SITE}/finder/) | [Pferderassen-Finder (DE)](${SITE}/de/rassenfinder/): Multi-filter matchmaker across all ${N} breeds by height, discipline, gaits, coat colour, continent and rarity.`,
  `- [Equine Genetic Health & DNA Panels (EN)](${SITE}/genetics-health/) | [Gentests & Erbkrankheiten (DE)](${SITE}/de/erbkrankheiten/): UC Davis VGL-sourced guide to the Stock Horse 6-panel, Warmblood WFFS, Arabian CA/SCID, Friesian panel and coat-linked traits.`,
  `- [Horse Vital Signs, Henneke BCS 1–9 & Forage Guide (EN)](${SITE}/vitals/) | [Vitalwerte, BCS & Heu-Rechner (DE)](${SITE}/de/gesundheit-werte/): AAEP normal TPR reference, interactive Henneke 1–9 Body Condition Score selector and NRC daily hay & water estimator.`,
  `- [Equestrian Glossary A–Z (${GLOSSARY.GLOSSARY_TERMS.length} Terms, EN)](${SITE}/glossary/) | [Pferde-Lexikon A–Z (DE)](${SITE}/de/pferde-lexikon/): Searchable bilingual dictionary of horse anatomy, gaits, coat genetics, tack, vital signs and riding terms.`,
  `- [Equestrian Disciplines & Best Breeds (EN)](${SITE}/disciplines/) | [Reitsport-Disziplinen (DE)](${SITE}/de/reitsport/): 10 global riding sports (Dressage, Jumping, Eventing, Endurance, Western, Driving, Working Equitation, Racing, Gaited, Baroque) mapped to matching breeds to scale.`,
  `- [Horse Care, Toxic Plants & First-Time Owner Guide (EN)](${SITE}/care/) | [Pferdehaltung & Giftpflanzen (DE)](${SITE}/de/pferdehaltung/): Interactive lookup of 18 poisonous pasture & hay plants (ASPCA / CliniTox Zurich), annual farrier/dental/vet calendar and beginner ownership checklist.`,
  `- [Horse Body Language, Behaviour & Pain Grimace Scale Lab (EN)](${SITE}/behaviour/) | [Pferdeverhalten & Körpersprache (DE)](${SITE}/de/pferdeverhalten/): Illustrated 5-position ear decoder, 12 posture/tail/vocal signals, interactive Horse Grimace Scale (Dalla Costa et al., 2014), Ridden Horse Pain Ethogram (Dyson et al., 2018) and safety quiz.`,
  `- [Start Here: Beginner's 8-Step Horse Roadmap (EN)](${SITE}/start-here/) | [Einstieg: Pferdewissen in 8 Schritten (DE)](${SITE}/de/einstieg/): Guided learning path for complete newcomers across size, anatomy, body language, gaits, coat colours, tack, care, toxic plants and all ${N} breeds.`,
  `- [Guess the Horse Breed Visual & Silhouette Quiz (EN)](${SITE}/quiz/) | [Pferderassen-Quiz (DE)](${SITE}/de/rassen-quiz/): Interactive visual and silhouette recognition game across 25 iconic classics or all ${N} illustrated breeds.`,
  `- [Embeddable Size Comparison Widget & Printable Posters (EN)](${SITE}/embed/) | [Widget & Druck-Poster (DE)](${SITE}/de/einbetten/): Free iframe embed builder and print-ready study sheets.`,
  "",
  "## Core Reference Hubs",
  `- [All ${N} Horse Breeds by Size](${SITE}/breeds/) | [German directory](${SITE}/de/rassen/)`,
  `- [Interactive World Horse Breed Atlas](${SITE}/origins/) | [Weltkarte der Pferderassen (DE)](${SITE}/de/herkunft/)`,
  `- [Endangered & Rare Heritage Horse Breeds Watchlist](${SITE}/conservation/) | [Bedrohte Pferderassen (DE)](${SITE}/de/bedrohte-rassen/)`,
  `- [Donkeys, Mules, Zebras & Extinct Equids](${SITE}/equids/) | [Pferdeverwandte (DE)](${SITE}/de/pferdeverwandte/)`,
  `- [Head-to-Head Breed Comparisons](${SITE}/compare/) | [German comparisons](${SITE}/de/vergleich/)`,
  `- [Horse Coat Colours (${COLOURS.length} Illustrated Coats)](${SITE}/colours/) | [German coat colours](${SITE}/de/fellfarben/)`,
  `- [Wild Horses of the World (Interactive Map)](${SITE}/wild-horses/) | [German wild horses](${SITE}/de/wildpferde/)`,
  `- [Przewalski's Horse](${SITE}/wild-horses/przewalskis-horse/) | [Przewalski-Pferd (DE)](${SITE}/de/wildpferde/przewalski-pferd/)`,
  `- [Editorial Standards & Methodology](${SITE}/about/) | [Methodik & Quellen (DE)](${SITE}/de/ueber-uns/)`,
  `- [Photo Credits](${SITE}/photo-credits/) | [Legal Notice & Privacy](${SITE}/legal-notice/)`,
  "",
  "## Coat Colours",
  ...COLOURS.map((c) => `- [${c.name}](${SITE}/colours/${c.id}/): ${c.text}`),
  "",
  "## Guides & Rankings (English)",
  ...ARTICLES.filter((a) => !a.url.startsWith("/wild-horses/")).map((a) => `- [${a.title}](${SITE}${a.url}): ${a.description}`),
  "",
  "## Complete Index",
  `- [XML Sitemap (${sitemapUrls.length} indexed EN & DE URLs)](${SITE}/sitemap.xml)`,
  "",
];
write("llms.txt", llmsLines.join("\n"));

console.log(`Built ${PAGES.length} pages (${sitemapUrls.length} indexed in sitemap.xml)`);

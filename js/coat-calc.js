/*
 * Interactive Visual Horse Coat Colour & Foal Genetics Studio (EN + DE)
 * + Interactive Face & Leg Markings Quiz.
 *
 * Implements exact Mendelian inheritance across 10 major equine coat loci:
 *   E  (Extension / MC1R)      : EE, Ee, ee
 *   A  (Agouti / ASIP)         : AA, Aa, aa
 *   Cr (Cream / SLC45A2)       : nn, nCr, CrCr
 *   D  (Dun / TBX3)            : dd, Dd, DD
 *   Z  (Silver / PMEL17)       : zz, Zz, ZZ
 *   Ch (Champagne / SLC36A1)   : chch, Chch, ChCh
 *   G  (Grey / STX17)          : gg, Gg, GG
 *   Rn (Classic Roan / KIT)    : rnrn, Rnrn
 *   TO (Tobiano / KIT)         : tt, Tt, TT
 *   O  (Frame Overo / EDNRB)   : oo, Oo   (OO -> OLWS lethal warning!)
 *   LP (Leopard Complex/TRPM1) : lplp, LPlp, LPLP
 */
(function () {
  "use strict";

  const DE = document.documentElement.lang === "de";
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

  // =========================================================================
  // PART 1: FOAL COAT COLOUR GENETICS STUDIO (/colours/calculator/ & /de/fellfarben/farbrechner/)
  // =========================================================================
  const calcRoot = document.getElementById("coat-studio");
  if (calcRoot) {
    const LOCI = [
      { id: "E", en: "Extension (Red/Black)", de: "Extension (Rot/Schwarz)", opts: [["EE", "E/E"], ["Ee", "E/e"], ["ee", "e/e"]] },
      { id: "A", en: "Agouti (Bay vs Black)", de: "Agouti (Braun vs. Rappe)", opts: [["AA", "A/A"], ["Aa", "A/a"], ["aa", "a/a"]] },
      { id: "Cr", en: "Cream (SLC45A2)", de: "Cream (SLC45A2)", opts: [["nn", "n/n"], ["nCr", "Cr/n"], ["CrCr", "Cr/Cr"]] },
      { id: "D", en: "Dun (TBX3)", de: "Falbe / Dun (TBX3)", opts: [["dd", "nd/nd"], ["Dd", "D/nd"], ["DD", "D/D"]] },
      { id: "Z", en: "Silver (PMEL17)", de: "Windfarben / Silver (PMEL17)", opts: [["zz", "n/n"], ["Zz", "Z/n"], ["ZZ", "Z/Z"]] },
      { id: "Ch", en: "Champagne (SLC36A1)", de: "Champagne (SLC36A1)", opts: [["chch", "n/n"], ["Chch", "Ch/n"], ["ChCh", "Ch/Ch"]] },
      { id: "G", en: "Grey (STX17)", de: "Schimmel (STX17)", opts: [["gg", "n/n"], ["Gg", "G/n"], ["GG", "G/G"]] },
      { id: "Rn", en: "Roan (KIT)", de: "Roan / Stichelhaar (KIT)", opts: [["rnrn", "n/n"], ["Rnrn", "Rn/n"]] },
      { id: "TO", en: "Tobiano Pinto (KIT)", de: "Tobiano-Schecke (KIT)", opts: [["tt", "n/n"], ["Tt", "TO/n"], ["TT", "TO/TO"]] },
      { id: "O", en: "Frame Overo (EDNRB)", de: "Frame Overo (EDNRB)", opts: [["oo", "n/n"], ["Oo", "O/n"]] },
      { id: "LP", en: "Leopard Complex (TRPM1)", de: "Tigerschecke / LP (TRPM1)", opts: [["lplp", "lp/lp"], ["LPlp", "LP/lp"], ["LPLP", "LP/LP"]] },
    ];

    const BASE_DEFAULT = { E: "Ee", A: "Aa", Cr: "nn", D: "dd", Z: "zz", Ch: "chch", G: "gg", Rn: "rnrn", TO: "tt", O: "oo", LP: "lplp" };

    // Visual coat presets -> realistic default heterozygous genotypes
    const COAT_PRESETS = [
      { id: "bay", en: "Bay (Ee Aa)", de: "Brauner (Ee Aa)", g: { E: "Ee", A: "Aa" } },
      { id: "bay-homo", en: "Bay — homozygous (EE AA)", de: "Brauner – reinerbig (EE AA)", g: { E: "EE", A: "AA" } },
      { id: "chestnut", en: "Chestnut / Sorrel (ee)", de: "Fuchs (ee)", g: { E: "ee", A: "Aa" } },
      { id: "black", en: "Black (Ee aa)", de: "Rappe (Ee aa)", g: { E: "Ee", A: "aa" } },
      { id: "black-homo", en: "Black — homozygous (EE aa)", de: "Rappe – reinerbig (EE aa)", g: { E: "EE", A: "aa" } },
      { id: "palomino", en: "Palomino (ee Cr/n)", de: "Palomino / Isabell (ee Cr/n)", g: { E: "ee", A: "aa", Cr: "nCr" } },
      { id: "buckskin", en: "Buckskin (Ee Aa Cr/n)", de: "Buckskin (Ee Aa Cr/n)", g: { E: "Ee", A: "Aa", Cr: "nCr" } },
      { id: "smoky-black", en: "Smoky black (Ee aa Cr/n)", de: "Smoky Black (Ee aa Cr/n)", g: { E: "Ee", A: "aa", Cr: "nCr" } },
      { id: "cremello", en: "Cremello (ee Cr/Cr)", de: "Cremello (ee Cr/Cr)", g: { E: "ee", A: "aa", Cr: "CrCr" } },
      { id: "perlino", en: "Perlino (EE AA Cr/Cr)", de: "Perlino (EE AA Cr/Cr)", g: { E: "EE", A: "AA", Cr: "CrCr" } },
      { id: "dun", en: "Bay dun (Ee Aa D/nd)", de: "Braunfalbe (Ee Aa D/nd)", g: { E: "Ee", A: "Aa", D: "Dd" } },
      { id: "red-dun", en: "Red dun (ee D/nd)", de: "Fuchsfalbe (ee D/nd)", g: { E: "ee", A: "aa", D: "Dd" } },
      { id: "grullo", en: "Grullo / Blue dun (EE aa D/nd)", de: "Mausfalbe / Grullo (EE aa D/nd)", g: { E: "EE", A: "aa", D: "Dd" } },
      { id: "silver-dapple", en: "Silver dapple (EE aa Z/n)", de: "Windfarben (EE aa Z/n)", g: { E: "EE", A: "aa", Z: "Zz" } },
      { id: "champagne", en: "Amber champagne (Ee Aa Ch/n)", de: "Amber Champagne (Ee Aa Ch/n)", g: { E: "Ee", A: "Aa", Ch: "Chch" } },
      { id: "grey", en: "Grey — over bay (Ee Aa G/n)", de: "Schimmel – Brauner-Basis (Ee Aa G/n)", g: { E: "Ee", A: "Aa", G: "Gg" } },
      { id: "roan", en: "Bay roan (Ee Aa Rn/n)", de: "Braunschimmel / Bay Roan (Ee Aa Rn/n)", g: { E: "Ee", A: "Aa", Rn: "Rnrn" } },
      { id: "pinto", en: "Bay Tobiano pinto (Ee Aa TO/n)", de: "Braunschecke Tobiano (Ee Aa TO/n)", g: { E: "Ee", A: "Aa", TO: "Tt" } },
      { id: "overo", en: "Bay Frame Overo (Ee Aa O/n)", de: "Braun-Overo (Ee Aa O/n)", g: { E: "Ee", A: "Aa", O: "Oo" } },
      { id: "leopard-spotted", en: "Leopard spotted (Ee Aa LP/lp)", de: "Tigerschecke (Ee Aa LP/lp)", g: { E: "Ee", A: "Aa", LP: "LPlp" } },
    ];

    const FAMOUS_CROSSES = DE
      ? [
          ["Palomino × Palomino", "palomino", "palomino"],
          ["Cremello × Fuchs (100 % Palomino)", "cremello", "chestnut"],
          ["Perlino × Fuchs (100 % Buckskin)", "perlino", "chestnut"],
          ["Buckskin × Mausfalbe", "buckskin", "grullo"],
          ["Windfarben × Rappe", "silver-dapple", "black-homo"],
          ["Schimmel × Brauner", "grey", "bay"],
          ["Frame Overo × Frame Overo (OLWS!)", "overo", "overo"],
          ["Tobiano × Tigerschecke", "pinto", "leopard-spotted"],
        ]
      : [
          ["Palomino × Palomino", "palomino", "palomino"],
          ["Cremello × Chestnut (100% Palomino)", "cremello", "chestnut"],
          ["Perlino × Chestnut (100% Buckskin)", "perlino", "chestnut"],
          ["Buckskin × Grullo", "buckskin", "grullo"],
          ["Silver dapple × Black", "silver-dapple", "black-homo"],
          ["Grey × Bay", "grey", "bay"],
          ["Frame Overo × Frame Overo (OLWS!)", "overo", "overo"],
          ["Tobiano × Leopard spotted", "pinto", "leopard-spotted"],
        ];

    const COLOUR_URLS_DE = {
      bay: "/de/fellfarben/brauner/",
      chestnut: "/de/fellfarben/fuchs/",
      black: "/de/fellfarben/rappe/",
      palomino: "/de/fellfarben/palomino/",
      buckskin: "/de/fellfarben/buckskin/",
      "smoky-black": "/de/fellfarben/smoky-black/",
      cremello: "/de/fellfarben/cremello/",
      perlino: "/de/fellfarben/perlino/",
      dun: "/de/fellfarben/falbe/",
      "red-dun": "/de/fellfarben/fuchsfalbe/",
      grullo: "/de/fellfarben/mausfalbe/",
      "silver-dapple": "/de/fellfarben/windfarben/",
      champagne: "/de/fellfarben/champagne/",
      grey: "/de/fellfarben/schimmel/",
      roan: "/de/fellfarben/stichelhaarig/",
      pinto: "/de/fellfarben/schecke/",
      "leopard-spotted": "/de/fellfarben/tigerschecke/",
      "dominant-white": "/de/fellfarben/dominant-weiss/",
    };

    const colourUrl = (id) => (DE ? COLOUR_URLS_DE[id] || "/de/fellfarben/" : `/colours/${id}/`);

    function makeGeno(presetId) {
      const p = COAT_PRESETS.find((x) => x.id === presetId) || COAT_PRESETS[0];
      return { ...BASE_DEFAULT, ...p.g };
    }

    // Gamete expansion for one diploid genotype string
    const GAMETES = {
      EE: [["E", 1]], Ee: [["E", 0.5], ["e", 0.5]], ee: [["e", 1]],
      AA: [["A", 1]], Aa: [["A", 0.5], ["a", 0.5]], aa: [["a", 1]],
      nn: [["n", 1]], nCr: [["n", 0.5], ["Cr", 0.5]], CrCr: [["Cr", 1]],
      dd: [["d", 1]], Dd: [["D", 0.5], ["d", 0.5]], DD: [["D", 1]],
      zz: [["z", 1]], Zz: [["Z", 0.5], ["z", 0.5]], ZZ: [["Z", 1]],
      chch: [["ch", 1]], Chch: [["Ch", 0.5], ["ch", 0.5]], ChCh: [["Ch", 1]],
      gg: [["g", 1]], Gg: [["G", 0.5], ["g", 0.5]], GG: [["G", 1]],
      rnrn: [["rn", 1]], Rnrn: [["Rn", 0.5], ["rn", 0.5]],
      tt: [["t", 1]], Tt: [["T", 0.5], ["t", 0.5]], TT: [["T", 1]],
      oo: [["o", 1]], Oo: [["O", 0.5], ["o", 0.5]],
      lplp: [["lp", 1]], LPlp: [["LP", 0.5], ["lp", 0.5]], LPLP: [["LP", 1]],
    };

    // Canonical offspring genotype counts for a single locus
    function crossLocus(a, b) {
      const out = {};
      const ga = GAMETES[a] || [[a, 1]];
      const gb = GAMETES[b] || [[b, 1]];
      for (const [x, px] of ga) {
        for (const [y, py] of gb) {
          const domOrder = (t) => (/^[A-Z]/.test(t) ? 0 : 1);
          const pair = domOrder(x) <= domOrder(y) ? [x, y] : [y, x];
          // Special canonical string for Cream: nCr / CrCr / nn
          let key;
          if (x === "Cr" && y === "Cr") key = "CrCr";
          else if (x === "Cr" || y === "Cr") key = "nCr";
          else if (x === "n" && y === "n") key = "nn";
          else key = pair[0] + pair[1];
          out[key] = (out[key] || 0) + px * py;
        }
      }
      return Object.entries(out);
    }

    // Interpret a full 11-locus genotype into phenotype name, image id, colour link, formula, and health alerts
    function describeGenotype(g) {
      const alerts = [];
      if (g.O === "OO") {
        return {
          key: "olws",
          name: DE ? "Lethal White Overo (OLWS – letal)" : "Overo Lethal White Syndrome (OLWS — lethal)",
          img: "dominant-white",
          linkId: "pinto",
          formula: "O/O (EDNRB)",
          note: DE
            ? "Reinerbiges Frame Overo (O/O) führt zu einem nicht lebensfähigen Fohlen mit unterentwickeltem Darm. Diese Anpaarung sollte unbedingt vermieden werden."
            : "Homozygous Frame Overo (O/O) causes fatal colonic aganglionosis; foals do not survive. Avoid breeding two O/n horses together.",
          lethal: true,
          alerts: ["OLWS"],
        };
      }

      const hasE = g.E !== "ee";
      const hasA = g.A !== "aa";
      const cr = g.Cr === "CrCr" ? 2 : g.Cr === "nCr" ? 1 : 0;
      const hasD = g.D !== "dd";
      const hasZ = g.Z !== "zz";
      const hasCh = g.Ch !== "chch";
      const hasG = g.G !== "gg";
      const hasRn = g.Rn !== "rnrn";
      const hasTO = g.TO !== "tt";
      const hasO = g.O === "Oo";
      const hasLP = g.LP !== "lplp";

      if (g.Z === "ZZ") alerts.push(DE ? "Z/Z: erhöhtes MCOA-Augenrisiko" : "Z/Z: elevated MCOA eye risk");
      if (g.LP === "LPLP") alerts.push(DE ? "LP/LP: Nachtblindheit (CSNB)" : "LP/LP: night blindness (CSNB)");

      // 1. Base + Cream
      let baseEn, baseDe, imgId, linkId;
      if (!hasE) {
        if (cr === 2) { baseEn = "Cremello"; baseDe = "Cremello"; imgId = "cremello"; linkId = "cremello"; }
        else if (cr === 1) { baseEn = "Palomino"; baseDe = "Palomino"; imgId = "palomino"; linkId = "palomino"; }
        else { baseEn = "Chestnut"; baseDe = "Fuchs"; imgId = "chestnut"; linkId = "chestnut"; }
      } else if (hasA) {
        if (cr === 2) { baseEn = "Perlino"; baseDe = "Perlino"; imgId = "perlino"; linkId = "perlino"; }
        else if (cr === 1) { baseEn = "Buckskin"; baseDe = "Buckskin"; imgId = "buckskin"; linkId = "buckskin"; }
        else { baseEn = "Bay"; baseDe = "Brauner"; imgId = "bay"; linkId = "bay"; }
      } else {
        if (cr === 2) { baseEn = "Smoky cream"; baseDe = "Smoky Cream"; imgId = "cremello"; linkId = "cremello"; }
        else if (cr === 1) { baseEn = "Smoky black"; baseDe = "Smoky Black"; imgId = "smoky-black"; linkId = "smoky-black"; }
        else { baseEn = "Black"; baseDe = "Rappe"; imgId = "black"; linkId = "black"; }
      }

      // 2. Champagne (SLC36A1)
      if (hasCh) {
        if (cr === 2) {
          baseEn = `${baseEn} champagne`;
          baseDe = `${baseDe} Champagne`;
        } else if (cr === 1) {
          baseEn = !hasE ? "Gold cream champagne" : hasA ? "Amber cream champagne" : "Classic cream champagne";
          baseDe = !hasE ? "Gold-Cream Champagne" : hasA ? "Amber-Cream Champagne" : "Classic-Cream Champagne";
          imgId = "champagne";
          linkId = "champagne";
        } else {
          baseEn = !hasE ? "Gold champagne" : hasA ? "Amber champagne" : "Classic champagne";
          baseDe = !hasE ? "Gold Champagne" : hasA ? "Amber Champagne" : "Classic Champagne";
          imgId = "champagne";
          linkId = "champagne";
        }
      }

      // 3. Dun (TBX3)
      if (hasD) {
        if (cr === 0 && !hasCh) {
          if (!hasE) { baseEn = "Red dun"; baseDe = "Fuchsfalbe (Red Dun)"; imgId = "red-dun"; linkId = "red-dun"; }
          else if (hasA) { baseEn = "Bay dun"; baseDe = "Braunfalbe (Dun)"; imgId = "dun"; linkId = "dun"; }
          else { baseEn = "Grullo (Black dun)"; baseDe = "Mausfalbe (Grullo)"; imgId = "grullo"; linkId = "grullo"; }
        } else {
          baseEn = `${baseEn} dun`;
          baseDe = `${baseDe}-Falbe`;
          if (cr === 1 && hasE && !hasCh) { imgId = hasA ? "dun" : "grullo"; linkId = hasA ? "dun" : "grullo"; }
        }
      }

      // 4. Silver (PMEL17 — only visible on black pigment E_)
      if (hasZ && hasE && cr < 2) {
        if (!hasA && cr === 0 && !hasD && !hasCh) {
          baseEn = "Silver dapple (Silver black)";
          baseDe = "Windfarben (Silver Black)";
          imgId = "silver-dapple";
          linkId = "silver-dapple";
        } else {
          baseEn = `Silver ${baseEn.toLowerCase()}`;
          baseDe = `Windfarben (${baseDe})`;
          if (!hasD && !hasCh) { imgId = "silver-dapple"; linkId = "silver-dapple"; }
        }
      }

      // 5. Patterns & modifiers (Roan, Pinto, Leopard, Grey)
      const modsEn = [];
      const modsDe = [];
      if (hasRn) {
        modsEn.push("roan");
        modsDe.push("Roan");
        if (!hasTO && !hasO && !hasLP && !hasG && cr === 0 && !hasD && !hasCh && !(hasZ && hasE)) {
          imgId = "roan";
          linkId = "roan";
        }
      }
      if (hasTO && hasO) {
        modsEn.push("tovero pinto");
        modsDe.push("Tovero-Schecke");
        if (!hasG) { imgId = "pinto"; linkId = "pinto"; }
      } else if (hasTO) {
        modsEn.push("tobiano pinto");
        modsDe.push("Tobiano-Schecke");
        if (!hasG) { imgId = "pinto"; linkId = "pinto"; }
      } else if (hasO) {
        modsEn.push("frame overo");
        modsDe.push("Frame Overo");
        if (!hasG) { imgId = "pinto"; linkId = "pinto"; }
      }
      if (hasLP) {
        modsEn.push(g.LP === "LPLP" ? "leopard complex (homozygous LP/LP)" : "leopard spotted");
        modsDe.push(g.LP === "LPLP" ? "Tigerschecke (reinerbig LP/LP)" : "Tigerschecke");
        if (!hasG) { imgId = "leopard-spotted"; linkId = "leopard-spotted"; }
      }

      let nameEn = modsEn.length ? `${baseEn} ${modsEn.join(" + ")}` : baseEn;
      let nameDe = modsDe.length ? `${baseDe} · ${modsDe.join(" + ")}` : baseDe;

      if (hasG) {
        nameEn = `Grey (born ${nameEn.toLowerCase()})`;
        nameDe = `Schimmel (geboren als ${nameDe})`;
        imgId = "grey";
        linkId = "grey";
      }

      // Build concise formula string showing active loci
      const parts = [g.E, g.A];
      if (cr === 1) parts.push("Cr/n"); else if (cr === 2) parts.push("Cr/Cr");
      if (hasD) parts.push(g.D === "DD" ? "D/D" : "D/nd");
      if (hasZ) parts.push(g.Z === "ZZ" ? "Z/Z" : "Z/n");
      if (hasCh) parts.push(g.Ch === "ChCh" ? "Ch/Ch" : "Ch/n");
      if (hasG) parts.push(g.G === "GG" ? "G/G" : "G/n");
      if (hasRn) parts.push("Rn/n");
      if (hasTO) parts.push(g.TO === "TT" ? "TO/TO" : "TO/n");
      if (hasO) parts.push("O/n");
      if (hasLP) parts.push(g.LP === "LPLP" ? "LP/LP" : "LP/lp");

      const name = DE ? nameDe : nameEn;
      return {
        key: `${name}|${imgId}|${alerts.join(",")}`,
        name,
        img: imgId,
        linkId,
        formula: parts.join(" · "),
        lethal: false,
        alerts,
      };
    }

    function computeCross(sire, dam) {
      // Only expand loci where at least one parent differs from wild-type recessive / or E,A always active
      let dist = [{ g: {}, p: 1 }];
      for (const l of LOCI) {
        const outcomes = crossLocus(sire[l.id], dam[l.id]);
        if (outcomes.length === 1) {
          const [val] = outcomes[0];
          for (const row of dist) row.g[l.id] = val;
        } else {
          const next = [];
          for (const row of dist) {
            for (const [val, prob] of outcomes) {
              next.push({ g: { ...row.g, [l.id]: val }, p: row.p * prob });
            }
          }
          dist = next;
        }
      }
      // Aggregate identical phenotypes
      const byPheno = new Map();
      for (const row of dist) {
        const d = describeGenotype(row.g);
        const cur = byPheno.get(d.key);
        if (cur) {
          cur.prob += row.p;
        } else {
          byPheno.set(d.key, { ...d, prob: row.p });
        }
      }
      return [...byPheno.values()].sort((a, b) => (b.lethal ? 1 : 0) - (a.lethal ? 1 : 0) || b.prob - a.prob);
    }

    // Parse URL hash preloads (#sire=palomino&dam=chestnut)
    const hp = new URLSearchParams(location.hash.replace(/^#/, ""));
    let sire = makeGeno(hp.get("sire") || "palomino");
    let dam = makeGeno(hp.get("dam") || "palomino");
    let explorer = makeGeno(hp.get("coat") || "bay");
    let mode = hp.get("mode") === "explorer" ? "explorer" : "foal";
    let showDna = false;

    const presetOptionsHtml = (selectedId) =>
      COAT_PRESETS.map((p) => `<option value="${p.id}"${p.id === selectedId ? " selected" : ""}>${esc(DE ? p.de : p.en)}</option>`).join("");

    function renderParentCard(role, geno, presetVal) {
      const desc = describeGenotype(geno);
      const title = role === "sire" ? (DE ? "Vater (Hengst)" : "Sire (Stallion)") : (DE ? "Mutter (Stute)" : "Dam (Mare)");
      return `<div class="parent-card" data-role="${role}">
        <div class="parent-head">
          <h3>${title}</h3>
          <span class="geno-pill">${esc(desc.formula)}</span>
        </div>
        <div class="parent-preview">
          <img src="/img/colours/web/${desc.img}.webp" alt="${esc(desc.name)}" width="240" height="211" />
          <div>
            <strong>${esc(desc.name)}</strong>
            <label class="muted small" style="display:block;margin-top:8px;">${DE ? "Fellfarbe wählen:" : "Pick coat preset:"}
              <select class="parent-preset" data-role="${role}">${presetOptionsHtml(presetVal)}</select>
            </label>
          </div>
        </div>
        <div class="dna-grid"${showDna ? "" : " hidden"}>
          ${LOCI.map((l) => `<label class="dna-row"><span>${esc(DE ? l.de : l.en)}</span><select data-role="${role}" data-locus="${l.id}">${l.opts.map(([v, lbl]) => `<option value="${v}"${geno[l.id] === v ? " selected" : ""}>${lbl}</option>`).join("")}</select></label>`).join("")}
        </div>
      </div>`;
    }

    let sirePreset = hp.get("sire") || "palomino";
    let damPreset = hp.get("dam") || "palomino";

    function render() {
      const results = computeCross(sire, dam);
      const hasLethal = results.some((r) => r.lethal);
      const expDesc = describeGenotype(explorer);
      const pctFmt = (p) => {
        const v = p * 100;
        const s = v >= 10 || Math.abs(v - Math.round(v)) < 0.05 ? String(Math.round(v * 10) / 10) : v.toFixed(2);
        return (DE ? s.replace(".", ",") : s) + "%";
      };

      calcRoot.innerHTML = `
      <div class="studio-tabs" role="tablist">
        <button type="button" role="tab" data-tab="foal" aria-selected="${mode === "foal"}">${DE ? "Fohlenfarben-Rechner (Hengst × Stute)" : "Foal coat colour predictor (Sire × Dam)"}</button>
        <button type="button" role="tab" data-tab="explorer" aria-selected="${mode === "explorer"}">${DE ? "Gen-zu-Farbe-Baukasten" : "Build a coat from genes"}</button>
      </div>

      ${mode === "foal" ? `
      <div class="studio-presets">
        <span class="control-label">${DE ? "Beliebte Anpaarungen:" : "Popular crosses:"}</span>
        <div class="presets">
          ${FAMOUS_CROSSES.map(([lbl, s, d]) => `<button type="button" data-cross="${s}|${d}">${esc(lbl)}</button>`).join("")}
        </div>
      </div>

      <div class="parent-grid">
        ${renderParentCard("sire", sire, sirePreset)}
        ${renderParentCard("dam", dam, damPreset)}
      </div>

      <div class="dna-toggle-bar">
        <button type="button" class="btn-ghost" id="toggle-dna">${showDna ? (DE ? "DNA-Genotypen ausblenden" : "Hide DNA genotype controls") : (DE ? "Exakte DNA-Genotypen anpassen (11 Genorte)" : "Fine-tune exact DNA genotypes (11 loci)")}</button>
        <span class="muted small">${DE ? "Exakte Mendelsche Kreuzung über 11 Pferdefarb-Genorte." : "Exact Mendelian cross across 11 equine coat loci."}</span>
      </div>

      ${hasLethal ? `<div class="alert-danger" role="alert"><strong>${DE ? "Zucht-Warnung: Overo Lethal White Syndrome (OLWS)" : "Breeding alert: Overo Lethal White Syndrome (OLWS)"}</strong> — ${DE ? "25 % der Fohlen aus dieser Anpaarung erben zwei Kopien des Frame-Overo-Gens (O/O, EDNRB) und sind nicht lebensfähig. Zwei O/n-Träger dürfen nicht miteinander verpaart werden." : "25% of foals from this cross inherit two Frame Overo alleles (O/O in EDNRB), which is fatal shortly after birth. Never cross two O/n carriers."}</div>` : ""}

      <section class="card" aria-live="polite">
        <div class="card-head">
          <h2>${DE ? `Mögliche Fohlenfarben (${results.length})` : `Possible foal coat colours (${results.length})`}</h2>
          <span class="muted small">${DE ? "Summe der Wahrscheinlichkeiten: 100 %" : "Probabilities sum to 100%"}</span>
        </div>
        <div class="foal-grid">
          ${results.map((r) => `<div class="foal-card${r.lethal ? " foal-lethal" : ""}">
            <div class="foal-top">
              <img src="/img/colours/web/${r.img}.webp" alt="${esc(r.name)}" loading="lazy" width="140" height="123" />
              <div class="foal-meta">
                <div class="foal-pct">${pctFmt(r.prob)}</div>
                <div class="foal-name">${esc(r.name)}</div>
                <div class="geno-pill">${esc(r.formula)}</div>
              </div>
            </div>
            <div class="foal-bar"><span style="width:${Math.min(100, r.prob * 100).toFixed(1)}%"></span></div>
            ${r.note ? `<p class="small" style="margin:6px 0 0;color:color-mix(in srgb, #991b1b 55%, var(--ink));">${esc(r.note)}</p>` : ""}
            ${r.alerts.length && !r.lethal ? `<p class="small muted" style="margin:6px 0 0;">⚠ ${esc(r.alerts.join(" · "))}</p>` : ""}
            <a class="small" style="display:inline-block;margin-top:6px;font-weight:600;" href="${colourUrl(r.linkId)}">${DE ? "Farbprofil ansehen →" : "Open colour guide →"}</a>
          </div>`).join("")}
        </div>
      </section>
      ` : `
      <div class="explorer-grid">
        <div class="card explorer-stage">
          <span class="geno-pill">${esc(expDesc.formula)}</span>
          <h2 style="margin:8px 0 6px;">${esc(expDesc.name)}</h2>
          <figure class="coat-stage" style="margin:10px 0;"><img src="/img/colours/web/${expDesc.img}.webp" alt="${esc(expDesc.name)}" /></figure>
          ${expDesc.alerts.length ? `<p class="small" style="color:var(--accent);font-weight:600;">⚠ ${esc(expDesc.alerts.join(" · "))}</p>` : ""}
          <p class="small" style="margin:8px 0 0;"><a class="btn-ghost" href="${colourUrl(expDesc.linkId)}">${DE ? "Vollständigen Ratgeber zu dieser Farbe lesen →" : "Read full guide for this coat colour →"}</a></p>
        </div>
        <div class="card">
          <h3 style="margin-top:0;">${DE ? "Gene kombinieren" : "Toggle equine coat genes"}</h3>
          <p class="muted small" style="margin-top:-4px;">${DE ? "Schalte Grundfarben, Aufhellungen und Scheckungsgene um und sieh sofort das genetische Ergebnis." : "Switch base alleles, dilutions and white-pattern genes on or off to see how they combine."}</p>
          <div class="dna-grid">
            ${LOCI.map((l) => `<label class="dna-row"><span>${esc(DE ? l.de : l.en)}</span><select data-role="explorer" data-locus="${l.id}">${l.opts.map(([v, lbl]) => `<option value="${v}"${explorer[l.id] === v ? " selected" : ""}>${lbl}</option>`).join("")}</select></label>`).join("")}
          </div>
          <div style="margin-top:12px;"><button type="button" class="btn-ghost" id="reset-explorer">${DE ? "Auf Brauner zurücksetzen" : "Reset to Bay"}</button></div>
        </div>
      </div>
      `}
      `;

      // Bind events
      calcRoot.querySelectorAll("[data-tab]").forEach((btn) =>
        btn.addEventListener("click", () => { mode = btn.dataset.tab; render(); })
      );
      calcRoot.querySelectorAll("[data-cross]").forEach((btn) =>
        btn.addEventListener("click", () => {
          const [s, d] = btn.dataset.cross.split("|");
          sirePreset = s; damPreset = d;
          sire = makeGeno(s); dam = makeGeno(d);
          render();
        })
      );
      calcRoot.querySelectorAll("select.parent-preset").forEach((sel) =>
        sel.addEventListener("change", () => {
          if (sel.dataset.role === "sire") { sirePreset = sel.value; sire = makeGeno(sel.value); }
          else { damPreset = sel.value; dam = makeGeno(sel.value); }
          render();
        })
      );
      calcRoot.querySelectorAll("select[data-locus]").forEach((sel) =>
        sel.addEventListener("change", () => {
          const r = sel.dataset.role;
          if (r === "sire") sire[sel.dataset.locus] = sel.value;
          else if (r === "dam") dam[sel.dataset.locus] = sel.value;
          else explorer[sel.dataset.locus] = sel.value;
          render();
        })
      );
      const tBtn = document.getElementById("toggle-dna");
      if (tBtn) tBtn.addEventListener("click", () => { showDna = !showDna; render(); });
      const rBtn = document.getElementById("reset-explorer");
      if (rBtn) rBtn.addEventListener("click", () => { explorer = makeGeno("bay"); render(); });
    }

    render();
  }

  // =========================================================================
  // PART 2: INTERACTIVE FACE & LEG MARKINGS QUIZ (/colours/markings/ & /de/fellfarben/abzeichen/)
  // =========================================================================
  const quizRoot = document.getElementById("markings-quiz");
  if (quizRoot) {
    const cards = [...document.querySelectorAll("[data-mark-id]")].map((el) => ({
      id: el.dataset.markId,
      kind: el.dataset.markKind,
      name: el.dataset.markName,
      svg: el.querySelector("svg") ? el.querySelector("svg").outerHTML : "",
    }));
    if (cards.length >= 4) {
      let score = 0;
      let total = 0;
      let current = null;
      let answered = false;

      function nextQ() {
        answered = false;
        const pick = cards[Math.floor(Math.random() * cards.length)];
        const pool = cards.filter((c) => c.kind === pick.kind && c.id !== pick.id).sort(() => Math.random() - 0.5).slice(0, 3);
        const choices = [pick, ...pool].sort(() => Math.random() - 0.5);
        current = { pick, choices };
        drawQuiz();
      }

      function drawQuiz(chosenId = null) {
        const { pick, choices } = current;
        const kindLbl = pick.kind === "face"
          ? (DE ? "Welches Kopfabzeichen ist das?" : "Which face marking is this?")
          : (DE ? "Welches Beinabzeichen ist das?" : "Which leg marking is this?");
        quizRoot.innerHTML = `
          <div class="quiz-box">
            <div class="quiz-visual">${pick.svg}</div>
            <div class="quiz-body">
              <div class="quiz-meta"><strong>${kindLbl}</strong><span class="muted small">${DE ? `Punkte: ${score} / ${total}` : `Score: ${score} / ${total}`}</span></div>
              <div class="quiz-opts">
                ${choices.map((c) => {
                  let cls = "quiz-opt";
                  if (answered) {
                    if (c.id === pick.id) cls += " is-right";
                    else if (c.id === chosenId) cls += " is-wrong";
                  }
                  return `<button type="button" class="${cls}" data-ans="${c.id}"${answered ? " disabled" : ""}>${esc(c.name)}</button>`;
                }).join("")}
              </div>
              ${answered ? `<div class="quiz-next"><button type="button" class="btn" id="quiz-next-btn">${DE ? "Nächste Frage →" : "Next marking →"}</button></div>` : ""}
            </div>
          </div>`;

        quizRoot.querySelectorAll("[data-ans]").forEach((btn) =>
          btn.addEventListener("click", () => {
            if (answered) return;
            answered = true;
            total++;
            if (btn.dataset.ans === pick.id) score++;
            drawQuiz(btn.dataset.ans);
          })
        );
        const nxt = document.getElementById("quiz-next-btn");
        if (nxt) nxt.addEventListener("click", nextQ);
      }

      nextQ();
    }
  }
})();

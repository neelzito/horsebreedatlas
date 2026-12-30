#!/usr/bin/env python3
"""Extract compact Robinson-projection country SVG paths + EN/DE names from
../Explain my World Apps/content/atlas/ into tools/site/atlas-world.json.

Run once (or whenever updating map data) so HorseBreedAtlas stays 100% self-contained.
"""
import json
import os

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
ATLAS_DIR = os.path.normpath(os.path.join(ROOT, "..", "Explain my World Apps", "content", "atlas"))
OUT_PATH = os.path.join(ROOT, "tools", "site", "atlas-world.json")

W = 1000.0


def fmt_n(v):
    s = f"{v:.1f}"
    return s[:-2] if s.endswith(".0") else s


def main():
    wm = json.load(open(os.path.join(ATLAS_DIR, "world_map.json"), encoding="utf-8"))
    countries = json.load(open(os.path.join(ATLAS_DIR, "countries.json"), encoding="utf-8"))
    by_iso = {c["id"]: c for c in countries}

    # world_map.json uses isotropic Robinson coordinates: x in [0.02, 1.0], y in [0.008, 0.427] (excl. AQ)
    H = 445.0

    regions = []
    for r in wm["regions"]:
        iso = r.get("iso") or r.get("id")
        if iso == "AQ":  # skip Antarctica to keep horse-inhabited world large & clear
            continue
        parts = []
        for poly in r.get("polygons", []):
            if len(poly) < 3:
                continue
            pts = [f"{fmt_n(x * W)},{fmt_n(y * W + 8.0)}" for x, y in poly]
            parts.append("M" + "L".join(pts) + "Z")
        if not parts:
            continue
        meta = by_iso.get(iso, {})
        names = meta.get("name", {})
        en = names.get("en") or r.get("name") or iso
        de = names.get("de") or en
        lp = r.get("labelPoint") or [0.5, 0.22]
        regions.append({
            "id": iso,
            "c": r.get("continentId") or meta.get("continentId") or "other",
            "en": en,
            "de": de,
            "x": round(lp[0] * W, 1),
            "y": round(lp[1] * W + 8.0, 1),
            "d": "".join(parts),
        })

    out = {"w": int(W), "h": round(H), "regions": regions}
    with open(OUT_PATH, "w", encoding="utf-8") as fh:
        json.dump(out, fh, ensure_ascii=False, separators=(",", ":"))
    sz = os.path.getsize(OUT_PATH)
    print(f"Wrote {OUT_PATH}: {len(regions)} countries, {sz // 1024} KB (viewBox 0 0 {out['w']} {out['h']})")


if __name__ == "__main__":
    main()

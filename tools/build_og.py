#!/usr/bin/env python3
"""Render social preview images (og:image, 1200x630) and favicons for Horse Breed Atlas.

Adapted from ../Dog comparison/tools/build_og.py.
Called by tools/build_site.js, which pipes a JSON list of jobs to stdin:
  [{ "out": "img/og/breeds/arabian.png", "kind": "breed" | "site",
     "kicker": str, "title": str, "lines": [[text, style], ...],
     "horses": [{ "img": "img/horses/web/arabian.webp", "maxX": w, "maxY": h,
                  "hCm": withers height, "name": str, "sub": str, "color": "#hex", "muted": bool }] }]
"""
import hashlib, json, os, sys
from PIL import Image, ImageDraw, ImageFont

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OG_DIR = os.path.join(ROOT, "img", "og")
MANIFEST = os.path.join(OG_DIR, "manifest.json")
VERSION = "2"

W, H = 1200, 630
BG, INK, INK2, INK3, ACCENT, LINE = "#f6f3ee", "#1f1d1a", "#5c564d", "#8c857a", "#a7421d", "#ded8cd"
GROUND = 512

AVENIR = "/System/Library/Fonts/Avenir Next.ttc"
FONTS = {
    "serif": [("/System/Library/Fonts/Supplemental/Georgia Bold.ttf", 0), ("DejaVuSerif-Bold.ttf", 0)],
    "demi": [(AVENIR, 2), ("DejaVuSans-Bold.ttf", 0)],
    "medium": [(AVENIR, 5), ("DejaVuSans.ttf", 0)],
    "regular": [(AVENIR, 7), ("DejaVuSans.ttf", 0)],
}
_cache = {}
_imgs = {}
_hashes = {}


def _font(paths, size):
    for p, idx in paths:
        try:
            return ImageFont.truetype(p, size, index=idx)
        except OSError:
            continue
    return ImageFont.load_default(size)


def font(kind, size):
    key = (kind, size)
    if key not in _cache:
        _cache[key] = _font(FONTS[kind], size)
    return _cache[key]


def text_w(d, s, f):
    return d.textlength(s, font=f)


def fit(d, s, kind, size, max_w, min_size=14):
    while size > min_size and text_w(d, s, font(kind, size)) > max_w:
        size -= 1
    return font(kind, size)


def wrap(d, s, kind, size, max_w, max_lines=2, min_size=34):
    for sz in range(size, min_size - 1, -2):
        f = font(kind, sz)
        lines, cur = [], ""
        for word in s.split():
            t = f"{cur} {word}".strip()
            if text_w(d, t, f) <= max_w:
                cur = t
            else:
                if cur:
                    lines.append(cur)
                cur = word
        lines.append(cur)
        if len(lines) <= max_lines and all(text_w(d, l, f) <= max_w for l in lines):
            return f, lines
    return font(kind, min_size), [s]


def horse_img(rel):
    if rel not in _imgs:
        _imgs[rel] = Image.open(os.path.join(ROOT, rel)).convert("RGBA")
    return _imgs[rel]


def draw_scene(im, d, horses, x0, x1, top, ground):
    max_h = max(g["hCm"] for g in horses)
    gap = 0.14 * max_h
    total_cm = sum(g["maxX"] * g["hCm"] for g in horses) + gap * (len(horses) - 1)
    max_top = max(g["maxY"] * g["hCm"] for g in horses)
    k = min((x1 - x0) / total_cm, (ground - top) / max_top)
    x = x0 + ((x1 - x0) - total_cm * k) / 2
    centres = []
    for g in horses:
        w, h = g["maxX"] * g["hCm"] * k, g["maxY"] * g["hCm"] * k
        src = horse_img(g["img"])
        pic = src.resize((max(1, round(w)), max(1, round(h))), Image.LANCZOS)
        im.alpha_composite(pic, (round(x), round(ground - h)))
        d.rounded_rectangle([x + w * 0.08, ground + 4, x + w * 0.92, ground + 9], 3, fill=g["color"])
        centres.append(x + w / 2)
        x += w + gap * k
    d.line([x0 - 10, ground + 1, x1 + 10, ground + 1], fill=LINE, width=2)

    slot = (x1 - x0) / len(horses) - 10
    labs = []
    for g, c in zip(horses, centres):
        fn = fit(d, g["name"], "demi", 22, slot)
        fs = fit(d, g["sub"], "regular", 18, slot)
        w = max(text_w(d, g["name"], fn), text_w(d, g["sub"], fs))
        labs.append([c - w / 2, w, g, fn, fs])
    for i in range(1, len(labs)):
        prev = labs[i - 1]
        labs[i][0] = max(labs[i][0], prev[0] + prev[1] + 16)
    over = labs[-1][0] + labs[-1][1] - (x1 + 24)
    if over > 0:
        for l in labs:
            l[0] -= over
        for i in range(len(labs) - 2, -1, -1):
            labs[i][0] = min(labs[i][0], labs[i + 1][0] - labs[i][1] - 16)
    for lx, w, g, fn, fs in labs:
        nw, sw = text_w(d, g["name"], fn), text_w(d, g["sub"], fs)
        d.text((lx + (w - nw) / 2, ground + 18), g["name"], font=fn, fill=INK3 if g.get("muted") else INK)
        d.text((lx + (w - sw) / 2, ground + 48), g["sub"], font=fs, fill=INK3)


STYLES = {"fact": ("medium", 26, INK2), "small": ("regular", 20, INK3)}


def render(job):
    im = Image.new("RGBA", (W, H), BG)
    d = ImageDraw.Draw(im)
    if job["kind"] == "breed":
        left, col_w = 60, 470
        y = 66
        d.text((left, y), job["kicker"].upper(), font=font("demi", 19), fill=ACCENT)
        y += 38
        f, lines = wrap(d, job["title"], "serif", 62, col_w)
        lh = f.size * 1.12
        for l in lines:
            d.text((left, y), l, font=f, fill=INK)
            y += lh
        y += 18
        for text, style in job["lines"]:
            kind, size, col = STYLES[style]
            ff = fit(d, text, kind, size, col_w)
            d.text((left, y), text, font=ff, fill=col)
            y += size * (1.55 if style == "fact" else 1.85)
        draw_scene(im, d, job["horses"], 565, 1148, 66, GROUND)
        d.text((left, 562), "horsebreedatlas.com", font=font("demi", 22), fill=INK2)
    elif job["kind"] == "colour":
        left, col_w = 60, 480
        y = 66
        d.text((left, y), job["kicker"].upper(), font=font("demi", 19), fill=ACCENT)
        y += 38
        f, lines = wrap(d, job["title"], "serif", 62, col_w)
        lh = f.size * 1.12
        for l in lines:
            d.text((left, y), l, font=f, fill=INK)
            y += lh
        y += 20
        for text, style in job["lines"]:
            kind, size, col = STYLES[style]
            ff, wlines = wrap(d, text, kind, size, col_w, max_lines=4, min_size=18)
            for wl in wlines:
                d.text((left, y), wl, font=ff, fill=col)
                y += ff.size * 1.45
            y += 10
        src = horse_img(job["img"])
        box_x0, box_x1, box_top, box_bot = 570, 1144, 66, GROUND
        k = min((box_x1 - box_x0) / src.width, (box_bot - box_top) / src.height)
        pw, ph = max(1, round(src.width * k)), max(1, round(src.height * k))
        pic = src.resize((pw, ph), Image.LANCZOS)
        px = round(box_x0 + ((box_x1 - box_x0) - pw) / 2)
        py = round(box_bot - ph)
        im.alpha_composite(pic, (px, py))
        d.line([box_x0 - 10, box_bot + 1, box_x1 + 10, box_bot + 1], fill=LINE, width=2)
        d.text((left, 562), "horsebreedatlas.com", font=font("demi", 22), fill=INK2)
    else:
        f = fit(d, job["title"], "serif", 60, W - 128, 44)
        if text_w(d, job["title"], f) <= W - 128:
            lines = [job["title"]]
        else:
            f, lines = wrap(d, job["title"], "serif", 58, W - 128, max_lines=2, min_size=38)
        y = 46
        for l in lines:
            d.text((64, y), l, font=f, fill=INK)
            y += f.size * 1.12
        y += 8
        sub = "  ·  ".join(t for t, _ in job["lines"])
        d.text((64, y), sub, font=font("medium", 24), fill=INK2)
        brand, fb = "horsebreedatlas.com", font("demi", 22)
        d.text((W - 64 - text_w(d, brand, fb), y + 2), brand, font=fb, fill=INK3)
        draw_scene(im, d, job["horses"], 76, 1124, y + 54, GROUND)
    d.rectangle([0, H - 12, W, H], fill=ACCENT)
    out = im.convert("RGB").quantize(colors=256, method=Image.Quantize.MEDIANCUT, dither=Image.Dither.NONE)
    p = os.path.join(ROOT, job["out"])
    os.makedirs(os.path.dirname(p), exist_ok=True)
    out.save(p, optimize=True)


def build_favicons():
    """Generate clean horse-themed favicons if missing."""
    fav_ico = os.path.join(ROOT, "favicon.ico")
    fav_32 = os.path.join(ROOT, "img", "favicon-32.png")
    apple = os.path.join(ROOT, "img", "apple-touch-icon.png")
    if os.path.exists(fav_ico) and os.path.exists(fav_32) and os.path.exists(apple):
        return
    base = Image.new("RGBA", (180, 180), "#0b1c32")
    d = ImageDraw.Draw(base)
    d.rounded_rectangle([6, 6, 173, 173], 38, fill="#0b1c32", outline="#ffcf77", width=4)
    src = horse_img("img/horses/web/arabian.webp")
    # brighten into a warm cream silhouette / badge or composite over cream disc
    disc = Image.new("RGBA", (180, 180), (0, 0, 0, 0))
    dd = ImageDraw.Draw(disc)
    dd.rounded_rectangle([18, 18, 162, 162], 28, fill="#fffbf3")
    base.alpha_composite(disc)
    pic = src.copy()
    pic.thumbnail((132, 132), Image.LANCZOS)
    base.alpha_composite(pic, ((180 - pic.width) // 2, (180 - pic.height) // 2 + 4))
    base.convert("RGB").save(apple, "PNG", optimize=True)
    base.resize((32, 32), Image.LANCZOS).save(fav_32, "PNG", optimize=True)
    base.resize((32, 32), Image.LANCZOS).save(fav_ico, format="ICO", sizes=[(16, 16), (32, 32)])


def file_hash(rel):
    if rel not in _hashes:
        _hashes[rel] = hashlib.sha1(open(os.path.join(ROOT, rel), "rb").read()).hexdigest()[:8]
    return _hashes[rel]


def main():
    build_favicons()
    jobs = json.load(sys.stdin)
    try:
        manifest = json.load(open(MANIFEST))
    except (OSError, ValueError):
        manifest = {}
    new_manifest, done = {}, 0
    for job in jobs:
        key = hashlib.sha1((VERSION + json.dumps(job, sort_keys=True)).encode()).hexdigest()[:16]
        for g in job.get("horses", []):
            key += file_hash(g["img"])
        if job.get("img"):
            key += file_hash(job["img"])
        new_manifest[job["out"]] = key
        if manifest.get(job["out"]) == key and os.path.exists(os.path.join(ROOT, job["out"])):
            continue
        render(job)
        done += 1
    stale = 0
    for rel in set(manifest) - set(new_manifest):
        p = os.path.join(ROOT, rel)
        if os.path.exists(p):
            os.remove(p)
            stale += 1
    os.makedirs(OG_DIR, exist_ok=True)
    with open(MANIFEST, "w") as fh:
        json.dump(new_manifest, fh, indent=0, sort_keys=True)
    print(f"og images: {len(jobs)} total, {done} rendered, {stale} removed")


if __name__ == "__main__":
    main()

#!/usr/bin/env python3
"""Fetch a freely licensed breed photo from Wikimedia Commons for each horse breed.

Adapted from ../Dog comparison/tools/fetch_photos.py.
Looks up each breed's English Wikipedia article (from tools/photo_overrides.json,
the Wikipedia URL in js/breeds.js, or the breed name/aliases), checks that its
lead image lives on Wikimedia Commons under a free licence (CC0, public domain,
CC BY, CC BY-SA), downloads an 800 px WebP to img/photos/<id>.webp, builds a
160x120 4:3 thumbnail in img/photos/thumb/<id>.webp, and writes the credit to
content/photos.json.

Usage:
  .venv/bin/python tools/fetch_photos.py arabian shire   # specific breeds
  .venv/bin/python tools/fetch_photos.py --all           # every breed
  .venv/bin/python tools/fetch_photos.py --force shire   # refetch
  .venv/bin/python tools/fetch_photos.py --thumbs        # rebuild all thumbnails
"""
import html
import io
import json
import re
import subprocess
import sys
import time
import urllib.parse
import urllib.request
from pathlib import Path

from PIL import Image, ImageOps

ROOT = Path(__file__).resolve().parent.parent
OUT_DIR = ROOT / "img/photos"
THUMB_DIR = OUT_DIR / "thumb"
DATA = ROOT / "content/photos.json"
OVERRIDES = ROOT / "tools/photo_overrides.json"
API = "https://en.wikipedia.org/w/api.php"
UA = "horsebreedatlas-photo-fetcher/0.1 (static site build script; support@milivon.com)"
WIDTH = 800
THUMB = (160, 120)  # card thumbnails, shown at 80 x 60
FREE = re.compile(r"^(cc0|public domain|pd\b|pd-|cc by(-sa)? [0-9.]+( [a-z]{2})?$)", re.I)


def get(url, binary=False):
    for attempt in range(6):
        try:
            req = urllib.request.Request(url, headers={"User-Agent": UA})
            with urllib.request.urlopen(req, timeout=30) as r:
                data = r.read()
            return data if binary else json.loads(data)
        except urllib.error.HTTPError as e:
            if e.code == 429 and attempt < 5:
                time.sleep(max(int(e.headers.get("Retry-After") or 0), 15 * (attempt + 1)))
                continue
            raise


def api(**params):
    params.update(format="json", formatversion="2")
    return get(API + "?" + urllib.parse.urlencode(params))


def breeds():
    js = """
      const { BREEDS } = require('./js/breeds.js');
      console.log(JSON.stringify(BREEDS.map(b => ({
        id: b.id,
        name: b.name,
        aliases: b.aliases || [],
        wiki: (b.sources || []).map(s => s[1]).find(u => u.includes('en.wikipedia.org/wiki/')) || ''
      }))));
    """
    out = subprocess.run(["node", "-e", js], cwd=ROOT, capture_output=True, text=True, check=True).stdout
    return json.loads(out)


def lead_image(title):
    """Return (article title, File:... name) for a Wikipedia article's lead image."""
    r = api(action="query", titles=title, prop="pageimages|description", piprop="name", redirects=1)
    for p in r["query"]["pages"]:
        if p.get("description") and not re.search(r"horse|pony|equine|breed|cob|warmblood|draught|draft", p["description"], re.I):
            continue
        if not p.get("missing") and p.get("pageimage"):
            return p["title"], "File:" + p["pageimage"]
    return None, None


def strip(s):
    s = re.sub(r"<[^>]+>", "", s or "")
    return re.sub(r"\s+", " ", html.unescape(s)).strip()


def tidy_artist(a, uploader=""):
    a = re.sub(r"^Photo:\s*", "", a, flags=re.I)
    a = re.sub(r"^No machine-readable author provided\.\s*(.+?)\s+assumed\b.*$", r"\1", a)
    if a.lower().startswith(("original uploader", "the original uploader")):
        a = re.sub(r"^.*?\b[Tt]he original uploader was\s+", "", a)
    else:
        a = re.sub(r"\.\s*The original uploader was .*$", "", a)
    a = re.sub(r"^Original uploader was\s+", "", a)
    a = re.sub(r"\s*-\s*give free of charge.*$", "", a, flags=re.I)
    a = re.sub(r"\s*\(license held by [^)]+\)", "", a, flags=re.I)
    if a.lower().startswith("photograph taken by the managing farm"):
        a = "Managing farm"
    a = re.sub(r"^User:", "", a).replace(", User:", ", ")
    a = re.sub(r"~commonswiki\b", "", a)
    a = a.strip(" .")
    if not a or a.lower() in ("own work", "unknown", "unknown author"):
        if uploader and not uploader.lower().endswith("bot"):
            return uploader
        return "Unknown author"
    return a


def file_info(fname):
    r = api(action="query", titles=fname, prop="imageinfo", iiprop="url|extmetadata|size|user", iiurlwidth=960)
    p = r["query"]["pages"][0]
    if "imageinfo" not in p:
        return None, "file not found"
    if p.get("imagerepository") != "shared":
        return None, "not on Commons (probably non-free)"
    ii = p["imageinfo"][0]
    if "thumbnail_unscaled" in (ii.get("thumburl") or ""):
        w = 500 if ii["width"] > 500 else 330
        ii["thumburl"] = api(action="query", titles=fname, prop="imageinfo", iiprop="url", iiurlwidth=w)["query"]["pages"][0]["imageinfo"][0]["thumburl"]
    m = ii.get("extmetadata", {})
    val = lambda k: strip(m.get(k, {}).get("value", ""))
    lic = val("LicenseShortName")
    if not FREE.match(lic):
        return None, f"licence not allowed: {lic!r}"
    artist = val("Artist") or val("Credit") or "Unknown author"
    artist = re.sub(r"\s*\((?:[^()]*\b(?:talk|contribs|discussion|original text|eingestellt)\b[^()]*|[^()]*@[^()]*)\)", "", artist, flags=re.I)
    artist = re.sub(r"\S+@\S+", "", artist).strip(" ,;")
    artist = re.sub(r"\s*\(\[\[.*$", "", artist)
    artist = re.sub(r"^by\s*$", "", artist).strip(' "') or "Unknown author"
    artist = re.sub(r"^\S+\.(jpe?g|png|tiff?):\s*", "", artist, flags=re.I)
    artist = re.sub(r"\s*derivative work:\s*", ", derivative work by ", artist, flags=re.I)
    artist = tidy_artist(artist, ii.get("user") or "")
    if len(artist) > 80:
        artist = artist[:77].rstrip() + "…"
    return {
        "file": p["title"],
        "thumb": ii.get("thumburl") or ii["url"],
        "artist": artist,
        "license": lic,
        "licenseUrl": val("LicenseUrl"),
        "source": ii["descriptionurl"],
    }, None


def candidate_titles(b):
    t = []
    if b.get("wiki"):
        w = urllib.parse.unquote(b["wiki"].split("/wiki/")[-1]).replace("_", " ")
        t.append(w)
    name = b["name"]
    t += [name, *b.get("aliases", []), f"{name} horse", f"{name} (horse)"]
    return list(dict.fromkeys(t))


def make_thumb(bid):
    img = Image.open(OUT_DIR / f"{bid}.webp").convert("RGB")
    THUMB_DIR.mkdir(parents=True, exist_ok=True)
    ImageOps.fit(img, THUMB, Image.LANCZOS, centering=(0.5, 0.4)).save(
        THUMB_DIR / f"{bid}.webp", "WEBP", quality=75, method=6
    )


def fetch(b, overrides, data, force):
    if b["id"] in data and not force and (OUT_DIR / f"{b['id']}.webp").exists():
        return "kept"
    ov = overrides.get(b["id"], "")
    if ov is None:
        data.pop(b["id"], None)
        return "skipped (override: no photo)"
    article = None
    if isinstance(ov, str) and ov.startswith("File:"):
        fname = ov
    else:
        titles = [ov["title"]] if isinstance(ov, dict) else candidate_titles(b)
        fname = None
        for t in titles:
            article, fname = lead_image(t)
            if fname:
                break
        if not fname:
            return "no Wikipedia lead image found"
    info, err = file_info(fname)
    if err:
        return f"{fname}: {err}"
    img = Image.open(io.BytesIO(get(info.pop("thumb"), binary=True))).convert("RGB")
    if img.width > WIDTH:
        img = img.resize((WIDTH, round(img.height * WIDTH / img.width)), Image.LANCZOS)
    OUT_DIR.mkdir(parents=True, exist_ok=True)
    img.save(OUT_DIR / f"{b['id']}.webp", "WEBP", quality=80, method=6)
    make_thumb(b["id"])
    info.update(width=img.width, height=img.height, article=article)
    data[b["id"]] = info
    return f"ok  {info['file']}  ({info['license']}, {info['artist']})"


def main():
    args = sys.argv[1:]
    force = "--force" in args
    ids = [a for a in args if not a.startswith("--")]
    all_breeds = breeds()
    pick = all_breeds if "--all" in args else [b for b in all_breeds if b["id"] in ids]
    unknown = set(ids) - {b["id"] for b in all_breeds}
    if unknown:
        sys.exit(f"Unknown breed ids: {', '.join(sorted(unknown))}")
    overrides = json.loads(OVERRIDES.read_text()) if OVERRIDES.exists() else {}
    data = json.loads(DATA.read_text()) if DATA.exists() else {}
    DATA.parent.mkdir(parents=True, exist_ok=True)
    if "--thumbs" in args:
        for bid in data:
            make_thumb(bid)
        print(f"{len(data)} thumbnails in {THUMB_DIR.relative_to(ROOT)}")
        return
    for b in pick:
        try:
            msg = fetch(b, overrides, data, force)
        except Exception as e:
            msg = f"error: {e}"
        print(f"{b['id']:25} {msg}", flush=True)
        DATA.write_text(json.dumps(dict(sorted(data.items())), indent=2, ensure_ascii=False) + "\n")
        if msg != "kept":
            time.sleep(1.5)


if __name__ == "__main__":
    main()

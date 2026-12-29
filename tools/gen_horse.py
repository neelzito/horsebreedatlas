#!/usr/bin/env python3
"""Draw breeds with a Gemini image model (Google AI Studio) into img/horses/<id>.png.

Usage:
  GEMINI_API_KEY=... python3 tools/gen_horse.py <id> [<id> ...] [--model ...] [--out img/horses]

The breed's name and drawing hint come from tools/hints.json; the style from tools/prompt.txt.
Existing files are skipped; delete a bad drawing to redo it.
"""
import argparse, base64, io, json, os, sys, time, urllib.error, urllib.request
from concurrent.futures import ThreadPoolExecutor

from PIL import Image

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
MODEL = "gemini-3.1-flash-lite-image"


def generate(prompt, model):
    body = {"contents": [{"parts": [{"text": prompt}]}],
            "generationConfig": {"responseModalities": ["IMAGE"], "imageConfig": {"aspectRatio": "4:3"}}}
    req = urllib.request.Request(
        f"https://generativelanguage.googleapis.com/v1beta/models/{model}:generateContent",
        data=json.dumps(body).encode(),
        headers={"Content-Type": "application/json", "x-goog-api-key": os.environ["GEMINI_API_KEY"]})
    for attempt in range(5):
        try:
            with urllib.request.urlopen(req, timeout=180) as r:
                out = json.load(r)
            break
        except urllib.error.HTTPError as e:
            if e.code in (429, 500, 503) and attempt < 4:
                time.sleep(15 * (attempt + 1))
                continue
            raise RuntimeError(f"HTTP {e.code}: {e.read().decode()[:300]}")
    for part in out.get("candidates", [{}])[0].get("content", {}).get("parts", []):
        if "inlineData" in part:
            return base64.b64decode(part["inlineData"]["data"]), out.get("usageMetadata", {})
    raise RuntimeError("no image returned: " + json.dumps(out)[:300])


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("ids", nargs="+")
    ap.add_argument("--model", default=MODEL)
    ap.add_argument("--out", default="img/horses")
    a = ap.parse_args()
    hints = json.load(open(os.path.join(ROOT, "tools", "hints.json")))
    template = open(os.path.join(ROOT, "tools", "prompt.txt")).read().strip()
    out_dir = os.path.join(ROOT, a.out)
    os.makedirs(out_dir, exist_ok=True)

    def run(i):
        dest = os.path.join(out_dir, i + ".png")
        if os.path.exists(dest):
            return f"{i}: exists"
        try:
            h = hints[i]
            data, usage = generate(f"{template.replace('{breed}', h['name'])} Breed details: {h['hint']}.", a.model)
            Image.open(io.BytesIO(data)).save(dest, "PNG")
            return f"{i}: ok, tokens {usage.get('totalTokenCount')}"
        except (RuntimeError, OSError, KeyError) as err:
            return f"{i}: FAILED {err!r}"

    with ThreadPoolExecutor(4) as pool:
        results = list(pool.map(run, a.ids))
    print("\n".join(results))
    sys.exit(any("FAILED" in r for r in results))


if __name__ == "__main__":
    main()

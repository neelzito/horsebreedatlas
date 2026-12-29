#!/usr/bin/env python3
"""Recolour one reference horse into each coat colour, then cut out the results.

  GEMINI_API_KEY=... .venv/bin/python tools/gen_colours.py [id ...]

Writes img/colours/<id>.png (kept if it exists) and img/colours/web/<id>.webp.
"""
import base64, io, json, os, sys, urllib.request
from concurrent.futures import ThreadPoolExecutor

import numpy as np
from PIL import Image
from scipy import ndimage

from gen_horse import MODEL, ROOT
from process_images import cutout, cutout_gentle

COATS = {
    "bay": "bay: reddish-brown body with black mane, tail, ear edges and lower legs; no white markings",
    "chestnut": "chestnut: reddish body with mane, tail and legs the same reddish colour or lighter, absolutely no black hair",
    "black": "solid black: body, mane, tail and legs all black, no white markings",
    "grey": "dapple grey: white and grey hairs with clear round dapples, darker grey legs, dark skin on the muzzle",
    "palomino": "palomino: gold body and gold legs all the way down to the hooves, white mane and tail, absolutely no black or dark brown hair anywhere",
    "buckskin": "buckskin: tan golden body with black mane, tail and lower legs, and no dorsal stripe",
    "dun": "dun: sandy tan body, black mane, tail and lower legs, a clear dark dorsal stripe along the back and faint dark horizontal stripes on the forelegs",
    "roan": "bay roan: even mixture of white and red hairs over the body, solid dark head, mane, tail and lower legs, no dapples",
    "cremello": "cremello: very pale cream body, white-cream mane and tail, pink skin on the muzzle, blue eye",
    "pinto": "tobiano pinto: large bold white patches on a brown body, white lower legs",
    "leopard-spotted": "leopard spotted: white coat covered in many dark oval spots, mottled skin on the muzzle, striped hooves",
}


def recolour(coat):
    ref = open(os.path.join(ROOT, "img", "horses", "quarter-horse.png"), "rb").read()
    text = ("Recolour the horse in this illustration to " + coat + ". Keep exactly the same pose, outline, "
            "body shape, framing and drawing style. Keep the background pure white, with no shadow and no text.")
    body = {"contents": [{"parts": [{"inlineData": {"mimeType": "image/png", "data": base64.b64encode(ref).decode()}},
                                    {"text": text}]}],
            "generationConfig": {"responseModalities": ["IMAGE"], "imageConfig": {"aspectRatio": "4:3"}}}
    req = urllib.request.Request(
        f"https://generativelanguage.googleapis.com/v1beta/models/{MODEL}:generateContent",
        data=json.dumps(body).encode(),
        headers={"Content-Type": "application/json", "x-goog-api-key": os.environ["GEMINI_API_KEY"]})
    with urllib.request.urlopen(req, timeout=180) as r:
        parts = json.load(r)["candidates"][0]["content"]["parts"]
    return base64.b64decode(next(p["inlineData"]["data"] for p in parts if "inlineData" in p))


def run(i):
    src = os.path.join(ROOT, "img", "colours", i + ".png")
    if not os.path.exists(src):
        Image.open(io.BytesIO(recolour(COATS[i]))).save(src, "PNG")
    im = (cutout_gentle if i == "cremello" else cutout)(Image.open(src))
    a = np.array(im)   # keep only the horse, not stray scraps of background
    lab, n = ndimage.label(a[..., 3] > 24)
    if n > 1:
        a[..., 3][lab != 1 + np.argmax(ndimage.sum(lab > 0, lab, range(1, n + 1)))] = 0
    im = Image.fromarray(a, "RGBA")
    im = im.crop(im.getchannel("A").point(lambda v: 255 if v > 24 else 0).getbbox())
    im.thumbnail((720, 720), Image.LANCZOS)
    im.save(os.path.join(ROOT, "img", "colours", "web", i + ".webp"), "WEBP", quality=88, method=6)
    return i


if __name__ == "__main__":
    os.makedirs(os.path.join(ROOT, "img", "colours", "web"), exist_ok=True)
    with ThreadPoolExecutor(4) as pool:
        print(*pool.map(run, sys.argv[1:] or COATS))

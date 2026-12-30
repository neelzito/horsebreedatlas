#!/usr/bin/env python3
"""Derive 7 additional pixel-aligned horse coat colour illustrations from the
existing hand-drawn quarter-horse coat masters in img/colours/web/.

Produces: grullo, perlino, silver-dapple, smoky-black, champagne,
dominant-white, red-dun.
"""
import os
import numpy as np
from PIL import Image
from scipy import ndimage

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
WEB = os.path.join(ROOT, "img", "colours", "web")
W, H = 720, 634


def load(name):
    im = Image.open(os.path.join(WEB, f"{name}.webp")).convert("RGBA")
    if im.size != (W, H):
        im = im.resize((W, H), Image.LANCZOS)
    return np.array(im, dtype=np.float32)


def save(name, arr):
    out = np.clip(arr, 0, 255).astype(np.uint8)
    Image.fromarray(out, "RGBA").save(os.path.join(WEB, f"{name}.webp"), "WEBP", quality=88, method=6)


def luma(a):
    return 0.299 * a[..., 0] + 0.587 * a[..., 1] + 0.114 * a[..., 2]


def smooth(mask, sigma=2.0):
    return np.clip(ndimage.gaussian_filter(mask.astype(np.float32), sigma=sigma), 0.0, 1.0)


def main():
    bay = load("bay")
    chestnut = load("chestnut")
    black = load("black")
    grey = load("grey")
    palomino = load("palomino")
    buckskin = load("buckskin")
    dun = load("dun")
    cremello = load("cremello")

    yy, xx = np.mgrid[0:H, 0:W]
    alpha = bay[..., 3] > 24

    # --- Anatomical masks derived from palomino vs buckskin (identical gold body, opposite points!) ---
    pal_l = luma(palomino)
    buck_l = luma(buckskin)
    bay_l = luma(bay)

    # 1. Exact mane & tail mask: white in palomino (>160) AND black in buckskin (<90), excluding rear hock
    mane_tail_raw = (
        alpha
        & (pal_l > 160)
        & (buck_l < 90)
        & (
            ((xx < 62) & (yy < 410))
            | ((xx < 45) & (yy >= 410) & (yy < 515))
            | ((xx > 330) & (yy < 195))
        )
    )
    # Remove tiny isolated specks, keep clean smooth hair boundary
    mane_tail_raw = ndimage.binary_opening(mane_tail_raw, iterations=1)
    mane_tail = smooth(ndimage.binary_dilation(mane_tail_raw, iterations=1), sigma=1.4)

    # 2. Exact lower-legs points mask: golden in palomino (>95) AND black in buckskin (<85) on legs
    lower_legs_raw = (
        alpha
        & (yy > 380)
        & (yy < 605)
        & (buck_l < 85)
        & (pal_l > 95)
    )
    lower_legs_raw = ndimage.binary_opening(lower_legs_raw, iterations=1)
    lower_legs = smooth(ndimage.binary_dilation(lower_legs_raw, iterations=1), sigma=2.0)

    # 3. Tight iris/eye mask ONLY (no surrounding brown fur!)
    eye_iris = smooth(((xx - 631) ** 2 + (yy - 95) ** 2) < 8.5 ** 2, sigma=1.5)

    # 4. Soft muzzle skin mask (strictly inside horse alpha, focused on nose/lips)
    muzzle_mask = smooth((((xx - 692) / 30.0) ** 2 + ((yy - 166) / 28.0) ** 2) < 1.0, sigma=4.5) * alpha.astype(np.float32)

    # 5. Head mask (for grullo darker face)
    face_mask = smooth((((xx - 650) / 75.0) ** 2 + ((yy - 125) / 75.0) ** 2) < 1.0, sigma=8.0)

    # =====================================================================
    # 1. GRULLO (Black Dun — Mausfalbe)
    # Cool smoky mouse-grey body from dun, preserving black points, dorsal stripe & zebra bars
    # =====================================================================
    gr = dun.copy()
    dun_l = luma(dun)
    # Warmth indicator (body is warm tan R > B, points/bars/lines are neutral dark)
    warm = np.clip((dun[..., 0] - dun[..., 2]) / 65.0, 0.0, 1.0)
    # Cool slate-taupe target proportional to luminance
    target_r = dun_l * 0.90
    target_g = dun_l * 0.89
    target_b = dun_l * 0.86
    # Slightly darker smoky face mask
    face_darken = 1.0 - 0.14 * face_mask * warm
    mix = np.clip(warm * 0.92, 0.0, 1.0)
    gr[..., 0] = (dun[..., 0] * (1 - mix) + target_r * mix) * face_darken
    gr[..., 1] = (dun[..., 1] * (1 - mix) + target_g * mix) * face_darken
    gr[..., 2] = (dun[..., 2] * (1 - mix) + target_b * mix) * face_darken
    save("grullo", gr)

    # =====================================================================
    # 2. PERLINO (Double Cream on Bay — pale ivory body, warm rusty-amber points, blue eye, pink muzzle)
    # =====================================================================
    pe = cremello.copy()
    # Strictly inside horse alpha so there is zero outer halo
    ear_mask = smooth(alpha & (xx > 590) & (xx < 665) & (yy < 60) & (buck_l < 95), sigma=1.8)
    pts = np.clip(mane_tail + lower_legs * 0.85 + ear_mask * 0.7, 0.0, 1.0) * alpha.astype(np.float32)
    pe[..., 0] = cremello[..., 0] * (1 - pts * 0.10) + pts * 8
    pe[..., 1] = cremello[..., 1] * (1 - pts * 0.28)
    pe[..., 2] = cremello[..., 2] * (1 - pts * 0.46)
    save("perlino", pe)

    # =====================================================================
    # 3. SILVER DAPPLE (Silver Black — chocolate-brown dappled body, dark legs, silvery-white mane/tail)
    # =====================================================================
    # Extract dapple pattern from grey (high-pass luminance modulation)
    grey_l = luma(grey)
    grey_blur = ndimage.gaussian_filter(grey_l, sigma=16.0)
    dapple_mod = np.clip((grey_l - grey_blur) / 95.0, -0.22, 0.25)
    # Only apply subtle dapples on barrel/hindquarters (not face/lower legs/mane/tail)
    body_zone = smooth(alpha & (xx > 75) & (xx < 565) & (yy > 110) & (yy < 430), sigma=10.0)
    # Chocolate-brown base from blending black and dark bay
    sd = black.copy()
    choc = bay.copy()
    choc[..., 0] = bay[..., 0] * 0.62
    choc[..., 1] = bay[..., 1] * 0.52
    choc[..., 2] = bay[..., 2] * 0.46
    # Mix chocolate body with black ink/shading
    sd[..., :3] = black[..., :3] * 0.32 + choc[..., :3] * 0.68
    # Add silver-dapple modulation on barrel/hindquarters
    d_boost = 1.0 + dapple_mod * body_zone * 1.15
    sd[..., 0] *= d_boost
    sd[..., 1] *= d_boost * 1.02
    sd[..., 2] *= d_boost * 1.06
    # Keep lower legs dark chocolate-black
    sd[..., :3] = sd[..., :3] * (1 - lower_legs[..., None] * 0.55) + black[..., :3] * (lower_legs[..., None] * 0.55)
    # Transplant silvery-white flaxen mane & tail from palomino (slightly cooled to silver)
    silv_hair = palomino[..., :3].copy()
    silv_hair[..., 0] *= 0.96
    silv_hair[..., 1] *= 0.97
    silv_hair[..., 2] *= 1.02
    sd[..., :3] = sd[..., :3] * (1 - mane_tail[..., None]) + silv_hair * mane_tail[..., None]
    sd[..., 3] = np.maximum(black[..., 3], palomino[..., 3] * mane_tail)
    save("silver-dapple", sd)

    # =====================================================================
    # 4. SMOKY BLACK (Single Cream on Black — deep espresso-charcoal body, warm brown sheen, black points)
    # =====================================================================
    sb = black.copy()
    # Warm dark espresso undertone on body, keeping black points and ink lines crisp
    body_only = np.clip(1.0 - mane_tail - lower_legs, 0.0, 1.0)
    sb_l = luma(black)
    midtone = np.clip((sb_l - 12.0) / 110.0, 0.0, 1.0) * body_only
    sb[..., 0] = black[..., 0] + midtone * 38.0
    sb[..., 1] = black[..., 1] + midtone * 22.0
    sb[..., 2] = black[..., 2] + midtone * 8.0
    save("smoky-black", sb)

    # =====================================================================
    # 5. CHAMPAGNE (Amber Champagne — metallic golden-honey body, chocolate points, mottled pink muzzle, amber eye)
    # =====================================================================
    ch = buckskin.copy()
    # Brighter metallic pearlescent honey-apricot body
    body_ch = np.clip(1.0 - mane_tail - lower_legs, 0.0, 1.0)
    ch[..., 0] = buckskin[..., 0] * (1 + 0.08 * body_ch)
    ch[..., 1] = buckskin[..., 1] * (1 + 0.06 * body_ch)
    ch[..., 2] = buckskin[..., 2] * (1 + 0.04 * body_ch)
    # Lighten black points (mane, tail, lower legs) into warm milk/dark chocolate brown
    pts_ch = np.clip(mane_tail + lower_legs, 0.0, 1.0)
    ch[..., 0] = ch[..., 0] * (1 - pts_ch * 0.65) + (buckskin[..., 0] * 0.55 + 58) * (pts_ch * 0.65)
    ch[..., 1] = ch[..., 1] * (1 - pts_ch * 0.65) + (buckskin[..., 1] * 0.45 + 34) * (pts_ch * 0.65)
    ch[..., 2] = ch[..., 2] * (1 - pts_ch * 0.65) + (buckskin[..., 2] * 0.40 + 20) * (pts_ch * 0.65)
    # Blend pinkish-lavender mottled muzzle from cremello
    ch[..., :3] = ch[..., :3] * (1 - muzzle_mask[..., None] * 0.72) + cremello[..., :3] * (muzzle_mask[..., None] * 0.72)
    # Subtle warm amber-hazel iris highlight
    iris = smooth(((xx - 631) ** 2 + (yy - 95) ** 2) < 6.5 ** 2, sigma=1.2)
    ch[..., 0] = ch[..., 0] * (1 - iris * 0.55) + 195 * (iris * 0.55)
    ch[..., 1] = ch[..., 1] * (1 - iris * 0.55) + 148 * (iris * 0.55)
    ch[..., 2] = ch[..., 2] * (1 - iris * 0.55) + 65 * (iris * 0.55)
    save("champagne", ch)

    # =====================================================================
    # 6. DOMINANT WHITE (Born snow-white hair, pink muzzle, DARK brown eye)
    # =====================================================================
    dw = cremello.copy()
    # Neutralize warm cream into clean cool snow-white while keeping pink muzzle & ink linework
    non_muzzle = 1.0 - muzzle_mask
    dw_l = luma(cremello)
    white_l = np.clip(dw_l * 1.09 + 14.0, 0, 255)
    # Only lift hair pixels (not dark ink outline < 90)
    hair = np.clip((dw_l - 85.0) / 80.0, 0.0, 1.0) * non_muzzle
    dw[..., 0] = cremello[..., 0] * (1 - hair) + (white_l * 0.99) * hair
    dw[..., 1] = cremello[..., 1] * (1 - hair) + (white_l * 0.995) * hair
    dw[..., 2] = cremello[..., 2] * (1 - hair) + (white_l * 1.00) * hair
    # Transplant dark brown iris from bay (distinguishing Dominant White from Cremello's blue eye!)
    dw[..., :3] = dw[..., :3] * (1 - eye_iris[..., None]) + bay[..., :3] * eye_iris[..., None]
    save("dominant-white", dw)

    # =====================================================================
    # 7. RED DUN (Chestnut + Dun — pale apricot-red body, rich chestnut-red points, dorsal stripe & leg bars)
    # =====================================================================
    rd = dun.copy()
    # Remap dark neutral black points/bars/stripe in dun -> rich dark copper-chestnut (zero black!)
    darkness = np.clip((115.0 - dun_l) / 90.0, 0.0, 1.0)
    # Warm apricot-red body shift
    rd[..., 0] = dun[..., 0] * 1.07 + darkness * 82.0
    rd[..., 1] = dun[..., 1] * 0.92 + darkness * 28.0
    rd[..., 2] = dun[..., 2] * 0.78 + darkness * 10.0
    # Preserve hoof/eye/muzzle neutrality slightly
    hoof = smooth(yy > 596, sigma=1.5)
    rd[..., :3] = rd[..., :3] * (1 - hoof[..., None]) + chestnut[..., :3] * hoof[..., None]
    rd[..., :3] = rd[..., :3] * (1 - eye_iris[..., None]) + chestnut[..., :3] * eye_iris[..., None]
    save("red-dun", rd)

    print("Derived 7 coat colour illustrations cleanly.")


if __name__ == "__main__":
    main()

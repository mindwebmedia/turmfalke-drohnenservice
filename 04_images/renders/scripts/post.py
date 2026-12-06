"""Nachbearbeitung: Ausschnitt, Größe, ruhige Farbgebung, WebP unter Zielgröße.
post.py <roh.png> <ziel.webp> <breite> <höhe> [crop=x0,y0,x1,y1 als Anteile] [grade=standard|produkt|keine]"""
import sys
from PIL import Image, ImageEnhance, ImageFilter
import numpy as np, os


def grade(im, mode='standard'):
    if mode == 'keine':
        return im
    a = np.asarray(im).astype(np.float32) / 255.0
    if mode == 'standard':
        # leicht entsättigen, Schatten kühl violett, Lichter neutral warm, sanfte S Kurve
        lum = (a[..., 0] * 0.2126 + a[..., 1] * 0.7152 + a[..., 2] * 0.0722)[..., None]
        a = lum + (a - lum) * 0.84
        sh = np.clip(1 - lum * 1.8, 0, 1)
        a = a + sh * np.array([0.006, -0.004, 0.018]) 
        hi = np.clip((lum - 0.6) * 2.5, 0, 1)
        a = a + hi * np.array([0.008, 0.004, -0.006])
        a = np.clip(a, 0, 1)
        a = a + 0.06 * (a - 0.5) * (1 - np.abs(a - 0.5) * 2)  # sanfte S Kurve
    elif mode == 'produkt':
        lum = (a[..., 0] * 0.2126 + a[..., 1] * 0.7152 + a[..., 2] * 0.0722)[..., None]
        a = lum + (a - lum) * 0.95
        # heller Grund: Rand auf Papierviolett (#F4F3FB) anheben
        edge = np.concatenate([a[:20].reshape(-1, 3), a[-20:].reshape(-1, 3), a[:, :20].reshape(-1, 3), a[:, -20:].reshape(-1, 3)])
        med = np.median(edge, axis=0)
        if med.mean() > 0.8:
            target = np.array([0xF4, 0xF3, 0xFB]) / 255.0
            a = a * (target / np.maximum(med, 1e-3))
    a = np.clip(a, 0, 1)
    return Image.fromarray((a * 255 + 0.5).astype(np.uint8))


def save_webp(im, path, limit=350_000, q0=82, qmin=72):
    q = q0
    while True:
        im.save(path, 'WEBP', quality=q, method=6)
        if os.path.getsize(path) <= limit or q <= qmin:
            break
        q -= 2
    return q, os.path.getsize(path)


def process(src, dst, w, h, crop=None, mode='standard', limit=350_000, sharpen=True):
    im = Image.open(src).convert('RGB')
    if crop:
        x0, y0, x1, y1 = crop
        W, H = im.size
        im = im.crop((int(x0 * W), int(y0 * H), int(x1 * W), int(y1 * H)))
    # Seitenverhältnis erzwingen (mittig beschneiden)
    W, H = im.size
    r = w / h
    if abs(W / H - r) > 1e-3:
        if W / H > r:
            nw = int(H * r); im = im.crop(((W - nw) // 2, 0, (W - nw) // 2 + nw, H))
        else:
            nh = int(W / r); im = im.crop((0, (H - nh) // 2, W, (H - nh) // 2 + nh))
    if im.size != (w, h):
        im = im.resize((w, h), Image.LANCZOS)
    im = grade(im, mode)
    if sharpen:
        im = im.filter(ImageFilter.UnsharpMask(radius=1.2, percent=35, threshold=2))
    q, size = save_webp(im, dst, limit)
    return q, size


if __name__ == '__main__':
    src, dst, w, h = sys.argv[1], sys.argv[2], int(sys.argv[3]), int(sys.argv[4])
    crop = None
    mode = 'standard'
    for a in sys.argv[5:]:
        if a.startswith('crop='):
            crop = [float(v) for v in a[5:].split(',')]
        if a.startswith('grade='):
            mode = a[6:]
    print(process(src, dst, w, h, crop, mode))

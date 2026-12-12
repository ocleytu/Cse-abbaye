# Graded "film" images for the offer page and the closing poster.
# Everything is baked into opaque JPEGs: light, fades and grain live in the pixels, not in CSS layers.
import os
import numpy as np
from PIL import Image

rng = np.random.default_rng(7)


def cover(im, w, h, fy=.5):
  s = max(w / im.width, h / im.height)
  im = im.resize((round(im.width * s), round(im.height * s)), Image.LANCZOS)
  x = (im.width - w) // 2
  y = round((im.height - h) * fy)
  return im.crop((x, y, x + w, y + h))


def grain(a, amt=7):
  return a + rng.normal(0, amt, a.shape[:2])[..., None]


def save(a, path, q=86):
  Image.fromarray(np.clip(a, 0, 255).astype('uint8')).save(path, quality=q, optimize=True, progressive=True)


def still(src, path, fy=.5, bg=(18, 18, 23)):
  # 2.39:1 picture between black bars, teal shadows and warm highlights, a vignette
  W, H, ph = 640, 400, 268
  pic = np.asarray(cover(Image.open(src).convert('RGB'), W, ph, fy), dtype=float) / 255
  lum = pic.mean(axis=2, keepdims=True)
  pic = np.clip((pic - .5) * 1.18 + .47, 0, 1)
  pic = pic * (1 - .18 * (1 - lum)) + np.array([-.03, .0, .05]) * (1 - lum) + np.array([.05, .02, -.03]) * lum
  yy, xx = np.mgrid[0:ph, 0:W]
  d = np.sqrt(((xx - W / 2) / (W * .62)) ** 2 + ((yy - ph / 2) / (ph * .75)) ** 2)
  pic = pic * np.clip(1.08 - .55 * d ** 2, .25, 1)[..., None]
  out = np.zeros((H, W, 3)) + np.array([6, 6, 8], dtype=float)
  top = (H - ph) // 2
  out[top:top + ph] = pic * 255
  save(grain(out, 5), path)


def poster(src, path):
  # The portrait as a duotone key light on the right, fading to black on the left and bottom
  W, H = 2880, 2160
  base = np.zeros((H, W, 3)) + np.array([7, 7, 10], dtype=float)
  p = Image.open(src).convert('L')
  s = H * 1.02 / p.height
  p = p.resize((round(p.width * s), round(p.height * s)), Image.LANCZOS)
  L = np.asarray(p, dtype=float) / 255
  L = np.clip((L ** .72 - .5) * 1.35 + .55, 0, 1)
  stops = np.array([[7, 7, 10], [40, 22, 70], [205, 70, 130], [255, 236, 240]], dtype=float)
  pos = np.array([0, .3, .62, .92])
  col = np.stack([np.interp(L, pos, stops[:, c]) for c in range(3)], axis=-1)
  ph, pw = L.shape
  x0 = W - pw + 140
  y0 = 0
  yy, xx = np.mgrid[0:ph, 0:pw]
  fade = np.clip(xx / 700, 0, 1) ** 1.3 * np.clip((ph - yy) / 520, 0, 1) ** 1.1
  xs, xe = max(x0, 0), min(x0 + pw, W)
  region = base[y0:y0 + min(ph, H), xs:xe]
  c = col[:min(ph, H), xs - x0:xe - x0]
  f = fade[:min(ph, H), xs - x0:xe - x0][..., None]
  base[y0:y0 + min(ph, H), xs:xe] = region * (1 - f) + c * f
  # a soft pink spill low on the left, like light from the screen
  yy, xx = np.mgrid[0:H, 0:W]
  g = np.exp(-(((xx - 500) / 1300) ** 2 + ((yy - 2300) / 900) ** 2))
  base = base + g[..., None] * np.array([34, 8, 22])
  save(grain(base, 6), path, 84)


def backdrop(path, base_c=(9, 9, 12), key=(34, 30, 70), spill=(40, 10, 26), kx=1700):
  # Dark stage: a key light from the top and a coloured spill low on the left
  W, H = 1920, 1440
  yy, xx = np.mgrid[0:H, 0:W]
  g = np.exp(-(((xx - kx * 2 / 3) / 1000) ** 2 + ((yy + 133) / 733) ** 2))
  g2 = np.exp(-(((xx - 133) / 600) ** 2 + ((yy - 1400) / 467) ** 2))
  base = np.zeros((H, W, 3)) + np.array(base_c, dtype=float)
  base = base + g[..., None] * np.array(key) + g2[..., None] * np.array(spill)
  save(grain(base, 4), path, 80)


def run(out, assets):
  j = lambda k: os.path.join(out, k + '.jpg')
  still(j('mm-pap'), j('sc-id'), .5)
  still(j('cse-site'), j('sc-web'), .15)
  still(os.path.join(assets, 'concept-chassis/reel.webp'), j('sc-vid'), .42)
  still(j('gz1'), j('sc-print'), .12)
  poster(os.path.join(assets, 'profil/cleyton.webp'), j('poster'))
  backdrop(j('stage'))
  # one stage per board family, in each project's colour
  backdrop(j('stage-cover'), (10, 12, 38), (40, 52, 150), (90, 20, 60), 2100)
  backdrop(j('stage-ink'), (10, 10, 13), (40, 34, 60), (70, 18, 40), 2200)
  backdrop(j('stage-cse'), (12, 34, 22), (40, 80, 52), (30, 40, 20), 700)
  backdrop(j('stage-gi'), (20, 22, 70), (60, 40, 120), (110, 20, 60), 700)
  backdrop(j('stage-nous'), (5, 5, 8), (60, 24, 90), (10, 40, 90), 700)
  backdrop(j('stage-cc'), (30, 40, 82), (50, 64, 130), (60, 56, 10), 700)
  backdrop(j('stage-mm'), (22, 38, 19), (50, 66, 36), (70, 52, 18), 700)

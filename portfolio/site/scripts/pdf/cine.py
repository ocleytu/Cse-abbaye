# Graded "film" images for the offer page and the closing poster.
# Everything is baked into opaque JPEGs: light, fades and grain live in the pixels, not in CSS layers.
import os
import numpy as np
import obj3d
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


def backdrop(path, base_c=(9, 9, 12), key=(34, 30, 70), spill=(40, 10, 26), kx=1700):
  # Dark stage: a key light from the top and a coloured spill low on the left
  W, H = 1920, 1440
  yy, xx = np.mgrid[0:H, 0:W]
  g = np.exp(-(((xx - kx * 2 / 3) / 1000) ** 2 + ((yy + 133) / 733) ** 2))
  g2 = np.exp(-(((xx - 133) / 600) ** 2 + ((yy - 1400) / 467) ** 2))
  base = np.zeros((H, W, 3)) + np.array(base_c, dtype=float)
  base = base + g[..., None] * np.array(key) + g2[..., None] * np.array(spill)
  save(grain(base, 4), path, 80)


def filmstrip(out, path):
  # Closing poster backdrop: a strip of graded project frames, with an empty frame for the next project
  W, H = 2880, 2160
  base = np.zeros((H, W, 3)) + np.array([8, 7, 11], dtype=float)
  yy, xx = np.mgrid[0:H, 0:W]
  g = np.exp(-(((xx - 2200) / 1100) ** 2 + ((yy - 700) / 1000) ** 2))
  base = base + g[..., None] * np.array([46, 22, 60])
  x0, sw = 1640, 920
  base[:, x0:x0 + sw] = np.array([4, 4, 6])
  for y in range(-40, H, 120):  # sprocket holes
    for x in (x0 + 26, x0 + sw - 70):
      base[max(y, 0):max(y + 60, 0), x:x + 44] = np.array([30, 28, 36])
  stops = np.array([[8, 7, 11], [44, 22, 76], [210, 72, 134], [255, 236, 242]], dtype=float)
  pos = np.array([0, .32, .68, 1])
  fw, fh = 740, 450
  fx = x0 + (sw - fw) // 2
  frames = ['cse-hero', 'mm-pap', None, 'cc-amb', 'mm-conv']
  for i, k in enumerate(frames):
    fy = -250 + i * 500
    ys, ye = max(fy, 0), min(fy + fh, H)
    if ye <= ys:
      continue
    if k is None:
      base[ys:ye, fx:fx + fw] = np.array([18, 16, 24])
      base[ys:ys + 4, fx:fx + fw] = base[ye - 4:ye, fx:fx + fw] = np.array([242, 98, 139])
      base[ys:ye, fx:fx + 4] = base[ys:ye, fx + fw - 4:fx + fw] = np.array([242, 98, 139])
      continue
    im = cover(Image.open(os.path.join(out, k + '.jpg')).convert('L'), fw, fh)
    L = np.clip((np.asarray(im, dtype=float) / 255 - .5) * 1.25 + .5, 0, 1)
    col = np.stack([np.interp(L, pos, stops[:, c]) for c in range(3)], axis=-1)
    base[ys:ye, fx:fx + fw] = col[ys - fy:ye - fy]
  # fade the strip into the dark at the bottom, where the credits sit
  f = np.clip((yy - 1300) / 350, 0, 1)[..., None]
  base = base * (1 - f) + np.array([8, 7, 11]) * f
  save(grain(base, 5), path, 84)


def gridstage(path):
  # Concept Chassis blueprint: the navy stage with a 40 px grid baked in
  W, H = 1920, 1440
  a = np.asarray(Image.open(path.replace('stage-ccgrid', 'stage-cc')).resize((W, H)), dtype=float)
  step = round(40 * W / 1440)
  a[::step, :] = a[::step, :] * .7 + np.array([44, 58, 112]) * .3 + 6
  a[:, ::step] = a[:, ::step] * .7 + np.array([44, 58, 112]) * .3 + 6
  save(a, path, 82)


def seams(out, order):
  # Page i ends in the colour page i+1 starts with: flat seam colour, eased in over the top and bottom bands
  W, H = 1920, 1440
  imgs = [np.asarray(Image.open(os.path.join(out, k + '.jpg')).convert('RGB').resize((W, H), Image.LANCZOS), dtype=float) for k in order]
  edge = [None] + [((imgs[i][-40:].mean(axis=(0, 1)) + imgs[i + 1][:40].mean(axis=(0, 1))) / 2) * .85 for i in range(len(imgs) - 1)] + [None]
  band = 380
  t = np.linspace(0, 1, band)
  ease = (1 - t) ** 2 * (1 + 2 * t)  # 1 at the edge, 0 inside
  for i, a in enumerate(imgs):
    a = a.copy()
    if edge[i] is not None:
      a[:band] = a[:band] * (1 - ease[:, None, None]) + edge[i] * ease[:, None, None]
    if edge[i + 1] is not None:
      e = ease[::-1]
      a[-band:] = a[-band:] * (1 - e[:, None, None]) + edge[i + 1] * e[:, None, None]
    imgs[i] = a
  # 3D objects sitting across each join: the same sprite is cut in two, its lower half
  # opens the next page at the same x, so the pages read as one continuous strip
  k = W / 1440
  for i, objs in enumerate(SEAM_OBJS):
    for (shape, x, dy, size, col, ang) in objs:
      if shape == 'image':  # a real object photographed with its alpha, tilted (ang in degrees)
        im = Image.open(os.path.join(out, col)).convert('RGBA').rotate(ang, Image.BICUBIC, expand=True)
        im = im.resize((int(size * k), int(size * k * im.height / im.width)), Image.LANCZOS)
        spr = np.asarray(im, dtype=float); spr[..., 3] /= 255
      else:
        spr = obj3d.render(shape, int(size * k), col, ang)
      imgs[i] = obj3d.paste(imgs[i], spr, x * k, H + dy * k)
      imgs[i + 1] = obj3d.paste(imgs[i + 1], spr, x * k, dy * k)
  for i, a in enumerate(imgs):
    save(grain(a, 3), os.path.join(out, 'bg-%02d.jpg' % (i + 1)), 82)


PINK, LILAC, GOLD, MINT, BLUE, PEARL = (242, 98, 139), (150, 120, 255), (255, 196, 80), (120, 220, 180), (80, 130, 255), (225, 222, 235)
# 5 joins out of 13 carry an object, each announcing the project on the page it opens:
# (shape, x on the page, offset from the join, size, colour(s), rotation)
SEAM_OBJS = [
  [], [],
  [('bubble', 820, 0, 170, [(37, 211, 102), (255, 255, 255)], (.2, -.5, 0))],          # -> CSE: demande par WhatsApp
  [], 
  [('heart', 600, 0, 180, (242, 60, 110), (.15, -.6, .12))],                          # -> Ginga
  [],
  [('rings', 640, 15, 170, [(242, 98, 139), (80, 130, 255)], (.25, -.35, .15))],     # -> Nous: two linked rings
  [],
  [('window', 820, 0, 190, [(112, 118, 132), (150, 200, 245)], (.2, -.6, .05))],        # -> Concept Chassis
  [],
  [('image', 660, 0, 230, 'mm-sceau.png', -12)],                                  # -> Maison Mariage: its wax seal
  [], [],
]


def run(out, assets):
  j = lambda k: os.path.join(out, k + '.jpg')
  still(j('mm-pap'), j('sc-id'), .5)
  still(j('cse-site'), j('sc-web'), .15)
  still(os.path.join(assets, 'concept-chassis/reel.webp'), j('sc-vid'), .42)
  still(j('gz1'), j('sc-print'), .12)
  filmstrip(out, j('poster'))
  backdrop(j('stage'))
  # one stage per board family, in each project's colour
  backdrop(j('stage-cover'), (10, 12, 38), (40, 52, 150), (90, 20, 60), 2100)
  backdrop(j('stage-ink'), (10, 10, 13), (40, 34, 60), (70, 18, 40), 2200)
  backdrop(j('stage-cse'), (12, 34, 22), (40, 80, 52), (30, 40, 20), 700)
  backdrop(j('stage-gi'), (20, 22, 70), (60, 40, 120), (110, 20, 60), 700)
  backdrop(j('stage-nous'), (5, 5, 8), (60, 24, 90), (10, 40, 90), 700)
  backdrop(j('stage-cc'), (30, 40, 82), (50, 64, 130), (60, 56, 10), 700)
  backdrop(j('stage-mm'), (22, 38, 19), (50, 66, 36), (70, 52, 18), 700)
  gridstage(j('stage-ccgrid'))
  seams(out, ['stage-cover', 'stage', 'stage-ink', 'stage-cse', 'stage-cse', 'stage-gi', 'stage-gi', 'stage-nous', 'stage-nous',
              'stage-cc', 'stage-ccgrid', 'stage-mm', 'stage-mm', 'poster'])

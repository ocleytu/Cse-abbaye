"""Small 3D objects ray-marched with numpy, returned as RGBA arrays.
They are baked into the page backgrounds, never placed as transparent images."""
import numpy as np


def rot(p, ax, ay, az):
  for a, (i, j) in ((ax, (1, 2)), (ay, (0, 2)), (az, (0, 1))):
    c, s = np.cos(a), np.sin(a)
    pi, pj = p[..., i].copy(), p[..., j].copy()
    p[..., i], p[..., j] = c * pi - s * pj, s * pi + c * pj
  return p


def length(v):
  return np.sqrt((v * v).sum(-1))


SHAPES = {
  'sphere': lambda p: length(p) - .8,
  'torus': lambda p: length(np.stack([length(p[..., [0, 2]]) - .62, p[..., 1]], -1)) - .24,
  'cube': lambda p: length(np.maximum(np.abs(p) - .5, 0)) + np.minimum(np.abs(p).max(-1) - .5, 0) - .14,
  'pill': lambda p: length(p - np.stack([np.zeros_like(p[..., 0]), np.clip(p[..., 1], -.5, .5), np.zeros_like(p[..., 0])], -1)) - .34,
  'cone': lambda p: np.maximum(length(p[..., [0, 2]]) * .89 + (p[..., 1]) * .45 - .32, np.abs(p[..., 1]) - .62) - .06,
  'ring': lambda p: np.maximum(np.abs(length(p[..., [0, 1]]) - .62) - .16, np.abs(p[..., 2]) - .16) - .04,
}


def render(shape, size, color, angles=(0, 0, 0), rim=(255, 120, 170), bg=None):
  f = SHAPES[shape]
  n = size
  u = (np.arange(n) + .5) / n * 2.4 - 1.2
  X, Y = np.meshgrid(u, -u)
  ro = np.stack([X, Y, np.full_like(X, -3.0)], -1)
  rd = np.array([0, 0, 1.0])
  t = np.zeros_like(X)
  hit = np.zeros(X.shape, bool)
  sdf = lambda q: f(rot(q.copy(), *angles))
  for _ in range(90):
    d = sdf(ro + rd * t[..., None])
    hit |= d < 1e-3
    t = np.where(hit, t, t + d * .9)
  p = ro + rd * t[..., None]
  e = 1e-3
  nrm = np.stack([sdf(p + np.array(v) * e) - sdf(p - np.array(v) * e) for v in ((1, 0, 0), (0, 1, 0), (0, 0, 1))], -1)
  nrm /= np.maximum(length(nrm)[..., None], 1e-9)
  L = np.array([-.55, .65, -.52]); L /= np.linalg.norm(L)
  dif = np.clip((nrm * L).sum(-1), 0, 1)
  H = L - rd; H /= np.linalg.norm(H)
  spec = np.clip((nrm * H).sum(-1), 0, 1) ** 60
  fres = (1 - np.clip(-(nrm * rd).sum(-1), 0, 1)) ** 3
  back = np.clip((nrm * np.array([.7, -.4, .3])).sum(-1), 0, 1)
  c = np.array(color, float)
  rgb = c * (.22 + .85 * dif)[..., None] + np.array(rim, float) * (.55 * fres + .35 * back)[..., None] + 255 * (.9 * spec)[..., None]
  rgb = np.clip(rgb, 0, 255)
  # anti-aliasing: soft alpha from distance at the closest approach
  dmin = sdf(ro + rd * t[..., None])
  alpha = np.where(hit, 1.0, np.clip(1 - dmin / (2.4 / n * 1.2), 0, 1) * (t < 6))
  return np.dstack([rgb, alpha])


def paste(a, spr, cx, cy, shadow=True):
  """Alpha-composite spr (RGBA float) onto a (RGB float) centred at cx, cy, with a soft contact shade."""
  h, w = spr.shape[:2]
  x0, y0 = int(cx - w / 2), int(cy - h / 2)
  H, W = a.shape[:2]
  if shadow:
    yy, xx = np.mgrid[0:H, 0:W]
    r = w * .62
    g = np.exp(-(((xx - cx - w * .08) / r) ** 2 + ((yy - cy - h * .1) / r) ** 2) * 2.2) * .45
    a *= (1 - g)[..., None]
  sx0, sy0 = max(0, -x0), max(0, -y0)
  sx1, sy1 = min(w, W - x0), min(h, H - y0)
  if sx1 <= sx0 or sy1 <= sy0:
    return a
  s = spr[sy0:sy1, sx0:sx1]
  reg = a[y0 + sy0:y0 + sy1, x0 + sx0:x0 + sx1]
  al = s[..., 3:4]
  a[y0 + sy0:y0 + sy1, x0 + sx0:x0 + sx1] = reg * (1 - al) + s[..., :3] * al
  return a

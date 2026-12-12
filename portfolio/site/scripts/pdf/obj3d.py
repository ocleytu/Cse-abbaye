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
  # a shape returns its distance, or (distance, material index into color when color is a list)
  raw = SHAPES[shape]
  f = lambda q: (lambda r: r[0] if isinstance(r, tuple) else r)(raw(q))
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
  if isinstance(color, list):
    r = raw(rot(p.copy(), *angles))
    m = r[1] if isinstance(r, tuple) else np.zeros(X.shape, int)
    c = np.array(color, float)[m]
  else:
    c = np.array(color, float)
  rgb = c * (.3 + .8 * dif)[..., None] + np.array(rim, float) * (.55 * fres + .35 * back)[..., None] + 255 * (.9 * spec)[..., None]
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


# ---- objects that refer to a project -------------------------------------------------
def box(p, b):
  q = np.abs(p) - np.array(b)
  return length(np.maximum(q, 0)) + np.minimum(q.max(-1), 0)


def torus_xy(p, R, r):  # ring standing in the x/y plane, facing the camera
  return length(np.stack([length(p[..., [0, 1]]) - R, p[..., 2]], -1)) - r


def extrude(d2, z, h, rr):
  w = np.stack([d2, np.abs(z) - h], -1)
  return np.minimum(np.maximum(w[..., 0], w[..., 1]), 0) + length(np.maximum(w, 0)) - rr


def heart2d(x, y):
  x = np.abs(x)
  a = np.sqrt((x - .25) ** 2 + (y - .75) ** 2) - np.sqrt(2) / 4
  t = .5 * np.maximum(x + y, 0)
  b = np.sqrt(np.minimum(x ** 2 + (y - 1) ** 2, (x - t) ** 2 + (y - t) ** 2)) * np.sign(x - y)
  return np.where(y + x > 1, a, b)


def heart(p):  # Ginga
  s = 1.25
  return extrude(heart2d(p[..., 0] * s, p[..., 1] * s + .55) / s, p[..., 2], .16, .16)


def tri2d(x, y, a, b, c):
  # signed distance to triangle a b c (iq)
  P = np.stack([x, y], -1)
  A, B, C = map(np.array, (a, b, c))
  def seg(p0, e):
    w = P - p0
    t = np.clip((w * e).sum(-1) / (e * e).sum(), 0, 1)
    v = w - e * t[..., None]
    return (v * v).sum(-1), e[0] * w[..., 1] - e[1] * w[..., 0]
  e0, e1, e2 = B - A, C - B, A - C
  s = np.sign(e0[0] * e2[1] - e0[1] * e2[0])
  d0, s0 = seg(A, e0); d1, s1 = seg(B, e1); d2, s2 = seg(C, e2)
  d = np.minimum(np.minimum(d0, d1), d2)
  inside = (s * s0 > 0) & (s * s1 > 0) & (s * s2 > 0)
  return np.sqrt(d) * np.where(inside, -1, 1)


def bubble(p):  # CSE: the request leaves by WhatsApp
  x, y = p[..., 0], p[..., 1] - .1
  d2 = np.minimum(box(np.stack([x, y, np.zeros_like(x)], -1), (.5, .3, 1)) - .2, tri2d(x, y, (-.45, -.3), (-.1, -.4), (-.62, -.78)))
  body = extrude(d2, p[..., 2], .12, .08)
  dots = np.minimum.reduce([length(p - np.array([x0, .1, -.2])) - .085 for x0 in (-.27, 0, .27)])
  return np.minimum(body, dots), (dots < body).astype(int)


def rings(p):  # Nous: two linked rings, as in its icon
  a = torus_xy(p - np.array([-.3, 0, 0]), .48, .14)
  q = p - np.array([.3, 0, 0])
  b = length(np.stack([length(q[..., [0, 2]]) - .48, q[..., 1]], -1)) - .14
  b = torus_xy(np.stack([q[..., 0], q[..., 2], -q[..., 1]], -1), .48, .14)
  return np.minimum(a, b), (b < a).astype(int)


def window(p):  # Concept Chassis: a two-leaf frame
  frame = np.maximum(box(p, (.55, .72, .1)) - .03, -box(p, (.42, .59, .2)))
  bars = np.minimum(box(p, (.035, .6, .07)), box(p - np.array([0, .02, 0]), (.43, .03, .06)))
  glass = box(p - np.array([0, 0, .02]), (.43, .6, .015))
  d = np.minimum(np.minimum(frame, bars), glass)
  return d, np.where(glass <= np.minimum(frame, bars), 1, 0)


def wedding(p):  # Maison Mariage: a gold ring with its stone
  q = p - np.array([0, -.18, 0])
  ring = torus_xy(q, .48, .09)
  g = p - np.array([0, .5, 0])
  stone = (np.abs(g[..., 0]) + np.abs(g[..., 1]) * 1.15 + np.abs(g[..., 2])) * .57 - .13
  seat = box(g + np.array([0, .13, 0]), (.08, .05, .08)) - .01
  d = np.minimum(np.minimum(ring, stone), seat)
  return d, (stone < np.minimum(ring, seat)).astype(int)


SHAPES.update(heart=heart, bubble=bubble, rings=rings, window=window, wedding=wedding)

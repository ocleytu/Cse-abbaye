"""Resize the portfolio images for the PDF (keeps it light). Usage: python3 prep.py <out_dir>"""
import sys, os
from PIL import Image
A = os.path.join(os.path.dirname(__file__), '..', '..', 'src', 'assets')
out = sys.argv[1]; os.makedirs(out, exist_ok=True)
# name: (source, width, crop_top_ratio or None)
jobs = {
  'me': ('profil/cleyton.webp', 900, None),
  'cse-hero': ('cse/cse-hero.webp', 1200, None),
  'cse-dem': ('cse/site-m-demande.webp', 520, None), 'cse-res': ('cse/site-m-res.webp', 520, None),
  'cse-gzm': ('cse/site-m-gazette.webp', 520, None), 'cse-home': ('cse/site-m-full.webp', 520, 390/844 * 1),
  'gz1': ('cse/gazette-p1.png', 1000, None), 'gz2': ('cse/gazette-p2.png', 1000, None),
  'cse-site': ('cse/site-hero.webp', 1400, None), 'toile': ('cse/toile.webp', 1100, None),
  'g-land': ('ginga/g-landing.webp', 520, None), 'g-jour': ('ginga/g-profil-jour.webp', 520, None), 'g-chat': ('ginga/g-chat.webp', 520, None),
  'g-cartes': ('ginga/g-cartes.webp', 520, None), 'g-rdv': ('ginga/g-rdv.webp', 520, None), 'g-amis': ('ginga/g-amis.webp', 520, None), 'g-criar': ('ginga/g-criar.webp', 520, None),
  'n-acc': ('nous/accueil.webp', 520, None), 'n-mis': ('nous/missions.webp', 520, None), 'n-bud': ('nous/budget.webp', 520, None), 'n-age': ('nous/agenda.webp', 520, None), 'n-log': ('nous/login.webp', 520, None),
  'cc-amb': ('concept-chassis/amb-salle.webp', 1400, None), 'cc-site': ('concept-chassis/site-hero.webp', 1500, None), 'cc-m': ('concept-chassis/site-m-hero.webp', 520, None),
  'cc-av': ('concept-chassis/ba-avant.webp', 600, None), 'cc-ap': ('concept-chassis/ba-apres.webp', 600, None), 'cc-cat1': ('concept-chassis/cat1.webp', 360, None), 'cc-cat3': ('concept-chassis/cat3.webp', 360, None),
  'cc-devis': ('concept-chassis/site-devis.webp', 1300, None),
  'mm-motif': ('maison-mariage/motif-vert.jpg', 1100, None), 'mm-pap': ('maison-mariage/papelaria.jpg', 1000, None), 'mm-conv': ('maison-mariage/convite.jpg', 900, None),
  'pass': ('profil/passaporte-capa.png', 700, None), 'mm-ivoire': ('maison-mariage/motif-ivoire.jpg', 900, None),
  'cc-7016': ('concept-chassis/win-7016.webp', 500, None), 'cc-9016': ('concept-chassis/win-9016.webp', 500, None), 'cc-oak': ('concept-chassis/win-oak.webp', 500, None),
  'cc-ech': ('concept-chassis/echantillons.webp', 700, None), 'cc-reel': ('concept-chassis/reel.webp', 400, None), 'cse-une': ('cse/site-une.webp', 1300, None),
  'mm-selo': ('maison-mariage/selo.jpg', 800, None), 'mm-colec': ('maison-mariage/site-colecoes.webp', 1300, None), 'g-carte': ('ginga/ginga-carte.webp', 520, None),
  'mm-caixa': ('maison-mariage/caixa.jpg', 900, None), 'mm-placa': ('maison-mariage/placa.jpg', 700, None), 'mm-simu': ('maison-mariage/site-m-simu.webp', 520, None), 'mm-site': ('maison-mariage/site-hero.webp', 1400, None),
}
for k, (src, w, crop) in jobs.items():
  im = Image.open(os.path.join(A, src)).convert('RGB')
  if crop: im = im.crop((0, 0, im.width, int(im.width / crop)))
  if im.width > w: im = im.resize((w, round(im.height * w / im.width)), Image.LANCZOS)
  im.save(os.path.join(out, k + '.jpg'), quality=82, optimize=True, progressive=True)
for k, src in {'mm-sceau': 'maison-mariage/sceau.png', 'pass-png': 'profil/passaporte-capa.png', 'mm-ecu': 'maison-mariage/ecusson-or.png', 'mm-mono': 'maison-mariage/monograma-claro.png', 'nous-icon': 'nous/icon.png', 'cse-q': 'cse/logo-mask.png'}.items():
  Image.open(os.path.join(A, src)).save(os.path.join(out, k + '.png'), optimize=True)
# CSE emblem in the site's green (CSS masks do not survive printing to PDF)
m = Image.open(os.path.join(A, 'cse/logo-mask.png')).convert('LA').getchannel('A')
g = Image.new('RGBA', m.size, (28, 66, 32, 255)); g.putalpha(m); g.save(os.path.join(out, 'cse-q-green.png'), optimize=True)
# Black and white portrait, baked in: a CSS filter would turn it into a soft-masked layer in the PDF
from PIL import ImageOps, ImageEnhance
bw = ImageEnhance.Contrast(ImageOps.grayscale(Image.open(os.path.join(out, 'me.jpg')))).enhance(1.1)
bw.save(os.path.join(out, 'me-bw.jpg'), quality=85, optimize=True)
# Logos laid on the exact colour they sit on, so the PDF holds no see-through images
def flat(k, bg, name):
  src = Image.open(os.path.join(out, k + '.png')).convert('RGBA')
  base = Image.new('RGBA', src.size, bg); base.alpha_composite(src)
  base.convert('RGB').save(os.path.join(out, name + '.png'), optimize=True)
flat('cse-q-green', (243, 237, 223), 'cse-q-flat')
flat('mm-ecu', (28, 47, 24), 'mm-ecu-dk')
flat('mm-ecu', (243, 235, 216), 'mm-ecu-lt')
flat('mm-sceau', (28, 47, 24), 'mm-sceau-dk')
# Paper grain for the boards (a small tile: an SVG noise filter would be rasterised on every page)
import random
random.seed(7)
gr = Image.new('LA', (256, 256))
gr.putdata([(0, random.randint(0, 140)) if random.random() < .5 else (255, random.randint(0, 90)) for _ in range(256 * 256)])
gr.save(os.path.join(out, 'grain.png'), optimize=True)
# Graded film stills, poster and backdrop
import sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import cine
cine.run(out, A)
print('ok', len(jobs))

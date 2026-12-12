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
  'mm-caixa': ('maison-mariage/caixa.jpg', 900, None), 'mm-placa': ('maison-mariage/placa.jpg', 700, None), 'mm-simu': ('maison-mariage/site-m-simu.webp', 520, None), 'mm-site': ('maison-mariage/site-hero.webp', 1400, None),
}
for k, (src, w, crop) in jobs.items():
  im = Image.open(os.path.join(A, src)).convert('RGB')
  if crop: im = im.crop((0, 0, im.width, int(im.width / crop)))
  if im.width > w: im = im.resize((w, round(im.height * w / im.width)), Image.LANCZOS)
  im.save(os.path.join(out, k + '.jpg'), quality=82, optimize=True, progressive=True)
for k, src in {'mm-ecu': 'maison-mariage/ecusson-or.png', 'mm-mono': 'maison-mariage/monograma-claro.png', 'nous-icon': 'nous/icon.png', 'cse-q': 'cse/logo-mask.png'}.items():
  Image.open(os.path.join(A, src)).save(os.path.join(out, k + '.png'), optimize=True)
# CSE emblem in the site's green (CSS masks do not survive printing to PDF)
m = Image.open(os.path.join(A, 'cse/logo-mask.png')).convert('LA').getchannel('A')
g = Image.new('RGBA', m.size, (28, 66, 32, 255)); g.putalpha(m); g.save(os.path.join(out, 'cse-q-green.png'), optimize=True)
print('ok', len(jobs))

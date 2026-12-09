# Génère les visuels des tuiles Train (départ + niveau 1) à partir des données de data.js
# en recomposant les éléments des tuiles d'origine (assets/train). Usage : python3 tools/train-tiles.py
import json, re, os, numpy as np, cv2
from PIL import Image, ImageDraw, ImageFont
R = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
A = lambda f: np.array(Image.open(os.path.join(R, 'assets/train', f + '.png')).convert('RGB'))
FONT = '/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf'

def fgmask(img, thr=38):
    # premier plan = loin du gris-bleu du fond (texture claire peu saturée)
    hsv = cv2.cvtColor(img, cv2.COLOR_RGB2HSV)
    bg = (hsv[..., 1] < 40) & (hsv[..., 2] > 150)
    m = (~bg).astype(np.uint8)
    m = cv2.morphologyEx(m, cv2.MORPH_OPEN, np.ones((3, 3), np.uint8))
    return m

def element(img, box, keep_white=True, single=True):
    x0, y0, x1, y1 = box
    sub = img[y0:y1, x0:x1].copy()
    m = fgmask(sub)
    if keep_white:  # inclure les contours blancs : dilatation puis remplissage des trous
        m = cv2.dilate(m, np.ones((5, 5), np.uint8))
    cnts, _ = cv2.findContours(m, cv2.RETR_EXTERNAL, cv2.CHAIN_APPROX_SIMPLE)
    full = np.zeros_like(m)
    cs = [c for c in cnts if cv2.contourArea(c) > 30]
    if single and cs: cs = [max(cs, key=cv2.contourArea)]
    cv2.drawContours(full, cs, -1, 1, -1)
    full = cv2.GaussianBlur(full.astype(np.float32), (3, 3), 0)
    rgba = np.dstack([sub, (full * 255).astype(np.uint8)])
    im = Image.fromarray(rgba, 'RGBA'); return im.crop(im.getbbox())

def clean_bg():
    img = A('start_b'); m = cv2.dilate(fgmask(img), np.ones((15, 15), np.uint8))
    return Image.fromarray(cv2.inpaint(img, m, 9, cv2.INPAINT_TELEA))

def digit(im, n, box=None, size=None):
    d = ImageDraw.Draw(im); w, h = im.size
    f = ImageFont.truetype(FONT, size or int(h * 0.62))
    t = str(n); bb = d.textbbox((0, 0), t, font=f, stroke_width=4)
    cx, cy = (w / 2, h / 2) if box is None else box
    d.text((cx - (bb[2] - bb[0]) / 2 - bb[0], cy - (bb[3] - bb[1]) / 2 - bb[1]), t, font=f, fill='black', stroke_width=4, stroke_fill='white')
    return im

def paint_disc(im, rel, color):
    d = ImageDraw.Draw(im); w, h = im.size; r = rel * min(w, h) / 2
    d.ellipse((w / 2 - r, h / 2 - r, w / 2 + r, h / 2 + r), fill=color); return im

S = {k: A(k) for k in ['start_a', 'start_b', 'start_c', 'start_d', 'start_e', 'level1_a', 'level1_c']}
TRAIN = {1: element(S['start_e'], (0, 70, 373, 270)), 2: element(S['start_a'], (0, 30, 300, 240)), 3: element(S['start_b'], (0, 30, 373, 240))}
CHEV = {1: element(S['start_c'], (240, 0, 373, 95), single=False), 2: element(S['start_e'], (230, 0, 373, 95), single=False), 3: element(S['level1_c'], (220, 0, 373, 95), single=False)}
BOLT = element(S['start_a'], (295, 135, 345, 195))
ICON_SRC = {'c': element(S['start_a'], (275, 185, 373, 262)), 'b': element(S['start_d'], (275, 185, 373, 270)), 'vp': element(S['level1_a'], (265, 175, 373, 270))}
ICO = lambda n: Image.open(os.path.join(R, 'img/ico', n + '.webp')).convert('RGBA')
KCOL = {'c': (225, 164, 79, 255), 'b': (64, 160, 220, 255), 'vp': (243, 182, 31, 255)}

ORIG_N = {'c': 2, 'b': 2, 'vp': 3}
def coin(size):
    im = Image.new('RGBA', (size, size)); d = ImageDraw.Draw(im); r = size / 2 - 3
    d.ellipse((size/2 - r, size/2 - r, size/2 + r, size/2 + r), fill=(255, 255, 255, 255))
    d.ellipse((size/2 - r + 4, size/2 - r + 4, size/2 + r - 4, size/2 + r - 4), fill=(206, 135, 52, 255))
    d.ellipse((size/2 - r + 9, size/2 - r + 9, size/2 + r - 9, size/2 + r - 9), fill=(228, 164, 79, 255)); return im
def star(size):
    import math
    im = Image.new('RGBA', (size, size)); d = ImageDraw.Draw(im); c = size / 2
    pts = lambda R, r: [(c + (R if i % 2 == 0 else r) * math.sin(math.pi * i / 8), c - (R if i % 2 == 0 else r) * math.cos(math.pi * i / 8)) for i in range(16)]
    d.polygon(pts(c - 1, c * .72), fill=(255, 255, 255, 255)); d.polygon(pts(c - 5, c * .66), fill=(243, 182, 31, 255)); return im
def icon(key, n, size=78):
    if key in ICON_SRC and ORIG_N.get(key) == n:
        im = ICON_SRC[key].copy(); im.thumbnail((size, size)); canvas = Image.new('RGBA', (size, size)); canvas.alpha_composite(im, ((size - im.width) // 2, (size - im.height) // 2)); return canvas
    if key == 'c': return digit(coin(size), n, size=int(size * .52))
    if key == 'vp': return digit(star(size), n, size=int(size * .5))
    else:
        im = ICO({'k': 'knowledge', 'inf': 'influence', 'train': 'logistics', 'media': 'media', 'not': 'notoriety'}[key]).copy()
    im.thumbnail((size, size)); canvas = Image.new('RGBA', (size, size)); canvas.alpha_composite(im, ((size - im.width) // 2, (size - im.height) // 2))
    return digit(canvas, n, size=int(size * .52))

def tile(t):
    bg = clean_bg().convert('RGBA'); W, H = bg.size
    imm = [(k, v) for k, v in (t.get('immediate') or {}).items()]
    tr = TRAIN[t['impact']].copy(); maxw = 250 if imm else 300; tr.thumbnail((maxw, 175))
    bg.alpha_composite(tr, (18 if imm else (W - tr.width) // 2 - (15 if t['extraMove'] else 0), H - tr.height - 30))
    if t['extraMove']: ch = CHEV[t['extraMove']]; bg.alpha_composite(ch, (W - ch.width - 12, 12))
    if imm:
        icons = [icon(k, v, 72 if len(imm) > 1 else 82) for k, v in imm]
        y = H - 10 - sum(i.height for i in icons) - 4 * (len(icons) - 1)
        b = BOLT.copy(); b.thumbnail((34, 50)); bg.alpha_composite(b, (W - 52 - b.width // 2, y - b.height - 2))
        for i in icons: bg.alpha_composite(i, (W - 12 - i.width, y)); y += i.height + 4
    return bg.convert('RGB')

src = open(os.path.join(R, 'data.js'), encoding='utf-8').read()
D = json.loads(re.search(r'const D = (\{.*?\});\n', src, re.S).group(1))
KM = {'credit': 'c', 'blueprint': 'b', 'knowledge': 'k', 'influence': 'inf', 'notoriety': 'not'}
for lvl, pre in []:  # toutes les tuiles ont maintenant leurs visuels officiels (assets/train) ; remettre [('starting', 's'), ('level1', 'l')] pour régénérer
    for t in D['train'][lvl]:
        t = dict(t); t['immediate'] = {KM.get(k, k): v for k, v in (t.get('immediate') or {}).items()}
        im = tile(t); OUT = os.environ.get('OUT') or os.path.join(R, 'img/train'); out = os.path.join(OUT, pre + t['id'] + '.webp')
        im.resize((160, 116), Image.LANCZOS).save(out, quality=92)
        os.makedirs(os.path.join(R, 'assets/train/generated'), exist_ok=True); im.save(os.path.join(R, 'assets/train/generated', pre + t['id'] + '_hd.png'))
print('ok')

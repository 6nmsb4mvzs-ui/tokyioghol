# Puts the finished adverts onto one page of 4096 x 4096 for the game.
#   python tools/ads/pack.py <pictures from bake.cjs> <repository>
# Writes game/ads.js (the page as a picture) and src/gfx/adlist.js (whose advert is where, its form,
# how bright it may glow and the colour it throws on the street).
import sys, os, glob, re, io, json, base64
import numpy as np
from PIL import Image, ImageFilter
src, root = sys.argv[1:3]; q = int(os.environ.get('Q', 86)); P = 4096
SIZE = {'L': (680, 340, 6), 'P': (370, 740, 11), 'T': (370, 523, 11), 'W': (772, 193, 5)}
names = json.load(open(os.path.join(src, 'list.json'))); page = Image.new('RGB', (P, P), (24, 24, 26)); y = 0; out = []
for form, (w, h, n) in SIZE.items():
    L = [(f, b) for f, b in names if f[2] == form]; assert len(L) <= n * {'L': 4, 'P': 2, 'T': 2, 'W': 1}[form], (form, len(L))
    for k, (f, b) in enumerate(L):
        im = Image.open(os.path.join(src, f)).convert('RGB').resize((w, h), Image.LANCZOS).filter(ImageFilter.UnsharpMask(0.8, 40, 0)); X, Y = 1 + (k % n) * (w + 2), y + (1 if form != 'W' else 0) + (k // n) * (h + 2)
        for dx, dy in ((-1, 0), (1, 0), (0, -1), (0, 1)): page.paste(im, (X + dx, Y + dy))  # (its edge once more round it, for the smaller mip levels)
        page.paste(im, (X, Y)); a = (np.asarray(im, np.float32) / 255) ** 2.2; m = a.mean((0, 1)); lum = float(m @ [0.2126, 0.7152, 0.0722])
        out.append([form, b, X, Y, w, h, round(min(1.6, max(0.75, 0.4 / max(0.01, lum))), 2), [round(float(v), 3) for v in m]])
    y += -(-len(L) // n) * (h + 2)
buf = io.BytesIO(); page.save(buf, 'WEBP', quality=q, method=6); d = base64.b64encode(buf.getvalue()).decode()
open(os.path.join(root, 'game/ads.js'), 'w').write('// The adverts of the city, one page (tools/ads). (c) Tokyo Nights\nwindow.TOKYO_ADS = "data:image/webp;base64,' + d + '";\n')
with open(os.path.join(root, 'src/gfx/adlist.js'), 'w') as f:
    f.write('// Written by tools/ads/pack.py: the adverts on the page in game/ads.js.\n// [form (L 2:1, P 1:2, T poster, W 4:1), shop, x, y, width, height, glow, mean colour]\nexport const AD_PAGE = 4096;\nexport const ADLIST = [\n' + ''.join('  ' + json.dumps(o, ensure_ascii=False) + ',\n' for o in out) + '];\n')
print(len(out), 'adverts,', round(len(d) / 1e6, 2), 'MB, rows used', y)

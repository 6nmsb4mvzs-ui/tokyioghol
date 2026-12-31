# Lets the shadows of the cut-out photographs run out softly before the edge of the picture.
#   python tools/ads/trim.py <in> <out>
import sys, os, glob
import numpy as np
from PIL import Image
src, out = sys.argv[1:3]; os.makedirs(out, exist_ok=True)
for f in sorted(glob.glob(os.path.join(src, '*.png')) + glob.glob(os.path.join(src, '*.webp'))):
    im = np.asarray(Image.open(f).convert('RGBA')).astype(np.float32); h, w = im.shape[:2]; a = im[..., 3] / 255
    if a.min() < 0.5:
        y, x = np.mgrid[0:h, 0:w]; d = np.minimum(np.minimum(x, w - 1 - x), np.minimum(y, h - 1 - y)) / (0.13 * min(w, h)); e = np.clip(d, 0, 1); e = e * e * (3 - 2 * e)
        k = np.clip((a - 0.72) / 0.2, 0, 1); im[..., 3] = 255 * a * (k + (1 - k) * e)   # what is solid stays as it is
    n = os.path.splitext(os.path.basename(f))[0]; Image.fromarray(im.round().clip(0, 255).astype(np.uint8)).save(os.path.join(out, n + '.png'), compress_level=1)

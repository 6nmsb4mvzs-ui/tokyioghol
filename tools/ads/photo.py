# Takes the photographs for the adverts. python tools/ads/photo.py <folder> [name..]  (N, SIZE: samples, size)
import sys, os, time
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import kit, food, goods
if __name__ == '__main__':
    out = os.path.abspath(sys.argv[1]); os.makedirs(out, exist_ok=True); kit.N0, kit.S0 = int(os.environ.get('N', 0)), float(os.environ.get('SIZE', 1))
    for n in sys.argv[2:] or list(kit.PROPS): t = time.time(); kit.clear(); kit.seed(1); kit.PROPS[n](os.path.join(out, n + '.png')); print('##', n, round(time.time() - t, 1), 's', flush=True)

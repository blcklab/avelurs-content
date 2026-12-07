"""Generate deterministic soft cloud-card textures (authoring only; no runtime dependency)."""
from pathlib import Path
import numpy as np
from PIL import Image

OUT = Path(__file__).resolve().parents[1] / 'assets' / 'materials'
W, H = 512, 256
x, y = np.meshgrid(np.linspace(-1, 1, W), np.linspace(-1, 1, H))

def smooth(a, b, t):
    t = np.clip((t-a)/(b-a), 0, 1)
    return t*t*(3-2*t)

for index in range(3):
    rng = np.random.default_rng(14121 + index)
    field = np.zeros((H, W))
    for frequency, weight in [(5,.36),(10,.27),(20,.18),(40,.12),(80,.07)]:
        grid = Image.fromarray(rng.integers(0, 256, (frequency, frequency*2), dtype=np.uint8))
        field += np.asarray(grid.resize((W,H), Image.Resampling.BICUBIC))/255*weight
    envelope = np.zeros_like(field)
    for cx, cy, rx, ry in [(-.52,.10,.32,.45),(-.22,-.05,.36,.61),(.14,-.13,.40,.67),(.48,.09,.32,.43)]:
        cx += rng.uniform(-.08,.08); cy += rng.uniform(-.10,.10)
        envelope = np.maximum(envelope, np.exp(-(((x-cx)/rx)**2 + ((y-cy)/ry)**2)*1.45))
    body = envelope*.78 + field*.52
    fade = (1-smooth(.76,.99,abs(x)))*(1-smooth(.75,.99,abs(y)))
    alpha = smooth(.36,.73,body)*fade*.78
    shade = np.clip(.78 + .17*field + .12*(1-y)/2,0,1)
    rgb = np.stack([shade*.98,shade*.99,shade], axis=-1)
    rgba = np.concatenate([rgb,alpha[...,None]],axis=-1)
    Image.fromarray(np.round(rgba*255).astype(np.uint8),'RGBA').save(OUT/f'observatory-cloud-{index+1}.png',optimize=True)

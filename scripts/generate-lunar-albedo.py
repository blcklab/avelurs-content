"""Generate a stylized seamless lunar albedo (not a photographic lunar map)."""
from pathlib import Path
import numpy as np
from PIL import Image

rng = np.random.default_rng(44037)
w, h = 1024, 512
lon = (np.arange(w) + .5) / w * 2 * np.pi
lat = ((np.arange(h) + .5) / h - .5) * np.pi
x = np.cos(lat[:, None]) * np.cos(lon)
y = np.broadcast_to(np.sin(lat[:, None]), (h, w))
z = np.cos(lat[:, None]) * np.sin(lon)
# Continuous 3D noise across longitude seam and both poles.
field = np.zeros((h,w))
for freq, amp in [(2, .9),(5, .55),(13,.29),(33,.14),(90,.07),(220,.035)]:
    for _ in range(4):
        a,b,c = rng.normal(size=3)*freq
        field += amp/4*np.sin(a*x+b*y+c*z+rng.uniform(0, 2*np.pi))
albedo = 142 + 49*np.tanh(field*2.1) + 14*field
for _ in range(260):
    center = rng.normal(size=3); center /= np.linalg.norm(center)
    rad = np.exp(rng.uniform(np.log(.014),np.log(.16)))
    # A crater bowl and bright ejecta rim in angular distance.
    angle = np.arccos(np.clip(x*center[0]+y*center[1]+z*center[2],-1,1))/rad
    albedo += -18*np.exp(-(angle/.7)**4)+27*np.exp(-((angle-1)/.18)**2)
arr=np.clip(albedo,52,218).astype('uint8')
Image.fromarray(arr).convert('RGB').save(Path(__file__).resolve().parents[1]/'assets/materials/observatory-lunar-albedo.png',optimize=True)

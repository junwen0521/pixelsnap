import math, sys
from PIL import Image
cols = [(20,20,30),(220,40,50),(40,180,80),(240,220,60),(50,80,220)]
tw, th, P, O = 24, 18, 10.6, 3
W, H = int(math.ceil(O + tw * P)), int(math.ceil(O + th * P))
im = Image.new("RGBA", (W, H))
for y in range(H):
  for x in range(W):
    px = x + math.sin(y / H * math.pi) * 2
    cx = min(tw-1, max(0, int(math.floor((px-O)/P))))
    cy = min(th-1, max(0, int(math.floor((y-O)/P))))
    im.putpixel((x,y), cols[(cx*3 + cy*5 + (cx*cy) % 3) % len(cols)] + (255,))
im.save(sys.argv[1])
c = Image.new("RGBA", (40, 30))
for y in range(30):
  for x in range(40):
    c.putpixel((x,y), cols[(x*7 + y*3) % len(cols)] + (255,))
c.save(sys.argv[2])

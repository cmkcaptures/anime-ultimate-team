"""Slice a 4x3, 12-pose sprite sheet into a 1024x768 atlas of 256px cells for AUT Next.
Pose order: idle, idle2, dash, windup / strike, blast, guard, charge / ult, hurt, ko, win.
Usage: python tools/sprites/slice.py "<sheet.png>" next/assets/<id>-v2.webp
Every pose is scaled with ONE factor (so the character never changes size), bottom-aligned
to the same ground line, centred on its own body, and soft edge pixels are cleaned."""
import sys
from PIL import Image
src, out = sys.argv[1], sys.argv[2]
im = Image.open(src).convert('RGBA')
W, H = im.size; cw, ch = W / 4, H / 3
cells = []
for r in range(3):
    for c in range(4):
        m = 10; cell = im.crop((round(c * cw) + m, round(r * ch) + m, round((c + 1) * cw) - m, round((r + 1) * ch) - m))
        a = cell.split()[3].point(lambda v: 0 if v < 24 else v)   # drop faint halo pixels
        cell.putalpha(a)
        cells.append((cell, a.getbbox()))
# one scale for the whole character: tallest standing pose fills ~92% of a cell (KO pose excluded)
tallest = max(b[3] - b[1] for i, (_, b) in enumerate(cells) if b and i != 10)
widest = max(b[2] - b[0] for _, b in cells if b)
k = min(236 / tallest, 250 / widest)
atlas = Image.new('RGBA', (1024, 768), (0, 0, 0, 0))
for i, (cell, b) in enumerate(cells):
    if not b: continue
    part = cell.crop(b)
    part = part.resize((max(1, round(part.width * k)), max(1, round(part.height * k))), Image.LANCZOS)
    ox, oy = (i % 4) * 256, (i // 4) * 256
    x = ox + (256 - part.width) // 2
    y = oy + 250 - part.height                       # shared ground line
    atlas.alpha_composite(part, (x, y))
atlas.save(out, 'WEBP', quality=90, method=6)
print(out, 'scale', round(k, 3))

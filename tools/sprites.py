"""Rebuild assets/ from the games:  python -I tools/sprites.py <path to Ash-Hollow-Survivors> [<logo.png>]

- characters, monsters, bosses and NPCs: their walk / run / idle cycle as an animated PNG (frames share one
  crop box so nothing jitters)
- weapons and shields: their first frame, trimmed
- item and prop icons: copied from the CC0 Pixel Art Atlas the games use
- the logo (optional): cropped, green chroma-key fringe removed, 1800 px wide, as .png and .webp
The sheets live in the Survivors repo's public/assets/ (copied there from Ash & Hollow)."""
import json, os, shutil, sys
from PIL import Image

src_repo = sys.argv[1]
src = os.path.join(src_repo, 'public', 'assets')
out = os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), 'assets')
for d in ('sprites', 'items', 'props'):
    os.makedirs(os.path.join(out, d), exist_ok=True)

CYCLES = [
    (['walk0', 'walk1', 'walk2', 'walk3'], 140),
    (['run0', 'run1', 'run2', 'run3'], 120),
    (['idle0', 'idle1', 'idle0', 'talk'], 420),
    (['idle0', 'idle1'], 450),
]

sheets = os.path.join(src, 'sprites')
animated = still = 0
for f in sorted(os.listdir(sheets)):
    if not f.endswith('.json') or f in ('index.json', 'player.bones.json'):
        continue
    key = f[:-5]
    png = os.path.join(sheets, key + '.png')
    if not os.path.exists(png):
        continue
    frames = json.load(open(os.path.join(sheets, f))).get('frames', {})
    if not isinstance(frames, dict) or not frames:
        continue
    sheet = Image.open(png).convert('RGBA')
    cut = lambda n: sheet.crop((frames[n]['frame']['x'], frames[n]['frame']['y'], frames[n]['frame']['x'] + frames[n]['frame']['w'], frames[n]['frame']['y'] + frames[n]['frame']['h']))
    cycle = None if key.startswith(('weapon-', 'shield-')) else next(((n, ms) for n, ms in CYCLES if all(x in frames for x in n)), None)
    if cycle:
        imgs = [cut(n) for n in cycle[0]]
        boxes = [b for b in (i.getbbox() for i in imgs) if b]
        if not boxes:
            continue
        box = (min(b[0] for b in boxes), min(b[1] for b in boxes), max(b[2] for b in boxes), max(b[3] for b in boxes))
        imgs = [i.crop(box) for i in imgs]
        imgs[0].save(os.path.join(out, 'sprites', key + '.png'), save_all=True, append_images=imgs[1:], duration=cycle[1], loop=0, disposal=1, blend=0)
        animated += 1
    else:
        first = next((n for n in ('idle0', 'walk0', 'stand0') if n in frames), next(iter(frames)))
        im = cut(first)
        if im.getbbox():
            im.crop(im.getbbox()).save(os.path.join(out, 'sprites', key + '.png'))
            still += 1

for d in ('items', 'props'):
    for f in os.listdir(os.path.join(src, 'atlas', d)):
        shutil.copy(os.path.join(src, 'atlas', d, f), os.path.join(out, d, f))

if len(sys.argv) > 2:
    logo = Image.open(sys.argv[2]).convert('RGBA')
    logo = logo.crop(logo.getbbox())
    px = logo.load()
    for y in range(logo.height):
        for x in range(logo.width):
            r, g, b, a = px[x, y]
            if g > r:  # green chroma-key spill on the soft edges
                px[x, y] = (r, r, b, a)
    logo = logo.resize((1800, round(logo.height * 1800 / logo.width)), Image.LANCZOS)
    logo.save(os.path.join(out, 'logo.webp'), quality=90)
    logo.save(os.path.join(out, 'logo.png'), optimize=True)

print(f'{animated} animated, {still} still sprites')

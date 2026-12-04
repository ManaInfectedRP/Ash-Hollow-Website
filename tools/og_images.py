"""Open Graph share cards (1200x630) for each page:  python -I tools/og_images.py
Logo, the game's name in carved gold, and its cast in pixel art on an ember glow."""
import os
from PIL import Image, ImageDraw, ImageFilter, ImageFont

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
A = os.path.join(ROOT, 'assets')
OUT = os.path.join(A, 'og')
os.makedirs(OUT, exist_ok=True)
W, H = 1200, 630
FONT = next((f for f in (r'C:\Windows\Fonts\palab.ttf', r'C:\Windows\Fonts\georgiab.ttf', '/usr/share/fonts/truetype/dejavu/DejaVuSerif-Bold.ttf') if os.path.exists(f)), None)

CARDS = {
    'home': (None, 'FOUR WAYS INTO THE ASH', (255, 110, 40), ['shepherd', 'matriarch', 'king', 'ayame', 'gladiator']),
    'hollow': (None, 'THE SOULS-LIKE PLATFORMER', (255, 122, 47), ['hollow', 'player-knight_armor', 'warden', 'knight', 'ghoul']),
    'deep': ('THE DEEP', 'SOULS-LIKE DUNGEON CRAWLER', (110, 160, 230), ['npc-corvin', 'mummy', 'mother', 'player-hunter_leathers', 'npc-merchant']),
    'survivors': ('SURVIVORS', 'LAST UNTIL THE KING FALLS', (255, 70, 30), ['ghoul', 'player-ember_robes', 'king', 'player-necromancer_robes', 'slime']),
    'td': ('TOWER DEFENSE', 'HOLD THE LAST BONFIRE', (255, 150, 60), ['hollow', 'player-ashen_regalia', 'warden', 'player-whale_scale', 'ghoul']),
}


def sprite(key, scale):
    im = Image.open(os.path.join(A, 'sprites', key + '.png'))
    im.seek(0)
    im = im.convert('RGBA')
    return im.resize((im.width * scale, im.height * scale), Image.NEAREST)


def gold_text(draw_size, text, size, spacing):
    font = ImageFont.truetype(FONT, size)
    chars = list(text)
    widths = [font.getbbox(c)[2] - font.getbbox(c)[0] if c != ' ' else size // 3 for c in chars]
    tw = sum(widths) + spacing * (len(chars) - 1)
    mask = Image.new('L', (tw + 20, size + 30), 0)
    d = ImageDraw.Draw(mask)
    x = 10
    for c, w in zip(chars, widths):
        if c != ' ':
            d.text((x - font.getbbox(c)[0], 5), c, font=font, fill=255)
        x += w + spacing
    grad = Image.new('RGBA', mask.size)
    gd = ImageDraw.Draw(grad)
    stops = [(0, (251, 231, 194)), (0.45, (233, 196, 141)), (0.7, (207, 160, 99)), (1, (138, 98, 54))]
    for y in range(mask.height):
        t = y / max(1, mask.height - 1)
        for (t0, c0), (t1, c1) in zip(stops, stops[1:]):
            if t0 <= t <= t1:
                k = (t - t0) / (t1 - t0)
                gd.line([(0, y), (mask.width, y)], fill=tuple(round(a + (b - a) * k) for a, b in zip(c0, c1)) + (255,))
                break
    out = Image.new('RGBA', mask.size)
    shadow = Image.new('RGBA', mask.size, (20, 10, 4, 255))
    out.paste(shadow, (0, 4), mask)
    out.paste(grad, (0, 0), mask)
    return out


logo = Image.open(os.path.join(A, 'logo.png')).convert('RGBA')
for page, (title, sub, glow, cast) in CARDS.items():
    bg = Image.new('RGB', (W, H), (11, 9, 7))
    g = Image.new('RGBA', (W, H), (0, 0, 0, 0))
    gd = ImageDraw.Draw(g)
    gd.ellipse((W * 0.5 - 700, H - 260, W * 0.5 + 700, H + 380), fill=glow + (120,))
    g = g.filter(ImageFilter.GaussianBlur(110))
    bg.paste(g, (0, 0), g)

    # cast along the bottom
    sprites = [sprite(k, 4 if k not in ('mother', 'warden', 'king', 'shepherd', 'matriarch', 'ayame', 'gladiator') else 3) for k in cast]
    total = sum(s.width for s in sprites) + 40 * (len(sprites) - 1)
    x = (W - total) // 2
    for s in sprites:
        dim = Image.eval(s, lambda v: v)
        r, gg, b, a = dim.split()
        dim = Image.merge('RGBA', (r.point(lambda v: int(v * 0.8)), gg.point(lambda v: int(v * 0.8)), b.point(lambda v: int(v * 0.8)), a))
        bg.paste(dim, (x, H - 40 - s.height), dim)
        x += s.width + 40
    fade = Image.new('RGBA', (W, H), (0, 0, 0, 0))
    fd = ImageDraw.Draw(fade)
    for y in range(H - 40, H):
        fd.line([(0, y), (W, y)], fill=(11, 9, 7, int(255 * (y - (H - 40)) / 40)))
    bg.paste(fade, (0, 0), fade)

    # logo + titles
    lw = 980 if title is None else 760
    lg = logo.resize((lw, round(logo.height * lw / logo.width)), Image.LANCZOS)
    y = 70 if title else 110
    bg.paste(lg, ((W - lw) // 2, y), lg)
    y += lg.height + 14
    if title:
        t = gold_text(None, title, 104, 6)
        bg.paste(t, ((W - t.width) // 2, y), t)
        y += t.height + 2
    s = gold_text(None, sub, 26, 10)
    bg.paste(s, ((W - s.width) // 2, y + 8), s)
    bg.save(os.path.join(OUT, page + '.jpg'), quality=88, optimize=True, progressive=True)
    print(page, os.path.getsize(os.path.join(OUT, page + '.jpg')) // 1024, 'KB')

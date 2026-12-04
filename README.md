# Ash & Hollow – website

The franchise site for the four Ash & Hollow games: a home page and a codex page per game, with every boss,
foe, item, spell and hero taken from the games' source.

**Live:** https://ash-hollow.unseenworldsunveiled.com/ (GitHub Pages)

| Page | Game | Source |
|---|---|---|
| `index.html` | the series | – |
| `ash-hollow.html` | Ash & Hollow, the souls-like platformer | [ManaInfectedRP/Ash-Hollow](https://github.com/ManaInfectedRP/Ash-Hollow) |
| `the-deep.html` | Ash & Hollow: The Deep, the dungeon crawler | [ManaInfectedRP/Ash-Hollow-Dungeon-Crawler](https://github.com/ManaInfectedRP/Ash-Hollow-Dungeon-Crawler) |
| `survivors.html` | Ash & Hollow: Survivors, the horde game | [ManaInfectedRP/Ash-Hollow-Survivors](https://github.com/ManaInfectedRP/Ash-Hollow-Survivors) |
| `tower-defense.html` | Ash & Hollow: Tower Defense | [ManaInfectedRP/Ash-Hollow-TowerDefense](https://github.com/ManaInfectedRP/Ash-Hollow-TowerDefense) |

Plain HTML, CSS and JavaScript – no framework, no bundler. Motion is [GSAP](https://gsap.com/) 3.12.5
(ScrollTrigger, Flip) from jsDelivr.

## Run it locally

```bash
python -m http.server 5190
# http://localhost:5190/
```

## Change content

All game data lives in **`js/data.js`**; **`js/render.js`** turns it into HTML. After changing either one (or
a page), run the build:

```bash
node tools/build.mjs
```

It writes, between its own `<!--build:…-->` and `<!--r-->` markers:

- every codex block, the header and the footer straight into the four pages, so search engines and AI crawlers
  that never run JavaScript read everything (in the browser `js/main.js` keeps the prerendered HTML and only
  adds behaviour);
- each page's `<head>`: title, description, canonical URL, robots, Open Graph, Twitter card and JSON-LD
  (`VideoGameSeries`, `VideoGame`, `FAQPage`, `BreadcrumbList`, item lists of bosses, foes, heroes and spells);
- `sitemap.xml`, `robots.txt`, `llms.txt`, `llms-full.txt` (the whole codex as Markdown), `_headers`, `ai.txt`
  and `.well-known/tdmrep.json`.

Running it twice gives the same files. The site URL is `SITE` at the top of `tools/build.mjs`.

Other tools:

```bash
python -I tools/og_images.py                                     # share cards in assets/og/ (1200×630)
python -I tools/sprites.py ../Ash_Hollow_Survivors ash_hollow.png # sprites, icons and logo in assets/
```

## AI policy

Text is open: any search engine or AI assistant may read, index, cite and summarise the pages
(`llms.txt` / `llms-full.txt` are there to make that easy). The game art and voice recordings are not for AI
training or image generation:

- `robots.txt` lets every crawler in, but keeps AI crawlers out of `/assets/`;
- `_headers` holds `X-Robots-Tag: noai, noimageai` and `tdm-reservation: 1` for `/assets/*` (only on hosts that read it, such as Cloudflare; GitHub Pages does not);
- `ai.txt`, `.well-known/tdmrep.json` and `<meta name="robots" content="… noimageai">` say the same.

These are rules that well-behaved crawlers follow; they cannot stop someone who ignores them.
If the domain is ever proxied through Cloudflare, make sure **AI Crawl Control / Block AI bots** does not block the
AI crawlers outright, or they won't reach the text either.

## Deploy (GitHub Pages)

`.github/workflows/pages.yml` deploys every push to `main`: `npm run build` (runs `tools/build.mjs`, then
`tools/dist.mjs`, which copies only the public files to `dist/`), then uploads `dist/` to GitHub Pages.
The custom domain `ash-hollow.unseenworldsunveiled.com` is set in the repository's Pages settings; at Cloudflare
(DNS for unseenworldsunveiled.com) `ash-hollow` is a CNAME to `manainfectedrp.github.io`, **DNS only** (grey cloud),
so GitHub can issue the HTTPS certificate. The built HTML is committed too, so the repo works as-is locally.
GitHub Pages serves `ash-hollow.html` at `/ash-hollow`, which is the canonical URL the pages declare.
(`wrangler.jsonc` is left from the earlier Cloudflare Workers deploy.)

## Layout

```
index.html, ash-hollow.html, the-deep.html, survivors.html, tower-defense.html
css/style.css          one stylesheet; colours taken from the logo
js/data.js             everything the codex shows
js/render.js           data → HTML (browser and build)
js/main.js             nav, filters, sprite sizing, talking NPCs, embers, GSAP motion
assets/sprites/        animated walk/run cycles (APNG) and weapon/shield sprites
assets/items, props/   icons from the CC0 Pixel Art Atlas
assets/vo/             The Deep's NPC voice lines
assets/og/             share cards
tools/                 build.mjs, dist.mjs, og_images.py, sprites.py
```

Sprites and voice recordings are from the Ash & Hollow games and may not be used to train AI models.
Item and prop icons are from the CC0 *Pixel Art Atlas*.

# Ash & Hollow – website

Franchise site for the Ash & Hollow games, live at https://ash-hollow.unseenworldsunveiled.com/
(GitHub Pages: `.github/workflows/pages.yml` runs `npm run build` → `dist/` and deploys on every push to `main`;
custom domain set in the repo's Pages settings, DNS `ash-hollow` CNAME → `manainfectedrp.github.io` at Cloudflare, DNS only).
GitHub Pages ignores `_headers`, so the `X-Robots-Tag` on `/assets/` is not sent; robots.txt, ai.txt, tdmrep and the meta tag still are. Plain HTML/CSS/JS + GSAP 3.12.5; no bundler.
`/update-ashwebsite` (personal skill) syncs the site with the games or adds a new one.

## The games right now (keep this list current)

| id | Game | Page | Source repo | Local checkout | Play |
|---|---|---|---|---|---|
| `hollow` | **Ash & Hollow** – souls-like platformer (12 areas, 10 great souls, 17 foes, 44 items: 20 weapons, 5 shields, 13 armor, 5 consumables, 1 material) | `ash-hollow.html` → `/ash-hollow` | [ManaInfectedRP/Ash-Hollow](https://github.com/ManaInfectedRP/Ash-Hollow) | none (clone with `gh` when needed) | https://manainfectedrp.github.io/Ash-Hollow/ |
| `deep` | **Ash & Hollow: The Deep** – souls-like dungeon crawler (10 bands of floors and guardians, rarities, shrine boons, elites, camp NPCs with voice lines) | `the-deep.html` → `/the-deep` | [ManaInfectedRP/Ash-Hollow-Dungeon-Crawler](https://github.com/ManaInfectedRP/Ash-Hollow-Dungeon-Crawler) | `E:\repos\Ash_Hollow_DC` | https://manainfectedrp.github.io/Ash-Hollow-Dungeon-Crawler/ |
| `survivors` | **Ash & Hollow: Survivors** – horde survival (12 heroes with skill trees, 33 spells, 10 relics, 39 achievements, 6 bosses to the Ashen King at 15:00, biomes, events) | `survivors.html` → `/survivors` | [ManaInfectedRP/Ash-Hollow-Survivors](https://github.com/ManaInfectedRP/Ash-Hollow-Survivors) | `E:\repos\Ash_Hollow_Survivors` | https://manainfectedrp.github.io/Ash-Hollow-Survivors/ |
| `td` | **Ash & Hollow: Tower Defense** – tower defense (12 hero towers casting the Survivors start spells, 12 roads / 2 per biome, a Survivors boss every 10th wave to the Ashen King at wave 60, upgrades, merging with stars). Data in `src/game/td/` (towers.ts, maps.ts, waves.ts); reuses the Survivors sprites | `tower-defense.html` → `/tower-defense` | [ManaInfectedRP/Ash-Hollow-TowerDefense](https://github.com/ManaInfectedRP/Ash-Hollow-TowerDefense) | `E:\repos\Ash_Hollow_TowerDefense` | https://manainfectedrp.github.io/Ash-Hollow-TowerDefense/ |

The Survivors repo's `public/assets/sprites` holds the shared sprite sheets; `tools/sprites.py` builds
the site's animated APNGs from there.

## Where a game is wired in (all of these change when a game is added)

- `js/data.js` – `PLAY`, the game's content arrays, `FAQ.<id>` and `FAQ.home`; exported at the bottom
- `js/render.js` – `NAV` (header + footer links) and the block renderers
- `<id>.html` – the page (`<body data-page="<id>">`, build markers, `data-render` containers)
- `tools/build.mjs` – `GAMES`, `PAGES`, `playUrl`, the series `hasPart`, JSON-LD item lists, llms.txt / llms-full.txt sections
- `index.html` – the `#games` cards and the "Four Games" copy
- `tools/og_images.py` – share card per page
- `tools/dist.mjs` – the `PUBLIC` list of files copied to `dist/` (a page missing here builds but 404s live)
- `README.md` – page table; this file – the table above

## Rules

- Content lives in `js/data.js`; run `node tools/build.mjs` after any change (it must be idempotent).
  Never hand-edit between `<!--r-->…<!--/r-->` or `<!--build:…-->` markers.
- Monster, boss and hero previews are animated sprites, never stills.
- AI policy: text open to every crawler; images and audio (`/assets/`) closed to AI bots
  (robots.txt, `_headers` `X-Robots-Tag: noai, noimageai`, `ai.txt`, tdmrep). Keep it that way.
- Preview: `.claude/launch.json` → `website` (python http.server 5190).
- After every finished update: build, verify, commit and push to `main` without asking (see AGENTS.md).
  A push deploys the live site – that is intended.

@AGENTS.md

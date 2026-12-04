// Ash & Hollow site build:  node tools/build.mjs
//
// The pages work without this (main.js renders the codex in the browser), but crawlers that never run
// JavaScript – most AI search bots among them – would see empty sections. So this writes, from js/data.js and
// js/render.js:
//   - every codex block, the header and the footer straight into the four pages (between <!--r--> markers)
//   - each page's <head>: title, description, canonical, robots, Open Graph, Twitter card and JSON-LD
//   - sitemap.xml, robots.txt, llms.txt, llms-full.txt (the whole codex as Markdown for AI search)
//   - the no-AI rules for images and audio: _headers (Cloudflare Pages), ai.txt, .well-known/tdmrep.json
// Run it again after changing data.js, render.js or the pages; it only rewrites what sits between its markers.

import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import { fileURLToPath } from 'node:url';

const SITE = 'https://ash-hollow.unseenworldsunveiled.com';
const PUBLISHER = { name: 'Unseen Worlds Unveiled', url: 'https://unseenworldsunveiled.com/' };
const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const today = new Date().toISOString().slice(0, 10);

// ---------------------------------------------------------------- load the site's own data + renderers
const ctx = vm.createContext({ window: {} });
for (const f of ['js/data.js', 'js/render.js']) vm.runInContext(fs.readFileSync(path.join(ROOT, f), 'utf8'), ctx, { filename: f });
const A = ctx.window.AH;
const { R } = ctx.window.AHR;

// ---------------------------------------------------------------- pages
const GAMES = {
  hollow: {
    name: 'Ash & Hollow', alt: 'Ash & Hollow: the souls-like platformer', genre: ['Souls-like', 'Platformer', 'Action RPG', 'Metroidvania', 'Pixel art'],
    repo: 'https://github.com/ManaInfectedRP/Ash-Hollow',
    desc: 'A 2D souls-like platformer in pixel art: bonfires, stamina, parries and ripostes, lost souls to win back, twelve interconnected areas and ten great souls between you and the Ashen King.',
  },
  deep: {
    name: 'Ash & Hollow: The Deep', alt: 'The Deep', genre: ['Souls-like', 'Dungeon crawler', 'Roguelike', 'Action RPG', 'Pixel art'],
    repo: 'https://github.com/ManaInfectedRP/Ash-Hollow-Dungeon-Crawler',
    desc: 'A 2D souls-like dungeon crawler: floors generated from a seed every descent, rolled loot from Common to Relic and Cursed, shrines, elites and a guardian every third floor. Spoils are only yours once you bring them home.',
  },
  survivors: {
    name: 'Ash & Hollow: Survivors', alt: 'Survivors', genre: ['Horde survival', 'Bullet heaven', 'Roguelite', 'Action', 'Pixel art'],
    repo: 'https://github.com/ManaInfectedRP/Ash-Hollow-Survivors',
    desc: 'A horde-survival spin-off of Ash & Hollow: you walk, your spells cast themselves, and up to 50,000 of the dead come for you across a random world of biomes until the Ashen King falls at 15:00.',
  },
  td: {
    name: 'Ash & Hollow: Tower Defense', alt: 'Tower Defense', genre: ['Tower defense', 'Strategy', 'Pixel art'],
    repo: 'https://github.com/ManaInfectedRP/Ash-Hollow-TowerDefense',
    desc: 'A tower-defense spin-off of Ash & Hollow: the twelve Survivors heroes stand on plinths along the road and cast their spells at endless waves of the dead, with a great soul every tenth wave and the Ashen King at wave 60. Twelve roads, upgrades and tower merging.',
  },
};

const PAGES = [
  {
    id: 'home', file: 'index.html', path: '/', crumb: 'Home',
    title: 'Ash & Hollow – Souls-like Pixel-Art Games: Platformer, Deep, Survivors & TD',
    desc: 'Ash & Hollow is a series of four free pixel-art browser games: the souls-like platformer, The Deep, Survivors and Tower Defense. Bosses, foes, items, spells and towers from all four.',
  },
  {
    id: 'hollow', file: 'ash-hollow.html', path: '/ash-hollow', crumb: 'Ash & Hollow',
    title: 'Ash & Hollow – Souls-like Platformer: All 10 Bosses, Enemies, Items & Areas',
    desc: 'The complete codex of Ash & Hollow, the souls-like platformer: all 10 great souls with HP, phases and drops, 17 enemies, 44 weapons, shields and armor, and the 12 areas from the Hollow to the Ashen Throne.',
  },
  {
    id: 'deep', file: 'the-deep.html', path: '/the-deep', crumb: 'The Deep',
    title: 'Ash & Hollow: The Deep – Souls-like Dungeon Crawler: Guardians, Loot & Foes',
    desc: 'Codex for Ash & Hollow: The Deep: the 10 bands of floors and their guardians, loot rarities and affixes, shrine boons, elites, every foe and where it lurks, bows, crossbows, wands and the camp’s NPCs.',
  },
  {
    id: 'survivors', file: 'survivors.html', path: '/survivors', crumb: 'Survivors',
    title: 'Ash & Hollow: Survivors – 12 Heroes, 33 Spells, Bosses & the Horde',
    desc: 'Codex for Ash & Hollow: Survivors: all 12 heroes and their spellbooks, 33 spells, 10 relics, the six bosses from 3:00 to the Ashen King at 15:00, the horde, biomes, events and the bonfire skill tree.',
  },
  {
    id: 'td', file: 'tower-defense.html', path: '/tower-defense', crumb: 'Tower Defense',
    title: 'Ash & Hollow: Tower Defense – 12 Hero Towers, 12 Maps & Bosses',
    desc: 'Codex for Ash & Hollow: Tower Defense: the 12 hero towers and their spells, 12 roads across six biomes, a great soul every 10th wave, tower merging, upgrades and the dead on the road.',
  },
];

// ---------------------------------------------------------------- helpers
const abs = (p) => SITE + (p.startsWith('/') ? p : '/' + p);
const attr = (s) => String(s).replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;');
const heroName = (id) => A.HEROES.find((c) => c.id === id).name;
const spellName = (id) => A.SPELLS.find((s) => s.id === id).name;
const ogImage = (id) => abs(`assets/og/${id}.jpg`);
const ORG = { '@type': 'Organization', '@id': `${SITE}/#org`, name: PUBLISHER.name, url: PUBLISHER.url };
const gameId = (id) => `${abs(PAGES.find((p) => p.id === id).path)}#game`;
const playUrl = { hollow: A.PLAY.hollow, deep: A.PLAY.deep, survivors: A.PLAY.survivors, td: A.PLAY.td };

function videoGame(id) {
  const g = GAMES[id];
  const page = PAGES.find((p) => p.id === id);
  const items = id === 'survivors' || id === 'td' ? [] : A.ITEMS.filter((i) => id === 'deep' || !i.deep);
  return {
    '@type': 'VideoGame',
    '@id': gameId(id),
    name: g.name,
    alternateName: g.alt,
    url: abs(page.path),
    description: g.desc,
    image: ogImage(id),
    genre: g.genre,
    gamePlatform: ['Web browser', 'Android', 'iOS'],
    operatingSystem: 'Any (runs in a web browser; installable as a web app)',
    applicationCategory: 'GameApplication',
    playMode: 'SinglePlayer',
    numberOfPlayers: { '@type': 'QuantitativeValue', value: 1 },
    inLanguage: 'en',
    isAccessibleForFree: true,
    offers: { '@type': 'Offer', price: 0, priceCurrency: 'USD', availability: 'https://schema.org/InStock', url: playUrl[id] },
    potentialAction: { '@type': 'PlayAction', target: playUrl[id] },
    isPartOf: { '@id': `${SITE}/#series` },
    publisher: { '@id': ORG['@id'] },
    sameAs: [g.repo],
    ...(items.length ? { gameItem: items.map((i) => ({ '@type': 'Thing', name: i.name, description: i.desc })) } : {}),
  };
}

const list = (name, url, entries) => ({
  '@type': 'ItemList',
  name,
  numberOfItems: entries.length,
  itemListElement: entries.map(([n, d, anchor], i) => ({ '@type': 'ListItem', position: i + 1, name: n, description: d, ...(anchor ? { url: `${url}#${anchor}` } : {}) })),
});

function jsonLd(page) {
  const url = abs(page.path);
  const graph = [
    ORG,
    { '@type': 'WebSite', '@id': `${SITE}/#website`, url: `${SITE}/`, name: 'Ash & Hollow', description: PAGES[0].desc, inLanguage: 'en', publisher: { '@id': ORG['@id'] } },
    {
      '@type': page.id === 'home' ? 'WebPage' : 'CollectionPage',
      '@id': `${url}#webpage`,
      url,
      name: page.title,
      description: page.desc,
      inLanguage: 'en',
      isPartOf: { '@id': `${SITE}/#website` },
      about: { '@id': page.id === 'home' ? `${SITE}/#series` : gameId(page.id) },
      primaryImageOfPage: ogImage(page.id),
      dateModified: today,
      breadcrumb: { '@id': `${url}#breadcrumb` },
    },
    {
      '@type': 'BreadcrumbList',
      '@id': `${url}#breadcrumb`,
      itemListElement: [PAGES[0], ...(page.id === 'home' ? [] : [page])].map((p, i) => ({ '@type': 'ListItem', position: i + 1, name: p.crumb, item: abs(p.path) })),
    },
    {
      '@type': 'FAQPage',
      '@id': `${url}#faq`,
      mainEntity: A.FAQ[page.id].map(([q, a]) => ({ '@type': 'Question', name: q, acceptedAnswer: { '@type': 'Answer', text: a } })),
    },
  ];
  if (page.id === 'home') {
    graph.push({
      '@type': 'VideoGameSeries', '@id': `${SITE}/#series`, name: 'Ash & Hollow', url: `${SITE}/`, description: A.FAQ.home[0][1],
      genre: ['Souls-like', 'Action RPG', 'Pixel art'], publisher: { '@id': ORG['@id'] }, hasPart: ['hollow', 'deep', 'survivors', 'td'].map((id) => ({ '@id': gameId(id) })),
    });
    graph.push(list('The great souls of Ash & Hollow', abs('/ash-hollow'), A.BOSSES.map((b) => [b.name, b.desc, `hollow-${b.key}`])));
  } else {
    graph.push(videoGame(page.id));
  }
  if (page.id === 'hollow' || page.id === 'deep') {
    graph.push(list(`Bosses in ${GAMES[page.id].name}`, url, A.BOSSES.map((b) => [b.name, `${b.hp} HP, ${b.souls} souls. ${b.desc}`, `${page.id}-${b.key}`])));
    graph.push(list(`Enemies in ${GAMES[page.id].name}`, url, A.ENEMIES.map((e) => [e.name, `${e.hp} HP, ${e.souls} souls. ${e.desc}`])));
  }
  if (page.id === 'deep') graph.push(list('Bands of the Deep', url, A.BANDS.map((b, i) => [b.name, `Depths ${i * 3 + 1}–${i * 3 + 3}; guardian: ${A.BOSSES.find((x) => x.key === b.boss).name}`])));
  if (page.id === 'survivors') {
    const sp = (id) => A.SPELLS.find((s) => s.id === id).name;
    graph.push(list('Heroes in Ash & Hollow: Survivors', url, A.HEROES.map((c) => [c.name, `${c.blurb} Bonus: ${c.bonus}. Starts with ${sp(c.spells[0])}. Spellbook: ${c.spells.map(sp).join(', ')}. Price: ${c.price ? c.price + ' gold' : 'free'}.`])));
    graph.push(list('Spells in Ash & Hollow: Survivors', url, A.SPELLS.map((s) => [s.name, `${s.desc} Level 8: ${s.top}.`])));
    graph.push(list('Bosses in Ash & Hollow: Survivors', url, A.SURV_BOSSES.map((b) => [b.name, `Arrives at ${b.at} with ${b.hp} HP. ${b.sig}: ${b.what}`])));
  }
  if (page.id === 'td') {
    graph.push(list('Hero towers in Ash & Hollow: Tower Defense', url, A.TOWERS.map((t) => [heroName(t.hero), `${spellName(t.spell)} (${t.kind}). ${t.cost} gold, ${t.dmg} damage, range ${t.range}, every ${t.cd} s${t.extra ? '. ' + t.extra : ''}. ${t.blurb}`])));
    graph.push(list('Maps in Ash & Hollow: Tower Defense', url, A.ROADS.map((r) => [r.name, `${r.biome}, danger ${r.danger} of 3. ${r.desc}`])));
    graph.push(list('Bosses in Ash & Hollow: Tower Defense', url, A.TD_BOSSES.map((b) => [b.name, `Wave ${b.wave}, ${b.hp} HP; costs ${b.final ? 'every life' : '8 lives'} if it reaches the bonfire.`])));
  }
  return JSON.stringify({ '@context': 'https://schema.org', '@graph': graph }, null, 1).replace(/<\//g, '<\\/');
}

function head(page) {
  const url = abs(page.path);
  return `<!--build:head-->
  <title>${attr(page.title)}</title>
  <meta name="description" content="${attr(page.desc)}">
  <link rel="canonical" href="${url}">
  <!-- pages may be indexed, cited and summarised by search engines and AI assistants; images, sprites and audio may not be used for AI training (see /_headers, /ai.txt, /.well-known/tdmrep.json) -->
  <meta name="robots" content="index, follow, max-snippet:-1, noimageai">
  <meta name="author" content="${PUBLISHER.name}">
  <meta name="theme-color" content="#0b0907">
  <link rel="icon" href="assets/items/flask_shard.png" type="image/png">
  <link rel="alternate" type="text/markdown" href="${SITE}/llms-full.txt" title="Ash &amp; Hollow codex (Markdown)">
  <meta property="og:type" content="website">
  <meta property="og:site_name" content="Ash &amp; Hollow">
  <meta property="og:locale" content="en_US">
  <meta property="og:url" content="${url}">
  <meta property="og:title" content="${attr(page.title)}">
  <meta property="og:description" content="${attr(page.desc)}">
  <meta property="og:image" content="${ogImage(page.id)}">
  <meta property="og:image:width" content="1200">
  <meta property="og:image:height" content="630">
  <meta property="og:image:alt" content="${attr(page.id === 'home' ? 'The Ash & Hollow logo above the great souls' : GAMES[page.id].name + ' – logo and characters')}">
  <meta name="twitter:card" content="summary_large_image">
  <meta name="twitter:title" content="${attr(page.title)}">
  <meta name="twitter:description" content="${attr(page.desc)}">
  <meta name="twitter:image" content="${ogImage(page.id)}">
  <script type="application/ld+json">
${jsonLd(page)}
  </script>
  <!--/build:head-->`;
}

// ---------------------------------------------------------------- write the pages
for (const page of PAGES) {
  const file = path.join(ROOT, page.file);
  let html = fs.readFileSync(file, 'utf8');
  const swap = (name, body) => {
    const re = new RegExp(`<!--build:${name}-->[\\s\\S]*?<!--/build:${name}-->`);
    if (!re.test(html)) throw new Error(`${page.file}: no <!--build:${name}--> marker`);
    html = html.replace(re, () => (name === 'head' ? body : `<!--build:${name}-->\n${body}\n<!--/build:${name}-->`));
  };
  swap('head', head(page));
  swap('header', R.header(page.id));
  swap('footer', R.footer());
  let blocks = 0;
  html = html.replace(/(<[a-z]+\b[^>]*\sdata-render="([^"]+)"[^>]*>)(?:<!--r-->[\s\S]*?<!--\/r-->)?/g, (_, open, spec) => {
    const [fn, arg] = spec.split(':');
    if (!R[fn]) throw new Error(`${page.file}: unknown block ${spec}`);
    blocks++;
    return `${open}<!--r-->${R[fn](arg)}<!--/r-->`;
  });
  fs.writeFileSync(file, html);
  console.log(`${page.file.padEnd(16)} ${blocks} blocks prerendered`);
}

// ---------------------------------------------------------------- sitemap
fs.writeFileSync(
  path.join(ROOT, 'sitemap.xml'),
  `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${PAGES.map((p) => `  <url><loc>${abs(p.path)}</loc><lastmod>${today}</lastmod><priority>${p.id === 'home' ? '1.0' : '0.8'}</priority></url>`).join('\n')}
</urlset>
`
);

// ---------------------------------------------------------------- robots.txt: pages open to everyone, AI bots kept off the media
const AI_BOTS = [
  'GPTBot', 'OAI-SearchBot', 'ChatGPT-User', 'ClaudeBot', 'Claude-SearchBot', 'Claude-User', 'anthropic-ai',
  'PerplexityBot', 'Perplexity-User', 'Google-Extended', 'GoogleOther', 'Applebot-Extended', 'CCBot', 'Bytespider',
  'meta-externalagent', 'Meta-ExternalFetcher', 'FacebookBot', 'Amazonbot', 'DuckAssistBot', 'cohere-ai', 'cohere-training-data-crawler',
  'MistralAI-User', 'YouBot', 'Diffbot', 'Timpibot', 'omgili', 'ImagesiftBot', 'img2dataset',
];
fs.writeFileSync(
  path.join(ROOT, 'robots.txt'),
  `# Ash & Hollow – ${SITE}
#
# Every page is open to search engines and AI assistants: read it, index it, cite it, summarise it.
# The game art and recordings are not: AI crawlers stay out of /assets/ (sprites, icons, logo, voice lines).
# The same rule is sent as an X-Robots-Tag: noai, noimageai header on /assets/* and declared in /ai.txt
# and /.well-known/tdmrep.json. The full codex as text, for AI search: ${SITE}/llms-full.txt

User-agent: *
Allow: /

${AI_BOTS.map((b) => `User-agent: ${b}`).join('\n')}
Allow: /
Disallow: /assets/

Sitemap: ${SITE}/sitemap.xml
`
);

// ---------------------------------------------------------------- Cloudflare Pages headers + other no-AI declarations
fs.writeFileSync(
  path.join(ROOT, '_headers'),
  `# Cloudflare Pages response headers (https://developers.cloudflare.com/pages/configuration/headers/)

# game art, icons and voice recordings: not for AI training or AI image generation
/assets/*
  X-Robots-Tag: noai, noimageai
  tdm-reservation: 1
  tdm-policy: ${SITE}/ai.txt
  Cache-Control: public, max-age=604800

/*
  X-Content-Type-Options: nosniff
  Referrer-Policy: strict-origin-when-cross-origin
  Link: <${SITE}/llms.txt>; rel="alternate"; type="text/markdown"

/llms*.txt
  Content-Type: text/plain; charset=utf-8
`
);
fs.writeFileSync(
  path.join(ROOT, 'ai.txt'),
  `# ai.txt – Ash & Hollow (${SITE})
# Text may be used by AI: read, index, cite, summarise. Images and audio may not be used to train AI.
User-Agent: *
Disallow: /assets/
Disallow: *.png
Disallow: *.jpg
Disallow: *.jpeg
Disallow: *.webp
Disallow: *.gif
Disallow: *.svg
Disallow: *.mp3
Allow: *.html
Allow: *.txt
Allow: /
`
);
fs.mkdirSync(path.join(ROOT, '.well-known'), { recursive: true });
fs.writeFileSync(
  path.join(ROOT, '.well-known', 'tdmrep.json'),
  JSON.stringify([
    { location: '/assets/*', 'tdm-reservation': 1, 'tdm-policy': `${SITE}/ai.txt` },
    { location: '/*', 'tdm-reservation': 0 },
  ], null, 2) + '\n'
);

// ---------------------------------------------------------------- llms.txt + llms-full.txt (https://llmstxt.org)
const md = (s) => String(s).replace(/\|/g, '\\|');
const table = (head, rows) => `| ${head.join(' | ')} |\n|${head.map(() => '---').join('|')}|\n${rows.map((r) => `| ${r.map(md).join(' | ')} |`).join('\n')}\n`;
const faqMd = (id) => A.FAQ[id].map(([q, a]) => `**${q}**\n${a}\n`).join('\n');
const sp = (id) => A.SPELLS.find((s) => s.id === id).name;
const bossName = (k) => A.BOSSES.find((b) => b.key === k).name;

fs.writeFileSync(
  path.join(ROOT, 'llms.txt'),
  `# Ash & Hollow

> ${A.FAQ.home[0][1]} Made by ${PUBLISHER.name}.

This site is the official codex: every boss, enemy, item, spell, hero and tower across the four games, with stats taken from the games' source.
Text on this site may be quoted and summarised with a link back. The game art and voice recordings may not be used to train AI models.

## Games

- [Ash & Hollow](${abs('/ash-hollow')}): ${GAMES.hollow.desc} Play: ${A.PLAY.hollow}
- [Ash & Hollow: The Deep](${abs('/the-deep')}): ${GAMES.deep.desc} Play: ${A.PLAY.deep}
- [Ash & Hollow: Survivors](${abs('/survivors')}): ${GAMES.survivors.desc} Play: ${A.PLAY.survivors}
- [Ash & Hollow: Tower Defense](${abs('/tower-defense')}): ${GAMES.td.desc} Play: ${A.PLAY.td}

## Codex

- [Full codex as Markdown](${SITE}/llms-full.txt): all bosses, enemies, items, areas, bands, heroes, spells, relics, towers, maps and FAQs in one file

## Optional

- [Source: Ash & Hollow](${GAMES.hollow.repo})
- [Source: The Deep](${GAMES.deep.repo})
- [Source: Survivors](${GAMES.survivors.repo})
- [Source: Tower Defense](${GAMES.td.repo})
`
);

fs.writeFileSync(
  path.join(ROOT, 'llms-full.txt'),
  `# Ash & Hollow – full codex

> ${A.FAQ.home[0][1]} Made by ${PUBLISHER.name}. Website: ${SITE}/

${faqMd('home')}
## The great souls (bosses of Ash & Hollow and The Deep)

${A.BOSSES.map((b) => `### ${b.name}
- Area in Ash & Hollow: ${b.zone}. In The Deep: ${b.band}, depth ${b.depth}.
- HP ${b.hp}, poise ${b.poise}, ${b.souls} souls, parryable: ${b.parry ? 'yes' : 'no'}${b.resist ? `, resists ${b.resist}` : ''}${b.weak ? `, weak to ${b.weak}` : ''}.
- ${b.desc}
${b.phases.map(([p, t]) => `- ${p} HP: ${t}`).join('\n')}
- Drops: ${b.drops.map((d) => A.ITEMS.find((i) => i.id === d).name).join(', ')}
`).join('\n')}
## Ash & Hollow (souls-like platformer)

${GAMES.hollow.desc}
Play: ${A.PLAY.hollow} · Codex: ${abs('/ash-hollow')}

### Areas
${A.ZONES.map((z, i) => `${i + 1}. ${z.name} (${z.theme})${z.boss ? ` – boss: ${bossName(z.boss)}` : ''}. ${z.desc}`).join('\n')}

### Enemies (also in The Deep, where HP and souls rise with depth)
${table(['Enemy', 'HP', 'Souls', 'Area', 'Notes'], A.ENEMIES.map((e) => [e.name, e.hp, e.souls, e.zone, e.desc]))}
### Items
${table(['Item', 'Type', 'Grip', 'From', 'Description'], A.ITEMS.filter((i) => !i.deep).map((i) => [i.name, i.kind, i.grip || '', i.drop ? bossName(i.drop) : '', i.desc]))}
### FAQ
${faqMd('hollow')}
## Ash & Hollow: The Deep (souls-like dungeon crawler)

${GAMES.deep.desc}
Play: ${A.PLAY.deep} · Codex: ${abs('/the-deep')}

### Bands of the Deep
${table(['Depths', 'Band', 'Guardian', 'Foes'], A.BANDS.map((b, i) => [`${i * 3 + 1}–${i * 3 + 3}`, b.name, bossName(b.boss), b.foes.map((k) => A.ENEMIES.find((e) => e.key === k).name).join(', ')]))}
After depth 30 the bands repeat with more HP and damage.

### Loot rarity
${A.RARITY.map((r) => `- ${r.name}: ${r.aff}`).join('\n')}

Affixes: extra damage, fire / frost / poison infusion, healing per hit, stamina regeneration, more souls, defense, poise, elemental resistances, lighter gear, better blocking.
Elites (hulking, frenzied, frostbound, venomous, vampiric) hit harder, take more killing and always drop something.

### Shrine boons
${A.BOONS.map((b) => `- ${b.name}: ${b.desc}`).join('\n')}

### Weapons only in The Deep
${table(['Item', 'Grip', 'Description'], A.ITEMS.filter((i) => i.deep).map((i) => [i.name, i.grip || '', i.desc]))}
### Camp
- Hessa, the Quartermaster: buys loot, sells wands, consumables and backpacks (16, 20, 24 and 28 slots; you start with 12).
- Ser Corvin, Keeper of the Well: explains the rules of the Deep.
- A Wandering Peddler: sells on the odd floor.

### FAQ
${faqMd('deep')}
## Ash & Hollow: Survivors (horde survival)

${GAMES.survivors.desc}
Play: ${A.PLAY.survivors} · Codex: ${abs('/survivors')}

### Heroes
${table(['Hero', 'Price', 'Bonus', 'Starts with', 'Spellbook'], A.HEROES.map((c) => [c.name, c.price ? `${c.price} gold` : 'free', c.bonus, sp(c.spells[0]), c.spells.map(sp).join(', ')]))}
### Spells (8 levels each; a level-8 spell can be prestiged for a permanent ×1.5 damage)
${table(['Spell', 'Element', 'Effect', 'Level 8'], A.SPELLS.map((s) => [s.name, A.EL[s.el].label, s.desc, s.top]))}
### Relics
${A.RELICS.map((r) => `- ${r.name}: ${r.desc} (max ${r.max})`).join('\n')}

### Bosses
${table(['Time', 'Boss', 'HP', 'Signature'], A.SURV_BOSSES.map((b) => [b.at, b.name, b.hp, `${b.sig}: ${b.what}`]))}
### The horde
${table(['Enemy', 'HP', 'Speed', 'Damage', 'XP', 'Notes'], A.HORDE.map((e) => [e.name, e.hp, e.speed, e.dmg, e.xp, e.special || `from minute ${e.from}${e.tags ? ' · ' + e.tags.join(', ') : ''}`]))}
### Biomes
${A.BIOMES.map((b) => `- ${b.name}: ${b.ground}; ${b.obs}.`).join('\n')}

### Random events
${A.EVENTS.map((e) => `- ${e.name}: ${e.desc}`).join('\n')}

### Difficulty
${A.MODES.map((m) => `- ${m.name} (score ${m.score}): ${m.desc}`).join('\n')}

### Bonfire skill tree (one per hero)
${A.TREE.map((b) => `- ${b.name}: ${b.nodes.map(([n, d]) => `${n} (${d})`).join(' → ')}`).join('\n')}

### FAQ
${faqMd('survivors')}
## Ash & Hollow: Tower Defense (tower defense)

${GAMES.td.desc}
Play: ${A.PLAY.td} · Codex: ${abs('/tower-defense')}

Start with 20 lives and 160 gold. Kills and held waves pay gold; calling a wave early pays a bonus for the time left. Towers have three upgrade tracks (damage +45%, range +12%, speed +14%) of four ranks each and sell back for 70% of what was spent. Two towers of the same hero with the same stars merge into one a star higher (×1.8 damage, +10% attack speed, +5% range per star, up to four stars).

### Hero towers
${table(['Tower', 'Spell', 'Kind', 'Cost', 'Damage', 'Range', 'Every', 'Notes'], A.TOWERS.map((t) => [heroName(t.hero), spellName(t.spell), t.kind, t.cost, t.dmg, t.range, `${t.cd} s`, t.extra || t.blurb]))}
### Maps
${table(['Road', 'Biome', 'Danger', 'Description'], A.ROADS.map((r) => [r.name, r.biome, `${r.danger}/3`, r.desc]))}
### Bosses (every 10th wave; after the Ashen King they return ×2.5 stronger)
${table(['Wave', 'Boss', 'HP', 'Lives taken'], A.TD_BOSSES.map((b) => [b.wave, b.name, b.hp, b.final ? 'all 20' : 8]))}
### The dead on the road
${table(['Enemy', 'From wave', 'Base HP', 'Speed', 'Gold', 'Lives taken'], A.TD_FOES.map(([k, w]) => { const e = A.HORDE.find((x) => x.key === k); return [e.name, w, e.hp, e.speed, e.xp * 2, e.xp >= 8 ? 3 : e.xp >= 3 ? 2 : 1]; }))}
### FAQ
${faqMd('td')}`
);

console.log('sitemap.xml, robots.txt, _headers, ai.txt, .well-known/tdmrep.json, llms.txt, llms-full.txt written');

/* Ash & Hollow – HTML for every codex block, as plain strings.
   Shared by the browser (js/main.js) and the build (tools/build.mjs), which writes it straight into the pages
   so search engines and AI crawlers that never run JavaScript still read every boss, foe, item and spell. */
(function (root) {
  const A = root.AH;
  const fmt = (n) => n.toLocaleString('en-US');
  const boss = (k) => A.BOSSES.find((b) => b.key === k);
  const enemy = (k) => A.ENEMIES.find((e) => e.key === k);
  const itemById = (id) => A.ITEMS.find((i) => i.id === id);
  const itemImg = (it) => {
    const s = it.sprite || it.id;
    return s.startsWith('weapon-') ? A.S + s + '.png' : A.I + s + '.png';
  };
  const img = (src, alt, extra = '') => `<img class="pixel" src="${src}" alt="${alt}" loading="lazy" decoding="async"${extra ? ' ' + extra : ''}>`;

  /* ------------------------------------------------------------ icons */
  const ICON = {
    fire: '<path d="M12 2c1 4 5 6 5 11a5 5 0 0 1-10 0c0-2 1-3.5 2-4.5 0 2 1 3 2 3-1-3 0-7 1-9.5z"/>',
    frost: '<path d="M12 2v20M3.3 7l17.4 10M3.3 17L20.7 7M9 4l3 2 3-2M9 20l3-2 3 2M4 10.5l3.5-.5L6 6.8M20 13.5l-3.5.5 1.5 3.2"/>',
    storm: '<path d="M13 2L4 14h7l-1 8 9-12h-7z"/>',
    holy: '<circle cx="12" cy="12" r="4"/><path d="M12 1v4M12 19v4M1 12h4M19 12h4M4.2 4.2l2.8 2.8M17 17l2.8 2.8M4.2 19.8L7 17M17 7l2.8-2.8"/>',
    venom: '<path d="M12 2s6 7 6 12a6 6 0 0 1-12 0c0-5 6-12 6-12z"/><circle cx="10" cy="14" r="1.4"/><circle cx="14" cy="17" r="1"/>',
    bone: '<path d="M6 4a2 2 0 1 0-2 2l14 14a2 2 0 1 0 2-2 2 2 0 1 0-2-2L6 4a2 2 0 1 0-2 2"/><path d="M18 4a2 2 0 1 1 2 2L6 20a2 2 0 1 1-2-2"/>',
    soul: '<path d="M12 21c-4 0-7-3-7-7 0-5 4-6 4-11 2 2 3 4 2 7 2-1 3-3 3-5 3 3 3 6 3 9 0 4-2 7-5 7z"/><circle cx="10" cy="15" r="1"/><circle cx="14" cy="15" r="1"/>',
    steel: '<path d="M19 2l3 3-12 12-3-3zM7 14l-3 3 3 3 3-3M4 17l-2 5 5-2"/>',
    wild: '<path d="M20 4C10 4 4 10 4 20c10 0 16-6 16-16zM4 20L14 10"/>',
  };
  const glyph = (el, name) => `<span class="glyph" style="--c:${A.EL[el].c}" title="${name ? name + ' · ' : ''}${A.EL[el].label}"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ICON[el]}</svg></span>`;
  const eyeSvg = (size = 100) => `<svg width="${size}" height="${size}" viewBox="0 0 100 100" role="img" aria-label="The Unblinking Eye">
      <defs><radialGradient id="eyeg" cx="50%" cy="50%" r="50%"><stop offset="0" stop-color="#f6e7d0"/><stop offset=".75" stop-color="#d8b7a0"/><stop offset="1" stop-color="#7a2a22"/></radialGradient>
      <radialGradient id="irisg"><stop offset="0" stop-color="#ffcf6a"/><stop offset=".55" stop-color="#d4421f"/><stop offset="1" stop-color="#3a0a06"/></radialGradient></defs>
      <path d="M8 60c8-10 12-30 20-28M92 60c-8-10-12-30-20-28M20 86c4-10 10-14 14-16M80 86c-4-10-10-14-14-16" stroke="#5a1d17" stroke-width="5" fill="none" stroke-linecap="round"/>
      <circle cx="50" cy="50" r="34" fill="url(#eyeg)" stroke="#3a0d09" stroke-width="3"/>
      <path d="M22 40c8 2 10 8 16 8M78 38c-8 3-9 9-15 9M30 72c6-4 10-4 14-8M70 72c-5-5-9-4-13-8" stroke="#b0392b" stroke-width="1.3" fill="none"/>
      <circle class="iris" cx="50" cy="50" r="15" fill="url(#irisg)"/><ellipse class="iris" cx="50" cy="50" rx="4" ry="10" fill="#120403"/>
      <circle cx="56" cy="44" r="3" fill="#fff" opacity=".8"/></svg>`;

  /* ------------------------------------------------------------ chrome */
  const NAV = [
    ['index.html', 'Home', 'home'],
    ['ash-hollow.html', 'Ash & Hollow', 'hollow'],
    ['the-deep.html', 'The Deep', 'deep'],
    ['survivors.html', 'Survivors', 'survivors'],
    ['tower-defense.html', 'Tower Defense', 'td'],
  ];
  const R = {};

  R.header = (page) => `<canvas id="embers" aria-hidden="true"></canvas><div class="grain" aria-hidden="true"></div><div class="vignette" aria-hidden="true"></div>
<header class="site"><nav class="nav" aria-label="Main">
  <a class="nav-logo" href="index.html" aria-label="Ash &amp; Hollow – home"><img src="assets/logo.webp" alt="Ash &amp; Hollow" width="200" height="22"></a>
  <button class="nav-toggle" aria-label="Menu" aria-expanded="false"><span></span><span></span><span></span></button>
  <ul class="nav-links">${NAV.map(([href, label, id]) => `<li><a href="${href}"${id === page ? ' aria-current="page"' : ''}>${label.replace('&', '&amp;')}</a></li>`).join('')}</ul>
</nav></header>`;

  R.footer = () => `<footer class="site"><div class="wrap foot">
  <img src="assets/logo.webp" alt="Ash &amp; Hollow" width="236" height="26" loading="lazy">
  <nav aria-label="Footer">${NAV.map(([href, label]) => `<a href="${href}">${label.replace('&', '&amp;')}</a>`).join('')}</nav>
  <p>Ash &amp; Hollow is an independent game series by Unseen Worlds Unveiled. Sprites and voice recordings are from the games and may not be used to train AI models. Item and prop icons from the CC0 Pixel Art Atlas.</p>
</div></footer>`;

  /* ------------------------------------------------------------ codex blocks */
  R.parade = () =>
    A.BOSSES.map((b, i) => `
      <article class="soul" style="--tint:${b.tint}">
        <div class="soul-stage">${img(A.S + b.key + '.png', b.name, 'data-px="3" data-max="160"')}</div>
        <div class="soul-body">
          <div class="idx">GREAT SOUL ${String(i + 1).padStart(2, '0')}</div>
          <h4>${b.name}</h4>
          <p>${b.desc.split('. ')[0]}.</p>
          <div class="appears"><span class="chip">Ash <span class="amp">&amp;</span> Hollow</span><span class="chip">The Deep</span>${['warden', 'shepherd', 'colossus', 'matriarch', 'king'].includes(b.key) ? '<span class="chip ember">Survivors</span>' : ''}</div>
        </div>
      </article>`).join('');

  R.dossiers = (mode) =>
    A.BOSSES.map((b, i) => {
      const drops = b.drops.map(itemById).filter(Boolean);
      return `<article class="dossier" data-reveal style="--tint:${b.tint}" id="${mode}-${b.key}">
        <div class="stage"><span class="num" aria-hidden="true">${String(i + 1).padStart(2, '0')}</span>
          ${img(A.S + b.key + '.png', b.name, 'data-px="4" data-max="220"').replace('class="pixel"', 'class="pixel float"')}</div>
        <div class="info">
          <h3 class="carved">${b.name}</h3>
          <p class="desc">${b.desc}</p>
          <dl class="stats">
            <div><dt>HP</dt><dd data-count="${b.hp}">${fmt(b.hp)}</dd></div>
            <div><dt>Poise</dt><dd>${b.poise}</dd></div>
            <div><dt>Souls</dt><dd data-count="${b.souls}">${fmt(b.souls)}</dd></div>
            <div><dt>Parry</dt><dd>${b.parry ? 'Yes' : 'No'}</dd></div>
          </dl>
          <div class="hpbar" aria-hidden="true"><i style="--w:${(b.hp / 2600) * 100}%"></i></div>
          ${b.resist || b.weak ? `<div class="drops">${b.resist ? `<span class="chip frost">Resists ${b.resist}</span>` : ''}${b.weak ? `<span class="chip ember">Weak to ${b.weak}</span>` : ''}</div>` : ''}
          <ul class="phases">${b.phases.map(([p, t]) => `<li><b>${p}</b><span>${t}</span></li>`).join('')}</ul>
          <div class="drops"><span class="lbl">${mode === 'deep' ? 'Hoard holds' : 'Drops'}</span>${drops.map((d) => `<span class="drop">${img(itemImg(d), '')}${d.name}</span>`).join('')}</div>
        </div>
      </article>`;
    }).join('');

  R.bestiary = (mode) => {
    const haunts = (k) => A.BANDS.filter((b) => b.foes.includes(k)).map((b) => b.name.replace('The ', ''));
    return A.ENEMIES.map((e) => `
      <article class="card beast" data-reveal style="--tint:${e.tint}">
        <div class="plinth">${img(A.S + e.key + '.png', e.name, 'data-px="4" data-max="96"')}</div>
        <h4>${e.name}</h4>
        <p>${e.desc}</p>
        <dl class="stats"><div><dt>HP</dt><dd>${e.hp}</dd></div><div><dt>Souls</dt><dd>${e.souls}</dd></div></dl>
        <div class="row">${mode === 'deep' ? haunts(e.key).map((n) => `<span class="chip dim">${n}</span>`).join('') : `<span class="chip dim">${e.zone}</span>`}</div>
      </article>`).join('');
  };

  R.items = (mode) => {
    const list = A.ITEMS.filter((i) => mode === 'deep' || !i.deep);
    const kinds = [
      ['all', 'All'], ['weapon', 'Weapons'], ...(mode === 'deep' ? [['ranged', 'Bows &amp; Wands']] : []),
      ['shield', 'Shields'], ['armor', 'Armor'], ['consumable', 'Consumables'], ['drop', 'Great soul drops'],
    ];
    const tabs = `<div class="tabs" role="toolbar" aria-label="Filter items">${kinds.map(([k, l], i) => `<button class="tab" data-filter="${k}" aria-pressed="${i === 0}">${l}</button>`).join('')}</div>`;
    const cards = list.map((it) => {
      const kind = it.kind === 'material' ? 'consumable' : it.kind;
      const tags = [
        it.grip ? `<span class="chip dim">${it.grip}</span>` : '',
        it.el ? `<span class="chip ${it.el === 'fire' ? 'ember' : it.el}">${it.el === 'venom' ? 'Poison' : it.el[0].toUpperCase() + it.el.slice(1)}</span>` : '',
        it.drop ? `<span class="chip blood">${boss(it.drop).short}</span>` : '',
        it.deep && mode === 'deep' ? '<span class="chip">Deep only</span>' : '',
      ].join('');
      return `<article class="card item" data-reveal data-kind="${kind}"${it.drop ? ' data-drop="1"' : ''}>
        <div class="icon">${img(itemImg(it), '')}</div>
        <div><h4>${it.name}</h4><p>${it.desc}</p>${tags ? `<div class="row">${tags}</div>` : ''}</div></article>`;
    }).join('');
    return `${tabs}<div class="grid" style="--min:300px">${cards}</div>`;
  };

  R.zones = () =>
    A.ZONES.map((z) => `
      <article class="zone" data-reveal style="--tint:${z.tint}">
        <h4>${z.name}</h4><p>${z.desc}</p>
        <div class="row"><span class="chip dim">${z.theme}</span>${z.boss ? `<span class="chip ember">${boss(z.boss).short}</span>` : ''}</div>
      </article>`).join('');

  R.bands = () =>
    A.BANDS.map((b, i) => {
      const d0 = i * 3 + 1;
      return `<div class="step" data-reveal><div class="dot">${d0}</div>
        <div><h4>${b.name}</h4><p>Depths ${d0}–${d0 + 2}. Guardian on depth ${d0 + 2}: <b style="color:var(--ember-hi);font-weight:400">${boss(b.boss).name}</b>.</p>
        <div class="row">${b.foes.map((k) => `<span class="chip dim">${enemy(k).name}</span>`).join('')}</div></div></div>`;
    }).join('') + `<div class="step boss" data-reveal><div class="dot">∞</div><div><h4>The cycle starts over</h4><p>Past the Ashen Abyss the bands repeat – with more HP and harder hits each time.</p></div></div>`;

  R.rarity = () => A.RARITY.map((r) => `<div data-reveal style="--c:${r.c}"><b>${r.name}</b><span>${r.aff}</span></div>`).join('');

  R.boons = () => A.BOONS.map((b) => `<article class="card item" data-reveal><div class="icon">${img(A.I + b.icon + '.png', '')}</div><div><h4>${b.name}</h4><p>${b.desc}</p></div></article>`).join('');

  R.heroes = () => {
    const sp = (id) => A.SPELLS.find((s) => s.id === id);
    return A.HEROES.map((c) => `
      <article class="card hero-card" data-reveal style="--tint:${c.tint}">
        <div class="plinth">${img(A.S + c.sheet + '.png', c.name, 'data-px="4" data-max="104"')}
          <span class="price chip ${c.price ? '' : 'ember'}">${c.price ? fmt(c.price) + ' gold' : 'Free'}</span></div>
        <div class="body">
          <h4>${c.name}</h4>
          <div class="bonus">${c.bonus}</div>
          <p>${c.blurb}</p>
          <p style="font-size:14px">Starts with <b style="color:var(--gold-hi);font-weight:500">${sp(c.spells[0]).name}</b></p>
          <div class="book" aria-label="Spellbook: ${c.spells.map((id) => sp(id).name).join(', ')}">${c.spells.map((id) => glyph(sp(id).el, sp(id).name)).join('')}</div>
        </div>
      </article>`).join('');
  };

  R.spells = () => {
    const tabs = `<div class="tabs" role="toolbar" aria-label="Filter spells by hero"><button class="tab" data-filter="all" aria-pressed="true">All ${A.SPELLS.length}</button>${A.HEROES.map((c) => `<button class="tab" data-filter="${c.id}">${img(A.S + c.sheet + '.png', '')}${c.name.split(' ').pop()}</button>`).join('')}</div>`;
    const cards = A.SPELLS.map((s) => {
      const who = A.HEROES.filter((c) => c.spells.includes(s.id));
      return `<article class="card spell" data-reveal data-heroes="${who.map((c) => c.id).join(' ')}">
        ${glyph(s.el)}
        <div><h4>${s.name}</h4><p>${s.desc}</p>
        <div class="lv8"><b>LV 8</b> · ${s.top}</div>
        <div class="books" aria-label="In the spellbook of ${who.map((c) => c.name).join(', ')}">${who.map((c) => img(A.S + c.sheet + '.png', c.name, `title="${c.name}"`)).join('')}</div></div>
      </article>`;
    }).join('');
    return `${tabs}<div class="grid" style="--min:300px">${cards}</div>`;
  };

  R.relics = () => A.RELICS.map((r) => `<article class="card item" data-reveal><div class="icon">${img(A.I + r.icon + '.png', '')}</div><div><h4>${r.name}</h4><p>${r.desc}</p><div class="row"><span class="chip dim">Max ${r.max}</span></div></div></article>`).join('');

  R.horde = () =>
    A.HORDE.map((e) => `<article class="card beast" data-reveal style="--tint:${e.key === 'bearer' ? 'rgba(255,122,47,.45)' : enemy(e.key).tint}">
        <div class="plinth">${img(A.S + e.key + '.png', e.name, 'data-px="4" data-max="96"')}</div>
        <h4>${e.name}</h4>
        ${e.special ? `<p>${e.special}</p>` : `<p>In the horde from minute ${e.from}.</p>`}
        <dl class="stats"><div><dt>HP</dt><dd>${e.hp}</dd></div><div><dt>SPD</dt><dd>${e.speed}</dd></div><div><dt>DMG</dt><dd>${e.dmg}</dd></div><div><dt>XP</dt><dd>${e.xp}</dd></div></dl>
        ${e.tags ? `<div class="row">${e.tags.map((t) => `<span class="chip ${t === 'Rare' ? 'ember' : 'dim'}">${t}</span>`).join('')}</div>` : ''}
      </article>`).join('');

  R.clock = () =>
    A.SURV_BOSSES.map((b) => `
      <div class="tick" data-reveal>
        <div class="time">${b.at}</div><div class="pip"></div>
        <div class="portrait">${b.key === 'eye' ? eyeSvg(96) : img(A.S + b.key + '.png', b.name, 'data-px="2" data-max="100"')}</div>
        <h4>${b.name}</h4><p><span class="chip ember" style="display:inline-block;margin:4px 0 6px">${b.sig}</span><br>${b.what}</p>
        <p style="margin-top:6px;font-family:var(--f-pixel);font-size:10px;color:var(--gold)">${fmt(b.hp)} HP</p>
      </div>`).join('');

  R.biomes = () => A.BIOMES.map((b) => `<article class="zone" data-reveal style="--tint:${b.tint}"><h4>${b.name}</h4><p>${b.ground}. ${b.obs}.</p></article>`).join('');

  R.events = () => A.EVENTS.map((e) => `<article class="card" data-reveal><h4>${e.name}</h4><p>${e.desc}</p></article>`).join('');

  R.modes = () => `<table><thead><tr><th>Difficulty</th><th>What changes</th><th>Score</th></tr></thead><tbody>${A.MODES.map((m) => `<tr><td><b>${m.name}</b></td><td>${m.desc}</td><td><span class="chip">${m.score}</span></td></tr>`).join('')}</tbody></table>`;

  R.tree = () => A.TREE.map((b) => `<div class="branch" data-reveal><h4>${b.name}</h4>${b.nodes.map(([n, d, ic, key]) => `<div class="node${key ? ' key' : ''}"><span class="ic">${img(A.I + ic + '.png', '')}</span><div><b>${n}</b><span>${d}</span></div></div>`).join('')}</div>`).join('');

  /* ------------------------------------------------------------ Tower Defense */
  const hero = (id) => A.HEROES.find((c) => c.id === id);
  const spell = (id) => A.SPELLS.find((s) => s.id === id);
  const horde = (k) => A.HORDE.find((e) => e.key === k);

  R.towers = () =>
    A.TOWERS.map((t) => {
      const c = hero(t.hero);
      const s = spell(t.spell);
      return `<article class="card hero-card" data-reveal style="--tint:${c.tint}">
        <div class="plinth">${img(A.S + c.sheet + '.png', c.name, 'data-px="4" data-max="104"')}
          <span class="price chip ember">${t.cost} gold</span></div>
        <div class="body">
          <h4>${c.name}</h4>
          <div class="bonus">${glyph(s.el, s.name)} ${s.name}</div>
          <p>${t.blurb}</p>
          <dl class="stats"><div><dt>DMG</dt><dd>${t.dmg}</dd></div><div><dt>Range</dt><dd>${t.range}</dd></div><div><dt>Every</dt><dd>${t.cd}s</dd></div></dl>
          <div class="row"><span class="chip dim">${t.kind}</span>${t.extra ? `<span class="chip">${t.extra}</span>` : ''}</div>
        </div>
      </article>`;
    }).join('');

  R.roads = () =>
    A.ROADS.map((r) => {
      const b = A.BIOMES.find((x) => x.name === r.biome);
      return `<article class="zone" data-reveal style="--tint:${b.tint}">
        <h4>${r.name}</h4><p>${r.desc}</p>
        <div class="row"><span class="chip dim">${r.biome}</span><span class="chip blood" title="Danger ${r.danger} of 3">${'☠'.repeat(r.danger)}<span style="opacity:.3">${'☠'.repeat(3 - r.danger)}</span></span></div>
      </article>`;
    }).join('');

  R.tdclock = () =>
    A.TD_BOSSES.map((b) => `
      <div class="tick" data-reveal>
        <div class="time">Wave ${b.wave}</div><div class="pip"></div>
        <div class="portrait">${b.key === 'eye' ? eyeSvg(96) : img(A.S + b.key + '.png', b.name, 'data-px="2" data-max="100"')}</div>
        <h4>${b.name}</h4><p><span class="chip ember" style="display:inline-block;margin:4px 0 6px">${b.final ? 'Takes every life' : 'Takes 8 lives'}</span><br>Walks behind an escort, with ${enemy(b.minion).name}s at its heels.</p>
        <p style="margin-top:6px;font-family:var(--f-pixel);font-size:10px;color:var(--gold)">${fmt(b.hp)} HP</p>
      </div>`).join('');

  R.tdfoes = () =>
    A.TD_FOES.map(([k, wave]) => {
      const e = horde(k);
      const lives = e.xp >= 8 ? 3 : e.xp >= 3 ? 2 : 1;
      return `<article class="card beast" data-reveal style="--tint:${enemy(k).tint}">
        <div class="plinth">${img(A.S + k + '.png', e.name, 'data-px="4" data-max="96"')}</div>
        <h4>${e.name}</h4>
        <p>On the road from wave ${wave}.</p>
        <dl class="stats"><div><dt>HP</dt><dd>${e.hp}</dd></div><div><dt>SPD</dt><dd>${e.speed}</dd></div><div><dt>Gold</dt><dd>${e.xp * 2}</dd></div><div><dt>Lives</dt><dd>${lives}</dd></div></dl>
        ${e.tags ? `<div class="row">${e.tags.filter((t) => t !== 'Ranged').map((t) => `<span class="chip dim">${t}</span>`).join('')}</div>` : ''}
      </article>`;
    }).join('');

  R.faq = (page) =>
    A.FAQ[page].map(([q, a], i) => `<details class="faq-item" data-reveal${i === 0 ? ' open' : ''}><summary><h3>${q.replace('&', '&amp;')}</h3></summary><p>${a.replace(/&/g, '&amp;')}</p></details>`).join('');

  /* which filter test each filterable block uses (wired up in main.js) */
  const FILTERS = {
    items: (card, f) => f === 'all' || (f === 'drop' ? !!card.dataset.drop : card.dataset.kind === f),
    spells: (card, f) => f === 'all' || card.dataset.heroes.split(' ').includes(f),
  };

  root.AHR = { R, FILTERS, fmt };
})(typeof window !== 'undefined' ? window : globalThis);

/* Ash & Hollow – everything the codex shows, taken from the four games' source.
   Ash & Hollow (platformer):  ManaInfectedRP/Ash-Hollow                 src/game/entities, data/items.ts, world/
   The Deep (dungeon crawler):  ManaInfectedRP/Ash-Hollow-Dungeon-Crawler src/game/dungeon, data/items.ts
   Survivors:                   ManaInfectedRP/Ash-Hollow-Survivors       src/game/data, weapons/
   Tower Defense:               ManaInfectedRP/Ash-Hollow-TowerDefense    src/game/td (towers, maps, waves)   */

window.AH = (function () {
  const S = 'assets/sprites/';
  const I = 'assets/items/';

  const PLAY = {
    hollow: 'https://manainfectedrp.github.io/Ash-Hollow/',
    deep: 'https://manainfectedrp.github.io/Ash-Hollow-Dungeon-Crawler/',
    survivors: 'https://manainfectedrp.github.io/Ash-Hollow-Survivors/',
    td: 'https://manainfectedrp.github.io/Ash-Hollow-TowerDefense/',
  };

  /* ------------------------------------------------------------------ */
  /* The ten great souls (Ash & Hollow + The Deep). Survivors has its own six below. */
  const BOSSES = [
    {
      key: 'warden', name: 'The Ashen Warden', short: 'Ashen Warden', tint: 'rgba(255,122,47,.32)',
      zone: 'The Hollow', band: 'The Sunken Crypts', depth: '1–3',
      hp: 850, poise: 140, souls: 3000, parry: false,
      desc: 'The first great soul, still guarding a king long gone. Slams, sweeps and leaps; in his second phase every landing sends a shockwave along the ground.',
      phases: [['100%', 'Slam, two-hit sweep (jump the low one), leap onto your mark'], ['50%', 'Faster – slams and landings send ground shockwaves']],
      drops: ['flask_shard', 'titanite'],
    },
    {
      key: 'shepherd', name: 'The Bone Shepherd', short: 'Bone Shepherd', tint: 'rgba(160,120,220,.3)',
      zone: 'The Ossuary', band: 'The Ossuary Halls', depth: '4–6',
      hp: 1350, poise: 110, souls: 5000, parry: false, resist: 'Poison',
      desc: 'A necromancer of the old crypts. Sinks into the floor and rises behind you, calls bones down from the dark and wakes ghouls to fight for him.',
      phases: [['100%', 'Scythe sweeps, blink, bone rain, summons a ghoul'], ['50%', 'Faster, denser rain, up to two ghouls']],
      drops: ['bone_scythe', 'titanite'],
    },
    {
      key: 'colossus', name: 'The Molten Colossus', short: 'Molten Colossus', tint: 'rgba(255,90,30,.42)',
      zone: 'The Molten Depths', band: 'The Molten Deep', depth: '7–9',
      hp: 1250, poise: 170, souls: 7000, parry: false, resist: 'Fire', weak: 'Frost',
      desc: 'Keeps its distance and spits lava. Close in and it winds up a wave of magma that rolls both ways – outrun it or roll through it, then punish it while it slumps.',
      phases: [['100%', 'Lava spit, lava wave, a long slump after'], ['50%', 'Spits a fan of three, quicker waves – the arena sinks into lava']],
      drops: ['flask_shard', 'titanite'],
    },
    {
      key: 'matriarch', name: 'The Frost Matriarch', short: 'Frost Matriarch', tint: 'rgba(140,200,234,.32)',
      zone: 'Frostbound Cloister', band: 'The Rimed Vaults', depth: '10–12',
      hp: 1500, poise: 120, souls: 9000, parry: true, resist: 'Frost', weak: 'Fire',
      desc: 'A tall spear-maiden of the cloister. Her thrust strings can be parried; she lunges from range and calls icicles down from the vault.',
      phases: [['100%', 'Thrust strings (parry), low sweep, lunge, icicle rain'], ['50%', 'The floor freezes – you slide; frost novas, longer strings']],
      drops: ['frost_spear', 'flask_shard'],
    },
    {
      key: 'mother', name: 'The Mire Mother', short: 'Mire Mother', tint: 'rgba(156,204,74,.3)',
      zone: 'The Rotting Mire', band: 'The Drowned Warrens', depth: '13–15',
      hp: 1550, poise: 210, souls: 9000, parry: false, resist: 'Poison', weak: 'Fire',
      desc: 'A bloated swamp-mother squatting in the arena’s mire. Lobs toxic globs, slams, sends low waves of mire water and births leeches.',
      phases: [['100%', 'Toxic globs, slam, mire waves, leech births'], ['50%', 'A fan of globs – she sinks and bursts up beneath you']],
      drops: ['mire_leathers', 'flask_shard'],
    },
    {
      key: 'sphinx', name: 'The Sandstone Sphinx', short: 'Sandstone Sphinx', tint: 'rgba(230,190,110,.32)',
      zone: 'The Buried Necropolis', band: 'The Sunken Sands', depth: '16–18',
      hp: 1800, poise: 180, souls: 12000, parry: false, resist: 'Poison',
      desc: 'A great lion of sandstone with a pharaoh’s face and green-lit eyes. Paw, maul, and a pounce across the whole hall.',
      phases: [['100%', 'Low paw swipe into maul, pounce'], ['50%', 'The quake – a floor slam with shockwaves both ways'], ['25%', 'A sandstorm fills the hall and she speeds up']],
      drops: ['sand_scepter', 'mummy_wraps', 'titanite'],
    },
    {
      key: 'gladiator', name: 'Varro, the Undying Gladiator', short: 'Varro', tint: 'rgba(200,80,60,.32)',
      zone: 'The Khepri Wastes', band: 'The Gladiators’ Pit', depth: '19–21',
      hp: 1800, poise: 130, souls: 15000, parry: true,
      desc: 'The last of the arena’s champions, a blade in each hand. Four phases of slashes, cross-thrusts, ground spikes and a hunting spin.',
      phases: [['100%', 'Slash strings (parry), cross-thrust, ground spikes'], ['75%', '+ the hunting spin – then he is dizzy'], ['50%', '+ sandstorm'], ['25%', 'Spikes trail the spin; faster']],
      drops: ['gladiator_blades', 'legion_plate', 'flask_shard'],
    },
    {
      key: 'leviathan', name: 'The Sky Leviathan', short: 'Sky Leviathan', tint: 'rgba(120,170,230,.32)',
      zone: 'The Sky Reaches', band: 'The Hollow Sky', depth: '22–24',
      hp: 2100, poise: 220, souls: 18000, parry: false, resist: 'Frost', weak: 'Fire',
      desc: 'A whale the size of a house, swimming through the sky beside its floating platform. The diving bite and tail slam leave it low and open.',
      phases: [['100%', 'Diving bite, tail slam'], ['50%', 'The platform breaks into drifting cloud; bubble fans and wind blasts']],
      drops: ['cloudbreaker', 'whale_scale', 'white_cloak'],
    },
    {
      key: 'ayame', name: 'Ayame, the Weeping Bride', short: 'Ayame', tint: 'rgba(230,230,245,.22)',
      zone: 'The Weeping Shrine', band: 'The Weeping Halls', depth: '25–27',
      hp: 1900, poise: 110, souls: 22000, parry: true, resist: 'Poison', weak: 'Fire',
      desc: 'A bride in white with a knife, hair hanging over her face. When the lanterns go out, only her eyes show – and the real one is the one with a shadow.',
      phases: [['100%', 'Stab strings (parry), overhead slash'], ['75%', '+ the rush: bent double, knife first'], ['50%', 'Every lantern goes out – she vanishes and steps out behind you'], ['25%', 'Hair from the floor and Mirror Shades of her']],
      drops: ['bridal_knife', 'white_kimono'],
    },
    {
      key: 'king', name: 'The Ashen King', short: 'Ashen King', tint: 'rgba(255,110,40,.42)',
      zone: 'The Ashen Throne', band: 'The Ashen Abyss', depth: '28–30',
      hp: 2600, poise: 160, souls: 30000, parry: true, resist: 'Fire, frost, poison',
      desc: 'The king the Warden once guarded, risen in ash-grey plate with a crown of iron – wielding the stolen powers of every great soul before him.',
      phases: [['100%', 'The Warden’s slam, sweep and leap, faster; the rising cut can be parried'], ['75%', '+ the Colossus’ lava eruptions'], ['50%', '+ the Matriarch’s icicles and the Mother’s poison'], ['25%', 'The wastes’ sandstorm swallows the hall; everything faster']],
      drops: ['ashen_greatsword', 'ashen_regalia', 'titanite'],
    },
  ];

  /* ------------------------------------------------------------------ */
  /* Foes of Ash & Hollow and The Deep (same stats in both; the Deep scales them by depth). */
  const ENEMIES = [
    { key: 'hollow', name: 'Hollow', hp: 62, souls: 45, tint: 'rgba(255,122,47,.2)', zone: 'The Hollow', desc: 'What is left of those who rested too long by a dead fire.' },
    { key: 'knight', name: 'Fallen Knight', hp: 190, souls: 220, tint: 'rgba(185,195,204,.2)', zone: 'The Hollow', desc: 'Plate that never left the hollow. Heavy blows, heavy poise.' },
    { key: 'ghoul', name: 'Ghoul', hp: 46, souls: 60, tint: 'rgba(160,120,220,.2)', zone: 'Sunken Catacombs', desc: 'Quick, hungry and rarely alone.' },
    { key: 'archer', name: 'Skeleton Archer', hp: 52, souls: 75, tint: 'rgba(217,207,189,.18)', zone: 'Sunken Catacombs', desc: 'Keeps its distance and looses arrows from the dark.' },
    { key: 'slime', name: 'Lava Slime', hp: 58, souls: 90, tint: 'rgba(255,90,30,.3)', zone: 'The Molten Depths', desc: 'Molten ooze that spits burning globs.' },
    { key: 'wraith', name: 'Frost Wraith', hp: 58, souls: 150, tint: 'rgba(140,200,234,.25)', zone: 'Frostbound Cloister', desc: 'A cold that drifts where it likes.' },
    { key: 'monk', name: 'Ice-bound Monk', hp: 175, souls: 280, tint: 'rgba(140,200,234,.22)', zone: 'Frostbound Cloister', desc: 'Cloister brothers who prayed until the frost answered.' },
    { key: 'carrier', name: 'Bloated Carrier', hp: 96, souls: 190, tint: 'rgba(156,204,74,.25)', zone: 'The Rotting Mire', desc: 'Swollen with mire rot. Do not be close when it bursts.' },
    { key: 'leech', name: 'Mire Leech', hp: 40, souls: 80, tint: 'rgba(156,204,74,.22)', zone: 'The Rotting Mire', desc: 'Born of the Mire Mother; latches on and drinks.' },
    { key: 'mummy', name: 'Mummy', hp: 120, souls: 200, tint: 'rgba(230,190,110,.22)', zone: 'The Buried Necropolis', desc: 'Embalmed servants of the Sphinx’s tomb.' },
    { key: 'legionary', name: 'Fallen Legionary', hp: 150, souls: 260, tint: 'rgba(200,80,60,.22)', zone: 'The Khepri Wastes', desc: 'A soldier of the lost legion, still holding the line.' },
    { key: 'skywisp', name: 'Sky Wisp', hp: 64, souls: 220, tint: 'rgba(120,170,230,.25)', zone: 'The Sky Reaches', desc: 'A spark of the high air that dives at climbers.' },
    { key: 'cloudslime', name: 'Cloud Slime', hp: 70, souls: 180, tint: 'rgba(200,220,240,.2)', zone: 'The Sky Reaches', desc: 'A drifting lump of cloud with a temper.' },
    { key: 'maiden', name: 'Pale Maiden', hp: 84, souls: 300, tint: 'rgba(230,230,245,.18)', zone: 'The Weeping Shrine', desc: 'A bridesmaid who never left the wedding.' },
    { key: 'lantern', name: 'Lantern Spirit', hp: 52, souls: 240, tint: 'rgba(255,192,97,.28)', zone: 'The Weeping Shrine', desc: 'A paper lantern with something burning inside.' },
    { key: 'faceless', name: 'Faceless Servant', hp: 260, souls: 420, tint: 'rgba(160,120,220,.2)', zone: 'The Weeping Shrine', desc: 'The shrine’s tall servants. They do not need faces to find you.' },
    { key: 'hair', name: 'Grasping Hair', hp: 46, souls: 120, tint: 'rgba(160,120,220,.18)', zone: 'The Weeping Shrine', desc: 'Black hair from the floorboards, reaching for ankles.' },
  ];

  /* ------------------------------------------------------------------ */
  /* Ash & Hollow's twelve areas, in order through the interconnected world. */
  const ZONES = [
    { name: 'The Hollow', theme: 'Outdoor ruins', boss: 'warden', tint: 'rgba(255,122,47,.16)', desc: 'Where it begins: the first bonfire, the first Hollows, the first great soul.' },
    { name: 'Sunken Catacombs', theme: 'Crypt', tint: 'rgba(160,120,220,.14)', desc: 'Flooded tombs full of ghouls and archers.' },
    { name: 'The Ossuary', theme: 'Crypt', boss: 'shepherd', tint: 'rgba(160,120,220,.16)', desc: 'A hall of stacked bones and the Shepherd who tends them.' },
    { name: 'The Molten Depths', theme: 'Lava', boss: 'colossus', tint: 'rgba(255,90,30,.2)', desc: 'Lava pools, moving platforms and slimes that spit fire.' },
    { name: 'Frostbound Cloister', theme: 'Frost', boss: 'matriarch', tint: 'rgba(140,200,234,.16)', desc: 'Icicles in the vaults and monks frozen mid-prayer.' },
    { name: 'The Rotting Mire', theme: 'Swamp', boss: 'mother', tint: 'rgba(156,204,74,.16)', desc: 'Poison water, leeches and bloated carriers.' },
    { name: 'The Buried Necropolis', theme: 'Tomb', boss: 'sphinx', tint: 'rgba(230,190,110,.16)', desc: 'A city of the dead under the sand, and the lion that guards it.' },
    { name: 'The Khepri Wastes', theme: 'Desert', boss: 'gladiator', tint: 'rgba(230,190,110,.14)', desc: 'The widest area of all, ending in a gladiators’ arena.' },
    { name: 'The Sky Reaches', theme: 'Sky', boss: 'leviathan', tint: 'rgba(120,170,230,.16)', desc: 'Cloud platforms high above the world, and something swimming between them.' },
    { name: 'The Weeping Shrine', theme: 'Shrine', boss: 'ayame', tint: 'rgba(230,230,245,.12)', desc: 'Paper lanterns, bamboo and a wedding that went wrong.' },
    { name: 'The Ash Road', theme: 'Ash', tint: 'rgba(255,122,47,.14)', desc: 'The last road, grey with ash, up to the throne.' },
    { name: 'The Ashen Throne', theme: 'Keep', boss: 'king', tint: 'rgba(255,110,40,.22)', desc: 'Where the Ashen King waits with every stolen power.' },
  ];

  /* ------------------------------------------------------------------ */
  /* Items. `deep` = only in The Deep; `drop` = taken from a great soul. */
  const ITEMS = [
    // weapons
    { id: 'longsword', name: 'Longsword', kind: 'weapon', grip: 'Two-handed', desc: 'No shield, but every cut lands harder and reaches further. Blocks with the blade.' },
    { id: 'shortsword', name: 'Shortsword', kind: 'weapon', grip: 'One-handed', desc: 'For use with a shield. Quick, light cuts.' },
    { id: 'twin_daggers', name: 'Twin Daggers', kind: 'weapon', grip: 'Dual', desc: 'Lightning stabs left and right; the heavy drives both in at once.' },
    { id: 'rapier', name: 'Rapier', kind: 'weapon', grip: 'One-handed', desc: 'Swift thrusts with long reach. Little poise damage.' },
    { id: 'greataxe', name: 'Greataxe', kind: 'weapon', grip: 'One-handed', desc: 'Crushing weight. Every swing carries hyperarmor and breaks poise.' },
    { id: 'flame_longsword', name: 'Flame Longsword', kind: 'weapon', el: 'fire', grip: 'Two-handed', desc: 'The blade never cools: every hit adds fire and sets the foe burning.' },
    { id: 'frost_longsword', name: 'Frost Longsword', kind: 'weapon', el: 'frost', grip: 'Two-handed', desc: 'Rimed steel: hits build frost until it bursts into frostbite.' },
    { id: 'venom_longsword', name: 'Venom Longsword', kind: 'weapon', el: 'venom', grip: 'Two-handed', desc: 'The fuller weeps poison until the foe wastes away.' },
    { id: 'flame_shortsword', name: 'Flame Shortsword', kind: 'weapon', el: 'fire', grip: 'One-handed', desc: 'Quick cuts that add fire damage and set the foe burning.' },
    { id: 'frost_shortsword', name: 'Frost Shortsword', kind: 'weapon', el: 'frost', grip: 'One-handed', desc: 'Quick cuts that build up frost until it bursts.' },
    { id: 'flame_greataxe', name: 'Flame Greataxe', kind: 'weapon', el: 'fire', grip: 'One-handed', desc: 'A molten edge on a crushing weight; the foe keeps burning.' },
    { id: 'frost_greataxe', name: 'Frost Greataxe', kind: 'weapon', el: 'frost', grip: 'One-handed', desc: 'So much frost per swing that two or three hits bring frostbite.' },
    { id: 'venom_rapier', name: 'Venom Rapier', kind: 'weapon', el: 'venom', grip: 'One-handed', desc: 'A needle dipped in venom. Poisons a foe in no time.' },
    { id: 'bone_scythe', name: 'Shepherd’s Scythe', kind: 'weapon', drop: 'shepherd', grip: 'One-handed', desc: 'Wide arcs reach enemies beside and just behind you.' },
    { id: 'frost_spear', name: 'Matriarch’s Spear', kind: 'weapon', drop: 'matriarch', el: 'frost', grip: 'Two-handed', desc: 'Long, quick thrusts that build frost, and a charging lunge.' },
    { id: 'sand_scepter', name: 'Sand Scepter', kind: 'weapon', drop: 'sphinx', grip: 'One-handed', desc: 'A mace of carved sandstone with a green-lit gem. Every blow breaks poise.' },
    { id: 'gladiator_blades', name: 'Gladiator’s Blades', kind: 'weapon', drop: 'gladiator', grip: 'Dual', desc: 'Varro’s twin gladii: quick cuts with real weight behind them.' },
    { id: 'cloudbreaker', name: 'Cloudbreaker', kind: 'weapon', drop: 'leviathan', grip: 'Two-handed', desc: 'A maul of whalebone and storm-iron. Nothing keeps its footing under it.' },
    { id: 'bridal_knife', name: 'Bridal Knife', kind: 'weapon', drop: 'ayame', grip: 'One-handed', desc: 'Ayame’s wedding knife, never cleaned. Lightning-quick stabs.' },
    { id: 'ashen_greatsword', name: 'Ashen Greatsword', kind: 'weapon', drop: 'king', el: 'fire', grip: 'Two-handed', desc: 'The king’s greatsword, still smouldering. Every cut sets the foe burning.' },
    // ranged – The Deep only
    { id: 'short_bow', sprite: 'weapon-elven_bow', name: 'Short Bow', kind: 'ranged', deep: true, grip: 'Two-handed', desc: 'Tap for a quick shot, hold to draw fully.' },
    { id: 'longbow', sprite: 'weapon-elven_bow', name: 'Longbow', kind: 'ranged', deep: true, grip: 'Two-handed', desc: 'A tall yew bow: slower to draw, but its arrows fly far and flat and hit hard.' },
    { id: 'flame_bow', sprite: 'weapon-elven_bow', name: 'Flame Bow', kind: 'ranged', deep: true, el: 'fire', grip: 'Two-handed', desc: 'Arrows that set the foe burning.' },
    { id: 'frost_bow', sprite: 'weapon-elven_bow', name: 'Frost Bow', kind: 'ranged', deep: true, el: 'frost', grip: 'Two-handed', desc: 'Arrows that build up frost.' },
    { id: 'venom_bow', sprite: 'weapon-elven_bow', name: 'Venom Bow', kind: 'ranged', deep: true, el: 'venom', grip: 'Two-handed', desc: 'Arrows that poison.' },
    { id: 'light_crossbow', sprite: 'weapon-crossbow', name: 'Light Crossbow', kind: 'ranged', deep: true, grip: 'One-handed', desc: 'Aims in a blink, reloads slowly – and keeps your shield.' },
    { id: 'heavy_crossbow', sprite: 'weapon-crossbow', name: 'Heavy Crossbow', kind: 'ranged', deep: true, grip: 'Two-handed', desc: 'Its bolts punch straight through a foe.' },
    { id: 'fire_wand', sprite: 'weapon-bone_staff', name: 'Fire Wand', kind: 'ranged', deep: true, el: 'fire', grip: 'One-handed', desc: 'Its fireball bounces along the floor and off the walls.' },
    { id: 'frost_wand', sprite: 'weapon-bone_staff', name: 'Frost Wand', kind: 'ranged', deep: true, el: 'frost', grip: 'One-handed', desc: 'Fires straight until it hits or fades.' },
    { id: 'poison_wand', sprite: 'weapon-bone_staff', name: 'Poison Wand', kind: 'ranged', deep: true, el: 'venom', grip: 'One-handed', desc: 'Fires straight until it hits or fades.' },
    // shields
    { id: 'wooden_shield', name: 'Wooden Round Shield', kind: 'shield', desc: 'Blocks most of a blow, but each hit drains a lot of stamina.' },
    { id: 'kite_shield', name: 'Kite Shield', kind: 'shield', desc: 'A knightly steel shield. Stops a blow completely.' },
    { id: 'buckler', name: 'Buckler', kind: 'shield', desc: 'Barely blocks, weighs nothing – made for parrying.' },
    { id: 'tower_shield', name: 'Tower Shield', kind: 'shield', desc: 'A wall of banded oak. Stops everything; very heavy.' },
    { id: 'obsidian_shield', name: 'Obsidian Shield', kind: 'shield', el: 'fire', desc: 'Volcanic glass. Blocks most of a blow – and all of a lava glob.' },
    // armor
    { id: 'garb', name: 'Wanderer’s Garb', kind: 'armor', desc: 'Worn leather and a hood. Light enough to roll freely.' },
    { id: 'knight_armor', name: 'Fallen Knight Set', kind: 'armor', desc: 'Great defense and poise, but heavy.' },
    { id: 'hunter_leathers', name: 'Hunter’s Leathers', kind: 'armor', desc: 'Real protection that still lets you roll quickly.' },
    { id: 'ember_robes', name: 'Ember Robes', kind: 'armor', el: 'fire', desc: 'Thin, but they shrug off fire: 45% less from lava.' },
    { id: 'warden_plate', name: 'Warden’s Plate', kind: 'armor', desc: 'Cut from the Ashen Warden’s own. The best protection, the heaviest.' },
    { id: 'frostbound_mantle', name: 'Frostbound Mantle', kind: 'armor', el: 'frost', desc: 'Frost builds up on you far more slowly (−60%).' },
    { id: 'mire_leathers', name: 'Mire Mother’s Hide', kind: 'armor', drop: 'mother', el: 'venom', desc: 'It reeks, but poison barely takes hold (−65%).' },
    { id: 'mummy_wraps', name: 'Mummy Wraps', kind: 'armor', drop: 'sphinx', desc: 'Poison barely takes hold (−50%), but it burns easily.' },
    { id: 'legion_plate', name: 'Legion Plate', kind: 'armor', drop: 'gladiator', desc: 'Bronze lorica and a crested galea. Heavy defense, great poise.' },
    { id: 'whale_scale', name: 'Whale Scale', kind: 'armor', drop: 'leviathan', el: 'frost', desc: 'Cold as the high air. Frost builds slowly (−30%).' },
    { id: 'white_cloak', name: 'White Cloak', kind: 'armor', drop: 'leviathan', desc: 'A little cloud rides under your feet: every fall becomes a slow drift.' },
    { id: 'white_kimono', name: 'White Kimono', kind: 'armor', drop: 'ayame', desc: 'Light as mist; cold and poison find it hard to take hold.' },
    { id: 'ashen_regalia', name: 'Ashen Regalia', kind: 'armor', drop: 'king', desc: 'The king’s plate and iron crown. Fire, frost and poison all bite less.' },
    // consumables
    { id: 'bread', name: 'Stale Bread', kind: 'consumable', desc: 'Hard as stone, but filling. Restores 70 HP over 6 seconds.' },
    { id: 'ember_herb', name: 'Ember Herb', kind: 'consumable', desc: 'A bitter leaf that still smoulders. Instantly restores 60 HP.' },
    { id: 'soul_lost_knight', name: 'Soul of a Lost Knight', kind: 'consumable', desc: 'Use to gain 400 souls.' },
    { id: 'soul_nameless', name: 'Soul of a Nameless Soldier', kind: 'consumable', desc: 'Use to gain 800 souls.' },
    { id: 'flask_shard', name: 'Ashen Flask Shard', kind: 'consumable', desc: 'A warm shard of the first flask. Permanently +1 flask charge.' },
    { id: 'return_ember', sprite: 'flask', name: 'Ember of Return', kind: 'consumable', deep: true, desc: 'Crush it to go home from the Deep with everything you carry.' },
    { id: 'titanite', name: 'Titanite Shard', kind: 'material', desc: 'Reinforces weapons at a bonfire.' },
  ];

  /* ------------------------------------------------------------------ */
  /* The Deep */
  const BANDS = [
    { name: 'The Sunken Crypts', boss: 'warden', foes: ['hollow', 'ghoul', 'archer'] },
    { name: 'The Ossuary Halls', boss: 'shepherd', foes: ['hollow', 'ghoul', 'mummy', 'archer', 'knight'] },
    { name: 'The Molten Deep', boss: 'colossus', foes: ['ghoul', 'slime', 'knight', 'hollow'] },
    { name: 'The Rimed Vaults', boss: 'matriarch', foes: ['monk', 'wraith', 'knight'] },
    { name: 'The Drowned Warrens', boss: 'mother', foes: ['leech', 'carrier', 'ghoul'] },
    { name: 'The Sunken Sands', boss: 'sphinx', foes: ['mummy', 'legionary', 'archer'] },
    { name: 'The Gladiators’ Pit', boss: 'gladiator', foes: ['legionary', 'knight', 'archer', 'monk'] },
    { name: 'The Hollow Sky', boss: 'leviathan', foes: ['skywisp', 'cloudslime'] },
    { name: 'The Weeping Halls', boss: 'ayame', foes: ['maiden', 'lantern', 'faceless', 'hair'] },
    { name: 'The Ashen Abyss', boss: 'king', foes: ['knight', 'legionary', 'wraith', 'monk', 'hollow'] },
  ];
  const RARITY = [
    { name: 'Common', aff: 'No affixes', c: '#b8ab95' },
    { name: 'Fine', aff: '1 affix', c: '#8fd18a' },
    { name: 'Rare', aff: '2 affixes', c: '#7fb6ff' },
    { name: 'Relic', aff: '3 strong affixes and a name of its own', c: '#ffc061' },
    { name: 'Cursed', aff: '2 strong blessings and a curse', c: '#e0615a' },
  ];
  const BOONS = [
    { name: 'Boon of Might', desc: '+15% damage', icon: 'titanite' },
    { name: 'Boon of Vigil', desc: '+35% stamina regen', icon: 'ember_herb' },
    { name: 'Boon of Thirst', desc: 'Heal 3 HP per hit', icon: 'flask' },
    { name: 'Boon of Avarice', desc: '+40% souls from kills', icon: 'soul_lost_knight' },
    { name: 'Boon of the Aegis', desc: '+8% defense', icon: 'kite_shield' },
    { name: 'Boon of the Feather', desc: 'Your weapon is 40% lighter', icon: 'white_cloak' },
  ];
  const ELITES = [
    { name: 'Hulking', desc: 'Bigger, tougher, hits like a door.' },
    { name: 'Frenzied', desc: 'Faster and relentless.' },
    { name: 'Frostbound', desc: 'Its blows build frost on you.' },
    { name: 'Venomous', desc: 'Its blows poison.' },
    { name: 'Vampiric', desc: 'Heals itself as it hits you.' },
  ];

  /* ------------------------------------------------------------------ */
  /* Survivors */
  const EL = {
    fire: { c: 'var(--ember)', label: 'Fire' },
    frost: { c: 'var(--frost)', label: 'Frost' },
    storm: { c: 'var(--storm)', label: 'Storm' },
    holy: { c: 'var(--holy)', label: 'Holy' },
    venom: { c: 'var(--venom)', label: 'Plague' },
    bone: { c: 'var(--bone)', label: 'Bone' },
    soul: { c: 'var(--soul)', label: 'Soul' },
    steel: { c: 'var(--steel)', label: 'Steel' },
    wild: { c: 'var(--wild)', label: 'Wild' },
  };

  const SPELLS = [
    { id: 'bolt', name: 'Soul Bolt', el: 'soul', desc: 'Lost souls hunt the nearest foes.', top: 'Pierces +1, fires faster' },
    { id: 'ember', name: 'Ember Orb', el: 'fire', desc: 'Hurls orbs of flame that burst on impact.', top: '+2 orbs' },
    { id: 'blades', name: 'Spectral Blades', el: 'steel', desc: 'Swords circle you, cutting all they pass.', top: '+2 blades' },
    { id: 'axes', name: 'Ashen Axes', el: 'steel', desc: 'Hurls axes that cleave out and fly back.', top: 'Bigger axes' },
    { id: 'knives', name: 'Hunter Knives', el: 'steel', desc: 'A stream of knives where you are heading.', top: '+2 knives, pierces +1' },
    { id: 'frost', name: 'Frost Nova', el: 'frost', desc: 'A freezing blast that locks foes in ice.', top: 'Casts twice' },
    { id: 'storm', name: 'Storm Call', el: 'storm', desc: 'Lightning strikes and arcs between foes.', top: '+2 strikes' },
    { id: 'meteor', name: 'Ashfall', el: 'fire', desc: 'Burning stars crash into the horde.', top: '+35 damage, bigger blasts' },
    { id: 'aura', name: 'Hallowed Ground', el: 'holy', desc: 'Holy light burns all who come close.', top: '+4 damage' },
    { id: 'chain', name: 'Chain Lightning', el: 'storm', desc: 'A bolt leaps from you through a line of foes.', top: '+1 chain, +8 jumps, casts faster' },
    { id: 'scythe', name: 'Reaper’s Sweep', el: 'bone', desc: 'A great scythe reaps a full circle around you.', top: '+1 sweep' },
    { id: 'venom', name: 'Venom Mire', el: 'venom', desc: 'Poison pools burn all who wade through.', top: 'Huge, long-lasting pools' },
    { id: 'lance', name: 'Radiant Lance', el: 'holy', desc: 'A beam of light pierces everything in a line.', top: '+2 lances' },
    { id: 'vortex', name: 'Soul Vortex', el: 'soul', desc: 'A vortex drags the horde in, then implodes.', top: '+1 vortex' },
    { id: 'aegis', name: 'Aegis Ward', el: 'holy', desc: 'Shields circle you and bash the horde away. They block enemy shots.', top: '+2 shields, bigger shields' },
    { id: 'shock', name: 'Shock Nova', el: 'storm', desc: 'Rings of lightning pulse out from you.', top: '+1 echo, wider rings' },
    { id: 'silver', name: 'Silver Bolts', el: 'steel', desc: 'Heavy silver bolts punch through the nearest foes.', top: '+2 bolts, pierces +2' },
    { id: 'holywater', name: 'Holy Water', el: 'holy', desc: 'Lobs flasks of holy water that burst into blessed flame.', top: '+2 flasks' },
    { id: 'snare', name: 'Iron Snares', el: 'steel', desc: 'Sets iron traps that snap shut on the horde and hold it fast.', top: 'Traps re-arm once' },
    { id: 'sigil', name: 'Banishing Sigil', el: 'holy', desc: 'Brands a holy sigil under the horde, then banishes all inside.', top: '+60 damage' },
    { id: 'arrows', name: 'Elven Arrows', el: 'wild', desc: 'A fan of arrows flies at the nearest foe.', top: '+2 arrows, pierces +1' },
    { id: 'rain', name: 'Arrow Rain', el: 'wild', desc: 'Arrows hail down on a patch of the horde.', top: '+1 volley, +6 arrows' },
    { id: 'thorns', name: 'Thornroot', el: 'wild', desc: 'Thorny roots burst from the ground and hold the horde.', top: '+2 patches' },
    { id: 'gale', name: 'Gale Shot', el: 'wild', desc: 'A charged arrow of wind tears through every foe in a line.', top: '+2 arrows' },
    { id: 'miasma', name: 'Miasma', el: 'venom', desc: 'A choking cloud follows you and rots all inside.', top: 'Huge cloud, +3 damage' },
    { id: 'contagion', name: 'Contagion', el: 'venom', desc: 'Infects the nearest foes. When the sick die, it leaps to their neighbours.', top: 'Lasts longer, leaps to +1 more' },
    { id: 'blight', name: 'Blight Flask', el: 'venom', desc: 'Lobs flasks of plague that leave festering pools. Pools spread Contagion.', top: '+2 flasks' },
    { id: 'rats', name: 'Rat Tide', el: 'venom', desc: 'A pack of plague rats pours through the horde, biting all in its path.', top: '+4 rats' },
    { id: 'bonespear', name: 'Bone Spear', el: 'bone', desc: 'Hurls spears of bone that skewer a line of foes.', top: '+2 spears, pierces +4' },
    { id: 'raise', name: 'Raise Dead', el: 'bone', desc: 'Thralls claw up out of the ground beside you and cleave the horde.', top: '+2 thralls per cast, +11 damage' },
    { id: 'burst', name: 'Corpse Burst', el: 'bone', desc: 'Fresh corpses swell and burst, tearing into the horde.', top: '+2 corpses, +32 damage' },
    { id: 'skulls', name: 'Summon Skulls', el: 'fire', desc: 'Burning skulls circle you, dive at the nearest foe and burst.', top: '+2 skulls' },
    { id: 'bonestorm', name: 'Bone Storm', el: 'bone', desc: 'Whirlwinds of bone shards roam into the horde, grinding up all inside.', top: '+1 storm' },
  ];

  const HEROES = [
    { id: 'knight', name: 'Ashen Knight', sheet: 'player-knight_armor', price: 0, bonus: '+30 max HP, +1 armor', tint: 'rgba(185,195,204,.25)', blurb: 'A sworn blade of the old court. Spectral swords circle at his side.', spells: ['blades', 'aegis', 'axes', 'knives', 'scythe', 'aura', 'ember', 'frost'] },
    { id: 'adept', name: 'Ember Adept', sheet: 'player-ember_robes', price: 0, bonus: '+10% might', tint: 'rgba(255,122,47,.3)', blurb: 'Keeper of the last bonfire. Hurls orbs of living flame.', spells: ['ember', 'shock', 'meteor', 'bolt', 'storm', 'chain', 'frost', 'knives'] },
    { id: 'warden', name: 'Frost Warden', sheet: 'player-frostbound_mantle', price: 400, bonus: '+10% area', tint: 'rgba(140,200,234,.28)', blurb: 'Walks the frozen mire. Every breath is a blizzard.', spells: ['frost', 'aegis', 'venom', 'storm', 'chain', 'blades', 'axes', 'aura'] },
    { id: 'hunter', name: 'Hollow Hunter', sheet: 'player-hunter_leathers', price: 600, bonus: '+12% move speed', tint: 'rgba(127,194,122,.25)', blurb: 'Quick hands, quicker feet. Throws a storm of knives.', spells: ['knives', 'axes', 'blades', 'scythe', 'venom', 'ember', 'frost', 'bolt'] },
    { id: 'pilgrim', name: 'Soul Pilgrim', sheet: 'player-white_kimono', price: 900, bonus: '+40% pickup range', tint: 'rgba(127,214,208,.25)', blurb: 'Gathers lost souls and sends them hunting.', spells: ['bolt', 'aegis', 'vortex', 'lance', 'aura', 'chain', 'frost', 'venom'] },
    { id: 'reaper', name: 'Grave Reaper', sheet: 'player-warden_plate', price: 1200, bonus: '+20 max HP, +5% might', tint: 'rgba(217,207,189,.2)', blurb: 'Gravekeeper of the old crypts. Harvests the dead in great circles.', spells: ['scythe', 'vortex', 'venom', 'bolt', 'axes', 'blades', 'frost', 'meteor'] },
    { id: 'tempest', name: 'Tempest Herald', sheet: 'player-whale_scale', price: 1500, bonus: '+6% speed, +20% pickup', tint: 'rgba(185,165,255,.28)', blurb: 'Sworn to the storm above the sea. Lightning leaps from hand to horde.', spells: ['chain', 'shock', 'storm', 'lance', 'frost', 'bolt', 'aura', 'vortex'] },
    { id: 'regent', name: 'Ash Regent', sheet: 'player-ashen_regalia', price: 2000, bonus: '−8% cooldowns', tint: 'rgba(255,110,40,.32)', blurb: 'Heir to the Ashen Throne. Calls burning stars down on the dead.', spells: ['meteor', 'shock', 'ember', 'lance', 'aura', 'vortex', 'storm', 'chain'] },
    { id: 'witchhunter', name: 'Witch Hunter', sheet: 'player-witch_hunter_coat', price: 2400, bonus: '+1 armor, +5% might', tint: 'rgba(255,231,160,.22)', blurb: 'Silver, holy water and iron. Hunts what hides in the dark.', spells: ['silver', 'holywater', 'snare', 'sigil', 'lance', 'aura', 'ember', 'aegis'] },
    { id: 'ranger', name: 'Elf Ranger', sheet: 'player-elven_leathers', price: 2800, bonus: '+8% speed, +20% pickup', tint: 'rgba(127,194,122,.28)', blurb: 'Last archer of the silver wood. Her arrows never miss.', spells: ['arrows', 'rain', 'thorns', 'gale', 'venom', 'frost', 'storm', 'blades'] },
    { id: 'plague', name: 'Plague Doctor', sheet: 'player-plague_doctor', price: 3200, bonus: '+15% duration, +10% area', tint: 'rgba(156,204,74,.28)', blurb: 'Came back from the trenches with a mask, a censer and a cure worse than the sickness.', spells: ['miasma', 'contagion', 'blight', 'rats', 'venom', 'frost', 'aura', 'holywater'] },
    { id: 'necro', name: 'Necromancer', sheet: 'player-necromancer_robes', price: 3600, bonus: '+40 max HP, +1 armor, +5% might', tint: 'rgba(160,120,220,.3)', blurb: 'Death is a door he walks through both ways. The horde only adds to his.', spells: ['bonespear', 'raise', 'skulls', 'burst', 'bonestorm', 'storm', 'sigil', 'ember'] },
  ];

  const RELICS = [
    { name: 'Titanite Core', icon: 'titanite', desc: '+10% damage', max: 5 },
    { name: 'Ember Herb', icon: 'ember_herb', desc: '−7% cooldowns', max: 5 },
    { name: 'Hunter Boots', icon: 'hunter_leathers', desc: '+8% move speed', max: 5 },
    { name: 'Knight’s Soul', icon: 'soul_lost_knight', desc: '+30% pickup range', max: 5 },
    { name: 'Estus Flask', icon: 'flask', desc: '+20 max HP', max: 5 },
    { name: 'Whale Scale', icon: 'whale_scale', desc: '+10% area', max: 5 },
    { name: 'Ember Shard', icon: 'flask_shard', desc: '+1 projectile / strike', max: 2 },
    { name: 'Hearth Bread', icon: 'bread', desc: '+0.3 HP per second', max: 5 },
    { name: 'Kite Shield', icon: 'kite_shield', desc: '+1 armor', max: 5 },
    { name: 'Duelist Rapier', icon: 'rapier', desc: '+12% projectile speed, +10% duration', max: 5 },
  ];

  const HORDE = [
    { key: 'slime', name: 'Lava Slime', hp: 5, speed: 30, dmg: 4, xp: 1, from: 0 },
    { key: 'hollow', name: 'Hollow', hp: 9, speed: 37, dmg: 5, xp: 1, from: 0 },
    { key: 'leech', name: 'Mire Leech', hp: 7, speed: 44, dmg: 4, xp: 1, from: 1 },
    { key: 'hair', name: 'Grasping Hair', hp: 6, speed: 56, dmg: 4, xp: 1, from: 2 },
    { key: 'ghoul', name: 'Ghoul', hp: 16, speed: 48, dmg: 7, xp: 2, from: 2 },
    { key: 'wraith', name: 'Frost Wraith', hp: 12, speed: 62, dmg: 6, xp: 2, from: 2, tags: ['Flies'] },
    { key: 'skywisp', name: 'Sky Wisp', hp: 10, speed: 70, dmg: 5, xp: 1, from: 3, tags: ['Flies'] },
    { key: 'mummy', name: 'Mummy', hp: 34, speed: 31, dmg: 9, xp: 3, from: 3, tags: ['Heavy'] },
    { key: 'legionary', name: 'Fallen Legionary', hp: 45, speed: 40, dmg: 10, xp: 3, from: 4, tags: ['Heavy'] },
    { key: 'archer', name: 'Skeleton Archer', hp: 20, speed: 38, dmg: 6, xp: 3, from: 4, tags: ['Ranged'] },
    { key: 'maiden', name: 'Pale Maiden', hp: 30, speed: 52, dmg: 9, xp: 3, from: 5 },
    { key: 'knight', name: 'Fallen Knight', hp: 120, speed: 35, dmg: 14, xp: 8, from: 5, tags: ['Heavy'] },
    { key: 'lantern', name: 'Lantern Spirit', hp: 28, speed: 46, dmg: 8, xp: 3, from: 6, tags: ['Flies'] },
    { key: 'cloudslime', name: 'Cloud Slime', hp: 40, speed: 34, dmg: 9, xp: 3, from: 6 },
    { key: 'monk', name: 'Ice-bound Monk', hp: 90, speed: 56, dmg: 12, xp: 6, from: 7, tags: ['Heavy'] },
    { key: 'faceless', name: 'Faceless Servant', hp: 150, speed: 46, dmg: 14, xp: 8, from: 9, tags: ['Heavy'] },
    { key: 'carrier', name: 'Bloated Carrier', hp: 220, speed: 27, dmg: 16, xp: 10, from: 11, tags: ['Heavy'] },
    { key: 'bearer', name: 'Ember Bearer', hp: 20, speed: 42, dmg: 6, xp: 3, special: 'Every 1,000th spawn · 8× HP · drops the Ember Shard', tags: ['Rare'] },
  ];

  const SURV_BOSSES = [
    { key: 'warden', name: 'The Hollow Warden', at: '3:00', hp: 2200, sig: 'Quake Leap', what: 'Crouches, jumps onto your marked spot and lands with a shockwave ring.' },
    { key: 'shepherd', name: 'The Bone Shepherd', at: '6:00', hp: 6500, sig: 'Bone Rain', what: 'Three waves of bones onto marks around you.' },
    { key: 'eye', name: 'The Unblinking Eye', at: '7:30', hp: 9000, sig: 'Its own fight', what: 'The iris follows you: gaze beam sweeps, tendrils from the ground, blood volleys.' },
    { key: 'colossus', name: 'The Mire Colossus', at: '9:00', hp: 14000, sig: 'Bile Spit', what: 'Three globs that leave poison pools.' },
    { key: 'matriarch', name: 'The Frost Matriarch', at: '12:00', hp: 24000, sig: 'Frozen Nova', what: 'Two frost rings; getting hit slows you.' },
    { key: 'king', name: 'The Ashen King', at: '15:00', hp: 60000, sig: 'Sovereign’s Fall', what: 'A meteor storm. Below half HP his fury doubles it.' },
  ];

  const BIOMES = [
    { name: 'The Open Plain', ground: 'Grass and wildflowers', obs: 'Lone trees, copses, boulders, stumps', tint: 'rgba(127,194,122,.18)' },
    { name: 'The Hollow Graveyard', ground: 'Dark earth and moss', obs: 'Crypts, grave rows, gargoyles, pillar walls', tint: 'rgba(160,120,220,.16)' },
    { name: 'The Ashen Wastes', ground: 'Rippled sand', obs: 'Cactus stands, giant ribcages, standing stones', tint: 'rgba(230,190,110,.18)' },
    { name: 'The Rotting Mire', ground: 'Mud and murky pools', obs: 'Drowned groves, mushroom rings, sunken coffins', tint: 'rgba(156,204,74,.16)' },
    { name: 'The Frozen Reach', ground: 'Snow and ice sheets', obs: 'Crystal fields, pine woods, frozen shrines', tint: 'rgba(140,200,234,.18)' },
    { name: 'The Ember Fields', ground: 'Basalt and glowing fissures', obs: 'Obsidian spires, braziers, lava vents', tint: 'rgba(255,90,30,.2)' },
  ];

  const EVENTS = [
    { name: 'Encirclement', desc: 'A closing double ring of the dead.' },
    { name: 'Wisp Swarm', desc: 'A river of wisps sweeping across the screen.' },
    { name: 'Void Portal', desc: 'A purple circle spreads across the ground and pours monsters out.' },
    { name: 'Rift', desc: '3–5 holes crack open around you, joined by chains that hurt to touch.' },
    { name: 'Bonfire Shrine', desc: 'Stand in its circle 2.5 s: full heal, a chest, or +50% damage for 20 s.' },
    { name: 'Blood Moon', desc: '30 s of red sky: a faster, bigger horde – and double XP and gold.' },
    { name: 'Gilded Wanderer', desc: 'A gold-glowing runner with ~60× HP. Kill it within 25 s for 36 coins and a chest.' },
  ];

  const MODES = [
    { name: 'Easy', desc: 'Enemy health ×0.7 · damage taken ×0.6 · gold ×0.75', score: '×0.5' },
    { name: 'Normal', desc: 'The night as it was meant to be.', score: '×1' },
    { name: 'Hard', desc: 'Enemy health ×1.5 · damage taken ×1.5 · gold ×1.5', score: '×2' },
    { name: 'Bloodbath', desc: 'Start at minute 6 with five spells, in the full horde within a second.', score: '×0.5' },
  ];

  const TREE = [
    { name: 'Wrath', nodes: [['Might', '+5% damage', 'titanite'], ['Haste', '−3% cooldowns', 'ember_herb'], ['Reach', '+5% area', 'whale_scale'], ['Echoes', '+1 projectile for every spell', 'flask_shard', true]] },
    { name: 'Fortune', nodes: [['Magnetism', '+15% pickup range', 'soul_lost_knight'], ['Swiftness', '+5% move speed', 'hunter_leathers'], ['Growth', '+5% experience', 'white_cloak'], ['Greed', '+10% gold', 'buckler']] },
    { name: 'Survival', nodes: [['Vigor', '+10 max HP', 'flask'], ['Recovery', '+0.1 HP per second', 'bread'], ['Armor', '+1 armor', 'kite_shield'], ['Rekindle', 'Rise once from death with half HP', 'white_kimono', true]] },
  ];

  /* ------------------------------------------------------------------ */
  /* Tower Defense: the Survivors heroes stand on plinths and cast their starting spell. */
  const TOWERS = [
    { hero: 'hunter', spell: 'knives', kind: 'Shot', cost: 50, dmg: 7, range: 84, cd: 0.42, blurb: 'Cheap and quick. A steady stream of knives.' },
    { hero: 'knight', spell: 'blades', kind: 'Spin', cost: 60, dmg: 13, range: 44, cd: 0.8, blurb: 'Swords circle the plinth and cut everything close.' },
    { hero: 'pilgrim', spell: 'bolt', kind: 'Homing shot', cost: 65, dmg: 12, range: 108, cd: 0.75, blurb: 'Homing souls. Long reach, never miss.' },
    { hero: 'warden', spell: 'frost', kind: 'Nova', cost: 75, dmg: 7, range: 54, cd: 1.6, extra: 'Slows to half speed for 1.8 s', blurb: 'Freezes the road around it: everything walks at half speed.' },
    { hero: 'ranger', spell: 'arrows', kind: 'Shot', cost: 80, dmg: 11, range: 132, cd: 0.6, blurb: 'The longest bow in the wood.' },
    { hero: 'adept', spell: 'ember', kind: 'Splash shot', cost: 85, dmg: 16, range: 92, cd: 1.3, extra: 'Bursts in a 26 px blast', blurb: 'Orbs of living flame that burst on the crowd.' },
    { hero: 'plague', spell: 'miasma', kind: 'Cloud', cost: 90, dmg: 6, range: 82, cd: 2.4, extra: 'A poison cloud that ticks on the road', blurb: 'A poison cloud on the road that eats at whatever walks in.' },
    { hero: 'witchhunter', spell: 'silver', kind: 'Shot', cost: 95, dmg: 22, range: 104, cd: 1.0, extra: '+75% damage to bosses', blurb: 'Silver for the great souls.' },
    { hero: 'reaper', spell: 'scythe', kind: 'Spin', cost: 110, dmg: 32, range: 52, cd: 1.7, blurb: 'Great slow sweeps that harvest the whole front rank.' },
    { hero: 'tempest', spell: 'chain', kind: 'Chain', cost: 120, dmg: 15, range: 96, cd: 1.1, extra: 'Leaps through five foes', blurb: 'Lightning leaps from one of the dead to the next.' },
    { hero: 'necro', spell: 'bonespear', kind: 'Piercing shot', cost: 130, dmg: 30, range: 112, cd: 1.6, extra: 'Runs through everything in its line', blurb: 'A spear of bone through the whole column.' },
    { hero: 'regent', spell: 'meteor', kind: 'Meteor', cost: 160, dmg: 58, range: 150, cd: 3.0, extra: 'Falls in a 40 px blast', blurb: 'Calls burning stars down on the dead. Huge reach and blast.' },
  ];

  /* twelve roads, two in each Survivors biome; danger 1–3 from bot playtests (where a steady defence falls) */
  const ROADS = [
    { name: 'The Ashen Road', biome: 'The Open Plain', danger: 3, desc: 'A dirt road winds through the plain to the last bonfire.' },
    { name: 'Meadow Hook', biome: 'The Open Plain', danger: 2, desc: 'Down from the northern hills and round the meadows.' },
    { name: 'Crypt Rows', biome: 'The Hollow Graveyard', danger: 3, desc: 'A muddy track between the rows of the old crypts.' },
    { name: 'Gravedigger’s Spiral', biome: 'The Hollow Graveyard', danger: 3, desc: 'The path spirals in to a fire in the heart of the graveyard.' },
    { name: 'Dune Switchbacks', biome: 'The Ashen Wastes', danger: 1, desc: 'A stone trail zigzags over the dunes.' },
    { name: 'Bone Canyon', biome: 'The Ashen Wastes', danger: 2, desc: 'Up out of the south through a canyon of old bones.' },
    { name: 'Sunken Causeway', biome: 'The Rotting Mire', danger: 2, desc: 'A sand causeway half sunk in the rotting mire.' },
    { name: 'Leech Fen', biome: 'The Rotting Mire', danger: 3, desc: 'Tight bends through the fen: every tower sees the road twice.' },
    { name: 'Cinder Pass', biome: 'The Ember Fields', danger: 2, desc: 'Down from the burning north and back up to a fire in the middle.' },
    { name: 'Obsidian Steps', biome: 'The Ember Fields', danger: 1, desc: 'Steps of black glass climb over the ember fields.' },
    { name: 'The Frozen Reach', biome: 'The Frozen Reach', danger: 2, desc: 'A frozen trail over the snowfields.' },
    { name: 'Glacier Steps', biome: 'The Frozen Reach', danger: 1, desc: 'Up from the south, the fire burns on the western glacier.' },
  ];

  /* a great soul every 10th wave (HP on a road of average length; longer roads bring tougher dead) */
  const TD_BOSSES = [
    { key: 'warden', name: 'The Hollow Warden', wave: 10, hp: 2600, minion: 'hollow' },
    { key: 'shepherd', name: 'The Bone Shepherd', wave: 20, hp: 9704, minion: 'mummy' },
    { key: 'eye', name: 'The Unblinking Eye', wave: 30, hp: 20965, minion: 'skywisp' },
    { key: 'colossus', name: 'The Mire Colossus', wave: 40, hp: 36215, minion: 'cloudslime' },
    { key: 'matriarch', name: 'The Frost Matriarch', wave: 50, hp: 55337, minion: 'maiden' },
    { key: 'king', name: 'The Ashen King', wave: 60, hp: 125193, minion: 'knight', final: true },
  ];

  /* the wave each kind of the dead first walks the road (Survivors' horde pools, four waves each) */
  const TD_FOES = [
    ['slime', 1], ['hollow', 1], ['leech', 5], ['mummy', 5], ['ghoul', 9], ['hair', 9], ['wraith', 9], ['knight', 10], ['skywisp', 13],
    ['legionary', 17], ['archer', 17], ['maiden', 21], ['lantern', 25], ['cloudslime', 25], ['monk', 29], ['faceless', 37], ['carrier', 45],
  ];

  /* The Deep's camp voices (recordings from src/assets/vo, script from docs/VOICES.md). */
  const VOICES = {
    hessa: [
      ['hessa_greet_01', 'Back up, and still breathing. What will it be?'],
      ['hessa_greet_02', 'There you are. Come to spend, or come to sell?'],
      ['hessa_greet_03', 'Mind the cart. What do you need?'],
      ['hessa_greet_04', 'Still in one piece. Mostly.'],
      ['hessa_shop_01', 'Have a look. Everything here’s been sharpened, mended or blessed.'],
      ['hessa_shop_02', 'Take your time. Just not too much of it.'],
      ['hessa_shop_03', 'Wares are on the cart. Souls go in the tin.'],
      ['hessa_lore_01', 'Nobody dug the Deep. It opened, the night the king burned. It goes down further than anyone has lived to measure.'],
      ['hessa_lore_02', 'It changes behind you. Every descent is a different maze – but the guardians are always waiting at the same depths.'],
      ['hessa_advice_01', 'Whatever you pick up down there is only borrowed until you bring it home. Die, and the Deep takes it back.'],
      ['hessa_advice_02', 'Heavy armour turns blades, but you will roll like a sack of stones. And reinforce that weapon – Titanite does more good in steel than in my pocket.'],
      ['hessa_idle_01', 'Three loaves, two herbs, one ember… and not a single honest customer.'],
      ['hessa_idle_02', 'Fire needs more wood. Everything needs more something.'],
      ['hessa_bye_01', 'Come back up.'],
      ['hessa_bye_02', 'Mind the dark.'],
      ['hessa_bye_03', 'Don’t make me sell your things.'],
      ['hessa_bye_04', 'Safe climb.'],
    ],
    corvin: [
      ['corvin_greet_01', 'The well is listening. It always is.'],
      ['corvin_greet_02', 'You again. Good. Fewer come back than you’d think.'],
      ['corvin_greet_03', 'Still the same face. The Deep hasn’t taken it yet.'],
      ['corvin_rules_01', 'A guardian every third floor. Fell it, and its waystone wakes. Two doors after: down, or home.'],
      ['corvin_rules_02', 'Spoils are only yours once they are up here. Souls stay where you fall.'],
      ['corvin_shrines_01', 'Old altars, older than the Deep. Kneel, and one offers you a boon until you leave it.'],
      ['corvin_shrines_02', 'Chests bound in gold hold better things. Things that glow and hunt in pairs guard them. Those are the worst of the lot.'],
      ['corvin_idle_01', 'Cold tonight. Colder down there.'],
      ['corvin_idle_02', 'Seven hundred and twelve. Seven hundred and thirteen…'],
      ['corvin_bye_01', 'Go carefully.'],
      ['corvin_bye_02', 'Come back up.'],
      ['corvin_bye_03', 'Remember the doors.'],
    ],
    peddler: [
      ['peddler_greet_01', 'Heh. A customer, this far down. My wares change with every floor – as does the floor.'],
      ['peddler_greet_02', 'Shh, shh. Come closer. Not too close. Heh.'],
      ['peddler_greet_03', 'Still alive! Good, good. The dead never buy anything.'],
      ['peddler_greet_04', 'Oh, you again. Or someone wearing your face. Doesn’t matter. Buying?'],
      ['peddler_shop_01', 'Look, look, but don’t lick.'],
      ['peddler_shop_02', 'Fresh from the floor below. Barely bloodied.'],
      ['peddler_idle_01', 'Buy something, buy something… the dark doesn’t pay. Heh.'],
      ['peddler_idle_02', 'Count the coins. Count the bones. Never the same number twice…'],
      ['peddler_bye_01', 'Go on, go on. Mind the stairs. They bite.'],
      ['peddler_bye_02', 'See you on the next floor. Or under it.'],
    ],
  };

  /* Questions answered on each page – shown as an FAQ and published as FAQPage structured data. */
  const FAQ = {
    home: [
      ['What is Ash & Hollow?', 'Ash & Hollow is a series of four souls-like pixel-art games set in one world: Ash & Hollow, a souls-like platformer; Ash & Hollow: The Deep, a souls-like dungeon crawler; Ash & Hollow: Survivors, a horde-survival game; and Ash & Hollow: Tower Defense, where the Survivors heroes hold the last bonfire as towers. All four are free to play in the browser.'],
      ['Which Ash & Hollow game should I play first?', 'Start with Ash & Hollow, the platformer: it introduces the world, the bonfires and the ten great souls. The Deep reuses that combat in randomly generated floors, Survivors turns the same monsters into a horde of thousands, and Tower Defense sends that horde down a road at the heroes you raise as towers.'],
      ['Where can I play the Ash & Hollow games?', 'All four run in any modern web browser on desktop and phone. On Android (Chrome) choose Add to Home screen, and on iPhone or iPad (Safari) choose Share and Add to Home Screen, to install a game like an app that starts fullscreen and works offline.'],
      ['Who are the great souls?', 'The ten bosses of Ash & Hollow: the Ashen Warden, the Bone Shepherd, the Molten Colossus, the Frost Matriarch, the Mire Mother, the Sandstone Sphinx, Varro the Undying Gladiator, the Sky Leviathan, Ayame the Weeping Bride and the Ashen King.'],
    ],
    hollow: [
      ['How many bosses are in Ash & Hollow?', 'Ten great souls, from the Ashen Warden in the Hollow to the Ashen King on the Ashen Throne. Each one changes at half its health, and the Sphinx, Varro, Ayame and the Ashen King have up to four phases.'],
      ['What happens to your souls when you die in Ash & Hollow?', 'Your souls stay where you fell. Reach that spot again and you take them back; die before you get there and they are lost for good.'],
      ['How do parries work in Ash & Hollow?', 'Tap the shield button to parry and hold it to block. Attacks that can be parried flash with a gold tell; a successful parry opens the enemy to a riposte. The Frost Matriarch, Varro, Ayame and the Ashen King all have parryable strings.'],
      ['How many areas does Ash & Hollow have?', 'This pre-release has 12 interconnected areas: the Hollow, Sunken Catacombs, the Ossuary, the Molten Depths, Frostbound Cloister, the Rotting Mire, the Buried Necropolis, the Khepri Wastes, the Sky Reaches, the Weeping Shrine, the Ash Road and the Ashen Throne.'],
    ],
    deep: [
      ['How is The Deep different from Ash & Hollow?', 'The Deep keeps the souls-like combat of Ash & Hollow but trades the hand-built world for floors generated from a seed every descent, rolled loot with rarities and affixes, shrines, elites and a guardian every third floor.'],
      ['What happens if you die in The Deep?', 'Everything you picked up on that descent is lost, and your souls stay at the depth where you fell until you reach it again. Bring your spoils home through the door after a guardian, or by crushing an Ember of Return, to keep them.'],
      ['What loot rarities are in The Deep?', 'Five: Common (no affixes), Fine (one), Rare (two), Relic (three strong affixes and its own name) and Cursed (two strong blessings and a curse). Depth decides how strong the affixes are.'],
      ['How big is the backpack in The Deep?', 'It starts with 12 slots. Hessa at the camp sells bigger packs of 16, 20, 24 and finally 28 slots. Worn gear is free; every other piece of gear takes a slot, and each kind of consumable takes one slot however many you stack.'],
    ],
    survivors: [
      ['How long is a run in Ash & Hollow: Survivors?', 'The Ashen King arrives at 15:00 and killing him wins the run. After that you can continue into the endless night, with twice the spawn rate and twice the damage.'],
      ['How many heroes and spells are in Survivors?', '12 heroes and 33 spells. The Ashen Knight and Ember Adept are free; the other ten are bought with gold. Each hero has a spellbook of eight spells and can only learn those.'],
      ['How many enemies can be on screen in Survivors?', 'About 5,000 by minute six on the Horde setting, around 15,000 on Apocalypse, and up to a hard cap of 50,000 in the endless night.'],
      ['What is prestige in Survivors?', 'A spell at level 8 can be prestiged: it drops back to level 1 but keeps a permanent ×1.5 damage multiplier, which stacks with every prestige.'],
      ['Does Survivors have achievements?', '39 of them, in six groups: The Night, Slaughter, Great Souls, Power, Omens and The Bonfire. Each one pays gold into the bank when it unlocks, and unlocks are never lost on a death – from Embers Remain for surviving 5 minutes to The Endless Pyre for 25,000,000 kills in total.'],
    ],
    td: [
      ['How does Ash & Hollow: Tower Defense work?', 'The dead walk a road towards the last bonfire in waves. Build the twelve Survivors heroes as towers beside the road; each casts its starting spell at whatever comes in range. Every kill pays gold, and so does every wave you hold.'],
      ['How many waves and bosses are there?', 'The waves never end. A great soul walks the road every 10th wave – the Hollow Warden at wave 10 up to the Ashen King at wave 60 – and after the King the six come round again, far stronger. Reaching the bonfire costs lives: 1 to 3 for the dead, 8 for a great soul, and all 20 for the King.'],
      ['How does merging towers work?', 'Pick a tower, press Merge and tap another tower of the same hero with the same number of stars. The two become one tower a star higher: ×1.8 damage, +10% attack speed and +5% range per star, keeping the better upgrades of both. A tower can reach four stars.'],
      ['How many maps does Tower Defense have?', 'Twelve roads, two in each of the six biomes from Survivors: the Open Plain, the Hollow Graveyard, the Ashen Wastes, the Rotting Mire, the Ember Fields and the Frozen Reach. Each road keeps its own best wave.'],
      ['What does calling a wave early do?', 'Between waves there is a 15 to 30 second countdown to build in. Calling the next wave early pays bonus gold for every second left on the clock, and the bonus grows with the wave number.'],
    ],
  };

  return { FAQ, VOICES, S, I, PLAY, BOSSES, ENEMIES, ZONES, ITEMS, BANDS, RARITY, BOONS, ELITES, EL, SPELLS, HEROES, RELICS, HORDE, SURV_BOSSES, BIOMES, EVENTS, MODES, TREE, TOWERS, ROADS, TD_BOSSES, TD_FOES };
})();

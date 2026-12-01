import { FLOOR_Y } from './worldGen';
import {
  EnemyArchetype,
  EnemyColosseumDuelState,
  EnemyState,
  ExpeditionBiomeId,
  ExpeditionCompanionState,
  ExpeditionMysteryLog,
  ExpeditionPuzzleState,
  ExpeditionRecruiterSpec,
  ExpeditionState,
  ExpeditionTrap,
  GuildRank,
  InteractableProp,
  InventoryItem,
  IsekaiNpc,
  Platform,
  PlayerState,
} from './types';

export const EXPEDITION_COMPANION_RESPAWN_SECONDS = 180; // 3 minutes

export const EXPEDITION_BIOME_ORDER: ExpeditionBiomeId[] = [
  'expedition_desert',
  'expedition_jungle',
  'expedition_citadel',
];

export interface ExpeditionBiomeMeta {
  id: ExpeditionBiomeId;
  name: string;
  subtitle: string;
  maxX: number;
  bossName: string;
  bossTitle: string;
  bossArchetype: EnemyArchetype;
  princessName: string;
  princessTitle: string;
  princessColor: string;
  puzzleTitle: string;
  puzzleHint: string;
  ambushXs: [number, number];
  switchXs: [number, number, number];
  mobPool: EnemyArchetype[];
}

export const EXPEDITION_BIOMES: Record<ExpeditionBiomeId, ExpeditionBiomeMeta> = {
  expedition_desert: {
    id: 'expedition_desert',
    name: 'Sun-Scorched Sandworm Wastes',
    subtitle: 'Biome 1 / 3 · Giant Sandworms & Buried Sun-Dial Ruins',
    maxX: 4200,
    bossName: 'Shai-Zul, Devourer of Caravans',
    bossTitle: 'Elder Dune Sandworm Sovereign',
    bossArchetype: 'giant_sandworm',
    princessName: 'Princess Calista',
    princessTitle: 'First Sun-Crown Heiress',
    princessColor: '#fbbf24',
    puzzleTitle: 'Tri-Sun Obelisk Alignment',
    puzzleHint: 'Activate all 3 Sun-Dial Obelisks along the dunes to unseal the Dune Wyrm Gorge.',
    ambushXs: [1420, 2640],
    switchXs: [960, 1920, 2860],
    mobPool: ['giant_sandworm', 'sandworm_larva', 'dune_stalker'],
  },
  expedition_jungle: {
    id: 'expedition_jungle',
    name: 'Verdant Canopy Ruins',
    subtitle: 'Biome 2 / 3 · Lush Green Jungle & Sunken Overgrown Temples',
    maxX: 4400,
    bossName: 'Verdant Titan Viridax',
    bossTitle: 'Ancient Temple Guardian',
    bossArchetype: 'jungle_ruin_golem',
    princessName: 'Princess Evelyn',
    princessTitle: 'Emerald Court Arch-Heiress',
    princessColor: '#34d399',
    puzzleTitle: 'Overgrown Sanctuary Totems',
    puzzleHint: 'Awaken all 3 Jade Vine Totems hidden among the lush ruins to open the inner temple.',
    ambushXs: [1520, 2760],
    switchXs: [1040, 2040, 2980],
    mobPool: ['jungle_vine_stalker', 'jungle_ruin_golem', 'jungle_shaman'],
  },
  expedition_citadel: {
    id: 'expedition_citadel',
    name: 'Shattered Eclipse Sanctum',
    subtitle: 'Biome 3 / 3 · Final Abyssal Ruins & Astral Vault',
    maxX: 4600,
    bossName: 'Malakor the Eclipse Sovereign',
    bossTitle: 'Grand Abductor of the Three Crowns',
    bossArchetype: 'eclipse_astral_knight',
    princessName: 'Princess Seraphine',
    princessTitle: 'Third Starlight Sovereign',
    princessColor: '#f472b6',
    puzzleTitle: 'Astral Prism Concordance',
    puzzleHint: 'Ignite all 3 Eclipse Prisms across the broken bridge to shatter Malakor’s barrier.',
    ambushXs: [1600, 2900],
    switchXs: [1080, 2120, 3140],
    mobPool: ['eclipse_warden', 'eclipse_astral_knight', 'jungle_shaman'],
  },
};

export const EXPEDITION_RECRUITERS: ExpeditionRecruiterSpec[] = [
  {
    id: 'recruiter_lyra',
    name: 'Lyra Flamecrest',
    title: 'Crimson Sun-Blade Huntress',
    gender: 'female',
    specialty: 'Blazing Combo Arts & Field Triage',
    armorColor: '#be123c',
    cloakColor: '#fbbf24',
    hairColor: '#f43f5e',
    weaponColor: '#fde047',
    introLines: [
      'Three royal princesses vanished beyond the Sandworm Wastes and the Lush Jungle Ruins!',
      'Walk with me across all three biomes—we crack ancient puzzles, survive traps, and bring every princess home.',
    ],
    skillNames: ['Solaris Crimson Fang', 'Campfire Heart-Mend', 'Ember Valkyrie Rush'],
    romanceLines: [
      'Sitting beside the crackling fire while stars spill across the desert... I feel safest watching your back.',
      'You know, half the reason I took this suicide march was so we wouldn’t part ways in Solaris Town.',
      'Promise me when we free the third princess, our next march has zero sandworms and one quiet lantern.',
    ],
    camaraderieLines: [
      'Blades sharp and rations steady. Stay close when the ground starts rumbling.',
    ],
  },
  {
    id: 'recruiter_seraphina',
    name: 'Seraphina Vane',
    title: 'Starlight Astral Ranger',
    gender: 'female',
    specialty: 'Ruin Deciphering & Starlight Volleys',
    armorColor: '#312e81',
    cloakColor: '#38bdf8',
    hairColor: '#e0f2fe',
    weaponColor: '#67e8f9',
    introLines: [
      'My astral charts picked up three distress seals—one buried under giant sandworms, two deeper in the jungle ruins!',
      'It will be a long, brutal expedition. Take my hand and let us unravel the mysteries together.',
    ],
    skillNames: ['Astral Comet Volley', 'Moonwell Restoration', 'Prism Blink Strike'],
    romanceLines: [
      'Every ruined glyph I read tonight seems dull compared to catching you smile in the firelight.',
      'I drew a tiny constellation around your cloak clasp while you kept watch—for luck.',
      'Whatever awaits in the third sanctum, I am already glad my path tangled with yours.',
    ],
    camaraderieLines: [
      'I charted every trap pressure plate ahead—step lightly.',
    ],
  },
  {
    id: 'recruiter_freya',
    name: 'Freya Silverwind',
    title: 'Emerald Warden',
    gender: 'female',
    specialty: 'Jungle Tracking & Gale Strikes',
    armorColor: '#065f46',
    cloakColor: '#6ee7b7',
    hairColor: '#fde047',
    weaponColor: '#34d399',
    introLines: [
      'The jungle canopy has swallowed three royal convoys whole, right past the Great Sandworm canyon.',
      'I need a fearless partner who won’t flinch at nightfall ambushes or ancient stone traps!',
    ],
    skillNames: ['Tempest Vine Cleave', 'Herbalist Bloom Heal', 'Silver Gale Blitz'],
    romanceLines: [
      'The fire warms the cold wind, though honestly your shoulder is doing half the work tonight.',
      'Never thought a lone ranger like me would look forward to sharing one blanket by a campfire.',
      'After the princesses are safe, come walk the quiet northern trails with me.',
    ],
    camaraderieLines: [
      'Keep ears peeled for dart slits in the moss walls.',
    ],
  },
  {
    id: 'recruiter_kael',
    name: 'Kael Ironstride',
    title: 'Bastion Vanguard Captain',
    gender: 'male',
    specialty: 'Heavy Aegis Cleave & Ambush Breaking',
    armorColor: '#334155',
    cloakColor: '#dc2626',
    hairColor: '#94a3b8',
    weaponColor: '#f8fafc',
    introLines: [
      'Listen up, blade-brother. Three princesses were dragged across the Dune Wastes and the Sunken Jungle Ruins!',
      'Join my Grand Expedition—finish all three biomes and the Guild Council will bump you straight to S-Rank!',
    ],
    skillNames: ['Ironbreaker Slam', 'Vanguard War-Cry', 'Shieldwall Charge'],
    romanceLines: [],
    camaraderieLines: [
      'Good fire, dry boots, and a comrade I trust with my blindside. Rest up before dawn!',
      'Between sandworms and dart traps, you fight harder than three guild squads combined.',
      'Tomorrow we break the final seal, rescue the crowns, and claim our S-Rank ale!',
    ],
  },
  {
    id: 'recruiter_dorian',
    name: 'Dorian Ashcroft',
    title: 'Relic Scholar & Battlemage',
    gender: 'male',
    specialty: 'Ancient Glyph Lore & Arcana Surge',
    armorColor: '#4c1d95',
    cloakColor: '#f59e0b',
    hairColor: '#cbd5e1',
    weaponColor: '#c084fc',
    introLines: [
      'My expedition maps confirm three princess cages locked behind Sun-Dial and Jungle Totem puzzles!',
      'We’ll face giant sandworms, traps, and long marches—plus a direct fast-track to S-Rank upon victory.',
    ],
    skillNames: ['Obsidian Nova', 'Arcane Field Stitch', 'Chrono Bolt'],
    romanceLines: [],
    camaraderieLines: [
      'I brewed bitter camp tea and etched ward circles around our sleeping mats. Solid teamwork today.',
      'Those glyphs tell of an older empire that fell before Solaris was founded—fascinating, isn’t it?',
      'One final push tomorrow, partner. Keep your weapon oiled.',
    ],
  },
  {
    id: 'recruiter_ronan',
    name: 'Ronan Gale',
    title: 'Nomad Spear-Dancer',
    gender: 'male',
    specialty: 'High-Speed Mobility & Trap Evasion',
    armorColor: '#7c2d12',
    cloakColor: '#fb923c',
    hairColor: '#1e293b',
    weaponColor: '#fdba74',
    introLines: [
      'Looking for someone reckless enough to cross the Giant Sandworm Flats and Lush Jungle Ruins with me!',
      'Rescuing all 3 princesses automatically crowns you an S-Rank Legend. What do you say?',
    ],
    skillNames: ['Cyclone Spear Flurry', 'Nomad Adrenaline', 'Mirage Vault Thrust'],
    romanceLines: [],
    camaraderieLines: [
      'Nothing beats toasted rations over dry wood after outrunning a dune worm! Best partner on the trail.',
      'We watch each other’s backs in the brush and split the Magic Stones fair and square.',
      'Dawn comes fast—get some shut-eye before we hit the next biome!',
    ],
  },
];

export function pickRandomExpeditionRecruiters(
  seed = Math.random(),
): [ExpeditionRecruiterSpec, ExpeditionRecruiterSpec] {
  const females = EXPEDITION_RECRUITERS.filter((r) => r.gender === 'female');
  const males = EXPEDITION_RECRUITERS.filter((r) => r.gender === 'male');
  const fIdx = Math.floor((seed * 997) % females.length);
  const mIdx = Math.floor((seed * 577) % males.length);
  return Math.floor(seed * 10) % 2 === 0
    ? [females[fIdx], males[mIdx]]
    : [males[mIdx], females[fIdx]];
}

export function buildExpeditionTownRecruiterProps(
  recruiters: [ExpeditionRecruiterSpec, ExpeditionRecruiterSpec],
): { props: InteractableProp[]; npcs: IsekaiNpc[] } {
  const spots = [312, 1280];
  const props: InteractableProp[] = [];
  const npcs: IsekaiNpc[] = [];
  recruiters.forEach((rec, i) => {
    const x = spots[i];
    props.push({
      id: `prop_exp_recruiter_${rec.id}`,
      x: x - 14,
      y: FLOOR_Y - 46,
      w: 36,
      h: 46,
      kind: 'expedition_recruiter',
      label: `${rec.name} · Grand Expedition (3 Princesses -> S-Rank) [F]`,
      speaker: `${rec.name} (${rec.title})`,
      dialogue: rec.introLines,
      activated: false,
      recruiterId: rec.id,
    });
    npcs.push({
      id: `npc_exp_recruiter_${rec.id}`,
      name: rec.name,
      role: 'expedition_recruiter',
      x,
      y: FLOOR_Y - 26,
      minX: x - 18,
      maxX: x + 18,
      speed: 10,
      facing: i === 0 ? 1 : -1,
      walkCycle: i * 0.7,
      coatColor: rec.cloakColor,
      hairColor: rec.hairColor,
      shirtColor: rec.armorColor,
      gender: rec.gender,
      recruiterDefId: rec.id,
      dialogue: rec.introLines,
    });
  });
  return { props, npcs };
}

export function createExpeditionTraps(biome: ExpeditionBiomeId): ExpeditionTrap[] {
  if (biome === 'expedition_desert') {
    return [
      { id: 't_d1', x: 640, y: FLOOR_Y - 12, w: 68, h: 14, kind: 'quicksand', damage: 14, cooldownTimer: 0, activePhase: 0 },
      { id: 't_d2', x: 1220, y: FLOOR_Y - 14, w: 46, h: 16, kind: 'sand_spikes', damage: 22, cooldownTimer: 0, activePhase: 0.4 },
      { id: 't_d3', x: 1760, y: FLOOR_Y - 12, w: 72, h: 14, kind: 'quicksand', damage: 16, cooldownTimer: 0, activePhase: 0.8 },
      { id: 't_d4', x: 2350, y: FLOOR_Y - 14, w: 48, h: 16, kind: 'sand_spikes', damage: 24, cooldownTimer: 0, activePhase: 1.2 },
      { id: 't_d5', x: 3060, y: FLOOR_Y - 12, w: 72, h: 14, kind: 'quicksand', damage: 18, cooldownTimer: 0, activePhase: 1.6 },
    ];
  }
  if (biome === 'expedition_jungle') {
    return [
      { id: 't_j1', x: 690, y: FLOOR_Y - 18, w: 46, h: 18, kind: 'vine_snare', damage: 18, cooldownTimer: 0, activePhase: 0 },
      { id: 't_j2', x: 1320, y: FLOOR_Y - 26, w: 38, h: 26, kind: 'poison_dart', damage: 24, cooldownTimer: 0, activePhase: 0.5 },
      { id: 't_j3', x: 1880, y: FLOOR_Y - 18, w: 50, h: 18, kind: 'vine_snare', damage: 20, cooldownTimer: 0, activePhase: 1.0 },
      { id: 't_j4', x: 2480, y: FLOOR_Y - 26, w: 40, h: 26, kind: 'poison_dart', damage: 26, cooldownTimer: 0, activePhase: 1.5 },
      { id: 't_j5', x: 3160, y: FLOOR_Y - 18, w: 52, h: 18, kind: 'vine_snare', damage: 22, cooldownTimer: 0, activePhase: 2.0 },
    ];
  }
  return [
    { id: 't_c1', x: 740, y: FLOOR_Y - 16, w: 42, h: 16, kind: 'void_mine', damage: 26, cooldownTimer: 0, activePhase: 0 },
    { id: 't_c2', x: 1380, y: FLOOR_Y - 16, w: 42, h: 16, kind: 'void_mine', damage: 28, cooldownTimer: 0, activePhase: 0.6 },
    { id: 't_c3', x: 1960, y: FLOOR_Y - 26, w: 44, h: 26, kind: 'poison_dart', damage: 28, cooldownTimer: 0, activePhase: 1.2 },
    { id: 't_c4', x: 2620, y: FLOOR_Y - 16, w: 46, h: 16, kind: 'void_mine', damage: 30, cooldownTimer: 0, activePhase: 1.8 },
    { id: 't_c5', x: 3260, y: FLOOR_Y - 16, w: 46, h: 16, kind: 'void_mine', damage: 32, cooldownTimer: 0, activePhase: 2.4 },
  ];
}

export function createExpeditionMysteries(biome: ExpeditionBiomeId): ExpeditionMysteryLog[] {
  if (biome === 'expedition_desert') {
    return [
      {
        id: 'mys_d1',
        x: 520,
        title: 'Shattered Caravan Banner',
        lore: 'Golden silk stained with corrosive worm-ichor points southeast toward buried sun ruins.',
        rewardMagicStones: 2,
        rewardGold: 110,
        discovered: false,
      },
      {
        id: 'mys_d2',
        x: 1580,
        title: 'Glassed Lightning Crater',
        lore: 'Fulgurite spires prove an ancient PG3D energy cannon fought the Mother Sandworm centuries ago.',
        rewardMagicStones: 3,
        rewardGold: 150,
        discovered: false,
      },
      {
        id: 'mys_d3',
        x: 2480,
        title: 'Princess Calista’s Lost Hairpin',
        lore: 'A sunlit ruby clasp buried beside huge worm-tunnel ridges—she is still alive ahead!',
        rewardMagicStones: 2,
        rewardGold: 140,
        discovered: false,
      },
    ];
  }
  if (biome === 'expedition_jungle') {
    return [
      {
        id: 'mys_j1',
        x: 560,
        title: 'Overgrown Moon-Dial Stele',
        lore: 'Mossy carvings reveal the temple golem awakens only for strangers bearing royal crests.',
        rewardMagicStones: 2,
        rewardGold: 150,
        discovered: false,
      },
      {
        id: 'mys_j2',
        x: 1660,
        title: 'Petrified Vine-Witch Journal',
        lore: 'Pages warn of canopy ambushes and hint at a hidden breach behind the 3rd emerald totem.',
        rewardMagicStones: 3,
        rewardGold: 180,
        discovered: false,
      },
      {
        id: 'mys_j3',
        x: 2660,
        title: 'Evelyn’s Torn Emerald Sash',
        lore: 'Fresh hoofprints and prism dust show Princess Evelyn was carried toward the central altar.',
        rewardMagicStones: 3,
        rewardGold: 190,
        discovered: false,
      },
    ];
  }
  return [
    {
      id: 'mys_c1',
      x: 620,
      title: 'Cracked Eclipse Astrolabe',
      lore: 'Every kidnapped princess’s crown crystal resonates with Malakor’s sky-bridge barrier.',
      rewardMagicStones: 3,
      rewardGold: 220,
      discovered: false,
    },
    {
      id: 'mys_c2',
      x: 1780,
      title: 'Fallen S-Rank Knight’s Slate',
      lore: 'An inscription advises: strike when Malakor flashes gold at each 12% vitality threshold!',
      rewardMagicStones: 3,
      rewardGold: 260,
      discovered: false,
    },
    {
      id: 'mys_c3',
      x: 2780,
      title: 'Seraphine’s Starlight Locket',
      lore: 'Still warm to the touch—the final princess cage awaits beyond the Eclipse Warden’s throne!',
      rewardMagicStones: 4,
      rewardGold: 300,
      discovered: false,
    },
  ];
}

export function createExpeditionPuzzle(biome: ExpeditionBiomeId): ExpeditionPuzzleState {
  const meta = EXPEDITION_BIOMES[biome];
  return {
    biome,
    title: meta.puzzleTitle,
    hint: meta.puzzleHint,
    requiredCount: 3,
    activatedIndices: [],
    solved: false,
  };
}

export function buildExpeditionPlatforms(biome: ExpeditionBiomeId): Platform[] {
  const meta = EXPEDITION_BIOMES[biome];
  return [
    { id: `exp_floor_${biome}`, x: 0, y: FLOOR_Y, w: meta.maxX + 80, h: 46, kind: 'floor' },
    { id: `exp_p1_${biome}`, x: 420, y: FLOOR_Y - 52, w: 130, h: 12, kind: 'bridge' },
    { id: `exp_p2_${biome}`, x: 920, y: FLOOR_Y - 64, w: 140, h: 12, kind: 'brick' },
    { id: `exp_p3_${biome}`, x: 1440, y: FLOOR_Y - 54, w: 140, h: 12, kind: 'bridge' },
    { id: `exp_p4_${biome}`, x: 1960, y: FLOOR_Y - 68, w: 150, h: 12, kind: 'brick' },
    { id: `exp_p5_${biome}`, x: 2500, y: FLOOR_Y - 54, w: 150, h: 12, kind: 'bridge' },
    { id: `exp_p6_${biome}`, x: 3020, y: FLOOR_Y - 64, w: 140, h: 12, kind: 'brick' },
    { id: `exp_p7_${biome}`, x: 3540, y: FLOOR_Y - 52, w: 160, h: 12, kind: 'bridge' },
  ];
}

export function buildExpeditionInteractables(state: ExpeditionState): InteractableProp[] {
  const meta = EXPEDITION_BIOMES[state.biome];
  const props: InteractableProp[] = [
    {
      id: `exp_retreat_${state.biome}`,
      x: 34,
      y: FLOOR_Y - 64,
      w: 36,
      h: 64,
      kind: 'dungeon_exit_rope',
      label: 'Retreat to Solaris Town [F]',
      speaker: 'Expedition Caravan Flare',
      dialogue: ['Signaling the Caravan Rider to return to Solaris Town...'],
      activated: false,
    },
  ];

  meta.switchXs.forEach((sx, idx) => {
    const done = state.puzzle.activatedIndices.includes(idx);
    props.push({
      id: `exp_switch_${state.biome}_${idx}`,
      x: sx,
      y: FLOOR_Y - 46,
      w: 28,
      h: 46,
      kind: 'expedition_puzzle_switch',
      label: done
        ? `Puzzle Rune ${idx + 1}/3 · Activated`
        : `Activate ${meta.puzzleTitle} Rune ${idx + 1}/3 [F]`,
      speaker: meta.puzzleTitle,
      dialogue: [done ? 'This ancient seal already resonates!' : 'Channeling power into the ancient biome rune!'],
      activated: done,
      puzzleIndex: idx,
    });
  });

  for (const m of state.mysteries) {
    props.push({
      id: m.id,
      x: m.x,
      y: FLOOR_Y - 38,
      w: 30,
      h: 38,
      kind: 'expedition_mystery_relic',
      label: m.discovered ? `${m.title} (Examined)` : `Inspect Mystery · ${m.title} [F]`,
      speaker: m.title,
      dialogue: [m.lore],
      activated: m.discovered,
      mysteryId: m.id,
    });
  }

  if (state.campfireDeployed) {
    props.push({
      id: `exp_campfire_${state.biome}`,
      x: state.campfireX,
      y: FLOOR_Y - 36,
      w: 44,
      h: 36,
      kind: 'expedition_campfire',
      label: `${state.companion.spec.name}'s Fire Camp · Sleep Until Dawn [F]`,
      speaker: 'Expedition Fire Camp',
      dialogue: ['Warm crackling logs flicker against the night wind...'],
      activated: false,
    });
  }

  const princessX = meta.maxX - 310;
  if (!state.princessRescuedInBiome) {
    props.push({
      id: `exp_princess_${state.biome}`,
      x: princessX,
      y: FLOOR_Y - 58,
      w: 46,
      h: 58,
      kind: 'expedition_princess_cage',
      label: state.biomeBossDefeated
        ? `Free ${meta.princessName} (${state.biomeIndex + 1}/3) [F]`
        : `${meta.princessName} Sealed · Defeat ${meta.bossName} First`,
      speaker: meta.princessName,
      dialogue: [
        state.biomeBossDefeated
          ? `Thank the stars! You broke through ${meta.bossName}!`
          : `Hurry—defeat ${meta.bossName} and shatter these chains!`,
      ],
      activated: false,
    });
  } else {
    props.push({
      id: `exp_advance_${state.biome}`,
      x: meta.maxX - 180,
      y: FLOOR_Y - 68,
      w: 46,
      h: 68,
      kind: 'expedition_next_biome_gate',
      label:
        state.biomeIndex < 2
          ? `March Onward -> ${EXPEDITION_BIOMES[EXPEDITION_BIOME_ORDER[state.biomeIndex + 1]].name} [F]`
          : 'Complete Grand Expedition · Return S-Rank Hero [F]',
      speaker: state.companion.spec.name,
      dialogue: ['Forward! The next horizon awaits us.'],
      activated: false,
    });
  }

  return props;
}

function makeExpeditionEnemy(
  id: string,
  arch: EnemyArchetype,
  name: string,
  x: number,
  maxHp: number,
  dmg: number,
  gold: number,
  isBoss = false,
): EnemyState {
  const isSandworm = arch === 'giant_sandworm';
  const isGolem = arch === 'jungle_ruin_golem' || arch === 'eclipse_astral_knight';
  const w = isBoss ? 56 : isSandworm ? 48 : isGolem ? 36 : 26;
  const h = isBoss ? 76 : isSandworm ? 58 : isGolem ? 44 : 32;
  return {
    id,
    archetype: arch,
    name,
    x,
    y: FLOOR_Y - h,
    vx: 0,
    vy: 0,
    w,
    h,
    hp: maxHp,
    maxHp,
    facing: -1,
    state: 'patrol',
    stateTimer: 0.45,
    patrolOriginX: x,
    hitFlash: 0,
    biome: 'forest',
    rewardGold: gold,
    koTimer: 0,
    attackDamage: dmg,
    isDungeonBoss: isBoss,
    lastSkillThresholdPct: isBoss ? 100 : undefined,
  };
}

const ARCH_NAMES: Partial<Record<EnemyArchetype, string>> = {
  giant_sandworm: 'Giant Dune Sandworm',
  sandworm_larva: 'Sandworm Larva',
  dune_stalker: 'Sun-Wraith Stalker',
  jungle_vine_stalker: 'Canopy Vine Stalker',
  jungle_ruin_golem: 'Overgrown Temple Golem',
  jungle_shaman: 'Jungle Hex Shaman',
  eclipse_warden: 'Eclipse Sentinel',
  eclipse_astral_knight: 'Astral Void Knight',
};

export function createExpeditionBiomeEnemies(
  biome: ExpeditionBiomeId,
  player: PlayerState,
): EnemyState[] {
  const meta = EXPEDITION_BIOMES[biome];
  const biomeTier = biome === 'expedition_desert' ? 1 : biome === 'expedition_jungle' ? 1.32 : 1.68;
  const statScale =
    (1 + Math.max(0, player.level - 1) * 0.14 + (player.stats.attack + player.stats.hp) * 0.045) *
    biomeTier;

  const xs = [460, 740, 1080, 1340, 1680, 1980, 2240, 2540, 2860, 3160];
  return xs.map((x, idx) => {
    const arch = meta.mobPool[idx % meta.mobPool.length];
    const isSandworm = arch === 'giant_sandworm';
    const isGolem = arch === 'jungle_ruin_golem' || arch === 'eclipse_astral_knight';
    const baseHp = isSandworm ? 155 : isGolem ? 140 : 95;
    const baseDmg = isSandworm ? 18 : isGolem ? 16 : 12;
    const maxHp = Math.round(baseHp * statScale);
    const dmg = Math.round(
      baseDmg *
        (0.9 + Math.max(0, player.level - 1) * 0.09 + player.stats.attack * 0.025) *
        biomeTier,
    );
    return makeExpeditionEnemy(
      `exp_mob_${biome}_${idx}`,
      arch,
      ARCH_NAMES[arch] ?? 'Expedition Fiend',
      x,
      maxHp,
      dmg,
      Math.round(35 * biomeTier),
      false,
    );
  });
}

export function createExpeditionAmbushWave(
  biome: ExpeditionBiomeId,
  ambushIndex: number,
  player: PlayerState,
): EnemyState[] {
  const meta = EXPEDITION_BIOMES[biome];
  const anchorX = meta.ambushXs[ambushIndex] ?? 1500;
  const biomeTier = biome === 'expedition_desert' ? 1.1 : biome === 'expedition_jungle' ? 1.4 : 1.78;
  const statScale =
    (1 + Math.max(0, player.level - 1) * 0.14 + (player.stats.attack + player.stats.hp) * 0.045) *
    biomeTier;

  return [-160, 140, 240].map((dx, i) => {
    const arch = meta.mobPool[(ambushIndex + i) % meta.mobPool.length];
    const maxHp = Math.round(115 * statScale);
    const dmg = Math.round(14 * statScale);
    const spawnX = Math.max(260, Math.min(meta.maxX - 420, anchorX + dx));
    return makeExpeditionEnemy(
      `exp_ambush_${biome}_${ambushIndex}_${i}`,
      arch,
      `Ambush ${ARCH_NAMES[arch] ?? 'Raider'}`,
      spawnX,
      maxHp,
      dmg,
      Math.round(45 * biomeTier),
      false,
    );
  });
}

export function createExpeditionBiomeBoss(
  biome: ExpeditionBiomeId,
  player: PlayerState,
): EnemyState {
  const meta = EXPEDITION_BIOMES[biome];
  const tier = biome === 'expedition_desert' ? 1 : biome === 'expedition_jungle' ? 1.35 : 1.75;
  const statScale =
    (1 + Math.max(0, player.level - 1) * 0.14 + (player.stats.attack + player.stats.hp) * 0.05) *
    tier;
  // 2x Boss HP scaling applied
  const maxHp = Math.round(480 * statScale * 2);
  const dmg = Math.round(24 * tier * (1 + player.stats.attack * 0.02));
  const x = meta.maxX - 540;
  return makeExpeditionEnemy(
    `exp_boss_${biome}`,
    meta.bossArchetype,
    meta.bossName,
    x,
    maxHp,
    dmg,
    Math.round(260 * tier),
    true,
  );
}

export function syncExpeditionCompanionStats(
  comp: ExpeditionCompanionState,
  player: PlayerState,
): void {
  const targetMaxHp = Math.max(160, Math.round(player.maxHp * 1.15));
  const ratio = comp.maxHp > 0 ? comp.hp / comp.maxHp : 1;
  comp.maxHp = targetMaxHp;
  if (!comp.dead) {
    comp.hp = Math.max(1, Math.min(targetMaxHp, Math.round(ratio * targetMaxHp)));
  }
  comp.matchedAtk = Math.max(22, Math.round(20 + player.level * 5 + player.stats.attack * 3.4));
}

export function createInitialExpeditionState(
  recruiter: ExpeditionRecruiterSpec,
  player: PlayerState,
): ExpeditionState {
  const firstBiome: ExpeditionBiomeId = 'expedition_desert';
  const companion: ExpeditionCompanionState = {
    spec: recruiter,
    x: 110,
    y: FLOOR_Y - 30,
    vx: 0,
    hp: Math.max(160, Math.round(player.maxHp * 1.15)),
    maxHp: Math.max(160, Math.round(player.maxHp * 1.15)),
    matchedAtk: Math.max(22, Math.round(20 + player.level * 5 + player.stats.attack * 3.4)),
    facing: 1,
    walkCycle: 0,
    hitFlash: 0,
    attackCooldown: 0,
    skillCooldown: 0,
    healCooldown: 0,
    slashBurstTimer: 0,
    dead: false,
    respawnTimer: 0,
    callout: `Let’s rescue all 3 Princesses together!`,
    calloutTimer: 3.5,
    lastSkillName: null,
    affinity: 0,
  };
  return {
    active: true,
    biomeIndex: 0,
    biome: firstBiome,
    companion,
    princessesRescued: 0,
    biomeBossSpawned: false,
    biomeBossDefeated: false,
    princessRescuedInBiome: false,
    puzzle: createExpeditionPuzzle(firstBiome),
    traps: createExpeditionTraps(firstBiome),
    mysteries: createExpeditionMysteries(firstBiome),
    ambushesTriggered: [],
    campfireDeployed: false,
    campfireX: 220,
    campRestCount: 0,
    romanceStage: 0,
    completed: false,
  };
}

export function stepCompanionRespawnAndNightCamp(
  state: ExpeditionState,
  player: PlayerState,
  isNightTime: boolean,
  dt: number,
): { revived: boolean; deployedCamp: boolean } {
  let revived = false;
  let deployedCamp = false;
  const comp = state.companion;

  if (comp.dead) {
    comp.respawnTimer = Math.max(0, comp.respawnTimer - dt);
    if (comp.respawnTimer <= 0) {
      comp.dead = false;
      comp.hp = comp.maxHp;
      comp.x = Math.max(120, player.x - player.facing * 50);
      comp.callout = `${comp.spec.name}: Back on my feet—sorry for the 3-minute delay!`;
      comp.calloutTimer = 4;
      revived = true;
    }
  }

  if (isNightTime && !comp.dead && !state.campfireDeployed && !state.biomeBossSpawned) {
    const meta = EXPEDITION_BIOMES[state.biome];
    state.campfireDeployed = true;
    state.campfireX = Math.max(140, Math.min(meta.maxX - 240, player.x + player.facing * 58));
    comp.callout = `${comp.spec.name} set up a crackling Fire Camp! Come rest until dawn.`;
    comp.calloutTimer = 4.2;
    deployedCamp = true;
  }

  return { revived, deployedCamp };
}

export function sleepAtExpeditionCampfire(
  state: ExpeditionState,
  player: PlayerState,
): {
  rested: boolean;
  romantic: boolean;
  dialogue: string[];
} {
  if (!state.campfireDeployed) {
    return {
      rested: false,
      romantic: false,
      dialogue: ['No campfire is lit right now.'],
    };
  }
  player.hp = player.maxHp;
  player.stamina = player.maxStamina;
  if (!state.companion.dead) {
    state.companion.hp = state.companion.maxHp;
  }
  state.campfireDeployed = false;
  state.campRestCount += 1;

  if (state.companion.spec.gender === 'female') {
    state.romanceStage += 1;
    state.companion.affinity += 25;
    const line =
      state.companion.spec.romanceLines[
        (state.romanceStage - 1) % state.companion.spec.romanceLines.length
      ];
    state.companion.callout = line;
    state.companion.calloutTimer = 5;
    return {
      rested: true,
      romantic: true,
      dialogue: [
        `You and ${state.companion.spec.name} share quiet warmth beside the fire under the night stars.`,
        `${state.companion.spec.name} blushes softly: "${line}"`,
        'Full HP & Stamina restored! Dawn breaks cleanly overhead.',
      ],
    };
  }

  const comradeLine =
    state.companion.spec.camaraderieLines[
      (state.campRestCount - 1) % state.companion.spec.camaraderieLines.length
    ];
  state.companion.callout = comradeLine;
  state.companion.calloutTimer = 4.5;
  return {
    rested: true,
    romantic: false,
    dialogue: [
      `You and ${state.companion.spec.name} take guard shifts beside the campfire until sunrise.`,
      `${state.companion.spec.name}: "${comradeLine}"`,
      'Full HP & Stamina restored! Ready to march at dawn.',
    ],
  };
}

export function finishExpeditionSuccess(
  guildRank: GuildRank,
  inventory: InventoryItem[],
  player: PlayerState,
): {
  nextRank: GuildRank;
  promotedToS: boolean;
  rewardGold: number;
  rewardMagicStones: number;
} {
  const promotedToS = guildRank !== 'S';
  const nextRank: GuildRank = 'S';
  const rewardGold = 1800;
  const rewardMagicStones = 10;

  player.gold += rewardGold;
  player.magicStones = (player.magicStones ?? 0) + rewardMagicStones;
  player.statPoints += 6;
  player.customization.crownEquipped = true;

  const badgeId = 'rank_badge_s';
  const existing = inventory.find((it) => it.id === badgeId);
  if (existing) {
    existing.count = Math.max(1, existing.count);
  } else {
    inventory.push({
      id: badgeId,
      name: 'S-Rank Sovereign Guild Seal',
      category: 'key',
      description: 'Awarded automatically upon rescuing all 3 Princesses of the Grand Expedition.',
      sarcasticQuote: 'You walked through giant sandworms and jungle traps—you earned the shiny S.',
      count: 1,
      color: '#fbbf24',
    });
  }

  return {
    nextRank,
    promotedToS,
    rewardGold,
    rewardMagicStones,
  };
}

// ---------- ENEMY COUNTRY COLOSSEUM (C-Rank Mission & 12 Exclusive PG3D Special Guns) ----------

export const ENEMY_COLOSSEUM_INSULTS: string[] = [
  '“Look at this ragged Solaris rat waddling into our Iron Colosseum! Go home!”',
  '“Outsider filth! General Varkas will slice your cheap sword in half!”',
  '“Boo!! Why did we even let a Solaris C-Rank step onto Valdris soil?!”',
  '“Spend your shiny Magic Stones if you dare—you won’t survive five seconds in the pit!”',
  '“Pathetic kingdom lapdog! Get booed out of the Colosseum!”',
  '“Look at their boots—did you crawl here from a goblin hole, weakling?!”',
];

export function createEnemyColosseumHostiles(): IsekaiNpc[] {
  const spots = [
    { x: 210, name: 'Jeering Townsman Gorn', hair: '#475569', coat: '#7f1d1d' },
    { x: 350, name: 'Spiteful Noble Lyssa', hair: '#f43f5e', coat: '#881337' },
    { x: 650, name: 'Colosseum Heckler Brik', hair: '#f59e0b', coat: '#450a0a' },
    { x: 840, name: 'Valdris Halberdier', hair: '#94a3b8', coat: '#991b1b' },
    { x: 990, name: 'Scornful Merchant Vex', hair: '#e2e8f0', coat: '#581c87' },
  ];
  return spots.map((s, idx) => ({
    id: `hostile_cit_${idx}`,
    name: s.name,
    role: 'hostile_citizen',
    x: s.x,
    y: FLOOR_Y - 26,
    minX: s.x - 24,
    maxX: s.x + 24,
    speed: 14,
    facing: -1,
    walkCycle: idx * 0.6,
    coatColor: s.coat,
    hairColor: s.hair,
    shirtColor: '#1e293b',
    hostileInsult: ENEMY_COLOSSEUM_INSULTS[idx % ENEMY_COLOSSEUM_INSULTS.length],
    dialogue: [
      ENEMY_COLOSSEUM_INSULTS[idx % ENEMY_COLOSSEUM_INSULTS.length],
      'Everyone in Valdris despises Solaris adventurers. Step into the East Pit and get humiliated!',
    ],
  }));
}

export function createEnemyColosseumDuel(player: PlayerState): EnemyColosseumDuelState {
  // 2x Boss HP + stat-matched challenge for C-Rank+
  const maxHp = Math.round((560 + player.level * 52 + player.stats.attack * 20) * 2);
  const atk = Math.max(24, Math.round(22 + player.level * 4 + player.stats.attack * 2.2));
  return {
    active: true,
    duelStarted: false,
    bossName: 'General Varkas',
    bossTitle: 'Valdris Ironblade Sovereign',
    hp: maxHp,
    maxHp,
    attackDamage: atk,
    x: 1920,
    y: FLOOR_Y - 54,
    vx: 0,
    vy: 0,
    w: 36,
    h: 54,
    facing: -1,
    state: 'idle',
    stateTimer: 0.4,
    attackCooldown: 0.5,
    skillCooldown: 2.2,
    parryTimer: 0,
    dashTimer: 0,
    hitFlash: 0,
    walkCycle: 0,
    activeSkillBanner: null,
    activeSkillTimer: 0,
    lastSkillThresholdPct: 100,
    defeated: false,
  };
}

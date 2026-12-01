import {
  GUNS,
  INITIAL_INVENTORY,
  ORB_DROP_CHANCE,
  ORB_IDS,
  SKILLS,
  TOTAL_HIDDEN_PASSAGES,
  WEAPONS,
} from './data';
import type {
  ActiveBoss,
  EnemyState,
  GunId,
  InventoryItem,
  OrbId,
  Platform,
  PlayerState,
  RealmMode,
  SkillId,
  StandId,
  StatKey,
  WarriorCustomization,
  WeaponId,
  WeaponMode,
  WeaponSpecialEffect,
} from './types';

export const GRAVITY = 620;
export const MOVE_SPEED = 148;
export const JUMP_VELOCITY = -325;
export const COYOTE_TIME = 0.13;
export const JUMP_BUFFER_TIME = 0.14;
export const BASE_LIFESTEAL_RATIO = 0.05;

export function calculateLifestealHeal(
  damage: number,
  weaponSpecial: WeaponSpecialEffect = 'none',
  extraRatio = 0,
): number {
  if (damage <= 0) return 0;
  const ratio = BASE_LIFESTEAL_RATIO + (weaponSpecial === 'lifesteal' ? 0.15 : 0) + extraRatio;
  return Math.max(1, Math.round(damage * ratio));
}

export const DEFAULT_WARRIOR_CUSTOMIZATION: WarriorCustomization = {
  cloakColor: '#be123c',
  armorColor: '#cbd5e1',
  visorColor: '#38bdf8',
  plumeColor: '#fbbf24',
};

export function createInitialPlayer(): PlayerState {
  return {
    x: 68,
    y: 186,
    vx: 0,
    vy: 0,
    w: 16,
    h: 26,
    facing: 1,
    onGround: false,
    coyoteTimer: 0,
    jumpBufferTimer: 0,
    hp: 115,
    maxHp: 115,
    stamina: 100,
    maxStamina: 100,
    gold: 25,
    equippedWeapon: 'claymore',
    unlockedWeapons: ['claymore', 'rapier'],
    skillSlots: ['blade_dash', 'candlefire_wave', 'stand_rush'],
    skillCooldowns: [0, 0, 0],
    dashCooldown: 0,
    attackPhase: 'none',
    attackTimer: 0,
    comboStep: 0,
    comboSubStep: 0,
    comboSubTimer: 0,
    comboWindowTimer: 0,
    isSpinDashAttack: false,
    spinDashTimer: 0,
    damageBoostMultiplier: 1,
    damageBoostTimer: 0,
    invulnTimer: 0,
    parryTimer: 0,
    chronoFreezeTimer: 0,
    hitFlash: 0,
    squashX: 1,
    squashY: 1,
    walkCycle: 0,
    idleTimer: 0,
    bossesDefeated: 0,
    monstersSlain: 0,
    secretsFound: 0,
    level: 1,
    statPoints: 0,
    stats: {
      skillDmg: 0,
      attack: 0,
      hp: 0,
      speed: 0,
    },
    customization: { ...DEFAULT_WARRIOR_CUSTOMIZATION },
    highestCheckpointX: 68,
    highestCheckpointIndex: 0,
    starStones: 0,
    equippedStand: 'star_platinum',
    unlockedStands: ['star_platinum'],
    dinoFormTimer: 0,
    whiteAuraTimer: 0,
    whiteAuraCooldown: 0,
    standGuardTimer: 0,
    standGuardCooldown: 0,
    weaponComboCooldown: 0,
    weaponComboActiveTimer: 0,
    weaponMode: 'sword',
    equippedGun: null,
    unlockedGuns: [],
    magicStones: 0,
    gunFireCooldown: 0,
    gunComboCooldown: 0,
    gunComboActiveTimer: 0,
    gunDashRayCooldown: 0,
    gunSpeedBoostTimer: 0,
    auraSkillBonus: 0,
  };
}

export function createInitialInventory(): InventoryItem[] {
  return INITIAL_INVENTORY.map((item) => ({ ...item }));
}

export function rectsOverlap(
  ax: number,
  ay: number,
  aw: number,
  ah: number,
  bx: number,
  by: number,
  bw: number,
  bh: number,
): boolean {
  return ax < bx + bw && ax + aw > bx && ay < by + bh && ay + ah > by;
}

export function stepPlayerPhysics(
  player: PlayerState,
  input: { left: boolean; right: boolean; jumpJustPressed: boolean; jumpHeld: boolean },
  platforms: Platform[],
  dt: number,
  minX = -616,
): { jumped: boolean; landed: boolean } {
  let jumped = false;
  let landed = false;

  const moveDir = (input.right ? 1 : 0) - (input.left ? 1 : 0);
  if (moveDir !== 0 && player.attackPhase === 'none') {
    player.facing = moveDir > 0 ? 1 : -1;
  }

  // Smooth horizontal acceleration & momentum preservation for long dashes
  const hotSpringSpeedMult = (player.hotSpringTimer ?? 0) > 0 ? 1.18 : 1;
  const whiteAuraSpeedMult = (player.whiteAuraTimer ?? 0) > 0 ? WHITE_AURA_SPEED_MULTIPLIER : 1;
  const gunSpeedMult = (player.gunSpeedBoostTimer ?? 0) > 0 ? GUN_SPEED_BOOST_MULTIPLIER : 1;
  const moveSpeed =
    (MOVE_SPEED + player.stats.speed * 6) *
    hotSpringSpeedMult *
    whiteAuraSpeedMult *
    gunSpeedMult;
  const targetVx = moveDir * moveSpeed;
  const isDashing =
    Math.abs(player.vx) > moveSpeed + 20 &&
    (moveDir === 0 || Math.sign(player.vx) === moveDir);
  const accel = isDashing ? 2.4 : player.onGround ? 14 : 9;
  player.vx += (targetVx - player.vx) * Math.min(1, accel * dt);
  if (Math.abs(player.vx) < 2 && moveDir === 0) {
    player.vx = 0;
  }

  // Coyote time & jump buffer
  if (player.onGround) {
    player.coyoteTimer = COYOTE_TIME;
  } else {
    player.coyoteTimer = Math.max(0, player.coyoteTimer - dt);
  }

  if (input.jumpJustPressed) {
    player.jumpBufferTimer = JUMP_BUFFER_TIME;
  } else {
    player.jumpBufferTimer = Math.max(0, player.jumpBufferTimer - dt);
  }

  if (player.jumpBufferTimer > 0 && player.coyoteTimer > 0) {
    player.vy = JUMP_VELOCITY;
    player.onGround = false;
    player.coyoteTimer = 0;
    player.jumpBufferTimer = 0;
    player.squashX = 0.84;
    player.squashY = 1.18;
    jumped = true;
  }

  // Variable jump height cut
  if (!input.jumpHeld && player.vy < -65) {
    player.vy *= 0.55;
  }

  // Gravity
  player.vy = Math.min(460, player.vy + GRAVITY * dt);

  // Move X (allows entering the dark hidden passage backwards past x=0!)
  player.x += player.vx * dt;
  if (player.x < minX) {
    player.x = minX;
    player.vx = 0;
  }

  // Move Y & resolve platforms (top-surface one-way ledges + solid floors)
  const prevBottom = player.y + player.h;
  const wasOnGround = player.onGround;
  player.y += player.vy * dt;
  player.onGround = false;

  for (const plat of platforms) {
    if (player.x + player.w <= plat.x || player.x >= plat.x + plat.w) continue;

    if (plat.kind === 'floor') {
      if (player.vy >= 0 && prevBottom <= plat.y + 8 && player.y + player.h >= plat.y) {
        player.y = plat.y - player.h;
        player.vy = 0;
        player.onGround = true;
      }
    } else {
      // One-way brick / carpet ledge
      if (player.vy >= 0 && prevBottom <= plat.y + 6 && player.y + player.h >= plat.y) {
        player.y = plat.y - player.h;
        player.vy = 0;
        player.onGround = true;
      }
    }
  }

  if (!wasOnGround && player.onGround) {
    player.squashX = 1.2;
    player.squashY = 0.8;
    landed = true;
  }

  // Exponentially damp squash-and-stretch back to 1
  const damp = Math.min(1, 14 * dt);
  player.squashX += (1 - player.squashX) * damp;
  player.squashY += (1 - player.squashY) * damp;

  // Walk cycle synced to distance traveled
  if (player.onGround && Math.abs(player.vx) > 8) {
    player.walkCycle += Math.abs(player.vx) * dt * 0.14;
    player.idleTimer = 0;
  } else {
    player.idleTimer += dt;
  }

  // Timers
  player.invulnTimer = Math.max(0, player.invulnTimer - dt);
  player.parryTimer = Math.max(0, player.parryTimer - dt);
  player.chronoFreezeTimer = Math.max(0, player.chronoFreezeTimer - dt);
  player.hitFlash = Math.max(0, player.hitFlash - dt);
  player.comboWindowTimer = Math.max(0, player.comboWindowTimer - dt);
  if (player.comboWindowTimer === 0 && player.attackPhase === 'none') {
    player.comboStep = 0;
    player.comboSubStep = 0;
  }
  if (player.spinDashTimer > 0) {
    player.spinDashTimer = Math.max(0, player.spinDashTimer - dt);
    if (player.spinDashTimer === 0) {
      player.isSpinDashAttack = false;
    }
  }
  if (player.damageBoostTimer > 0) {
    player.damageBoostTimer = Math.max(0, player.damageBoostTimer - dt);
    if (player.damageBoostTimer === 0) {
      player.damageBoostMultiplier = 1;
    }
  }
  if ((player.hotSpringTimer ?? 0) > 0) {
    player.hotSpringTimer = Math.max(0, (player.hotSpringTimer ?? 0) - dt);
    player.hp = Math.min(player.maxHp, player.hp + 4 * dt);
  }
  if ((player.dinoFormTimer ?? 0) > 0) {
    player.dinoFormTimer = Math.max(0, (player.dinoFormTimer ?? 0) - dt);
  }
  if ((player.whiteAuraTimer ?? 0) > 0) {
    player.whiteAuraTimer = Math.max(0, (player.whiteAuraTimer ?? 0) - dt);
  }
  if ((player.whiteAuraCooldown ?? 0) > 0) {
    player.whiteAuraCooldown = Math.max(0, (player.whiteAuraCooldown ?? 0) - dt);
  }
  if ((player.standGuardTimer ?? 0) > 0) {
    player.standGuardTimer = Math.max(0, (player.standGuardTimer ?? 0) - dt);
  }
  if ((player.standGuardCooldown ?? 0) > 0) {
    player.standGuardCooldown = Math.max(0, (player.standGuardCooldown ?? 0) - dt);
  }
  if ((player.weaponComboCooldown ?? 0) > 0) {
    player.weaponComboCooldown = Math.max(0, (player.weaponComboCooldown ?? 0) - dt);
  }
  if ((player.weaponComboActiveTimer ?? 0) > 0) {
    player.weaponComboActiveTimer = Math.max(0, (player.weaponComboActiveTimer ?? 0) - dt);
  }
  if ((player.gunFireCooldown ?? 0) > 0) {
    player.gunFireCooldown = Math.max(0, (player.gunFireCooldown ?? 0) - dt);
  }
  if ((player.gunComboCooldown ?? 0) > 0) {
    player.gunComboCooldown = Math.max(0, (player.gunComboCooldown ?? 0) - dt);
  }
  if ((player.gunComboActiveTimer ?? 0) > 0) {
    player.gunComboActiveTimer = Math.max(0, (player.gunComboActiveTimer ?? 0) - dt);
  }
  if ((player.gunDashRayCooldown ?? 0) > 0) {
    player.gunDashRayCooldown = Math.max(0, (player.gunDashRayCooldown ?? 0) - dt);
  }
  if ((player.gunSpeedBoostTimer ?? 0) > 0) {
    player.gunSpeedBoostTimer = Math.max(0, (player.gunSpeedBoostTimer ?? 0) - dt);
  }

  for (let i = 0; i < 3; i++) {
    player.skillCooldowns[i] = Math.max(0, player.skillCooldowns[i] - dt);
  }
  player.dashCooldown = Math.max(0, player.dashCooldown - dt);
  const staminaRegen = 20 + player.stats.speed * 1.6;
  player.stamina = Math.min(player.maxStamina, player.stamina + staminaRegen * dt);

  return { jumped, landed };
}

export const DASH_COOLDOWN_SECONDS = 1.0;
export const DASH_STAMINA_COST = 10;
export const WHITE_AURA_DURATION = 1.5;
export const WHITE_AURA_SPEED_MULTIPLIER = 1.3;
export const WHITE_AURA_COOLDOWN = 2.5;
export const WHITE_AURA_SKILL_BONUS_SECONDS = 0.7;
export const STAND_GUARD_DURATION = 1.5;
export const STAND_GUARD_COOLDOWN = 7.0;
export const WEAPON_QUICK_COMBO_COOLDOWN = 1.8;
export const GUN_QUICK_COMBO_COOLDOWN = 3.0;
export const GUN_DASH_RAY_COOLDOWN = 3.0;
export const GUN_SPEED_BOOST_DURATION = 1.5;
export const GUN_SPEED_BOOST_MULTIPLIER = 1.4;

const RARITY_COMBO_BASE: Record<string, number> = {
  Common: 2.35,
  Uncommon: 2.75,
  Rare: 3.15,
  Epic: 3.65,
  Legendary: 4.25,
  Mythic: 4.85,
};

export function getWeaponComboPower(weaponId: WeaponId): {
  multiplier: number;
  rarityBonus: number;
  priceBonus: number;
  scaleFactor: number;
} {
  const w = WEAPONS[weaponId];
  const rarityBonus = RARITY_COMBO_BASE[w.rarity] ?? 2.35;
  const priceBonus = Number(((w.shopPrice ?? 0) / 1800).toFixed(3));
  const multiplier = Number((rarityBonus + priceBonus).toFixed(2));
  const scaleFactor = Number(
    (
      1.35 +
      (w.rarity === 'Mythic'
        ? 0.65
        : w.rarity === 'Legendary'
          ? 0.52
          : w.rarity === 'Epic'
            ? 0.38
            : w.rarity === 'Rare'
              ? 0.25
              : w.rarity === 'Uncommon'
                ? 0.14
                : 0) +
      Math.min(0.25, (w.shopPrice ?? 0) / 7000)
    ).toFixed(2),
  );
  return { multiplier, rarityBonus, priceBonus, scaleFactor };
}

export function triggerWeaponQuickCombo(player: PlayerState): {
  ok: boolean;
  weaponId: WeaponId;
  multiplier: number;
  finisherName: string;
} {
  const weapon = WEAPONS[player.equippedWeapon];
  const power = getWeaponComboPower(player.equippedWeapon);
  if ((player.weaponComboCooldown ?? 0) > 0) {
    return {
      ok: false,
      weaponId: player.equippedWeapon,
      multiplier: power.multiplier,
      finisherName: weapon.comboFinisherName,
    };
  }
  player.weaponComboCooldown = WEAPON_QUICK_COMBO_COOLDOWN;
  player.weaponComboActiveTimer = 0.36;
  player.isSpinDashAttack = false;
  player.spinDashTimer = 0;
  player.attackPhase = 'active';
  player.attackTimer = 0.34;
  player.comboStep = 3;
  player.comboSubStep = 0;
  player.comboSubTimer = 0.085;
  player.comboWindowTimer = 0.9;
  player.invulnTimer = Math.max(player.invulnTimer, 0.25);
  player.vx = player.facing * (240 + player.stats.speed * 5);
  player.squashX = 1.28;
  player.squashY = 0.8;
  return {
    ok: true,
    weaponId: player.equippedWeapon,
    multiplier: power.multiplier,
    finisherName: weapon.comboFinisherName,
  };
}

export function triggerPlayerDash(player: PlayerState): boolean {
  if (player.dashCooldown > 0 || player.stamina < DASH_STAMINA_COST) return false;
  player.stamina -= DASH_STAMINA_COST;
  player.dashCooldown = DASH_COOLDOWN_SECONDS;
  player.invulnTimer = Math.max(player.invulnTimer, 0.28);
  player.vx = player.facing * (430 + player.stats.speed * 8);
  player.vy = Math.min(player.vy, 0);
  player.squashX = 1.25;
  player.squashY = 0.8;
  return true;
}

export function activateWhiteAuraDash(player: PlayerState): boolean {
  if ((player.whiteAuraCooldown ?? 0) > 0 || (player.whiteAuraTimer ?? 0) > 0) {
    return false;
  }
  const duration = Number(
    (WHITE_AURA_DURATION + (player.auraSkillBonus ?? 0)).toFixed(2),
  );
  player.whiteAuraTimer = duration;
  player.whiteAuraCooldown = WHITE_AURA_COOLDOWN;
  player.invulnTimer = Math.max(player.invulnTimer, duration);
  player.vx = player.facing * Math.max(Math.abs(player.vx), 280);
  player.squashX = 1.22;
  player.squashY = 0.84;
  return true;
}

export function isGunAllowedInRealm(realm: RealmMode): boolean {
  return realm !== 'citadel' && realm !== 'goblin_dungeon' && realm !== 'demon_realm';
}

export function switchPlayerWeaponMode(
  player: PlayerState,
  targetMode: WeaponMode,
  realm: RealmMode,
): { ok: boolean; mode: WeaponMode; message: string } {
  if (targetMode === 'sword') {
    player.weaponMode = 'sword';
    return { ok: true, mode: 'sword', message: 'Switched to Sword combat mode.' };
  }
  if (!isGunAllowedInRealm(realm)) {
    player.weaponMode = 'sword';
    return {
      ok: false,
      mode: 'sword',
      message: 'Guns cannot be used inside Dungeons! (Allowed in Raids & Open Realms)',
    };
  }
  const unlocked = player.unlockedGuns ?? [];
  if (!player.equippedGun && unlocked.length > 0) {
    player.equippedGun = unlocked[0];
  }
  if (!player.equippedGun || !unlocked.includes(player.equippedGun)) {
    player.weaponMode = 'sword';
    return {
      ok: false,
      mode: 'sword',
      message: 'Buy a PG3D Gun with Magic Stones at the Raider Guild first!',
    };
  }
  player.weaponMode = 'gun';
  return {
    ok: true,
    mode: 'gun',
    message: `Equipped Gun: ${GUNS[player.equippedGun].name}!`,
  };
}

export function buyOrEquipGun(
  player: PlayerState,
  gunId: GunId,
  realm: RealmMode,
): { ok: boolean; purchased: boolean; message: string } {
  const def = GUNS[gunId];
  const unlocked = [...(player.unlockedGuns ?? [])];
  if (unlocked.includes(gunId)) {
    player.unlockedGuns = unlocked;
    player.equippedGun = gunId;
    if (isGunAllowedInRealm(realm)) {
      player.weaponMode = 'gun';
    }
    return {
      ok: true,
      purchased: false,
      message: `Equipped ${def.name}!`,
    };
  }
  if (def.shopScope === 'enemy_country' && realm !== 'enemy_colosseum') {
    return {
      ok: false,
      purchased: false,
      message: `${def.name} is an Enemy Country Special gun — it can ONLY be bought inside the Enemy Country Colosseum!`,
    };
  }
  const stones = player.magicStones ?? 0;
  if (stones < def.magicStoneCost) {
    return {
      ok: false,
      purchased: false,
      message: `Need ${def.magicStoneCost} Magic Stones for ${def.name} (have ${stones}). Earn stones on Expeditions & Enemy Colosseum!`,
    };
  }
  player.magicStones = stones - def.magicStoneCost;
  unlocked.push(gunId);
  player.unlockedGuns = unlocked;
  player.equippedGun = gunId;
  if (isGunAllowedInRealm(realm)) {
    player.weaponMode = 'gun';
  }
  return {
    ok: true,
    purchased: true,
    message: `Unlocked & Equipped ${def.name}! (-${def.magicStoneCost} Magic Stones)`,
  };
}

export function calculateGunShotDamage(
  player: PlayerState,
  gunId: GunId,
  multiplier = 1,
): number {
  const gun = GUNS[gunId];
  const attackBonus = player.stats.attack * 1.6;
  const attackMult = 1 + player.stats.attack * 0.025;
  const bossScaling = 1 + player.bossesDefeated * 0.035;
  const potionMult = player.damageBoostTimer > 0 ? Math.max(1, player.damageBoostMultiplier) : 1;
  return Math.max(
    6,
    Math.round((gun.damage + attackBonus) * attackMult * bossScaling * potionMult * multiplier),
  );
}

export function triggerGunQuickCombo(
  player: PlayerState,
): { ok: boolean; gunId: GunId | null; comboName: string } {
  const gunId = player.equippedGun ?? null;
  if (!gunId) return { ok: false, gunId: null, comboName: '' };
  const gun = GUNS[gunId];
  if ((player.gunComboCooldown ?? 0) > 0) {
    return { ok: false, gunId, comboName: gun.aoeComboName };
  }
  player.gunComboCooldown = GUN_QUICK_COMBO_COOLDOWN;
  player.gunComboActiveTimer = 0.42;
  player.squashX = 1.24;
  player.squashY = 0.82;
  return { ok: true, gunId, comboName: gun.aoeComboName };
}

export function triggerGunDashRay(
  player: PlayerState,
): { ok: boolean; gunId: GunId | null; rayName: string } {
  const gunId = player.equippedGun ?? null;
  if (!gunId) return { ok: false, gunId: null, rayName: '' };
  const gun = GUNS[gunId];
  if ((player.gunDashRayCooldown ?? 0) > 0) {
    return { ok: false, gunId, rayName: gun.rayName };
  }
  player.gunDashRayCooldown = GUN_DASH_RAY_COOLDOWN;
  player.gunSpeedBoostTimer = GUN_SPEED_BOOST_DURATION;
  player.invulnTimer = Math.max(player.invulnTimer, 0.25);
  player.vx = player.facing * (340 + player.stats.speed * 7);
  player.squashX = 1.28;
  player.squashY = 0.8;
  return { ok: true, gunId, rayName: gun.rayName };
}

export function activateStandGuard(player: PlayerState): boolean {
  if ((player.standGuardCooldown ?? 0) > 0 || (player.standGuardTimer ?? 0) > 0) {
    return false;
  }
  player.standGuardTimer = STAND_GUARD_DURATION;
  player.standGuardCooldown = STAND_GUARD_COOLDOWN;
  player.parryTimer = Math.max(player.parryTimer, 0.25);
  return true;
}

/**
 * Triggered when Slash + Dash are pressed rapidly together:
 * propels the warrior forward in a bursting spinning poke with swirling wind vortexes.
 */
export function triggerSpinPokeDash(player: PlayerState): boolean {
  if (player.dashCooldown > 0 && !player.isSpinDashAttack && player.stamina < DASH_STAMINA_COST) {
    return false;
  }
  player.stamina = Math.max(0, player.stamina - DASH_STAMINA_COST);
  player.dashCooldown = DASH_COOLDOWN_SECONDS;
  player.isSpinDashAttack = true;
  player.spinDashTimer = 0.34;
  player.attackPhase = 'active';
  player.attackTimer = 0.32;
  player.comboStep = 2;
  player.comboSubStep = 0;
  player.comboSubTimer = 0.08;
  player.comboWindowTimer = 0.85;
  player.invulnTimer = Math.max(player.invulnTimer, 0.34);
  player.vx = player.facing * (470 + player.stats.speed * 9);
  player.vy = Math.min(player.vy, -24);
  player.squashX = 1.34;
  player.squashY = 0.76;
  return true;
}

export function getMonsterLevelMultiplier(level: number): number {
  return Number((1 + Math.max(0, level - 1) * 0.4).toFixed(2));
}

export const BOSS_STREAK_FOR_COOLDOWN = 5;
export const BOSS_COOLDOWN_DURATION = 60;

export function recordBossFightProgress(currentStreak: number): {
  nextStreak: number;
  cooldownSeconds: number;
  triggeredCooldown: boolean;
} {
  const next = currentStreak + 1;
  if (next >= BOSS_STREAK_FOR_COOLDOWN) {
    return {
      nextStreak: 0,
      cooldownSeconds: BOSS_COOLDOWN_DURATION,
      triggeredCooldown: true,
    };
  }
  return {
    nextStreak: next,
    cooldownSeconds: 0,
    triggeredCooldown: false,
  };
}

export function startWeaponAttack(player: PlayerState): boolean {
  if (player.attackPhase !== 'none') return false;
  const weapon = WEAPONS[player.equippedWeapon];
  const isDino = (player.dinoFormTimer ?? 0) > 0;
  const isGyroBall = !isDino && player.equippedStand === 'gyro_ball';
  const speedScale = isGyroBall ? 0.55 : isDino ? 0.68 : 1;
  player.isSpinDashAttack = false;
  player.spinDashTimer = 0;
  player.comboStep = (player.comboStep % 3) + 1;
  player.comboSubStep = 0;
  player.comboWindowTimer = 0.82;

  if (player.comboStep === 2) {
    // Double Poke Combo: crisp quick windup + twin long-range thrusts
    player.attackPhase = 'windup';
    player.attackTimer = Math.min(0.05, weapon.windup * 0.6) * speedScale;
    player.comboSubTimer = 0.085 * speedScale;
    player.vx += player.facing * (isDino ? 140 : 110);
  } else if (player.comboStep === 3) {
    // Fast Triple Slash (Up-to-Down, Left-to-Right, Right-to-Left)
    player.attackPhase = 'windup';
    player.attackTimer = 0.035 * speedScale;
    player.comboSubTimer = 0.07 * speedScale;
    player.vx += player.facing * (isDino ? 115 : 85);
  } else {
    // Combo Step 1: 3-arc choreographed primary sword slash
    player.attackPhase = 'windup';
    player.attackTimer = weapon.windup * speedScale;
    player.comboSubTimer = Math.max(0.04, weapon.active * 0.34 * speedScale);
    player.vx += player.facing * (isDino ? 98 : weapon.id === 'rapier' || weapon.id === 'katana' ? 88 : 52);
  }
  return true;
}

export function computeWeaponHitbox(player: PlayerState) {
  const weapon = WEAPONS[player.equippedWeapon];
  const isDino = (player.dinoFormTimer ?? 0) > 0;
  const isQuickCombo = (player.weaponComboActiveTimer ?? 0) > 0;
  const comboPower = isQuickCombo ? getWeaponComboPower(player.equippedWeapon) : null;
  const isSpinDash = player.isSpinDashAttack;
  const isDoublePoke = player.comboStep === 2 && !isSpinDash && !isQuickCombo;
  const isTwinCrescent = weapon.id === 'crescent' && player.comboStep === 1 && !isSpinDash && !isQuickCombo;

  const baseW = isQuickCombo && comboPower
    ? Math.round(weapon.range * comboPower.scaleFactor)
    : isSpinDash
      ? Math.round(weapon.range * 1.85)
      : isDoublePoke
        ? Math.round(weapon.range * 1.48)
        : isTwinCrescent
          ? Math.round(weapon.range * 1.65)
          : weapon.range;
  const w = isDino ? Math.round(baseW * 1.38) : baseW;
  const baseH = isQuickCombo && comboPower
    ? Math.max(42, Math.round(weapon.arcHeight * Math.min(1.8, comboPower.scaleFactor)))
    : isSpinDash
      ? Math.max(36, weapon.arcHeight + 10)
      : isDoublePoke
        ? Math.max(24, Math.round(weapon.arcHeight * 0.85))
        : weapon.arcHeight + (player.comboStep === 3 ? 6 : 0);
  const h = isDino ? Math.round(baseH * 1.35) : baseH;

  const x =
    isTwinCrescent || isSpinDash || (isQuickCombo && (weapon.id === 'crescent' || weapon.id === 'crimson_reaper'))
      ? player.facing === 1
        ? player.x - 10
        : player.x + player.w - w + 10
      : player.facing === 1
        ? player.x + player.w - 2
        : player.x - w + 2;
  const y = player.y + player.h / 2 - h / 2;
  return { x, y, w, h };
}

export function calculateAttackDamage(
  player: PlayerState,
  isSkillMultiplier = 1,
  isSkill = false,
): number {
  const weapon = WEAPONS[player.equippedWeapon];
  const weaponOpMult = weapon.damageMultiplier ?? 1;
  const comboBonus = 1 + (Math.max(1, player.comboStep) - 1) * 0.14;
  const bossScaling = 1 + player.bossesDefeated * 0.06;
  const attackBonus = player.stats.attack * 3;
  const attackMult = 1 + player.stats.attack * 0.04;
  const skillStatMult = isSkill ? 1 + player.stats.skillDmg * 0.08 : 1;
  const potionMult = player.damageBoostTimer > 0 ? Math.max(1, player.damageBoostMultiplier) : 1;
  const dinoBonus = (player.dinoFormTimer ?? 0) > 0 && !isSkill ? 1.35 : 1;
  return Math.round(
    (weapon.damage + attackBonus) *
      weaponOpMult *
      comboBonus *
      bossScaling *
      attackMult *
      isSkillMultiplier *
      skillStatMult *
      potionMult *
      dinoBonus,
  );
}

export function canTriggerSkillSlot(player: PlayerState, slotIndex: 0 | 1 | 2): boolean {
  const skillId = player.skillSlots[slotIndex];
  const skill = SKILLS[skillId];
  return player.skillCooldowns[slotIndex] <= 0 && player.stamina >= skill.staminaCost;
}

export function triggerSkillSlot(
  player: PlayerState,
  slotIndex: 0 | 1 | 2,
): { ok: boolean; skillId: SkillId } {
  const skillId = player.skillSlots[slotIndex];
  if (!canTriggerSkillSlot(player, slotIndex)) {
    return { ok: false, skillId };
  }
  const skill = SKILLS[skillId];
  player.stamina -= skill.staminaCost;
  player.skillCooldowns[slotIndex] = skill.cooldown;
  player.auraSkillBonus = Number(
    ((player.auraSkillBonus ?? 0) + WHITE_AURA_SKILL_BONUS_SECONDS).toFixed(2),
  );
  if ((player.whiteAuraTimer ?? 0) > 0) {
    player.whiteAuraTimer = Number(
      ((player.whiteAuraTimer ?? 0) + WHITE_AURA_SKILL_BONUS_SECONDS).toFixed(2),
    );
    player.invulnTimer = Math.max(player.invulnTimer, player.whiteAuraTimer);
  }
  return { ok: true, skillId };
}

export function assignSkillToSlot(
  player: PlayerState,
  slotIndex: 0 | 1 | 2,
  newSkillId: SkillId,
): [SkillId, SkillId, SkillId] {
  const next: [SkillId, SkillId, SkillId] = [...player.skillSlots];
  const existingIdx = next.indexOf(newSkillId);
  if (existingIdx !== -1 && existingIdx !== slotIndex) {
    next[existingIdx] = next[slotIndex];
  }
  next[slotIndex] = newSkillId;
  player.skillSlots = next;
  return next;
}

export function equipWeapon(player: PlayerState, weaponId: WeaponId): boolean {
  if (!player.unlockedWeapons.includes(weaponId)) return false;
  player.equippedWeapon = weaponId;
  player.attackPhase = 'none';
  player.comboStep = 0;
  player.comboSubStep = 0;
  player.isSpinDashAttack = false;
  return true;
}

export function craftWeapon(
  player: PlayerState,
  inventory: InventoryItem[],
  weaponId: WeaponId,
): { ok: boolean; reason?: string } {
  if (player.unlockedWeapons.includes(weaponId)) {
    equipWeapon(player, weaponId);
    return { ok: true };
  }
  const def = WEAPONS[weaponId];
  if (!def.craftCost) {
    if (def.shopPrice && def.shopPrice > 0) {
      return {
        ok: false,
        reason: `Sold at Grand Solaris Armory (${def.shopPrice}G)`,
      };
    }
    player.unlockedWeapons.push(weaponId);
    equipWeapon(player, weaponId);
    return { ok: true };
  }
  const res = inventory.find((i) => i.id === def.craftCost!.resourceId);
  if (!res || res.count < def.craftCost.amount) {
    return {
      ok: false,
      reason: `Need ${def.craftCost.amount} ${res ? res.name : def.craftCost.resourceId}`,
    };
  }
  res.count -= def.craftCost.amount;
  player.unlockedWeapons.push(weaponId);
  equipWeapon(player, weaponId);
  return { ok: true };
}

export function useInventoryItem(
  player: PlayerState,
  inventory: InventoryItem[],
  itemId: string,
): { ok: boolean; message: string } {
  const item = inventory.find((i) => i.id === itemId);
  if (!item || item.count <= 0) {
    return { ok: false, message: 'None left in your pouch.' };
  }
  if (item.category !== 'potion') {
    return { ok: false, message: item.sarcasticQuote };
  }
  if (item.attackBoostMult && item.boostDuration) {
    item.count -= 1;
    player.damageBoostMultiplier = Math.max(player.damageBoostMultiplier, item.attackBoostMult);
    player.damageBoostTimer = Math.max(player.damageBoostTimer, item.boostDuration);
    const pct = Math.round((item.attackBoostMult - 1) * 100);
    return {
      ok: true,
      message: `${item.name}! +${pct}% Attack Damage for ${item.boostDuration}s!`,
    };
  }
  if (!item.healAmount) {
    return { ok: false, message: item.sarcasticQuote };
  }
  if (player.hp >= player.maxHp) {
    return { ok: false, message: 'Already at full health. Stop hoarding heals.' };
  }
  item.count -= 1;
  player.hp = Math.min(player.maxHp, player.hp + item.healAmount);
  return { ok: true, message: `Restored +${item.healAmount} HP.` };
}

export function applyDamageToEnemy(
  enemy: EnemyState,
  damage: number,
  knockbackX: number,
): { killed: boolean } {
  if (enemy.state === 'ko') return { killed: false };
  enemy.hp = Math.max(0, enemy.hp - damage);
  enemy.hitFlash = 0.1;
  enemy.vx = knockbackX;
  enemy.vy = -70;
  if (enemy.hp <= 0) {
    enemy.state = 'ko';
    enemy.koTimer = 0.32;
    return { killed: true };
  }
  return { killed: false };
}

export function applyDamageToBoss(
  boss: ActiveBoss,
  damage: number,
  knockbackX: number,
): { defeatedNow: boolean } {
  if (boss.defeated || boss.state === 'ko') return { defeatedNow: false };
  boss.hp = Math.max(0, boss.hp - damage);
  boss.hitFlash = 0.09;
  boss.vx = knockbackX * 0.4;
  if (boss.hp <= 0) {
    boss.state = 'ko';
    boss.stateTimer = 0.65;
    boss.defeated = true;
    return { defeatedNow: true };
  }
  return { defeatedNow: false };
}

export function addInventoryResource(
  inventory: InventoryItem[],
  itemId: string,
  amount: number,
): void {
  const found = inventory.find((i) => i.id === itemId);
  if (found) {
    found.count += amount;
  }
}

export const FLAME_ORB_HP_RATIO = 0.25;
export const WIND_ORB_DAMAGE_BONUS = 0.3;

/**
 * Every monster kill across Citadel and Isekai has an 8% chance to drop
 * one of the three Elemental Orbs (Flame, Wind, or Electrical).
 */
export function rollMonsterOrbDrop(rng: () => number = Math.random): OrbId | null {
  if (rng() >= ORB_DROP_CHANCE) return null;
  const idx = Math.min(ORB_IDS.length - 1, Math.max(0, Math.floor(rng() * ORB_IDS.length)));
  return ORB_IDS[idx];
}

export function clampSecretsCount(count: number): number {
  return Math.min(TOTAL_HIDDEN_PASSAGES, Math.max(0, count));
}

export function allocateStatPoint(
  player: PlayerState,
  statKey: StatKey,
  requested = 1,
): { ok: boolean; applied: number } {
  if (player.statPoints <= 0 || requested <= 0) {
    return { ok: false, applied: 0 };
  }
  const applied = Math.min(player.statPoints, requested);
  player.statPoints -= applied;
  player.stats[statKey] += applied;

  if (statKey === 'hp') {
    const gain = 15 * applied;
    player.maxHp += gain;
    player.hp = Math.min(player.maxHp, player.hp + gain);
  } else if (statKey === 'speed') {
    const stGain = 4 * applied;
    player.maxStamina += stGain;
    player.stamina = Math.min(player.maxStamina, player.stamina + stGain);
  }

  return { ok: true, applied };
}

export function grantKillStatPoints(
  player: PlayerState,
  kind: 'monster' | 'boss',
): number {
  const pts = kind === 'boss' ? 10 : 1;
  player.statPoints += pts;
  if (kind === 'monster') {
    player.monstersSlain += 1;
  }
  player.level = 1 + player.bossesDefeated * 2 + Math.floor(player.monstersSlain / 3);
  return pts;
}

export function updateWarriorCustomization(
  player: PlayerState,
  patch: Partial<WarriorCustomization>,
): WarriorCustomization {
  player.customization = {
    ...player.customization,
    ...patch,
  };
  return player.customization;
}

export function buyOrEquipStand(
  player: PlayerState,
  standId: StandId,
  costStarStones: number,
  standName: string,
): { ok: boolean; purchased: boolean; message: string } {
  const unlocked = player.unlockedStands ?? ['star_platinum'];
  if (!unlocked.includes('star_platinum')) unlocked.unshift('star_platinum');

  if (unlocked.includes(standId)) {
    player.unlockedStands = unlocked;
    player.equippedStand = standId;
    return {
      ok: true,
      purchased: false,
      message: `Equipped Stand: ${standName}!`,
    };
  }

  const stones = player.starStones ?? 0;
  if (stones < costStarStones) {
    return {
      ok: false,
      purchased: false,
      message: `Need ${costStarStones} Star Stones for ${standName} (have ${stones}). Defeat JJK Colosseum rivals!`,
    };
  }

  player.starStones = stones - costStarStones;
  unlocked.push(standId);
  player.unlockedStands = unlocked;
  player.equippedStand = standId;
  return {
    ok: true,
    purchased: true,
    message: `Awakened & Equipped Stand: ${standName}! (-${costStarStones} Star Stones)`,
  };
}

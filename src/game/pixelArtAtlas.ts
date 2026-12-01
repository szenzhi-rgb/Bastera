import { getBossFacialTraits } from './bossFaces';
import { GUNS, SKILLS, STANDS, WEAPONS } from './data';
import { DEFAULT_WARRIOR_CUSTOMIZATION } from './rules';
import type { BiomeId, BossDef, GunId, SkillId, StandId, WarriorCustomization, WeaponId } from './types';

export type AnimeExpression = 'smirk' | 'menacing' | 'wryyy' | 'grit';

function clampByte(n: number): number {
  return Math.max(0, Math.min(255, Math.round(n)));
}

function parseHex(hex: string): [number, number, number] {
  const clean = hex.replace('#', '');
  if (clean.length === 3) {
    return [
      parseInt(clean[0] + clean[0], 16) || 0,
      parseInt(clean[1] + clean[1], 16) || 0,
      parseInt(clean[2] + clean[2], 16) || 0,
    ];
  }
  const num = parseInt(clean.slice(0, 6), 16);
  if (Number.isNaN(num)) return [128, 128, 128];
  return [(num >> 16) & 255, (num >> 8) & 255, num & 255];
}

function toHex(r: number, g: number, b: number): string {
  return (
    '#' +
    [clampByte(r), clampByte(g), clampByte(b)]
      .map((v) => v.toString(16).padStart(2, '0'))
      .join('')
  );
}

/** Handles both #hex and hsl(...) strings cleanly via offscreen 1x1 sampler fallback if needed */
const colorCache = new Map<string, [number, number, number]>();
function resolveRgb(color: string): [number, number, number] {
  if (color.startsWith('#')) return parseHex(color);
  const cached = colorCache.get(color);
  if (cached) return cached;
  if (typeof document !== 'undefined') {
    const c = document.createElement('canvas');
    c.width = 1;
    c.height = 1;
    const x = c.getContext('2d');
    if (x) {
      x.fillStyle = color;
      x.fillRect(0, 0, 1, 1);
      const d = x.getImageData(0, 0, 1, 1).data;
      const rgb: [number, number, number] = [d[0], d[1], d[2]];
      colorCache.set(color, rgb);
      return rgb;
    }
  }
  return [148, 86, 176];
}

export function shadeColor(color: string, factor: number): string {
  const [r, g, b] = resolveRgb(color);
  if (factor >= 0) {
    return toHex(
      r + (255 - r) * factor,
      g + (255 - g) * factor,
      b + (255 - b) * factor,
    );
  }
  const k = 1 + factor;
  // Slight cool indigo tint in shadows like JoJo CPS3 / Castlevania SotN
  return toHex(r * k, g * k * 0.94, Math.min(255, b * k * 1.08));
}

export interface CelRamp {
  hi: string;
  base: string;
  sh: string;
  deep: string;
  ink: string;
}

export function makeRamp(base: string): CelRamp {
  return {
    hi: shadeColor(base, 0.34),
    base,
    sh: shadeColor(base, -0.3),
    deep: shadeColor(base, -0.56),
    ink: '#09060b',
  };
}

function px(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  color: string,
) {
  ctx.fillStyle = color;
  ctx.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h));
}

/**
 * Draws a 48x48 Hirohiko Araki / CPS3 Heritage-for-the-Future anime pixel portrait
 * with diagonal brow shadow, sharp jawline, glowing eyes, and dynamic expression.
 */
export function drawBossPortrait(
  ctx: CanvasRenderingContext2D,
  def: BossDef,
  expression: AnimeExpression,
  size = 48,
) {
  const scale = size / 48;
  ctx.save();
  ctx.imageSmoothingEnabled = false;
  ctx.scale(scale, scale);

  const pRamp = makeRamp(def.primaryColor);
  const sRamp = makeRamp(def.secondaryColor);
  const skinRamp = makeRamp(def.skinColor);

  // Dramatic manga sky & speed-streak backdrop inside portrait frame
  px(ctx, 0, 0, 48, 48, def.climateSkyTop);
  px(ctx, 0, 26, 48, 22, def.climateSkyBottom);
  for (let i = 0; i < 6; i++) {
    px(ctx, (i * 9 + 2) % 48, 0, 1, 48, def.auraColor);
  }
  // Faint Menacing katakana behind portrait
  ctx.fillStyle = def.auraColor;
  ctx.globalAlpha = 0.45;
  ctx.font = 'bold 8px monospace';
  ctx.fillText('ゴ', 3, 12);
  ctx.fillText('ゴ', 37, 22);
  ctx.globalAlpha = 1;

  // High-collar JoJo coat lapels, gold buttons & sculpted shoulders
  px(ctx, 4, 34, 40, 14, pRamp.ink);
  px(ctx, 6, 35, 36, 13, pRamp.sh);
  px(ctx, 10, 35, 28, 13, pRamp.base);
  px(ctx, 8, 37, 3, 2, '#fbbf24'); // Shoulder lapel emblem studs
  px(ctx, 37, 37, 3, 2, '#fbbf24');
  // Upward dramatic collar wings with inner trim
  px(ctx, 7, 27, 7, 11, pRamp.ink);
  px(ctx, 8, 28, 5, 10, pRamp.base);
  px(ctx, 9, 28, 2, 8, pRamp.hi);
  px(ctx, 34, 27, 7, 11, pRamp.ink);
  px(ctx, 35, 28, 5, 10, pRamp.base);
  px(ctx, 36, 28, 2, 8, pRamp.hi);
  // Sculpted neck tendons, collarbones & JoJo gold chain medallion
  px(ctx, 18, 33, 12, 12, skinRamp.sh);
  px(ctx, 20, 34, 8, 11, skinRamp.base);
  px(ctx, 19, 34, 2, 7, skinRamp.deep); // Neck tendon shadow
  px(ctx, 27, 34, 2, 7, skinRamp.deep);
  px(ctx, 17, 40, 14, 1, skinRamp.ink);
  px(ctx, 18, 42, 12, 6, sRamp.base); // Inner chest / cravat
  px(ctx, 22, 42, 4, 6, sRamp.hi);
  // Gold necklace chain & emblem pendant
  px(ctx, 19, 41, 2, 2, '#fbbf24');
  px(ctx, 27, 41, 2, 2, '#fbbf24');
  px(ctx, 21, 42, 6, 2, '#d97706');
  px(ctx, 22, 43, 4, 3, '#fde047');
  px(ctx, 23, 44, 2, 1, def.auraColor);

  // Bespoke Mega Boss Portrait Overrides (DIO & Undead Dread Knight)
  if (def.megaArchetype === 'mega_dio') {
    // High black & gold vampire coat collar
    px(ctx, 6, 24, 8, 14, '#09060b');
    px(ctx, 7, 25, 6, 12, '#eab308');
    px(ctx, 34, 24, 8, 14, '#09060b');
    px(ctx, 35, 25, 6, 12, '#eab308');
    // Razor-sharp chiseled vampire jawline + pale immortal skin
    px(ctx, 13, 12, 22, 17, '#09060b');
    px(ctx, 15, 29, 18, 5, '#09060b');
    px(ctx, 18, 34, 12, 4, '#09060b');
    px(ctx, 14, 13, 20, 16, '#fef3c7');
    px(ctx, 16, 28, 16, 5, '#fef3c7');
    px(ctx, 19, 33, 10, 4, '#fde68a');
    px(ctx, 14, 13, 20, 6, '#e7c697'); // Forehead shadow
    // Spiky radiant yellow-gold vampire mane + green heart headband
    const dioSpikes: [number, number, number, number][] = [
      [8, 6, 6, 12],
      [13, 2, 6, 13],
      [20, 1, 8, 14],
      [29, 2, 6, 13],
      [34, 6, 6, 12],
    ];
    for (const [sx, sy, sw, sh] of dioSpikes) {
      px(ctx, sx, sy, sw, sh, '#09060b');
      px(ctx, sx + 1, sy + 1, sw - 2, sh - 2, '#facc15');
      px(ctx, sx + 2, sy + 1, Math.max(1, sw - 4), sh - 4, '#fef08a');
    }
    px(ctx, 12, 12, 24, 3, '#09060b');
    px(ctx, 13, 13, 22, 2, '#eab308');
    px(ctx, 22, 11, 4, 4, '#22c55e'); // Heart circlet gem
    px(ctx, 14, 15, 4, 9, '#facc15');
    px(ctx, 30, 15, 4, 9, '#eab308');
    // Cunning crimson glowing vampire eyes
    px(ctx, 16, 18, 5, 2, '#09060b');
    px(ctx, 27, 18, 5, 2, '#09060b');
    px(ctx, 16, 20, 6, 3, '#09060b');
    px(ctx, 17, 21, 4, 2, '#f43f5e');
    px(ctx, 18, 21, 2, 1, '#fef08a');
    px(ctx, 26, 20, 6, 3, '#09060b');
    px(ctx, 27, 21, 4, 2, '#f43f5e');
    px(ctx, 28, 21, 2, 1, '#fef08a');
    // Cheekbone & sharp vampire fangs grin
    px(ctx, 23, 22, 2, 5, '#d9a066');
    px(ctx, 18, 29, 12, 5, '#09060b');
    px(ctx, 19, 30, 10, 3, '#9f1239');
    px(ctx, 19, 30, 10, 1, '#ffffff');
    px(ctx, 20, 31, 1, 2, '#ffffff');
    px(ctx, 27, 31, 1, 2, '#ffffff');
    ctx.strokeStyle = '#22d3ee';
    ctx.lineWidth = 1;
    ctx.strokeRect(0.5, 0.5, 47, 47);
    ctx.restore();
    return;
  }

  if (def.megaArchetype === 'mega_undead_knight') {
    // Runed dark-steel pauldrons & horned obsidian skull dread helm
    px(ctx, 4, 31, 40, 17, '#09060b');
    px(ctx, 6, 32, 36, 15, '#334155');
    px(ctx, 10, 33, 28, 13, '#1e293b');
    px(ctx, 19, 36, 10, 8, '#09060b');
    px(ctx, 21, 38, 6, 4, '#22d3ee'); // Neon soulfire chest rune
    // Sweeping dread horns
    px(ctx, 5, 2, 6, 13, '#09060b');
    px(ctx, 6, 3, 4, 11, '#8b5cf6');
    px(ctx, 7, 4, 2, 7, '#e2e8f0');
    px(ctx, 37, 2, 6, 13, '#09060b');
    px(ctx, 38, 3, 4, 11, '#8b5cf6');
    px(ctx, 39, 4, 2, 7, '#e2e8f0');
    // Armored Dread Helm + Hollow Skull Visor
    px(ctx, 11, 10, 26, 26, '#09060b');
    px(ctx, 12, 11, 24, 23, '#475569');
    px(ctx, 13, 12, 22, 6, '#94a3b8');
    px(ctx, 15, 19, 18, 12, '#09060b');
    // Blazing emerald-cyan eye slits inside dark helm cavity
    px(ctx, 17, 21, 5, 3, '#34d399');
    px(ctx, 18, 22, 3, 1, '#ffffff');
    px(ctx, 26, 21, 5, 3, '#34d399');
    px(ctx, 27, 22, 3, 1, '#ffffff');
    // Steel teeth grill + glowing forehead crown sigil
    px(ctx, 22, 14, 4, 4, '#e879f9');
    for (let tx = 18; tx <= 28; tx += 3) {
      px(ctx, tx, 28, 2, 4, '#cbd5e1');
    }
    ctx.strokeStyle = '#8b5cf6';
    ctx.lineWidth = 1;
    ctx.strokeRect(0.5, 0.5, 47, 47);
    ctx.restore();
    return;
  }

  if (def.isGyroBoss) {
    // Gyro Zeppeli Bespoke Steel Ball Run Portrait: feathered gyro hat w/ emerald spheres, emerald goggles, blonde curls, goatee & gold tooth!
    // Flowing golden curls behind collar
    px(ctx, 8, 12, 32, 26, '#a16207');
    px(ctx, 10, 14, 28, 22, '#ca8a04');
    px(ctx, 5, 31, 38, 17, '#09060b');
    px(ctx, 7, 32, 34, 16, '#581c87');
    px(ctx, 11, 34, 26, 14, '#7e22ce');
    // Holster straps & emerald steel ball emblem
    px(ctx, 12, 36, 4, 12, '#78350f');
    px(ctx, 32, 36, 4, 12, '#78350f');
    px(ctx, 19, 39, 10, 9, '#15803d');
    px(ctx, 21, 41, 6, 5, '#4ade80');
    // Chiseled tanned face
    px(ctx, 14, 13, 20, 21, '#09060b');
    px(ctx, 15, 14, 18, 19, '#e7b98f');
    px(ctx, 18, 32, 12, 5, '#e7b98f');
    // Gyro's signature violet-brown feathered cowboy hat with emerald spheres around crown!
    px(ctx, 4, 11, 40, 4, '#09060b');
    px(ctx, 5, 12, 38, 2, '#581c87');
    px(ctx, 10, 2, 28, 11, '#09060b');
    px(ctx, 11, 3, 26, 9, '#6b21a8');
    px(ctx, 12, 8, 24, 3, '#3b0764');
    // Emerald hat spheres
    px(ctx, 13, 8, 4, 4, '#22c55e');
    px(ctx, 22, 8, 4, 4, '#4ade80');
    px(ctx, 31, 8, 4, 4, '#22c55e');
    // Emerald aviator goggles on hat brim
    px(ctx, 14, 11, 8, 5, '#09060b');
    px(ctx, 15, 12, 6, 3, '#10b981');
    px(ctx, 26, 11, 8, 5, '#09060b');
    px(ctx, 27, 12, 6, 3, '#10b981');
    // Sharp eyes & confident grin + golden tooth
    px(ctx, 16, 19, 5, 2, '#09060b');
    px(ctx, 27, 19, 5, 2, '#09060b');
    px(ctx, 17, 21, 4, 3, '#ffffff');
    px(ctx, 18, 21, 2, 3, '#10b981');
    px(ctx, 27, 21, 4, 3, '#ffffff');
    px(ctx, 28, 21, 2, 3, '#10b981');
    // Chin goatee squares + "GO! GO! ZEPPELI" golden tooth smile
    px(ctx, 18, 28, 12, 4, '#09060b');
    px(ctx, 19, 29, 10, 2, '#ffffff');
    px(ctx, 21, 29, 2, 2, '#fde047'); // Gold tooth!
    px(ctx, 25, 29, 2, 2, '#fde047');
    px(ctx, 21, 33, 6, 3, '#09060b');
    px(ctx, 19, 33, 2, 2, '#854d0e');
    px(ctx, 27, 33, 2, 2, '#854d0e');
    // Glowing green spinning Steel Ball beside portrait
    px(ctx, 37, 24, 9, 9, '#15803d');
    px(ctx, 38, 25, 7, 7, '#22c55e');
    px(ctx, 40, 27, 3, 3, '#bbf7d0');

    ctx.strokeStyle = '#4ade80';
    ctx.lineWidth = 1;
    ctx.strokeRect(0.5, 0.5, 47, 47);
    ctx.restore();
    return;
  }

  const traits = getBossFacialTraits(def.index);

  // Chiseled JoJo Face Silhouette sculpted by per-boss JawShape
  if (traits.jawShape === 'monolith') {
    px(ctx, 11, 12, 26, 23, pRamp.ink);
    px(ctx, 12, 13, 24, 21, skinRamp.base);
    px(ctx, 14, 32, 20, 4, pRamp.ink);
    px(ctx, 15, 32, 18, 3, skinRamp.base);
  } else if (traits.jawShape === 'razor_v' || traits.jawShape === 'angular_bishonen') {
    px(ctx, 14, 12, 20, 17, pRamp.ink);
    px(ctx, 16, 29, 16, 4, pRamp.ink);
    px(ctx, 19, 33, 10, 4, pRamp.ink);
    px(ctx, 21, 36, 6, 2, pRamp.ink);
    px(ctx, 15, 13, 18, 16, skinRamp.base);
    px(ctx, 17, 28, 14, 5, skinRamp.base);
    px(ctx, 20, 32, 8, 4, skinRamp.base);
  } else {
    px(ctx, 13, 12, 22, 20, pRamp.ink);
    px(ctx, 15, 31, 18, 4, pRamp.ink);
    px(ctx, 18, 34, 12, 3, pRamp.ink);
    px(ctx, 14, 13, 20, 18, skinRamp.base);
    px(ctx, 16, 30, 16, 4, skinRamp.base);
    px(ctx, 19, 33, 10, 3, skinRamp.base);
  }

  // Cheek & jaw cel-shading (Araki hard shadow planes!)
  px(ctx, 14, 13, 20, 8, skinRamp.deep); // Heavy upper-brow shadow
  px(ctx, 14, 21, 5, 10, skinRamp.sh); // Left cheek shadow
  px(ctx, 16, 31, 4, 3, skinRamp.sh);
  if (traits.jawShape === 'gaunt_vamp') {
    px(ctx, 16, 25, 3, 6, skinRamp.deep);
    px(ctx, 29, 25, 3, 6, skinRamp.deep);
  } else {
    px(ctx, 28, 22, 5, 6, skinRamp.hi); // Cheekbone highlight
  }
  // Iconic JoJo cheek-bone & nose-bridge ink lines + cross-hatched manga cheekbone accents
  px(ctx, 17, 25, 2, 4, skinRamp.ink);
  px(ctx, 29, 25, 2, 4, skinRamp.ink);
  px(ctx, 15, 23, 2, 1, skinRamp.deep);
  px(ctx, 31, 23, 2, 1, skinRamp.deep);
  px(ctx, 23, 21, 2, 6, skinRamp.sh); // Nose bridge
  px(ctx, 24, 25, 2, 2, skinRamp.ink); // Sharp nose shadow
  px(ctx, 24, 21, 1, 3, skinRamp.hi); // Nose bridge highlight
  if (expression === 'wryyy' || expression === 'grit') {
    px(ctx, 14, 16, 1, 4, def.auraColor); // Anime aura vein glow
    px(ctx, 33, 16, 1, 4, def.auraColor);
  }

  // Per-Boss Unique Scars, Tattoos & Tribal Markings
  if (traits.faceMarking === 'lightning_scar') {
    px(ctx, 16, 15, 2, 6, traits.scarColor);
    px(ctx, 17, 21, 2, 5, traits.scarColor);
    px(ctx, 18, 26, 2, 4, traits.scarColor);
  } else if (traits.faceMarking === 'pillar_tribal') {
    px(ctx, 15, 24, 5, 2, def.auraColor);
    px(ctx, 28, 24, 5, 2, def.auraColor);
    px(ctx, 22, 14, 4, 3, def.auraColor);
  } else if (traits.faceMarking === 'joestar_rune') {
    px(ctx, 29, 24, 3, 3, '#f43f5e');
    px(ctx, 30, 23, 1, 5, '#fbbf24');
  } else if (traits.faceMarking === 'cheek_stitches') {
    px(ctx, 16, 25, 4, 1, '#09060b');
    px(ctx, 17, 24, 1, 3, '#09060b');
    px(ctx, 28, 25, 4, 1, '#09060b');
    px(ctx, 30, 24, 1, 3, '#09060b');
  } else if (traits.faceMarking === 'gold_teardrop') {
    px(ctx, 18, 24, 2, 4, '#fbbf24');
    px(ctx, 29, 24, 2, 4, '#fbbf24');
  } else if (traits.faceMarking === 'crescent_brand') {
    px(ctx, 22, 14, 4, 2, '#fef08a');
    px(ctx, 21, 15, 2, 2, '#fef08a');
  } else if (traits.faceMarking === 'royal_paint') {
    px(ctx, 15, 23, 4, 3, pRamp.base);
    px(ctx, 29, 23, 4, 3, pRamp.base);
  } else if (traits.faceMarking === 'crimson_cross') {
    px(ctx, 23, 14, 2, 5, '#e11d48');
    px(ctx, 21, 16, 6, 1, '#e11d48');
  } else {
    px(ctx, 16, 15, 3, 2, def.secondaryColor);
    px(ctx, 29, 15, 3, 2, def.secondaryColor);
  }

  // Piercing Anime Eyes & Eyebrows styled by per-boss BrowStyle + EyeDesign
  const wideEyes = expression === 'wryyy' || expression === 'grit';
  const eyeH = traits.eyeDesign === 'narrow_assassin' ? 2 : wideEyes ? 4 : 3;
  const hairRamp = makeRamp(traits.hairColor);
  // Distinct per-boss BrowStyle
  if (traits.browStyle === 'arched_noble') {
    px(ctx, 16, 17, 5, 1, hairRamp.ink);
    px(ctx, 19, 18, 3, 2, hairRamp.ink);
    px(ctx, 27, 17, 5, 1, hairRamp.ink);
    px(ctx, 26, 18, 3, 2, hairRamp.ink);
  } else if (traits.browStyle === 'notched_brawler') {
    px(ctx, 16, 18, 3, 2, hairRamp.ink);
    px(ctx, 20, 19, 2, 1, hairRamp.ink); // Scar notch in left brow
    px(ctx, 26, 18, 6, 2, hairRamp.ink);
  } else if (traits.browStyle === 'heavy_knitted') {
    px(ctx, 15, 18, 8, 2, hairRamp.ink);
    px(ctx, 25, 18, 8, 2, hairRamp.ink);
    px(ctx, 23, 19, 2, 2, skinRamp.ink);
  } else if (traits.browStyle === 'split_scar') {
    px(ctx, 16, 18, 6, 2, hairRamp.ink);
    px(ctx, 26, 18, 6, 2, hairRamp.ink);
    px(ctx, 19, 16, 2, 6, traits.scarColor);
  } else {
    px(ctx, 16, 18, 6, 2, hairRamp.ink);
    px(ctx, 20, 20, 2, 1, hairRamp.ink);
    px(ctx, 26, 18, 6, 2, hairRamp.ink);
    px(ctx, 26, 20, 2, 1, hairRamp.ink);
  }

  if (traits.eyeDesign === 'cyber_visor') {
    // Sleek glowing red/cyan targeting visor over left eye + cold right glare
    px(ctx, 15, 19, 9, 5, '#09060b');
    px(ctx, 16, 20, 7, 3, traits.altEyeColor);
    px(ctx, 17, 21, 4, 1, '#ffffff');
    px(ctx, 26, 20, 6, eyeH, '#09060b');
    px(ctx, 27, 21, 4, eyeH - 1, '#f8fafc');
    px(ctx, 28, 21, 2, eyeH - 1, def.auraColor);
  } else if (traits.eyeDesign === 'bandaged_eye') {
    // Crossed battle bandage over left eye!
    px(ctx, 15, 18, 8, 6, '#e2e8f0');
    px(ctx, 16, 19, 6, 1, '#94a3b8');
    px(ctx, 16, 22, 6, 1, '#94a3b8');
    px(ctx, 26, 20, 6, eyeH, '#09060b');
    px(ctx, 27, 21, 4, eyeH - 1, '#f8fafc');
    px(ctx, 28, 21, 2, eyeH - 1, traits.altEyeColor);
    px(ctx, 29, 21, 1, 1, '#ffffff');
  } else {
    const scleraL = traits.eyeDesign === 'burning_cat' ? '#09060b' : '#f8fafc';
    const scleraR = traits.eyeDesign === 'burning_cat' ? '#09060b' : '#f8fafc';
    const irisL = def.auraColor;
    const irisR =
      traits.eyeDesign === 'dual_heterochromia' ? traits.altEyeColor : def.auraColor;
    if (traits.eyeDesign === 'teardrop_kohl') {
      px(ctx, 15, 20, 1, eyeH + 1, '#09060b');
      px(ctx, 32, 20, 1, eyeH + 1, '#09060b');
    }
    if (traits.eyeDesign === 'scarred_glare') {
      px(ctx, 28, 17, 2, 11, traits.scarColor);
    }
    px(ctx, 16, 20, 6, eyeH, '#09060b');
    px(ctx, 17, 21, 4, Math.max(1, eyeH - 1), scleraL);
    px(ctx, 18, 21, traits.eyeDesign === 'burning_cat' ? 1 : 2, Math.max(1, eyeH - 1), irisL);
    px(ctx, 19, 21, 1, 1, '#ffffff');
    px(ctx, 26, 20, 6, eyeH, '#09060b');
    px(ctx, 27, 21, 4, Math.max(1, eyeH - 1), scleraR);
    px(ctx, 28, 21, traits.eyeDesign === 'burning_cat' ? 1 : 2, Math.max(1, eyeH - 1), irisR);
    px(ctx, 29, 21, 1, 1, '#ffffff');
    if (traits.eyeDesign === 'glowing_oracle') {
      // Third Epitaph eye on forehead!
      px(ctx, 22, 14, 4, 3, '#09060b');
      px(ctx, 23, 15, 2, 1, traits.altEyeColor);
    }
  }

  // Per-Boss Mask OR Iconic JoJo Facial Expression + LipDetail
  const lipTint =
    traits.lipDetail === 'crimson_rouge'
      ? '#be123c'
      : traits.lipDetail === 'violet_goth'
        ? '#6b21a8'
        : traits.lipDetail === 'gold_plated'
          ? '#fbbf24'
          : skinRamp.sh;

  if (traits.jawShape === 'masked_phantom') {
    px(ctx, 16, 27, 16, 8, '#09060b');
    px(ctx, 17, 28, 14, 6, '#334155');
    px(ctx, 20, 29, 8, 4, '#0f172a');
    px(ctx, 21, 30, 1, 2, def.auraColor);
    px(ctx, 24, 30, 1, 2, def.auraColor);
    px(ctx, 27, 30, 1, 2, def.auraColor);
  } else if (expression === 'wryyy') {
    // Maniacal DIO fanged laugh!
    px(ctx, 18, 28, 12, 5, pRamp.ink);
    px(ctx, 19, 29, 10, 3, '#7f1d1d');
    px(ctx, 19, 29, 10, 1, '#ffffff'); // Upper teeth
    px(ctx, 20, 31, 8, 1, '#f8fafc'); // Lower teeth
    px(ctx, 20, 30, 1, 2, '#ffffff'); // Sharp left vampire fang!
    px(ctx, 27, 30, 1, 2, '#ffffff'); // Sharp right vampire fang!
    px(ctx, 30, 14, 2, 1, '#fb7185');
    px(ctx, 31, 15, 1, 2, '#fb7185');
  } else if (expression === 'grit') {
    px(ctx, 19, 29, 10, 4, pRamp.ink);
    px(ctx, 20, 30, 8, 2, '#ffffff');
    px(ctx, 22, 30, 1, 2, '#94a3b8');
    px(ctx, 25, 30, 1, 2, '#94a3b8');
  } else if (expression === 'smirk') {
    px(ctx, 20, 30, 6, 1, pRamp.ink);
    px(ctx, 26, 29, 3, 1, pRamp.ink);
    px(ctx, 27, 29, 2, 1, '#ffffff');
    px(ctx, 21, 31, 6, 2, lipTint);
  } else {
    px(ctx, 20, 30, 8, 1, pRamp.ink);
    px(ctx, 21, 31, 6, 2, lipTint);
  }
  if (traits.lipDetail === 'scarred_lip' && traits.jawShape !== 'masked_phantom') {
    px(ctx, 22, 28, 1, 6, traits.scarColor);
  }

  // Facial Hair & Accessories (Goatee, Monocle, Earrings, Chinplate, Fang Piercings)
  if (traits.accessory === 'van_dyke_goatee') {
    px(ctx, 22, 32, 4, 5, '#09060b');
    px(ctx, 20, 27, 8, 1, '#1e1b4b');
  } else if (traits.accessory === 'royal_stubble') {
    px(ctx, 18, 32, 12, 3, skinRamp.deep);
    px(ctx, 21, 34, 6, 2, '#09060b');
  } else if (traits.accessory === 'monocle_chain') {
    ctx.strokeStyle = '#fbbf24';
    ctx.lineWidth = 1;
    ctx.strokeRect(25.5, 19.5, 7, 5);
    px(ctx, 32, 24, 1, 10, '#f59e0b');
  } else if (traits.accessory === 'gold_earrings') {
    px(ctx, 12, 24, 2, 5, '#fbbf24');
    px(ctx, 34, 24, 2, 5, '#fbbf24');
  } else if (traits.accessory === 'fang_piercings') {
    px(ctx, 19, 32, 1, 2, '#e2e8f0');
    px(ctx, 28, 32, 1, 2, '#e2e8f0');
  } else if (traits.accessory === 'steel_chinplate') {
    px(ctx, 20, 32, 8, 4, '#64748b');
    px(ctx, 22, 33, 4, 2, '#cbd5e1');
  }

  // Headgear & Sculpted Anime Hair
  if (def.hatStyle === 'crown') {
    px(ctx, 11, 10, 26, 8, pRamp.sh); // Flowing noble hair
    px(ctx, 12, 5, 24, 9, pRamp.ink);
    px(ctx, 13, 6, 22, 7, '#f59e0b');
    px(ctx, 13, 3, 4, 4, '#fbbf24');
    px(ctx, 22, 2, 4, 5, '#fef08a');
    px(ctx, 31, 3, 4, 4, '#fbbf24');
    px(ctx, 23, 8, 2, 3, '#e11d48');
  } else if (def.hatStyle === 'pompadour') {
    px(ctx, 11, 11, 26, 10, '#09060b');
    px(ctx, 12, 4, 25, 11, '#1e1b4b');
    px(ctx, 14, 5, 22, 5, '#4338ca');
    px(ctx, 16, 6, 16, 2, '#818cf8'); // Glossy pompadour highlight
    px(ctx, 12, 15, 3, 10, '#1e1b4b'); // Sideburns
    px(ctx, 33, 15, 3, 10, '#1e1b4b');
  } else if (def.hatStyle === 'visor') {
    // Sleek armored visor cap merging into dark hair spikes
    px(ctx, 12, 5, 24, 11, '#09060b');
    px(ctx, 13, 6, 22, 9, sRamp.sh);
    px(ctx, 11, 13, 26, 3, '#09060b'); // Heavy visor brim casting eye shadow
    px(ctx, 15, 14, 18, 2, sRamp.base);
    px(ctx, 22, 8, 4, 4, '#fbbf24'); // Emblem pin
  } else if (def.hatStyle === 'tophat') {
    px(ctx, 14, 2, 20, 13, '#09060b');
    px(ctx, 15, 3, 18, 11, '#27272a');
    px(ctx, 15, 11, 18, 3, sRamp.base);
    px(ctx, 9, 13, 30, 3, '#09060b');
    px(ctx, 10, 14, 28, 1, '#52525b');
  } else if (def.hatStyle === 'halo_spikes') {
    // DIO spiky golden/aura mane + heart headband
    const spikes: [number, number, number, number][] = [
      [10, 7, 5, 10],
      [15, 3, 5, 12],
      [21, 2, 6, 13],
      [28, 3, 5, 12],
      [33, 7, 5, 10],
    ];
    for (const [sx, sy, sw, sh] of spikes) {
      px(ctx, sx, sy, sw, sh, '#09060b');
      px(ctx, sx + 1, sy + 1, sw - 2, sh - 2, sRamp.base);
      px(ctx, sx + 1, sy + 1, 2, sh - 4, sRamp.hi);
    }
    px(ctx, 13, 12, 22, 3, pRamp.ink);
    px(ctx, 22, 11, 4, 4, '#22c55e'); // DIO green heart circlet
  } else if (def.hatStyle === 'horns') {
    px(ctx, 12, 9, 24, 7, sRamp.deep);
    px(ctx, 7, 3, 5, 11, '#09060b');
    px(ctx, 8, 4, 3, 9, '#fef3c7');
    px(ctx, 36, 3, 5, 11, '#09060b');
    px(ctx, 37, 4, 3, 9, '#fef3c7');
  } else if (def.hatStyle === 'samurai_crest') {
    px(ctx, 11, 7, 26, 9, '#1e293b');
    px(ctx, 8, 2, 6, 7, '#fbbf24');
    px(ctx, 34, 2, 6, 7, '#fbbf24');
    px(ctx, 22, 3, 4, 9, sRamp.hi);
  } else {
    // Hooded assassin framing shadowy face
    px(ctx, 10, 5, 28, 14, pRamp.ink);
    px(ctx, 11, 6, 26, 10, pRamp.base);
    px(ctx, 13, 8, 22, 6, pRamp.sh);
  }

  // Distinct Anime Front Bangs framing the forehead & cheeks (using per-boss hairColor)
  if (traits.hairBangs === 'swept_dio') {
    px(ctx, 12, 11, 5, 11, hairRamp.base);
    px(ctx, 16, 12, 5, 6, hairRamp.hi);
    px(ctx, 31, 11, 5, 11, hairRamp.sh);
  } else if (traits.hairBangs === 'curtain_locks') {
    px(ctx, 11, 12, 4, 15, hairRamp.sh);
    px(ctx, 33, 12, 4, 15, hairRamp.sh);
    px(ctx, 15, 12, 5, 5, hairRamp.base);
    px(ctx, 28, 12, 5, 5, hairRamp.base);
  } else if (traits.hairBangs === 'spiked_wild') {
    px(ctx, 14, 11, 3, 7, hairRamp.base);
    px(ctx, 21, 11, 4, 8, hairRamp.hi);
    px(ctx, 29, 11, 3, 7, hairRamp.base);
  } else if (traits.hairBangs === 'parted_aristocrat') {
    px(ctx, 13, 12, 8, 4, hairRamp.base);
    px(ctx, 27, 12, 8, 4, hairRamp.sh);
  } else {
    // braid_bangs
    px(ctx, 12, 13, 3, 16, hairRamp.base);
    px(ctx, 12, 17, 3, 2, '#fbbf24');
    px(ctx, 33, 13, 3, 16, hairRamp.sh);
    px(ctx, 33, 17, 3, 2, '#fbbf24');
  }

  // Sharp inner portrait border
  ctx.strokeStyle = def.auraColor;
  ctx.lineWidth = 1;
  ctx.strokeRect(0.5, 0.5, 47, 47);

  ctx.restore();
}

export function drawWarriorPortrait(
  ctx: CanvasRenderingContext2D,
  weaponId: WeaponId,
  size = 40,
  customization: WarriorCustomization = DEFAULT_WARRIOR_CUSTOMIZATION,
) {
  const scale = size / 32;
  ctx.save();
  ctx.imageSmoothingEnabled = false;
  ctx.scale(scale, scale);

  const cloakRamp = makeRamp(customization.cloakColor);
  const armorRamp = makeRamp(customization.armorColor);
  const plumeRamp = makeRamp(customization.plumeColor);

  px(ctx, 0, 0, 32, 32, '#140b12');
  px(ctx, 0, 18, 32, 14, '#2b121c');
  // Customized cape shoulders
  px(ctx, 2, 22, 28, 10, cloakRamp.deep);
  px(ctx, 5, 22, 22, 10, cloakRamp.base);
  // Customized steel pauldrons & chestplate
  px(ctx, 6, 21, 20, 11, armorRamp.base);
  px(ctx, 8, 22, 16, 10, armorRamp.sh);
  px(ctx, 4, 20, 6, 5, '#f59e0b');
  px(ctx, 22, 20, 6, 5, '#f59e0b');
  // Plumed Knight Helm
  px(ctx, 9, 2, 12, 6, plumeRamp.base);
  px(ctx, 11, 3, 9, 4, plumeRamp.hi);
  px(ctx, 8, 7, 16, 15, '#09060b');
  px(ctx, 9, 8, 14, 13, armorRamp.hi);
  px(ctx, 9, 8, 14, 3, '#f8fafc');
  px(ctx, 10, 14, 12, 4, '#0f172a'); // Dark visor shadow
  px(ctx, 12, 15, 3, 2, customization.visorColor); // Customized visor eye glow
  px(ctx, 18, 15, 3, 2, customization.visorColor);
  px(ctx, 13, 15, 1, 1, '#ffffff');
  px(ctx, 19, 15, 1, 1, '#ffffff');
  if (customization.crownEquipped) {
    if (customization.crownStyle === 'elf_emerald') {
      px(ctx, 9, 4, 14, 4, '#cbd5e1');
      px(ctx, 9, 1, 3, 4, '#34d399');
      px(ctx, 14, 0, 4, 5, '#10b981');
      px(ctx, 20, 1, 3, 4, '#34d399');
      px(ctx, 15, 4, 2, 2, '#fde047');
    } else {
      px(ctx, 9, 4, 14, 4, '#f59e0b');
      px(ctx, 9, 1, 3, 4, '#fbbf24');
      px(ctx, 14, 0, 4, 5, '#fef08a');
      px(ctx, 20, 1, 3, 4, '#fbbf24');
      px(ctx, 15, 5, 2, 2, '#e11d48');
    }
  }
  // Vertical blade hint (blazing crimson-orange for Fire Sword!)
  if (weaponId === 'fire_sword') {
    px(ctx, 26, 3, 3, 25, '#dc2626');
    px(ctx, 27, 4, 2, 22, '#fb923c');
    px(ctx, 27, 6, 1, 17, '#fef08a');
  } else {
    px(ctx, 26, 4, 3, 24, weaponId === 'katana' ? '#f8fafc' : WEAPONS[weaponId].color);
  }

  ctx.restore();
}

/**
 * Baked 256x270 Castlevania SotN / Blasphemous-grade parallax wall canvas per biome.
 */
const biomeWallCache = new Map<BiomeId, HTMLCanvasElement>();

export function getBakedBiomeWall(biome: BiomeId): HTMLCanvasElement {
  const existing = biomeWallCache.get(biome);
  if (existing) return existing;

  const W = 256;
  const H = 270;
  const c = document.createElement('canvas');
  c.width = W;
  c.height = H;
  const ctx = c.getContext('2d')!;
  ctx.imageSmoothingEnabled = false;

  if (biome === 'castle') {
    // 1. Base stone wall gradient
    px(ctx, 0, 0, W, H, '#120b10');
    px(ctx, 0, 140, W, 130, '#180f15');

    // 2. Hand-pixeled staggered Ashlar Masonry Blocks (4-tone ramp + cracks + mortar)
    const rowH = 12;
    for (let row = 0; row < 19; row++) {
      const y = row * rowH;
      const offset = (row % 2) * 14;
      for (let bx = -16 + offset; bx < W; bx += 28) {
        const hash = (row * 31 + bx * 17) & 15;
        const bw = 27;
        const tone = hash < 3 ? '#261a22' : hash < 8 ? '#1f141b' : '#191016';
        px(ctx, bx, y, bw, rowH - 1, tone);
        px(ctx, bx, y, bw, 1, '#362630'); // Top bevel highlight
        px(ctx, bx, y, 1, rowH - 1, '#2d1f28'); // Left bevel
        px(ctx, bx, y + rowH - 1, bw + 1, 1, '#0b0609'); // Dark mortar
        px(ctx, bx + bw, y, 1, rowH, '#0b0609');
        if (hash === 2 || hash === 11) {
          // Weathered brick crack
          px(ctx, bx + 8, y + 2, 1, 4, '#0b0609');
          px(ctx, bx + 9, y + 5, 3, 1, '#0b0609');
          px(ctx, bx + 11, y + 6, 1, 3, '#0b0609');
        }
      }
    }

    // 3. Lower Wainscoting Cornice & Carved Stone Dado Panels (y: 162..226)
    px(ctx, 0, 160, W, 5, '#3b2934');
    px(ctx, 0, 160, W, 1, '#59404e');
    px(ctx, 0, 164, W, 2, '#0a0608');
    for (let dx = 36; dx < W - 24; dx += 44) {
      px(ctx, dx, 170, 34, 46, '#140c11');
      px(ctx, dx + 2, 172, 30, 42, '#23171f');
      px(ctx, dx + 5, 175, 24, 36, '#180f15');
      px(ctx, dx + 6, 176, 22, 1, '#32222c');
    }

    // 4. Grand Pointed Gothic Stained Glass Rose & Lancet Window (x: 48..122, y: 14..152)
    // Outer stone archway frame with stepped voussoirs
    for (let step = 0; step < 12; step++) {
      const aw = 78 - step * 5;
      const ax = 85 - Math.floor(aw / 2);
      px(ctx, ax - 3, 28 - step * 2, aw + 6, 4, '#2f202a');
      px(ctx, ax, 29 - step * 2, aw, 4, '#0d070c');
    }
    px(ctx, 45, 28, 80, 124, '#2d1e28');
    px(ctx, 48, 30, 74, 118, '#0c070b');
    // Stained-glass lancet mosaic backdrop
    px(ctx, 51, 32, 68, 114, '#1b0f26');
    // Rose Window upper medallion (center 85, 56)
    for (let ry = -18; ry <= 18; ry++) {
      for (let rx = -18; rx <= 18; rx++) {
        const d2 = rx * rx + ry * ry;
        if (d2 <= 324) {
          const ang = Math.atan2(ry, rx);
          const sector = Math.floor(((ang + Math.PI) / (Math.PI * 2)) * 8);
          let col = '#6b21a8';
          if (d2 > 260) col = '#0c070b';
          else if (Math.abs(rx) < 2 || Math.abs(ry) < 2 || Math.abs(Math.abs(rx) - Math.abs(ry)) < 2) {
            col = '#0c070b';
          } else if (d2 < 36) {
            col = '#fbbf24';
          } else if (sector % 3 === 0) {
            col = '#be123c';
          } else if (sector % 3 === 1) {
            col = '#2563eb';
          } else {
            col = '#9333ea';
          }
          px(ctx, 85 + rx, 56 + ry, 1, 1, col);
        }
      }
    }
    // Lower Twin Lancet Panes with diamond leading & ruby/sapphire glass
    for (let ly = 78; ly < 144; ly++) {
      for (let lx = 53; lx <= 117; lx++) {
        if (Math.abs(lx - 85) <= 2) {
          px(ctx, lx, ly, 1, 1, '#120a10'); // Central stone mullion
          continue;
        }
        const diag = ((lx + ly) % 10 === 0) || ((lx - ly + 200) % 10 === 0);
        if (diag) {
          px(ctx, lx, ly, 1, 1, '#09060b');
        } else {
          const band = (Math.floor(lx / 8) + Math.floor(ly / 12)) % 4;
          const gcol =
            band === 0 ? '#7e22ce' : band === 1 ? '#9f1239' : band === 2 ? '#1d4ed8' : '#b45309';
          px(ctx, lx, ly, 1, 1, gcol);
        }
      }
    }
    // Window sill
    px(ctx, 43, 148, 84, 5, '#3b2934');
    px(ctx, 43, 148, 84, 1, '#614656');

    // 5. Diagonal Dithered Stained-Glass Moonlight Shaft across wall
    ctx.save();
    ctx.fillStyle = 'rgba(167, 139, 250, 0.06)';
    ctx.beginPath();
    ctx.moveTo(54, 48);
    ctx.lineTo(116, 48);
    ctx.lineTo(174, 224);
    ctx.lineTo(94, 224);
    ctx.closePath();
    ctx.fill();
    ctx.restore();

    // 6. Framed Royal Oil Portrait & Gothic Bookshelf (x: 142..226)
    // Ornate Gilded Portrait Frame
    px(ctx, 146, 72, 34, 44, '#09060b');
    px(ctx, 147, 73, 32, 42, '#b45309');
    px(ctx, 149, 75, 28, 38, '#f59e0b');
    px(ctx, 151, 77, 24, 34, '#241118');
    // Tiny gothic chiaroscuro royal ancestor oil painting inside frame
    px(ctx, 151, 77, 24, 34, '#18090e');
    px(ctx, 153, 79, 20, 12, '#2a0f18');
    // Shadowed noble locks & spiked crown
    px(ctx, 156, 82, 14, 14, '#271316');
    px(ctx, 158, 79, 2, 4, '#fbbf24');
    px(ctx, 162, 78, 2, 5, '#fef08a');
    px(ctx, 166, 79, 2, 4, '#fbbf24');
    px(ctx, 158, 82, 10, 2, '#d97706');
    // Chiseled portrait face with brow shadow
    px(ctx, 159, 84, 8, 9, '#d6a587');
    px(ctx, 160, 92, 6, 2, '#d6a587');
    px(ctx, 159, 84, 8, 3, '#8c5a45');
    px(ctx, 160, 87, 2, 1, '#09060b');
    px(ctx, 164, 87, 2, 1, '#09060b');
    px(ctx, 162, 88, 2, 3, '#9a6550');
    // Draped crimson velvet mantle & gilded collar chain
    px(ctx, 153, 95, 20, 16, '#5c0f1e');
    px(ctx, 155, 96, 16, 15, '#881337');
    px(ctx, 158, 95, 10, 3, '#fbbf24');
    px(ctx, 161, 98, 4, 13, '#d97706');

    // Heraldic Heater Shield (tapered tip) & Crossed Halberds (x: 192..226, y: 74..120)
    for (let h = 0; h < 34; h++) {
      px(ctx, 193 + Math.floor(h * 0.72), 74 + h, 2, 2, '#94a3b8');
      px(ctx, 217 - Math.floor(h * 0.72), 74 + h, 2, 2, '#64748b');
    }
    px(ctx, 198, 82, 18, 12, '#09060b');
    px(ctx, 200, 94, 14, 6, '#09060b');
    px(ctx, 203, 100, 8, 4, '#09060b');
    px(ctx, 199, 83, 16, 11, '#991b1b');
    px(ctx, 201, 94, 12, 5, '#7f1d1d');
    px(ctx, 204, 99, 6, 3, '#7f1d1d');
    px(ctx, 205, 86, 4, 11, '#fbbf24');
    px(ctx, 202, 89, 10, 3, '#fbbf24');

    // Tall Gothic Bookshelf (x: 152..216, y: 124..216)
    px(ctx, 152, 124, 62, 92, '#140a08');
    px(ctx, 154, 126, 58, 88, '#2b1610');
    for (let sy = 144; sy <= 198; sy += 26) {
      px(ctx, 154, sy, 58, 3, '#4a261a');
      for (let bx = 156; bx < 208; bx += 5) {
        const bh = 12 + ((bx * 7 + sy) % 6);
        const cols = ['#991b1b', '#1e40af', '#b45309', '#166534', '#6b21a8'];
        const bc = cols[(bx + sy) % cols.length];
        px(ctx, bx, sy - bh, 4, bh, bc);
        px(ctx, bx + 1, sy - bh + 2, 2, 1, '#fbbf24');
      }
    }

    // 7. Fluted Gothic Stone Pillar & Overhead Ribbed Arch (x: 0..28)
    px(ctx, 0, 0, 28, 224, '#1b1319');
    px(ctx, 3, 0, 4, 224, '#362732');
    px(ctx, 9, 0, 3, 224, '#291d26');
    px(ctx, 15, 0, 3, 224, '#231820');
    px(ctx, 22, 0, 6, 224, '#0f0a0e');
    // Capital & Base Plinth
    px(ctx, 0, 16, 32, 8, '#362732');
    px(ctx, 0, 24, 30, 4, '#241920');
    px(ctx, 0, 210, 32, 14, '#2b1e26');
    px(ctx, 0, 210, 32, 2, '#4c3844');
    // Hanging Vaulted Ceiling Arch Top (y: 0..22)
    px(ctx, 0, 0, W, 10, '#140d12');
    px(ctx, 28, 10, 24, 6, '#1b1218');
    px(ctx, 200, 10, 56, 6, '#1b1218');
    // Corner cobwebs
    for (let cw = 0; cw < 12; cw++) {
      px(ctx, 28 + cw, 16 + Math.floor(cw * 0.5), 1, 1, 'rgba(226,232,240,0.22)');
      px(ctx, 28 + cw, 22 - Math.floor(cw * 0.3), 1, 1, 'rgba(226,232,240,0.16)');
    }
  } else if (biome === 'forest') {
    px(ctx, 0, 0, W, H, '#040e12');
    px(ctx, 0, 108, W, 162, '#08181a');
    // Far misty canopy & giant ancient trunks
    [14, 58, 106, 160, 212].forEach((tx, idx) => {
      px(ctx, tx, 0, 16 + (idx % 2) * 6, 224, '#071515');
      px(ctx, tx + 3, 0, 3, 224, '#0d2522');
    });
    // Moss-etched ashlar ruin courses
    for (let row = 6; row < 19; row++) {
      const y = row * 12;
      const offset = (row % 2) * 12;
      for (let bx = -12 + offset; bx < W; bx += 24) {
        const moss = ((row * 13 + bx) & 7) === 0;
        px(ctx, bx, y, 23, 11, moss ? '#132d25' : '#0f221f');
        px(ctx, bx, y, 23, 1, moss ? '#22c55e' : '#1b3833');
        px(ctx, bx, y + 11, 24, 1, '#050c0d');
      }
    }
    // Ancient crumbled temple archway & mossy stone pillars
    px(ctx, 54, 46, 128, 20, '#142622');
    px(ctx, 56, 48, 124, 5, '#2b4f47');
    px(ctx, 64, 66, 20, 158, '#132421');
    px(ctx, 66, 66, 6, 158, '#264740');
    px(ctx, 68, 92, 12, 4, '#22c55e');
    px(ctx, 154, 66, 20, 158, '#132421');
    px(ctx, 156, 66, 6, 158, '#264740');
    px(ctx, 156, 128, 14, 5, '#16a34a');
    // Glowing ancient rune monolith between pillars
    px(ctx, 102, 112, 32, 112, '#142624');
    px(ctx, 105, 115, 26, 107, '#1d3633');
    px(ctx, 114, 130, 8, 28, '#34d399');
    px(ctx, 110, 140, 16, 4, '#6ee7b7');
    px(ctx, 116, 170, 4, 12, '#34d399');
    // Gnarled foreground tree + creeping roots + hanging fern fronds
    px(ctx, 0, 0, 30, 224, '#0c1f1a');
    px(ctx, 4, 0, 7, 224, '#1b4036');
    px(ctx, 15, 0, 4, 224, '#143129');
    px(ctx, 0, 202, 42, 22, '#112a22');
    px(ctx, 0, 202, 36, 4, '#22c55e');
    px(ctx, 30, 14, 18, 4, '#15803d');
    px(ctx, 174, 22, 22, 4, '#15803d');
  } else {
    // Reworked Volcano Hell Citadel: glowing volcanic caldera backdrop, obsidian basalt peaks, sulfur crystals, magma cascades & iron chains
    px(ctx, 0, 0, W, H, '#120303');
    px(ctx, 0, 32, W, 62, '#280705');
    px(ctx, 0, 74, W, 56, '#4c0f08');
    px(ctx, 0, 114, W, 156, '#1c0504');

    // Distant jagged volcanic caldera cones & glowing magma craters
    for (let vx = -20; vx < W + 40; vx += 64) {
      px(ctx, vx + 8, 52, 48, 64, '#1b0504');
      px(ctx, vx + 16, 38, 32, 22, '#240706');
      px(ctx, vx + 22, 34, 20, 6, '#dc2626'); // Glowing volcano crater rim!
      px(ctx, vx + 26, 35, 12, 3, '#fef08a');
    }

    // Chiseled Obsidian Basalt Ashlar Masonry with molten cracks
    for (let row = 8; row < 19; row++) {
      const y = row * 12;
      const offset = (row % 2) * 16;
      for (let bx = -16 + offset; bx < W; bx += 32) {
        px(ctx, bx, y, 31, 11, (row + bx) % 5 === 0 ? '#2b0b09' : '#1b0605');
        px(ctx, bx, y, 31, 1, '#521914');
        px(ctx, bx, y + 11, 32, 1, '#080101');
        if ((row * 3 + bx) % 11 === 0) {
          px(ctx, bx + 6, y + 4, 10, 2, '#f97316'); // Glowing ember vein inside basalt
          px(ctx, bx + 9, y + 4, 4, 1, '#fef08a');
        }
      }
    }

    // Hanging Obsidian Ceiling Stalactites & Glowing Sulfur Crystals
    for (let cx = 6; cx < W; cx += 28) {
      const sh = 16 + ((cx * 7) % 24);
      px(ctx, cx, 0, 8, sh, '#120303');
      px(ctx, cx + 2, 0, 4, sh + 7, '#2b0c09');
      if (cx % 56 === 6) {
        px(ctx, cx + 3, sh + 3, 2, 6, '#fb923c');
      }
    }

    // Jagged Basalt Stalagmites along Citadel Base
    for (let x = 0; x < W; x += 22) {
      const h = 34 + ((x * 13) % 42);
      px(ctx, x, 224 - h, 20, h, '#140404');
      px(ctx, x + 4, 224 - h - 10, 12, 12, '#1c0505');
      px(ctx, x + 6, 224 - h - 8, 3, 10, '#4a1713');
    }

    // Carved Demonic Obsidian Archway + Skull Keystone + Twin Glowing Lava Falls + Chains
    px(ctx, 56, 30, 140, 20, '#260b09');
    px(ctx, 56, 30, 140, 2, '#6d221c');
    px(ctx, 60, 50, 24, 174, '#1b0706');
    px(ctx, 65, 50, 6, 174, '#4c1813');
    px(ctx, 168, 50, 24, 174, '#1b0706');
    px(ctx, 173, 50, 6, 174, '#4c1813');
    px(ctx, 117, 32, 18, 16, '#78716c');
    px(ctx, 120, 37, 3, 3, '#fde047');
    px(ctx, 129, 37, 3, 3, '#fde047');
    px(ctx, 122, 43, 8, 3, '#d6d3d1');

    // Hanging Forged Iron Chains
    for (let cy = 50; cy < 156; cy += 8) {
      px(ctx, 48, cy, 3, 5, '#64748b');
      px(ctx, 202, cy, 3, 5, '#64748b');
    }

    // Multi-tier Glowing Molten Magma Cascade Sluice
    px(ctx, 110, 56, 32, 168, '#7c2d12');
    px(ctx, 114, 60, 24, 164, '#ea580c');
    px(ctx, 119, 64, 14, 160, '#fbbf24');
    px(ctx, 123, 66, 6, 158, '#fef9c3');
    for (let gy = 74; gy < 214; gy += 22) {
      px(ctx, 108, gy, 36, 3, '#170606');
    }
  }

  biomeWallCache.set(biome, c);
  return c;
}

/**
 * Baked high-detail CPS3-style pixel sprite cache for JoJo bosses + Stand Spirits.
 * Rendered at native 1:1 canvas texels (64x92 for Battle, 38x58 for Corridor)
 * so every muscle, coat fold, facial shadow, fang, and Stand plate is crisp pixel art.
 */
const bossSpriteCache = new Map<string, HTMLCanvasElement>();

export function getBakedJoJoBossSprite(
  def: BossDef,
  pose: 'idle' | 'windup' | 'attack' | 'ko',
  battleSize: boolean,
): HTMLCanvasElement {
  const key = `${def.index}_${def.isGyroBoss ? 'gyro' : def.megaArchetype ?? 'std'}_${pose}_${battleSize ? 'B' : 'C'}`;
  const existing = bossSpriteCache.get(key);
  if (existing) return existing;

  // Render on a spacious 116x116 native pixel canvas, then scale down cleanly for corridor if needed
  const c = document.createElement('canvas');
  c.width = 116;
  c.height = 116;
  const ctx = c.getContext('2d')!;
  ctx.imageSmoothingEnabled = false;

  const pRamp = makeRamp(def.primaryColor);
  const sRamp = makeRamp(def.secondaryColor);
  const aRamp = makeRamp(def.auraColor);
  const skinRamp = makeRamp(def.skinColor);

  // Stand Spirit hovers behind-right (Boss faces LEFT toward Warrior!)
  const standX = 76;
  const standY = 48;

  ctx.save();
  ctx.globalAlpha = pose === 'ko' ? 0.35 : 0.94;

  // Spectral aura wisps circling behind Stand
  px(ctx, standX - 24, standY - 34, 3, 6, aRamp.hi);
  px(ctx, standX + 20, standY - 28, 3, 8, aRamp.hi);
  px(ctx, standX + 12, standY + 12, 4, 4, aRamp.base);

  // All 6 Bespoke JoJo Stand Spirit Silhouettes (no blocky boxes!)
  if (def.standShape === 'reaper') {
    // Hooded Grim Reaper Stand with layered spectral shroud, rib armor & rune scythe
    px(ctx, standX - 11, standY - 38, 22, 16, '#09060b');
    px(ctx, standX - 8, standY - 41, 16, 4, aRamp.ink);
    px(ctx, standX - 9, standY - 36, 18, 13, '#18181b');
    px(ctx, standX - 5, standY - 30, 4, 2, '#fef08a');
    px(ctx, standX + 1, standY - 30, 4, 2, '#fef08a');
    // Tattered jagged cloak & skeletal rib plates
    px(ctx, standX - 16, standY - 22, 32, 11, aRamp.ink);
    px(ctx, standX - 15, standY - 21, 30, 9, aRamp.sh);
    px(ctx, standX - 10, standY - 12, 20, 18, aRamp.deep);
    px(ctx, standX - 6, standY + 6, 12, 14, aRamp.sh);
    px(ctx, standX - 2, standY + 18, 4, 8, aRamp.base); // Ethereal tail wisp
    for (let r = 0; r < 3; r++) {
      px(ctx, standX - 7, standY - 18 + r * 5, 14, 2, '#e2e8f0');
    }
    // Curved Crescent Death Scythe with glowing rune edge
    px(ctx, standX - 28, standY - 43, 24, 4, '#94a3b8');
    px(ctx, standX - 31, standY - 39, 12, 4, '#e2e8f0');
    px(ctx, standX - 30, standY - 37, 8, 2, aRamp.hi);
    px(ctx, standX - 7, standY - 40, 3, 60, '#64748b');
    px(ctx, standX - 6, standY - 40, 1, 58, '#cbd5e1');
  } else if (def.standShape === 'knight') {
    // Silver Chariot Style Sleek Armored Fencing Stand!
    // Sweeping crested helmet + spiked visor fin
    px(ctx, standX - 7, standY - 41, 14, 15, '#09060b');
    px(ctx, standX - 6, standY - 40, 12, 13, '#cbd5e1');
    px(ctx, standX - 5, standY - 40, 8, 4, '#f8fafc');
    px(ctx, standX - 3, standY - 46, 6, 7, aRamp.hi); // Plume fin
    px(ctx, standX - 5, standY - 34, 10, 3, '#09060b');
    px(ctx, standX - 4, standY - 33, 3, 2, '#38bdf8');
    px(ctx, standX + 1, standY - 33, 3, 2, '#38bdf8');
    // Tiered silver shoulder pauldrons & tapered cuirass
    px(ctx, standX - 18, standY - 25, 36, 10, '#09060b');
    px(ctx, standX - 20, standY - 26, 10, 9, '#e2e8f0');
    px(ctx, standX + 10, standY - 26, 10, 9, '#94a3b8');
    px(ctx, standX - 10, standY - 16, 20, 17, '#cbd5e1');
    px(ctx, standX - 3, standY - 20, 6, 6, aRamp.base); // Chest sapphire
    px(ctx, standX - 6, standY + 1, 12, 14, '#64748b');
    px(ctx, standX - 3, standY + 15, 6, 8, aRamp.base); // Spectral wisp
    // Extending Needle Stand Rapier thrust forward!
    px(ctx, standX - 36, standY - 12, 24, 3, '#f8fafc');
    px(ctx, standX - 39, standY - 11, 5, 1, '#ffffff');
    px(ctx, standX - 14, standY - 15, 5, 9, '#fbbf24');
  } else if (def.standShape === 'serpent') {
    // Hierophant / Coiled Ophidian Stand with segmented tail & visor crystal
    // Coiling serpentine spirit tail behind
    px(ctx, standX + 8, standY - 2, 16, 10, aRamp.ink);
    px(ctx, standX + 9, standY - 1, 14, 8, aRamp.sh);
    px(ctx, standX + 2, standY + 7, 16, 9, aRamp.base);
    px(ctx, standX - 8, standY + 14, 14, 7, aRamp.hi);
    px(ctx, standX - 14, standY + 19, 8, 5, sRamp.base);
    // Slender armored torso with diamond mosaic pattern
    px(ctx, standX - 13, standY - 24, 26, 12, aRamp.ink);
    px(ctx, standX - 12, standY - 23, 24, 10, aRamp.base);
    px(ctx, standX - 9, standY - 13, 18, 16, aRamp.sh);
    px(ctx, standX - 6, standY - 20, 12, 2, sRamp.hi);
    px(ctx, standX - 4, standY - 15, 8, 2, sRamp.hi);
    // Sleek faceted melon/visor helmet with gold band
    px(ctx, standX - 7, standY - 39, 14, 14, '#09060b');
    px(ctx, standX - 6, standY - 38, 12, 12, aRamp.hi);
    px(ctx, standX - 6, standY - 33, 12, 4, '#09060b');
    px(ctx, standX - 4, standY - 32, 3, 2, '#fef08a');
    px(ctx, standX + 1, standY - 32, 3, 2, '#fef08a');
    px(ctx, standX - 2, standY - 37, 4, 3, sRamp.hi);
    // Ribbon tentacle lash forward
    px(ctx, standX - 26, standY - 14, 14, 3, aRamp.hi);
    px(ctx, standX - 31, standY - 11, 7, 3, sRamp.base);
  } else if (def.standShape === 'sovereign') {
    // Winged Requiem Stand with layered feathered pinions & spiked crown
    for (let w = 0; w < 5; w++) {
      px(ctx, standX - 28 + w * 3, standY - 29 + w * 4, 14 - w * 2, 4, sRamp.base);
      px(ctx, standX - 27 + w * 3, standY - 29 + w * 4, 8, 1, sRamp.hi);
      px(ctx, standX + 14 - w, standY - 29 + w * 4, 14 - w * 2, 4, sRamp.base);
    }
    px(ctx, standX - 15, standY - 23, 30, 12, aRamp.ink);
    px(ctx, standX - 13, standY - 22, 26, 10, aRamp.base);
    px(ctx, standX - 9, standY - 12, 18, 19, aRamp.sh);
    px(ctx, standX - 7, standY - 19, 14, 13, aRamp.hi);
    px(ctx, standX - 2, standY - 16, 4, 6, '#fde047'); // Imperial chest cross
    px(ctx, standX - 7, standY - 37, 14, 14, '#fef08a');
    px(ctx, standX - 5, standY - 42, 2, 5, '#fbbf24');
    px(ctx, standX - 1, standY - 44, 2, 7, '#fef08a');
    px(ctx, standX + 3, standY - 42, 2, 5, '#fbbf24');
    px(ctx, standX - 5, standY - 31, 4, 2, '#09060b');
    px(ctx, standX + 1, standY - 31, 4, 2, '#09060b');
    px(ctx, standX - 4, standY - 31, 2, 2, '#ffffff');
    px(ctx, standX + 2, standY - 31, 2, 2, '#ffffff');
  } else if (def.standShape === 'clockwork') {
    // Chronos Gear Halo + Brass-Trimmed Timepiece Stand
    ctx.strokeStyle = sRamp.hi;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(standX, standY - 19, 22, 0, Math.PI * 2);
    ctx.stroke();
    for (let t = 0; t < 8; t++) {
      const ang = (t / 8) * Math.PI * 2;
      px(ctx, standX + Math.cos(ang) * 22 - 1, standY - 19 + Math.sin(ang) * 22 - 1, 3, 3, '#fbbf24');
    }
    px(ctx, standX - 15, standY - 23, 30, 12, aRamp.base);
    px(ctx, standX - 9, standY - 11, 18, 22, aRamp.sh);
    px(ctx, standX - 6, standY - 18, 12, 12, '#0f172a');
    px(ctx, standX - 1, standY - 17, 2, 6, '#fde047');
    px(ctx, standX, standY - 12, 5, 2, '#fde047');
    px(ctx, standX - 7, standY - 37, 14, 14, sRamp.base);
    px(ctx, standX - 5, standY - 31, 3, 2, '#ffffff');
    px(ctx, standX + 2, standY - 31, 3, 2, '#ffffff');
  } else {
    // Sculpted Muscular CPS3 Brawler Stand (Star Platinum / The World!)
    // Billowing Star Platinum Scarf streaming right
    px(ctx, standX + 6, standY - 28, 16, 6, sRamp.ink);
    px(ctx, standX + 7, standY - 27, 14, 4, sRamp.base);
    px(ctx, standX + 17, standY - 24, 9, 5, sRamp.sh);
    // Broad sculpted shoulder pauldrons + chest + tapered waist + ORA fists
    px(ctx, standX - 19, standY - 24, 38, 12, aRamp.ink);
    px(ctx, standX - 18, standY - 23, 36, 10, aRamp.base);
    // Contoured Spiked Shoulder Pauldrons
    px(ctx, standX - 22, standY - 26, 10, 11, aRamp.ink);
    px(ctx, standX - 21, standY - 25, 8, 9, sRamp.base);
    px(ctx, standX - 20, standY - 25, 5, 4, sRamp.hi);
    px(ctx, standX - 24, standY - 27, 4, 3, '#fde047');
    px(ctx, standX + 12, standY - 26, 10, 11, aRamp.ink);
    px(ctx, standX + 13, standY - 25, 8, 9, sRamp.sh);
    px(ctx, standX + 14, standY - 25, 5, 4, sRamp.base);
    px(ctx, standX + 20, standY - 27, 4, 3, '#fde047');
    // Chiseled torso, pec separation & six-pack abs
    px(ctx, standX - 12, standY - 13, 24, 14, aRamp.ink);
    px(ctx, standX - 11, standY - 13, 22, 13, aRamp.base);
    px(ctx, standX - 9, standY - 21, 18, 9, aRamp.hi);
    px(ctx, standX - 1, standY - 20, 2, 8, aRamp.sh);
    px(ctx, standX - 5, standY - 10, 4, 3, aRamp.hi);
    px(ctx, standX + 1, standY - 10, 4, 3, aRamp.hi);
    px(ctx, standX - 5, standY - 6, 4, 3, aRamp.sh);
    px(ctx, standX + 1, standY - 6, 4, 3, aRamp.sh);
    // Tapered waist & ethereal fading spirit tail
    px(ctx, standX - 8, standY + 1, 16, 11, aRamp.sh);
    px(ctx, standX - 5, standY + 12, 10, 9, aRamp.base);
    px(ctx, standX - 2, standY + 21, 4, 6, aRamp.hi);
    // Pair of glowing knuckle-studded ORA fists thrust forward!
    px(ctx, standX - 29, standY - 14, 11, 10, aRamp.ink);
    px(ctx, standX - 28, standY - 13, 9, 8, aRamp.hi);
    px(ctx, standX - 28, standY - 10, 3, 5, '#fde047'); // Brass knuckles
    px(ctx, standX - 24, standY + 1, 10, 9, aRamp.ink);
    px(ctx, standX - 23, standY + 2, 8, 7, aRamp.base);
    px(ctx, standX - 23, standY + 4, 3, 4, '#fbbf24');
    // Tapered Stand Armored Helm + Flowing Spiky Stand Mane
    px(ctx, standX - 8, standY - 40, 16, 15, aRamp.ink);
    px(ctx, standX - 6, standY - 26, 12, 3, aRamp.ink);
    px(ctx, standX - 7, standY - 39, 14, 13, sRamp.base);
    px(ctx, standX - 5, standY - 26, 10, 2, sRamp.sh);
    px(ctx, standX - 4, standY - 47, 8, 8, aRamp.hi);
    px(ctx, standX + 2, standY - 44, 7, 6, aRamp.base);
    px(ctx, standX - 6, standY - 34, 5, 3, '#09060b');
    px(ctx, standX + 1, standY - 34, 5, 3, '#09060b');
    px(ctx, standX - 5, standY - 33, 3, 2, '#ffffff');
    px(ctx, standX + 2, standY - 33, 3, 2, '#ffffff');
  }
  ctx.restore();

  // 2. Towering Chiseled JoJo Villain Body (Center-Left at X=44, Base Y=110)
  const bx = 44;
  const by = 110;
  const lean = pose === 'attack' ? -5 : pose === 'windup' ? 4 : 0;
  const expr: AnimeExpression =
    pose === 'attack' ? 'wryyy' : pose === 'ko' ? 'grit' : pose === 'windup' ? 'menacing' : 'smirk';

  // Sculpted Dynamic JoJo Staggered Stance Boots & Buckled Shin Plates
  px(ctx, bx - 16, by - 33, 11, 24, '#09060b');
  px(ctx, bx + 4, by - 33, 11, 24, '#09060b');
  px(ctx, bx - 15, by - 32, 9, 22, '#1e1b2e');
  px(ctx, bx + 5, by - 32, 9, 22, '#18181b');
  px(ctx, bx - 14, by - 31, 3, 12, '#334155'); // Thigh highlight
  px(ctx, bx + 6, by - 31, 3, 12, '#27272a');
  px(ctx, bx - 14, by - 22, 7, 4, sRamp.hi); // Sculpted knee guard
  px(ctx, bx + 6, by - 22, 7, 4, sRamp.base);
  // Pointed high-fashion JoJo boots with brass spur heel & buckle strap
  px(ctx, bx - 19, by - 10, 14, 10, '#09060b');
  px(ctx, bx - 18, by - 9, 11, 8, sRamp.sh);
  px(ctx, bx - 17, by - 9, 6, 5, sRamp.base);
  px(ctx, bx - 18, by - 6, 4, 2, '#fbbf24'); // Boot buckle
  px(ctx, bx + 3, by - 10, 14, 10, '#09060b');
  px(ctx, bx + 4, by - 9, 11, 8, sRamp.sh);
  px(ctx, bx + 6, by - 9, 6, 5, sRamp.base);
  px(ctx, bx + 12, by - 4, 3, 2, '#fbbf24'); // Heel spur

  // Flowing Dynamic Outfit Behind & Over Villain across all 6 CoatStyles!
  if (def.coatStyle === 'cape' || def.coatStyle === 'trench') {
    px(ctx, bx + 8 + lean, by - 60, 17, 19, pRamp.ink);
    px(ctx, bx + 12 + lean, by - 41, 17, 19, pRamp.ink);
    px(ctx, bx + 15 + lean, by - 22, 15, 13, pRamp.ink);
    px(ctx, bx + 9 + lean, by - 59, 15, 18, pRamp.deep);
    px(ctx, bx + 13 + lean, by - 41, 15, 18, pRamp.sh);
    px(ctx, bx + 16 + lean, by - 22, 13, 11, pRamp.base);
    px(ctx, bx + 19 + lean, by - 35, 3, 18, pRamp.hi);
    px(ctx, bx + 16 + lean, by - 13, 12, 2, '#fbbf24');
  } else if (def.coatStyle === 'spiked_mantle') {
    px(ctx, bx - 23 + lean, by - 70, 10, 10, sRamp.base);
    px(ctx, bx - 26 + lean, by - 74, 5, 5, sRamp.hi);
    px(ctx, bx + 13 + lean, by - 70, 10, 10, sRamp.base);
    px(ctx, bx + 21 + lean, by - 74, 5, 5, sRamp.hi);
  } else if (def.coatStyle === 'robes') {
    // Sweeping warlock/cardinal split lower vestments over boots
    px(ctx, bx - 16 + lean, by - 35, 32, 23, pRamp.ink);
    px(ctx, bx - 15 + lean, by - 34, 30, 21, pRamp.sh);
    px(ctx, bx - 5 + lean, by - 34, 10, 20, sRamp.base);
    px(ctx, bx - 15 + lean, by - 15, 30, 2, '#fbbf24');
  } else if (def.coatStyle === 'armor') {
    // Layered gothic steel shoulder pauldrons & tassets
    px(ctx, bx - 21 + lean, by - 67, 11, 11, '#09060b');
    px(ctx, bx - 20 + lean, by - 66, 9, 9, '#94a3b8');
    px(ctx, bx - 19 + lean, by - 66, 6, 4, '#e2e8f0');
    px(ctx, bx + 10 + lean, by - 67, 11, 11, '#09060b');
    px(ctx, bx + 11 + lean, by - 66, 9, 9, '#94a3b8');
    px(ctx, bx + 12 + lean, by - 66, 6, 4, '#cbd5e1');
  }

  // Broad Shoulders + Tapered V-Shaped Heroic Waist + Gold Buttons & Chain
  px(ctx, bx - 17 + lean, by - 65, 34, 16, pRamp.ink);
  px(ctx, bx - 14 + lean, by - 49, 28, 12, pRamp.ink);
  px(ctx, bx - 15 + lean, by - 37, 30, 7, pRamp.ink);
  px(ctx, bx - 16 + lean, by - 64, 32, 15, def.coatStyle === 'vest' ? sRamp.base : pRamp.base);
  px(ctx, bx - 13 + lean, by - 49, 26, 12, def.coatStyle === 'vest' ? sRamp.sh : pRamp.base);
  px(ctx, bx - 16 + lean, by - 64, 5, 15, pRamp.hi);
  px(ctx, bx + 10 + lean, by - 64, 6, 15, pRamp.sh);
  // Gold lapel emblem pins & buttons
  px(ctx, bx - 11 + lean, by - 58, 3, 3, '#fbbf24');
  px(ctx, bx + 8 + lean, by - 58, 3, 3, '#fbbf24');
  px(ctx, bx - 10 + lean, by - 46, 2, 2, '#fef08a');
  px(ctx, bx + 8 + lean, by - 46, 2, 2, '#fef08a');
  // Open-Chest V-Neck + Sculpted Pecs, Abs & Medallion Necklace
  px(ctx, bx - 7 + lean, by - 64, 14, 15, skinRamp.base);
  px(ctx, bx - 5 + lean, by - 49, 10, 12, skinRamp.base);
  px(ctx, bx - 7 + lean, by - 64, 4, 15, skinRamp.sh);
  px(ctx, bx - 5 + lean, by - 55, 10, 2, skinRamp.ink);
  px(ctx, bx - 2 + lean, by - 52, 4, 11, skinRamp.sh);
  px(ctx, bx - 3 + lean, by - 61, 6, 2, '#fbbf24');
  px(ctx, bx - 1 + lean, by - 59, 3, 3, def.auraColor);
  // Ornate JoJo Waist Belt & Per-Boss Emblem Buckle ('star'|'clock'|'skull'|'diamond'|'eye'|'flame')
  px(ctx, bx - 14 + lean, by - 38, 28, 5, '#09060b');
  px(ctx, bx - 13 + lean, by - 37, 26, 3, sRamp.base);
  px(ctx, bx - 4 + lean, by - 39, 8, 6, '#fbbf24');
  if (def.emblem === 'skull') {
    px(ctx, bx - 2 + lean, by - 38, 4, 4, '#f8fafc');
    px(ctx, bx - 2 + lean, by - 37, 1, 1, '#09060b');
    px(ctx, bx + 1 + lean, by - 37, 1, 1, '#09060b');
  } else if (def.emblem === 'flame') {
    px(ctx, bx - 2 + lean, by - 39, 4, 5, '#f97316');
    px(ctx, bx - 1 + lean, by - 38, 2, 3, '#fef08a');
  } else if (def.emblem === 'eye') {
    px(ctx, bx - 3 + lean, by - 37, 6, 3, '#ffffff');
    px(ctx, bx - 1 + lean, by - 37, 2, 3, def.auraColor);
  } else {
    px(ctx, bx - 2 + lean, by - 38, 4, 4, def.auraColor);
  }
  // Dramatic High Upturned Coat Collars framing neck
  px(ctx, bx - 12 + lean, by - 73, 5, 16, sRamp.ink);
  px(ctx, bx - 11 + lean, by - 72, 4, 14, sRamp.base);
  px(ctx, bx + 7 + lean, by - 73, 5, 16, sRamp.ink);
  px(ctx, bx + 7 + lean, by - 72, 4, 14, sRamp.base);

  // Expressive JoJo Arms (Studded Wrist Cuffs + Dramatic Finger Point / Pose!)
  if (pose === 'attack') {
    px(ctx, bx - 38 + lean, by - 59, 24, 7, pRamp.ink);
    px(ctx, bx - 37 + lean, by - 58, 22, 5, skinRamp.base);
    px(ctx, bx - 24 + lean, by - 59, 4, 7, '#09060b'); // Studded cuff
    px(ctx, bx - 23 + lean, by - 58, 2, 5, '#fbbf24');
    px(ctx, bx - 43 + lean, by - 58, 6, 3, skinRamp.hi); // Pointing finger!
  } else {
    px(ctx, bx - 23 + lean, by - 62, 7, 14, pRamp.ink);
    px(ctx, bx - 22 + lean, by - 61, 5, 12, pRamp.base);
    px(ctx, bx - 27 + lean, by - 51, 8, 6, pRamp.ink);
    px(ctx, bx - 26 + lean, by - 50, 7, 4, skinRamp.base);
    px(ctx, bx - 23 + lean, by - 51, 3, 6, '#fbbf24'); // Wrist cuff
  }
  px(ctx, bx + 15 + lean, by - 62, 7, 19, pRamp.ink);
  px(ctx, bx + 16 + lean, by - 61, 5, 17, pRamp.sh);
  px(ctx, bx + 16 + lean, by - 46, 5, 3, '#fbbf24');

  // Chiseled Tapered JoJo Anime Head + Per-Boss Unique Facial Design
  const traits = getBossFacialTraits(def.index);
  const hx = bx - 8 + lean;
  const hy = by - 89;
  if (traits.jawShape === 'monolith') {
    px(ctx, hx - 2, hy - 1, 20, 21, '#09060b');
    px(ctx, hx - 1, hy, 18, 19, skinRamp.base);
  } else {
    px(ctx, hx - 1, hy - 1, 18, 17, '#09060b');
    px(ctx, hx + 1, hy + 16, 14, 4, '#09060b');
    px(ctx, hx + 3, hy + 19, 10, 3, '#09060b');
    px(ctx, hx, hy, 16, 16, skinRamp.base);
    px(ctx, hx + 2, hy + 16, 12, 3, skinRamp.base);
    px(ctx, hx + 4, hy + 19, 8, 2, skinRamp.base);
  }
  px(ctx, hx, hy, 16, 7, skinRamp.deep);
  px(ctx, hx + 11, hy + 7, 5, 10, skinRamp.sh);
  px(ctx, hx + 3, hy + 12, 2, 4, skinRamp.ink);
  px(ctx, hx + 5, hy + 8, 2, 5, skinRamp.sh);
  if (traits.faceMarking === 'lightning_scar' || traits.faceMarking === 'crimson_cross') {
    px(ctx, hx + 1, hy + 4, 2, 8, traits.scarColor);
  } else if (traits.faceMarking === 'pillar_tribal' || traits.faceMarking === 'royal_paint') {
    px(ctx, hx + 1, hy + 10, 3, 2, def.auraColor);
    px(ctx, hx + 11, hy + 10, 3, 2, def.auraColor);
  } else if (traits.faceMarking === 'gold_teardrop') {
    px(ctx, hx + 2, hy + 11, 2, 3, '#fbbf24');
  }
  const eyeH = expr === 'wryyy' || expr === 'grit' ? 3 : 2;
  px(ctx, hx + 1, hy + 6, 5, 2, '#09060b');
  px(ctx, hx + 8, hy + 6, 6, 2, '#09060b');
  if (traits.eyeDesign === 'cyber_visor') {
    px(ctx, hx + 1, hy + 7, 6, 4, '#09060b');
    px(ctx, hx + 2, hy + 8, 4, 2, traits.altEyeColor);
    px(ctx, hx + 9, hy + 8, 4, eyeH, '#ffffff');
    px(ctx, hx + 9, hy + 8, 2, eyeH, def.auraColor);
  } else if (traits.eyeDesign === 'bandaged_eye') {
    px(ctx, hx + 1, hy + 7, 6, 4, '#e2e8f0');
    px(ctx, hx + 9, hy + 8, 4, eyeH, '#ffffff');
    px(ctx, hx + 9, hy + 8, 2, eyeH, traits.altEyeColor);
  } else {
    px(ctx, hx + 2, hy + 8, 4, eyeH, '#ffffff');
    px(ctx, hx + 2, hy + 8, 2, eyeH, def.auraColor);
    px(ctx, hx + 9, hy + 8, 4, eyeH, '#ffffff');
    px(ctx, hx + 9, hy + 8, 2, eyeH, traits.eyeDesign === 'dual_heterochromia' ? traits.altEyeColor : def.auraColor);
    if (traits.eyeDesign === 'glowing_oracle') {
      px(ctx, hx + 6, hy + 3, 3, 2, traits.altEyeColor);
    }
  }
  if (traits.jawShape === 'masked_phantom') {
    px(ctx, hx + 1, hy + 13, 14, 6, '#1e293b');
    px(ctx, hx + 4, hy + 15, 6, 2, def.auraColor);
  } else if (expr === 'wryyy') {
    px(ctx, hx + 3, hy + 14, 10, 4, '#09060b');
    px(ctx, hx + 4, hy + 15, 8, 2, '#991b1b');
    px(ctx, hx + 4, hy + 15, 8, 1, '#ffffff');
    px(ctx, hx + 5, hy + 16, 1, 1, '#ffffff');
    px(ctx, hx + 10, hy + 16, 1, 1, '#ffffff');
  } else if (expr === 'grit') {
    px(ctx, hx + 4, hy + 15, 8, 3, '#09060b');
    px(ctx, hx + 5, hy + 16, 6, 1, '#ffffff');
  } else if (expr === 'smirk') {
    px(ctx, hx + 4, hy + 16, 5, 1, '#09060b');
    px(ctx, hx + 9, hy + 15, 2, 1, '#09060b');
    px(ctx, hx + 10, hy + 15, 1, 1, '#ffffff');
  } else {
    px(ctx, hx + 4, hy + 16, 6, 1, '#09060b');
  }
  if (traits.accessory === 'van_dyke_goatee') {
    px(ctx, hx + 6, hy + 18, 4, 4, '#09060b');
  } else if (traits.accessory === 'gold_earrings') {
    px(ctx, hx + 15, hy + 11, 2, 4, '#fbbf24');
  } else if (traits.accessory === 'steel_chinplate') {
    px(ctx, hx + 5, hy + 17, 6, 3, '#64748b');
  }

  // Sculpted Anime Hair & Headgear framing the face (with Mega Boss DIO & Undead Dread Knight bespoke flourishes!)
  if (def.megaArchetype === 'mega_dio') {
    // Spiky radiant golden-yellow DIO hair + green heart headband + glowing crimson eyes + twin vibrant swords!
    px(ctx, hx - 5, hy - 12, 6, 12, '#eab308');
    px(ctx, hx + 1, hy - 15, 7, 15, '#facc15');
    px(ctx, hx + 8, hy - 14, 7, 14, '#fef08a');
    px(ctx, hx + 14, hy - 10, 5, 11, '#eab308');
    px(ctx, hx - 1, hy - 2, 18, 3, '#09060b');
    px(ctx, hx + 1, hy - 1, 14, 2, '#eab308');
    px(ctx, hx + 5, hy - 2, 4, 3, '#22c55e');
    // Vibrant Dual Vampire Swords held at the ready!
    const swX = pose === 'attack' ? bx - 50 : bx - 36;
    const swY = pose === 'attack' ? by - 64 : by - 56;
    px(ctx, swX, swY, 22, 3, '#22d3ee');
    px(ctx, swX + 1, swY + 1, 20, 1, '#ffffff');
    px(ctx, swX + 20, swY - 2, 4, 7, '#fde047');
    px(ctx, swX + 4, swY + 12, 18, 3, '#f43f5e');
    px(ctx, swX + 5, swY + 13, 16, 1, '#fef08a');
  } else if (def.megaArchetype === 'mega_undead_knight') {
    // Horned Dread Skull Helm + Neon Soulfire Visor + Colossal Rune Greatsword!
    px(ctx, hx - 6, hy - 15, 5, 14, '#8b5cf6');
    px(ctx, hx - 5, hy - 14, 3, 11, '#f8fafc');
    px(ctx, hx + 17, hy - 15, 5, 14, '#8b5cf6');
    px(ctx, hx + 18, hy - 14, 3, 11, '#f8fafc');
    px(ctx, hx - 2, hy - 5, 20, 19, '#1e293b');
    px(ctx, hx, hy - 3, 16, 6, '#64748b');
    px(ctx, hx + 1, hy + 5, 14, 8, '#09060b');
    px(ctx, hx + 3, hy + 7, 4, 2, '#34d399');
    px(ctx, hx + 9, hy + 7, 4, 2, '#34d399');
    // Colossal glowing violet-cyan rune greatsword!
    const gsX = pose === 'attack' ? bx - 54 : bx - 38;
    const gsY = pose === 'attack' ? by - 72 : by - 64;
    px(ctx, gsX, gsY, 5, 36, '#09060b');
    px(ctx, gsX + 1, gsY + 1, 3, 34, '#8b5cf6');
    px(ctx, gsX + 2, gsY + 2, 1, 32, '#22d3ee');
    px(ctx, gsX - 4, gsY + 32, 13, 3, '#fbbf24');
    px(ctx, bx - 3 + lean, by - 58, 6, 6, '#e879f9'); // Glowing chest soulfire rune
  } else if (def.hatStyle === 'crown') {
    px(ctx, hx - 2, hy - 3, 20, 6, pRamp.sh);
    px(ctx, hx + 14, hy + 2, 4, 12, pRamp.deep);
    px(ctx, hx, hy - 8, 16, 6, '#f59e0b');
    px(ctx, hx, hy - 12, 3, 4, '#fbbf24');
    px(ctx, hx + 6, hy - 13, 4, 5, '#fef08a');
    px(ctx, hx + 13, hy - 12, 3, 4, '#fbbf24');
  } else if (def.hatStyle === 'pompadour') {
    px(ctx, hx - 6, hy - 8, 23, 9, '#1e1b4b');
    px(ctx, hx - 4, hy - 7, 17, 4, '#4338ca');
    px(ctx, hx - 3, hy - 6, 12, 2, '#818cf8');
  } else if (def.hatStyle === 'visor') {
    px(ctx, hx - 4, hy - 2, 20, 4, '#09060b');
    px(ctx, hx, hy - 8, 18, 7, sRamp.sh);
    px(ctx, hx + 3, hy - 6, 3, 3, '#fbbf24');
    px(ctx, hx + 13, hy - 4, 5, 10, '#18181b');
  } else if (def.hatStyle === 'tophat') {
    px(ctx, hx - 4, hy - 2, 24, 3, '#09060b');
    px(ctx, hx + 1, hy - 14, 14, 12, '#27272a');
    px(ctx, hx + 1, hy - 5, 14, 3, sRamp.base);
  } else if (def.hatStyle === 'halo_spikes') {
    px(ctx, hx - 3, hy - 9, 5, 9, sRamp.base);
    px(ctx, hx + 3, hy - 12, 5, 12, sRamp.hi);
    px(ctx, hx + 10, hy - 10, 6, 10, sRamp.base);
    px(ctx, hx + 2, hy - 2, 4, 3, '#22c55e');
  } else if (def.hatStyle === 'horns') {
    px(ctx, hx - 4, hy - 11, 4, 11, '#fef3c7');
    px(ctx, hx + 16, hy - 11, 4, 11, '#fef3c7');
    px(ctx, hx, hy - 4, 16, 5, sRamp.deep);
  } else if (def.hatStyle === 'samurai_crest') {
    px(ctx, hx - 2, hy - 6, 20, 7, '#1e293b');
    px(ctx, hx - 4, hy - 12, 5, 7, '#fbbf24');
    px(ctx, hx + 15, hy - 12, 5, 7, '#fbbf24');
  } else if (def.hatStyle === 'gyro_hat') {
    // Gyro Zeppeli feathered purple-brown hat + golden curls + emerald orbs + green-flaming Steel Ball!
    px(ctx, hx - 4, hy + 2, 5, 18, '#ca8a04'); // Blonde curls
    px(ctx, hx + 15, hy + 2, 5, 18, '#a16207');
    px(ctx, hx - 7, hy - 2, 30, 4, '#09060b'); // Wide cowboy brim
    px(ctx, hx - 6, hy - 1, 28, 2, '#6b21a8');
    px(ctx, hx - 1, hy - 13, 18, 12, '#09060b');
    px(ctx, hx, hy - 12, 16, 10, '#7e22ce');
    // Emerald orbs on Gyro hat band
    px(ctx, hx + 1, hy - 5, 3, 3, '#22c55e');
    px(ctx, hx + 7, hy - 5, 3, 3, '#4ade80');
    px(ctx, hx + 12, hy - 5, 3, 3, '#22c55e');
    // Spinning green flame Steel Ball held forward in hand!
    const sbX = pose === 'attack' ? bx - 52 : bx - 34;
    const sbY = pose === 'attack' ? by - 64 : by - 52;
    px(ctx, sbX - 4, sbY - 4, 18, 18, '#15803d');
    px(ctx, sbX - 2, sbY - 6, 14, 22, '#22c55e');
    px(ctx, sbX, sbY, 10, 10, '#16a34a');
    px(ctx, sbX + 2, sbY + 2, 6, 6, '#86efac');
    px(ctx, sbX + 4, sbY + 4, 2, 2, '#fef08a');
  } else {
    px(ctx, hx - 2, hy - 6, 20, 10, pRamp.sh);
  }

  // Resize cleanly for Corridor vs Native 1:1 for Battle!
  if (battleSize) {
    bossSpriteCache.set(key, c);
    return c;
  }

  const small = document.createElement('canvas');
  small.width = 62;
  small.height = 64;
  const sctx = small.getContext('2d')!;
  sctx.imageSmoothingEnabled = false;
  sctx.drawImage(c, 0, 0, 62, 64);
  bossSpriteCache.set(key, small);
  return small;
}

const warriorBattleCache = new Map<string, HTMLCanvasElement>();

/**
 * Baked native 1:1 pixel sprite (76x70) for Bastera Knight on the Pokemon battle dais.
 * Handcrafted SotN / CPS3 knight anatomy: scalloped crimson cloak, fluted steel cuirass
 * with leather baldric & royal crest, 3-lame brass pauldrons, armet visor breathing slots,
 * flowing 3-strand plume, and unique per-weapon forged blades.
 */
export function getBakedWarriorBattleSprite(
  weaponId: WeaponId,
  isSlashing: boolean,
  customization: WarriorCustomization = DEFAULT_WARRIOR_CUSTOMIZATION,
): HTMLCanvasElement {
  const crownTag = customization.crownEquipped ? customization.crownStyle ?? 'solaris_gold' : 'N';
  const key = `${weaponId}_${isSlashing ? 'atk' : 'idle'}_${customization.cloakColor}_${customization.armorColor}_${customization.visorColor}_${customization.plumeColor}_${customization.outfitStyle ?? 'knight_plate'}_${customization.headgearStyle ?? 'helm'}_${crownTag}`;
  const cached = warriorBattleCache.get(key);
  if (cached) return cached;
  if (warriorBattleCache.size > 40) {
    warriorBattleCache.clear();
  }

  const c = document.createElement('canvas');
  c.width = 76;
  c.height = 70;
  const ctx = c.getContext('2d')!;
  ctx.imageSmoothingEnabled = false;

  const cloakRamp = makeRamp(customization.cloakColor);
  const armorRamp = makeRamp(customization.armorColor);
  const plumeRamp = makeRamp(customization.plumeColor);
  const weapon = WEAPONS[weaponId];
  const bx = 28;
  const by = 65;

  // Flowing multi-fold customized royal cape with notched tattered hem & gold trim
  px(ctx, bx - 24, by - 42, 20, 30, '#09060b');
  px(ctx, bx - 23, by - 41, 18, 28, cloakRamp.deep);
  px(ctx, bx - 21, by - 40, 14, 22, cloakRamp.base);
  px(ctx, bx - 18, by - 39, 7, 13, cloakRamp.hi);
  px(ctx, bx - 26, by - 22, 10, 14, '#09060b');
  px(ctx, bx - 25, by - 21, 8, 12, cloakRamp.deep);
  px(ctx, bx - 23, by - 20, 5, 7, cloakRamp.base);
  px(ctx, bx - 24, by - 11, 14, 2, '#f59e0b'); // Gold cloak border hem

  // 1px dark manga ink outline around knight frame
  px(ctx, bx - 11, by - 51, 22, 41, '#09060b');

  // Heroic V-stance armored greaves, cuisses, flanged knee-cops & pointed sabatons
  px(ctx, bx - 10, by - 18, 8, 18, '#09060b');
  px(ctx, bx - 9, by - 17, 6, 16, armorRamp.sh);
  px(ctx, bx - 8, by - 16, 3, 12, armorRamp.base);
  px(ctx, bx + 2, by - 18, 8, 18, '#09060b');
  px(ctx, bx + 3, by - 17, 6, 16, armorRamp.base);
  px(ctx, bx + 5, by - 16, 3, 12, armorRamp.hi);
  px(ctx, bx - 10, by - 12, 7, 5, '#09060b');
  px(ctx, bx - 9, by - 11, 5, 3, '#d97706');
  px(ctx, bx + 2, by - 12, 8, 5, '#09060b');
  px(ctx, bx + 3, by - 11, 6, 3, '#fbbf24');
  px(ctx, bx - 12, by - 5, 10, 5, armorRamp.deep);
  px(ctx, bx + 2, by - 5, 12, 5, armorRamp.sh);
  px(ctx, bx + 6, by - 4, 6, 2, armorRamp.hi);

  // Cel-shaded fluted breastplate, diagonal leather baldric & gold crest
  px(ctx, bx - 10, by - 35, 20, 18, armorRamp.sh);
  px(ctx, bx - 9, by - 34, 9, 15, armorRamp.base);
  px(ctx, bx + 1, by - 34, 8, 13, armorRamp.hi);
  px(ctx, bx + 4, by - 33, 4, 8, '#f8fafc');
  for (let b = 0; b < 11; b++) {
    px(ctx, bx - 8 + b, by - 33 + b, 3, 2, '#78350f');
  }
  px(ctx, bx - 4, by - 29, 3, 3, '#fbbf24');
  // Customized royal tabard & tassets
  px(ctx, bx - 4, by - 24, 8, 9, cloakRamp.base);
  px(ctx, bx - 1, by - 23, 2, 6, '#fbbf24');
  px(ctx, bx - 10, by - 20, 20, 4, '#09060b');
  px(ctx, bx - 9, by - 19, 18, 2, '#d97706');
  px(ctx, bx - 2, by - 20, 4, 4, '#fde047');

  // 3-lame layered shoulder pauldrons
  px(ctx, bx - 15, by - 37, 10, 9, '#09060b');
  px(ctx, bx - 14, by - 36, 8, 3, '#f59e0b');
  px(ctx, bx - 14, by - 33, 7, 2, armorRamp.base);
  px(ctx, bx - 13, by - 31, 6, 2, '#d97706');
  px(ctx, bx - 12, by - 36, 3, 2, '#fef08a');
  px(ctx, bx + 5, by - 37, 10, 9, '#09060b');
  px(ctx, bx + 6, by - 36, 8, 3, '#d97706');
  px(ctx, bx + 6, by - 33, 7, 2, armorRamp.hi);
  px(ctx, bx + 7, by - 36, 4, 2, '#fde047');

  // Sculpted Armet Knight Helm with visor glow & 3-strand plume
  px(ctx, bx - 9, by - 50, 18, 15, armorRamp.sh);
  px(ctx, bx - 8, by - 49, 15, 4, '#f8fafc');
  px(ctx, bx - 2, by - 46, 11, 11, armorRamp.base);
  px(ctx, bx - 9, by - 47, 18, 2, '#d97706');
  px(ctx, bx - 1, by - 43, 10, 4, '#09060b');
  px(ctx, bx + 2, by - 42, 4, 2, isSlashing ? '#fef08a' : customization.visorColor);
  px(ctx, bx + 4, by - 42, 2, 1, '#ffffff');
  px(ctx, bx + 2, by - 38, 1, 2, '#09060b');
  px(ctx, bx + 4, by - 38, 1, 2, '#09060b');
  px(ctx, bx + 6, by - 38, 1, 2, '#09060b');
  px(ctx, bx - 8, by - 57, 14, 7, '#09060b');
  px(ctx, bx - 7, by - 56, 12, 5, plumeRamp.base);
  px(ctx, bx - 5, by - 56, 8, 2, plumeRamp.hi);
  px(ctx, bx - 15, by - 54, 9, 4, plumeRamp.sh);
  px(ctx, bx - 19, by - 50, 7, 3, plumeRamp.base);

  if (customization.crownEquipped) {
    if (customization.crownStyle === 'elf_emerald') {
      // Elf Sovereign Emerald & Mithril Leaf Crown perched atop helm!
      px(ctx, bx - 10, by - 59, 20, 5, '#09060b');
      px(ctx, bx - 9, by - 58, 18, 4, '#cbd5e1');
      px(ctx, bx - 9, by - 63, 3, 5, '#34d399');
      px(ctx, bx - 3, by - 66, 6, 8, '#10b981');
      px(ctx, bx - 1, by - 65, 2, 6, '#a7f3d0');
      px(ctx, bx + 6, by - 63, 3, 5, '#34d399');
      px(ctx, bx - 2, by - 57, 4, 2, '#fde047');
    } else {
      // Gleaming S-Rank Royal Sovereign Crown perched atop helm!
      px(ctx, bx - 9, by - 59, 18, 5, '#09060b');
      px(ctx, bx - 8, by - 58, 16, 4, '#f59e0b');
      px(ctx, bx - 8, by - 62, 3, 4, '#fbbf24');
      px(ctx, bx - 2, by - 64, 4, 6, '#fef08a');
      px(ctx, bx + 5, by - 62, 3, 4, '#fbbf24');
      px(ctx, bx - 1, by - 57, 2, 2, '#e11d48');
    }
  }

  // Equipped Weapon Blade + Gauntlet
  if (isSlashing) {
    px(ctx, bx + 11, by - 33, 8, 6, armorRamp.hi);
    px(ctx, bx + 17, by - 37, 5, 13, weapon.accentColor);
    if (weaponId === 'crescent') {
      px(ctx, bx + 20, by - 42, 20, 15, '#09060b');
      px(ctx, bx + 21, by - 41, 18, 13, weapon.color);
      px(ctx, bx + 24, by - 37, 10, 6, '#09060b');
    } else if (weaponId === 'fire_sword') {
      // Massive blazing crimson-orange Fire Sword horizontal inferno sweep
      px(ctx, bx + 19, by - 38, 28, 11, '#7f1d1d');
      px(ctx, bx + 20, by - 36, 26, 7, '#dc2626');
      px(ctx, bx + 21, by - 35, 24, 4, '#fb923c');
      px(ctx, bx + 22, by - 34, 19, 2, '#fef08a');
    } else {
      px(ctx, bx + 20, by - 35, 24, 5, '#09060b');
      px(ctx, bx + 21, by - 34, 22, 3, weapon.color);
      px(ctx, bx + 22, by - 34, 19, 1, '#ffffff');
    }
  } else {
    px(ctx, bx + 9, by - 31, 6, 6, armorRamp.base);
    px(ctx, bx + 11, by - 34, 4, 10, weapon.accentColor);
    if (weaponId === 'katana') {
      px(ctx, bx + 10, by - 32, 7, 2, '#fbbf24');
      for (let k = 0; k < 26; k++) {
        const curve = Math.floor((k * k) / 170);
        px(ctx, bx + 13 + curve, by - 33 - k, 3, 2, '#09060b');
        px(ctx, bx + 14 + curve, by - 33 - k, 2, 1, weapon.color);
      }
    } else if (weaponId === 'crescent') {
      px(ctx, bx + 13, by - 57, 4, 27, '#09060b');
      px(ctx, bx + 14, by - 56, 2, 25, '#94a3b8');
      px(ctx, bx + 16, by - 58, 7, 14, weapon.color);
      px(ctx, bx + 18, by - 55, 5, 8, '#ffffff');
    } else if (weaponId === 'fire_sword') {
      // OP Fire Sword: jagged crimson-orange flame greatsword with molten yellow spine!
      px(ctx, bx + 10, by - 34, 9, 3, '#dc2626');
      px(ctx, bx + 13, by - 63, 7, 30, '#450a0a');
      px(ctx, bx + 14, by - 62, 5, 28, '#dc2626');
      px(ctx, bx + 15, by - 61, 4, 26, '#fb923c');
      px(ctx, bx + 16, by - 59, 2, 22, '#fde047');
      px(ctx, bx + 12, by - 52, 2, 4, '#f97316');
      px(ctx, bx + 19, by - 46, 2, 5, '#fb923c');
      px(ctx, bx + 12, by - 40, 2, 4, '#ef4444');
    } else if (weaponId === 'runeblade') {
      px(ctx, bx + 13, by - 60, 6, 30, '#09060b');
      px(ctx, bx + 14, by - 59, 4, 28, weapon.color);
      px(ctx, bx + 15, by - 56, 2, 3, '#c084fc');
      px(ctx, bx + 15, by - 49, 2, 3, '#e879f9');
      px(ctx, bx + 15, by - 42, 2, 3, '#c084fc');
    } else {
      px(ctx, bx + 13, by - 59, 5, 29, '#09060b');
      px(ctx, bx + 14, by - 58, 3, 27, weapon.color);
      px(ctx, bx + 15, by - 56, 1, 23, '#ffffff');
      px(ctx, bx + 12, by - 32, 2, 2, '#ef4444');
    }
  }

  warriorBattleCache.set(key, c);
  return c;
}

const itemIconCache = new Map<string, HTMLCanvasElement>();
const weaponIconCache = new Map<WeaponId, HTMLCanvasElement>();
const skillIconCache = new Map<SkillId, HTMLCanvasElement>();

/**
 * Baked 64x64 high-resolution pixel-art item icons for Inventory & Battle Potion slots.
 */
export function getBakedItemIcon(itemId: string): HTMLCanvasElement {
  const existing = itemIconCache.get(itemId);
  if (existing) return existing;

  const c = document.createElement('canvas');
  c.width = 64;
  c.height = 64;
  const ctx = c.getContext('2d')!;
  ctx.imageSmoothingEnabled = false;

  // Ornate gothic velvet slot frame with gilded inner corner bevels
  px(ctx, 0, 0, 64, 64, '#0c070a');
  px(ctx, 2, 2, 60, 60, '#180e13');
  px(ctx, 4, 4, 56, 56, '#21131a');
  px(ctx, 4, 4, 6, 2, '#92400e');
  px(ctx, 54, 4, 6, 2, '#92400e');
  px(ctx, 4, 58, 6, 2, '#92400e');
  px(ctx, 54, 58, 6, 2, '#92400e');

  if (
    itemId === 'crimson_vial' ||
    itemId === 'hi_ruby_potion' ||
    itemId === 'royal_elixir_hp' ||
    itemId === 'fury_draught' ||
    itemId === 'titan_crimson_tonic'
  ) {
    const bodyDark =
      itemId === 'hi_ruby_potion'
        ? '#881337'
        : itemId === 'royal_elixir_hp'
          ? '#064e3b'
          : itemId === 'fury_draught'
            ? '#4c1d95'
            : itemId === 'titan_crimson_tonic'
              ? '#164e63'
              : '#7f1d1d';
    const liqMid =
      itemId === 'hi_ruby_potion'
        ? '#f43f5e'
        : itemId === 'royal_elixir_hp'
          ? '#10b981'
          : itemId === 'fury_draught'
            ? '#a855f7'
            : itemId === 'titan_crimson_tonic'
              ? '#06b6d4'
              : '#ef4444';
    const liqHi =
      itemId === 'hi_ruby_potion'
        ? '#fda4af'
        : itemId === 'royal_elixir_hp'
          ? '#6ee7b7'
          : itemId === 'fury_draught'
            ? '#e879f9'
            : itemId === 'titan_crimson_tonic'
              ? '#67e8f9'
              : '#f87171';
    // Cork & brass neck collar
    px(ctx, 26, 6, 12, 8, '#09060b');
    px(ctx, 28, 8, 8, 6, '#d97706');
    px(ctx, 29, 8, 3, 5, '#fbbf24');
    px(ctx, 22, 14, 20, 8, '#09060b');
    px(ctx, 24, 15, 16, 6, '#94a3b8');
    px(ctx, 25, 16, 14, 2, '#e2e8f0');
    px(ctx, 26, 20, 12, 6, '#475569');
    // Round apothecary glass flask with faceted ink silhouette
    px(ctx, 16, 25, 32, 30, '#09060b');
    px(ctx, 12, 30, 40, 21, '#09060b');
    px(ctx, 14, 31, 36, 19, '#1e293b');
    px(ctx, 18, 27, 28, 26, '#334155');
    // Glowing alchemical liquid + bright meniscus
    px(ctx, 16, 35, 32, 14, bodyDark);
    px(ctx, 18, 32, 28, 19, bodyDark);
    px(ctx, 17, 36, 30, 12, liqMid);
    px(ctx, 20, 39, 24, 8, liqHi);
    px(ctx, 18, 35, 28, 2, '#ffffff');
    // Crisp specular glass shine & rising bubbles
    px(ctx, 18, 29, 4, 16, '#ffffff');
    px(ctx, 22, 28, 3, 5, '#e0f2fe');
    px(ctx, 36, 40, 4, 4, '#fef08a');
    px(ctx, 30, 44, 3, 3, '#ffffff');
    if (itemId === 'fury_draught' || itemId === 'titan_crimson_tonic' || itemId === 'royal_elixir_hp') {
      px(ctx, 8, 18, 6, 3, liqHi);
      px(ctx, 10, 16, 2, 7, liqHi);
      px(ctx, 50, 20, 6, 3, '#fde047');
      px(ctx, 52, 18, 2, 7, '#fde047');
    }
  } else if (itemId === 'royal_ember') {
    px(ctx, 25, 8, 14, 8, '#fef08a');
    px(ctx, 20, 15, 24, 12, '#f97316');
    px(ctx, 14, 24, 36, 26, '#09060b');
    px(ctx, 16, 26, 32, 22, '#9a3412');
    px(ctx, 20, 21, 24, 22, '#ea580c');
    px(ctx, 24, 25, 16, 14, '#fbbf24');
    px(ctx, 27, 28, 10, 8, '#fef08a');
    px(ctx, 29, 30, 5, 4, '#ffffff');
    px(ctx, 11, 18, 4, 4, '#fbbf24');
    px(ctx, 48, 22, 4, 4, '#fde047');
  } else if (itemId === 'ruin_shard') {
    px(ctx, 27, 6, 10, 50, '#09060b');
    px(ctx, 19, 14, 26, 34, '#09060b');
    px(ctx, 14, 22, 36, 18, '#09060b');
    px(ctx, 21, 16, 22, 30, '#047857');
    px(ctx, 16, 24, 32, 14, '#10b981');
    px(ctx, 25, 12, 14, 36, '#34d399');
    px(ctx, 26, 16, 5, 24, '#a7f3d0');
    px(ctx, 30, 24, 4, 10, '#ffffff');
    px(ctx, 12, 38, 10, 6, '#22c55e');
  } else if (itemId === 'magma_core') {
    px(ctx, 12, 12, 40, 40, '#09060b');
    px(ctx, 14, 14, 36, 36, '#291515');
    px(ctx, 18, 18, 28, 28, '#451a14');
    px(ctx, 25, 15, 5, 34, '#ea580c');
    px(ctx, 15, 28, 34, 5, '#f97316');
    px(ctx, 22, 24, 18, 12, '#fde047');
    px(ctx, 27, 27, 8, 6, '#ffffff');
  } else if (itemId === 'orb_flame' || itemId === 'orb_wind' || itemId === 'orb_electric') {
    const outer = itemId === 'orb_flame' ? '#9a3412' : itemId === 'orb_wind' ? '#0f766e' : '#a16207';
    const mid = itemId === 'orb_flame' ? '#ea580c' : itemId === 'orb_wind' ? '#14b8a6' : '#eab308';
    const hi = itemId === 'orb_flame' ? '#fbbf24' : itemId === 'orb_wind' ? '#5eead4' : '#fef08a';
    // Faceted spherical shading
    px(ctx, 10, 10, 44, 44, '#09060b');
    px(ctx, 12, 12, 40, 40, outer);
    px(ctx, 15, 14, 34, 34, mid);
    px(ctx, 18, 16, 26, 26, hi);
    px(ctx, 20, 18, 12, 12, '#ffffff');
    if (itemId === 'orb_flame') {
      px(ctx, 26, 22, 12, 18, '#fef08a');
      px(ctx, 9, 16, 6, 6, '#fb923c');
      px(ctx, 48, 18, 6, 6, '#fde047');
    } else if (itemId === 'orb_wind') {
      px(ctx, 16, 24, 28, 5, '#ccfbf1');
      px(ctx, 18, 33, 28, 5, '#99f6e4');
      px(ctx, 8, 26, 8, 4, '#5eead4');
      px(ctx, 48, 34, 8, 4, '#5eead4');
    } else {
      px(ctx, 30, 18, 10, 6, '#ffffff');
      px(ctx, 25, 24, 11, 6, '#fef9c3');
      px(ctx, 23, 30, 16, 6, '#ffffff');
      px(ctx, 29, 36, 10, 8, '#38bdf8');
      px(ctx, 8, 14, 6, 4, '#38bdf8');
      px(ctx, 50, 16, 6, 4, '#7dd3fc');
    }
  } else if (itemId.startsWith('rank_badge_')) {
    const rank = itemId.replace('rank_badge_', '').toUpperCase();
    const badgeColor =
      rank === 'S' ? '#fbbf24' : rank === 'A' ? '#e11d48' : rank === 'B' ? '#a855f7' : rank === 'C' ? '#3b82f6' : '#94a3b8';
    px(ctx, 10, 10, 44, 44, '#09060b');
    px(ctx, 12, 12, 40, 40, badgeColor);
    px(ctx, 17, 17, 30, 30, '#1e1b2e');
    px(ctx, 19, 19, 26, 2, '#fde047');
    ctx.fillStyle = '#fef08a';
    ctx.font = 'bold 22px monospace';
    ctx.textAlign = 'center';
    ctx.fillText(rank, 32, 40);
  } else {
    px(ctx, 12, 10, 40, 30, '#09060b');
    px(ctx, 16, 40, 32, 10, '#09060b');
    px(ctx, 22, 50, 20, 6, '#09060b');
    px(ctx, 14, 12, 36, 26, '#fbbf24');
    px(ctx, 18, 38, 28, 10, '#d97706');
    px(ctx, 24, 48, 16, 6, '#b45309');
    px(ctx, 18, 16, 28, 22, '#9f1239');
    px(ctx, 22, 38, 20, 8, '#7f1d1d');
    px(ctx, 28, 20, 8, 20, '#fde047');
    px(ctx, 22, 26, 20, 6, '#fde047');
  }

  itemIconCache.set(itemId, c);
  return c;
}

const weaponWorldCache = new Map<WeaponId, HTMLCanvasElement>();

/**
 * Baked 24x64 high-res pixel sprite for held weapons, Armory displays & slash windups!
 */
export function getBakedWeaponWorldSprite(weaponId: WeaponId): HTMLCanvasElement {
  const existing = weaponWorldCache.get(weaponId);
  if (existing) return existing;

  const wDef = WEAPONS[weaponId] ?? WEAPONS.claymore;
  const W = 24;
  const H = 64;
  const c = document.createElement('canvas');
  c.width = W;
  c.height = H;
  const ctx = c.getContext('2d')!;
  ctx.imageSmoothingEnabled = false;

  const bladeRamp = makeRamp(wDef.color);
  const accentRamp = makeRamp(wDef.accentColor);
  const cx = 12;

  // Hilt & Pommel at bottom (y=48..62)
  px(ctx, cx - 2, 50, 4, 10, '#09060b');
  px(ctx, cx - 1, 51, 2, 8, '#78350f');
  px(ctx, cx - 1, 53, 2, 1, '#b45309');
  px(ctx, cx - 1, 56, 2, 1, '#b45309');
  px(ctx, cx - 3, 59, 6, 4, '#09060b');
  px(ctx, cx - 2, 60, 4, 2, '#fbbf24');

  // Ornate Crossguard (y=44..50)
  if (weaponId === 'katana' || weaponId === 'thunder_odachi') {
    px(ctx, cx - 6, 45, 12, 4, '#09060b');
    px(ctx, cx - 5, 46, 10, 2, accentRamp.base);
    px(ctx, cx - 4, 46, 8, 1, '#fde047');
  } else if (weaponId === 'rapier' || weaponId === 'emerald_zephyr') {
    px(ctx, cx - 7, 45, 14, 5, '#09060b');
    px(ctx, cx - 6, 46, 12, 3, '#fbbf24');
    px(ctx, cx - 4, 47, 8, 3, accentRamp.base);
  } else {
    px(ctx, cx - 8, 44, 16, 6, '#09060b');
    px(ctx, cx - 7, 45, 14, 4, accentRamp.sh);
    px(ctx, cx - 6, 45, 12, 2, accentRamp.hi);
    px(ctx, cx - 1, 45, 2, 3, '#fef08a');
  }

  // Distinct High-Res Blade Silhouette (y=4..45)
  if (weaponId === 'crimson_reaper') {
    // Long curved Bloodmoon War Scythe
    px(ctx, cx - 2, 10, 4, 38, '#09060b');
    px(ctx, cx - 1, 11, 2, 36, '#78350f');
    px(ctx, cx - 10, 4, 20, 12, '#09060b');
    px(ctx, cx - 9, 5, 18, 7, bladeRamp.base);
    px(ctx, cx - 9, 5, 16, 3, '#ffffff');
    px(ctx, cx - 10, 12, 6, 7, bladeRamp.sh);
    px(ctx, cx - 11, 16, 4, 4, '#fef08a');
  } else if (weaponId === 'azure_glaive') {
    // Frost-steel Polearm Halberd with crescent axe head + lance tip
    px(ctx, cx - 2, 18, 4, 30, '#09060b');
    px(ctx, cx - 1, 19, 2, 28, '#475569');
    px(ctx, cx - 3, 4, 6, 18, '#09060b');
    px(ctx, cx - 2, 6, 4, 15, bladeRamp.base);
    px(ctx, cx - 1, 7, 2, 13, '#e0f2fe');
    px(ctx, cx + 2, 12, 8, 14, '#09060b');
    px(ctx, cx + 2, 13, 6, 12, bladeRamp.hi);
    px(ctx, cx + 6, 14, 2, 10, '#ffffff');
  } else if (weaponId === 'katana' || weaponId === 'thunder_odachi') {
    // Sleek curved katana / odachi with luminous hamon edge
    const bw = weaponId === 'thunder_odachi' ? 5 : 4;
    for (let y = 5; y < 45; y++) {
      const curve = Math.floor(((45 - y) * (45 - y)) / 420);
      px(ctx, cx - 2 + curve, y, bw + 2, 2, '#09060b');
      px(ctx, cx - 1 + curve, y, bw, 1, bladeRamp.sh);
      px(ctx, cx + curve, y, bw - 1, 1, bladeRamp.base);
      px(ctx, cx + bw - 2 + curve, y, 1, 1, '#ffffff');
    }
  } else if (weaponId === 'fire_sword') {
    // Jagged blazing Flame Greatsword with white-hot magma spine
    for (let y = 6; y < 45; y++) {
      const serrate = y % 6 < 3 ? 1 : 0;
      px(ctx, cx - 4 - serrate, y, 8 + serrate * 2, 2, '#09060b');
      px(ctx, cx - 3 - serrate, y, 6 + serrate * 2, 1, '#dc2626');
      px(ctx, cx - 2, y, 4, 1, '#fb923c');
      px(ctx, cx - 1, y, 2, 1, '#fef08a');
    }
    px(ctx, cx - 2, 3, 4, 4, '#fef08a');
    px(ctx, cx - 1, 2, 2, 2, '#ffffff');
  } else if (weaponId === 'crescent' || weaponId === 'venom_twinblade') {
    // Curved double-edge or dual-crescent saber
    for (let y = 7; y < 45; y++) {
      const sw = Math.round(Math.sin(((45 - y) / 38) * Math.PI) * 3);
      px(ctx, cx - 3 + sw, y, 6, 2, '#09060b');
      px(ctx, cx - 2 + sw, y, 4, 1, bladeRamp.base);
      px(ctx, cx + sw, y, 2, 1, '#ffffff');
    }
  } else if (weaponId === 'rapier' || weaponId === 'emerald_zephyr') {
    // Needle-sharp tapering foil/lance
    px(ctx, cx - 2, 4, 4, 41, '#09060b');
    px(ctx, cx - 1, 5, 2, 40, bladeRamp.base);
    px(ctx, cx, 5, 1, 39, '#ffffff');
  } else {
    // Claymore / Runeblade / Solar Excalibur: broad beveled greatsword w/ fuller
    const halfW = weaponId === 'runeblade' || weaponId === 'solar_excalibur' ? 4 : 3;
    px(ctx, cx - halfW - 1, 8, halfW * 2 + 2, 37, '#09060b');
    px(ctx, cx - 2, 4, 4, 5, '#09060b');
    px(ctx, cx - 1, 5, 2, 4, '#ffffff');
    px(ctx, cx - halfW, 9, halfW, 35, bladeRamp.hi);
    px(ctx, cx, 9, halfW, 35, bladeRamp.sh);
    px(ctx, cx - 1, 13, 2, 28, accentRamp.base); // Glowing central fuller rune
    px(ctx, cx - halfW, 9, 1, 34, '#ffffff');
  }

  weaponWorldCache.set(weaponId, c);
  return c;
}

/**
 * Baked 64x64 crisp pixel-art sword style sprites for Weapons inventory tab & Armory Showcase.
 */
export function getBakedWeaponIcon(weaponId: WeaponId): HTMLCanvasElement {
  const existing = weaponIconCache.get(weaponId);
  if (existing) return existing;

  const c = document.createElement('canvas');
  c.width = 64;
  c.height = 64;
  const ctx = c.getContext('2d')!;
  ctx.imageSmoothingEnabled = false;

  const weapon = WEAPONS[weaponId] ?? WEAPONS.claymore;
  const bladeRamp = makeRamp(weapon.color);
  const accentRamp = makeRamp(weapon.accentColor);

  // Ornate dark velvet slot frame with beveled corners
  px(ctx, 0, 0, 64, 64, '#0c070a');
  px(ctx, 2, 2, 60, 60, '#180d12');
  px(ctx, 4, 4, 56, 56, '#211219');
  // Subtle diagonal forge aura behind blade
  px(ctx, 18, 18, 28, 28, 'rgba(255, 255, 255, 0.03)');

  const diagBlade = (
    len: number,
    width: number,
    curveDiv: number,
    serrated = false,
  ) => {
    for (let i = 0; i < len; i++) {
      const curve = curveDiv > 0 ? Math.floor((i * i) / curveDiv) : 0;
      const sx = 14 + i;
      const sy = 48 - i - curve;
      const w = width + (serrated && i % 5 === 2 ? 2 : 0);
      px(ctx, sx - 1, sy - 1, w + 2, w + 2, '#09060b');
      px(ctx, sx, sy, w, w, bladeRamp.sh);
      px(ctx, sx, sy, Math.max(2, w - 1), Math.max(2, w - 1), bladeRamp.base);
      px(ctx, sx, sy, Math.max(1, Math.floor(w / 2)), Math.max(1, Math.floor(w / 2)), '#ffffff');
      if (i > 4 && i < len - 5 && i % 4 === 0 && width >= 4) {
        px(ctx, sx + 1, sy + 1, 2, 2, accentRamp.base);
      }
    }
  };

  if (weaponId === 'katana' || weaponId === 'thunder_odachi') {
    const len = weaponId === 'thunder_odachi' ? 38 : 35;
    const thick = weaponId === 'thunder_odachi' ? 5 : 4;
    diagBlade(len, thick, 190);
    // Round tsuba guard & diamond tsuka wrap
    px(ctx, 13, 39, 10, 10, '#09060b');
    px(ctx, 14, 40, 8, 8, '#fbbf24');
    px(ctx, 16, 42, 4, 4, accentRamp.base);
    px(ctx, 8, 49, 8, 8, '#09060b');
    px(ctx, 9, 50, 6, 6, '#1e293b');
    px(ctx, 10, 51, 2, 2, accentRamp.hi);
    px(ctx, 7, 54, 4, 4, '#fbbf24');
    if (weaponId === 'thunder_odachi') {
      px(ctx, 24, 16, 4, 4, '#fde047');
      px(ctx, 28, 12, 4, 4, '#38bdf8');
      px(ctx, 42, 28, 4, 4, '#38bdf8');
    }
  } else if (weaponId === 'crescent' || weaponId === 'crimson_reaper') {
    // Handle shaft
    diagBlade(30, 3, 0);
    // Sweeping crescent scythe / saber head
    px(ctx, 28, 8, 26, 18, '#09060b');
    px(ctx, 30, 10, 22, 13, bladeRamp.base);
    px(ctx, 30, 10, 20, 5, '#ffffff');
    px(ctx, 42, 20, 10, 12, bladeRamp.sh);
    px(ctx, 46, 26, 6, 8, accentRamp.hi);
    px(ctx, 35, 19, 10, 10, '#211219');
    px(ctx, 10, 48, 8, 8, accentRamp.base);
  } else if (weaponId === 'runeblade' || weaponId === 'solar_excalibur') {
    diagBlade(35, 7, 0);
    // Winged ornate royal crossguard + pommel jewel
    px(ctx, 10, 36, 16, 16, '#09060b');
    px(ctx, 11, 41, 14, 5, accentRamp.base);
    px(ctx, 15, 37, 5, 14, accentRamp.base);
    px(ctx, 16, 41, 4, 4, '#fef08a');
    px(ctx, 8, 50, 7, 7, '#09060b');
    px(ctx, 9, 51, 5, 5, '#fbbf24');
  } else if (weaponId === 'rapier' || weaponId === 'emerald_zephyr') {
    diagBlade(39, 3, 0);
    // Filigree basket hilt
    px(ctx, 10, 40, 14, 14, '#09060b');
    px(ctx, 11, 41, 12, 12, accentRamp.base);
    px(ctx, 13, 43, 8, 8, '#fbbf24');
    px(ctx, 15, 45, 4, 4, '#ffffff');
    px(ctx, 8, 50, 5, 5, '#fbbf24');
  } else if (weaponId === 'azure_glaive') {
    for (let i = 0; i < 36; i++) {
      px(ctx, 10 + i, 52 - i, 4, 4, '#09060b');
      px(ctx, 11 + i, 52 - i, 3, 3, '#475569');
    }
    px(ctx, 36, 8, 18, 18, '#09060b');
    px(ctx, 38, 10, 14, 14, bladeRamp.base);
    px(ctx, 40, 11, 8, 8, '#e0f2fe');
    px(ctx, 44, 12, 4, 4, '#ffffff');
  } else if (weaponId === 'venom_twinblade') {
    diagBlade(30, 4, 240);
    px(ctx, 40, 16, 8, 8, '#bef264');
    px(ctx, 12, 42, 12, 6, '#09060b');
    px(ctx, 13, 43, 10, 4, accentRamp.base);
    px(ctx, 8, 50, 7, 7, '#bef264');
  } else if (weaponId === 'fire_sword') {
    px(ctx, 4, 4, 56, 56, '#1c0606');
    diagBlade(36, 7, 0, true);
    // Molten flame spines & glowing phoenix guard
    for (let i = 6; i < 34; i += 5) {
      px(ctx, 13 + i, 41 - i, 4, 5, '#f97316');
      px(ctx, 20 + i, 48 - i, 4, 5, '#ef4444');
    }
    px(ctx, 10, 38, 16, 12, '#09060b');
    px(ctx, 11, 41, 14, 5, '#fbbf24');
    px(ctx, 15, 39, 5, 10, '#dc2626');
    px(ctx, 8, 50, 7, 7, '#f97316');
  } else {
    // Claymore
    diagBlade(35, 6, 0);
    px(ctx, 11, 38, 15, 14, '#09060b');
    px(ctx, 12, 41, 13, 4, '#d97706');
    px(ctx, 16, 39, 4, 12, '#b45309');
    px(ctx, 16, 42, 4, 3, '#e11d48');
    px(ctx, 8, 50, 7, 7, '#fbbf24');
  }

  weaponIconCache.set(weaponId, c);
  return c;
}

/**
 * Baked 64x64 crisp pixel-art skill icons for 3-Slot Skills tab.
 */
export function getBakedSkillIcon(skillId: SkillId): HTMLCanvasElement {
  const existing = skillIconCache.get(skillId);
  if (existing) return existing;

  const c = document.createElement('canvas');
  c.width = 64;
  c.height = 64;
  const ctx = c.getContext('2d')!;
  ctx.imageSmoothingEnabled = false;

  const sk = SKILLS[skillId];
  px(ctx, 0, 0, 64, 64, '#0d0710');
  px(ctx, 3, 3, 58, 58, '#1a1022');
  px(ctx, 5, 5, 54, 54, '#231530');

  if (skillId === 'stand_rush') {
    // Sculpted amethyst-violet Stand gauntlets punching forward
    px(ctx, 12, 18, 36, 28, '#09060b');
    px(ctx, 14, 20, 32, 24, '#7c3aed');
    px(ctx, 16, 22, 22, 10, '#a78bfa');
    px(ctx, 18, 23, 12, 5, '#ddd6fe');
    // Spiked gold knuckle rings
    px(ctx, 38, 19, 8, 26, '#fbbf24');
    px(ctx, 41, 21, 3, 22, '#fef08a');
    px(ctx, 48, 26, 8, 4, '#ffffff');
    px(ctx, 50, 34, 6, 3, '#fbbf24');
  } else if (skillId === 'chrono_freeze') {
    // Ornate emerald pocket-chronometer stopping time
    px(ctx, 26, 6, 12, 8, '#fbbf24');
    px(ctx, 13, 13, 38, 38, '#09060b');
    px(ctx, 15, 15, 34, 34, '#10b981');
    px(ctx, 19, 19, 26, 26, '#064e3b');
    px(ctx, 30, 21, 4, 13, '#fde047');
    px(ctx, 31, 30, 11, 4, '#fde047');
    px(ctx, 29, 29, 6, 6, '#ffffff');
  } else if (skillId === 'parry_guard') {
    // Royal crossed golden kite shield & counter blade
    px(ctx, 14, 12, 36, 40, '#09060b');
    px(ctx, 16, 14, 32, 34, '#f59e0b');
    px(ctx, 20, 18, 24, 26, '#78350f');
    px(ctx, 29, 10, 6, 42, '#fef08a');
    px(ctx, 14, 42, 36, 6, '#ffffff');
  } else if (skillId === 'candlefire_wave') {
    // Blazing multi-layered crimson-gold wave crest
    px(ctx, 14, 24, 36, 26, '#7f1d1d');
    px(ctx, 18, 16, 28, 30, '#ea580c');
    px(ctx, 22, 10, 20, 30, '#fb923c');
    px(ctx, 26, 18, 12, 20, '#fde047');
    px(ctx, 29, 25, 6, 10, '#ffffff');
  } else if (skillId === 'blade_dash') {
    px(ctx, 8, 27, 38, 10, sk.color);
    px(ctx, 30, 16, 10, 32, '#fef08a');
    px(ctx, 40, 22, 14, 20, '#ffffff');
    px(ctx, 10, 30, 28, 4, '#ffffff');
  } else {
    px(ctx, 16, 16, 32, 32, '#d97706');
    px(ctx, 20, 20, 24, 24, '#fbbf24');
    px(ctx, 24, 24, 16, 16, '#fef08a');
    px(ctx, 30, 8, 4, 48, '#fef08a');
    px(ctx, 8, 30, 48, 4, '#fef08a');
  }

  skillIconCache.set(skillId, c);
  return c;
}

const starPlatinumCache = new Map<string, HTMLCanvasElement>();

/**
 * Baked 128x152 (drawn tall beside the Knight) HD pixel-art Star Platinum guardian spirit:
 * Tall muscular anime Jotaro Stand — spiky indigo hair, gold/ruby headband, broad pauldrons, sculpted abs,
 * crimson sash/loincloth, armored boots, and blazing violet-gold ORA ORA gauntlet storm!
 */
export function getBakedStarPlatinumSprite(frame: 0 | 1): HTMLCanvasElement {
  const key = `sp_hd_tall_${frame}`;
  const existing = starPlatinumCache.get(key);
  if (existing) return existing;

  const c = document.createElement('canvas');
  c.width = 128;
  c.height = 152;
  const ctx = c.getContext('2d')!;
  ctx.imageSmoothingEnabled = false;

  // Vibrant magenta-violet anime Stand aura
  const aura = ctx.createRadialGradient(48, 72, 10, 48, 72, 68);
  aura.addColorStop(0, 'rgba(139, 92, 246, 0.52)');
  aura.addColorStop(0.6, 'rgba(236, 72, 153, 0.22)');
  aura.addColorStop(1, 'rgba(0, 0, 0, 0)');
  ctx.fillStyle = aura;
  ctx.fillRect(0, 0, 128, 152);

  // Flowing spiky indigo-purple anime hair
  px(ctx, 24, 4, 34, 24, '#09060b');
  px(ctx, 26, 6, 30, 20, '#312e81');
  px(ctx, 18, 10, 12, 10, '#4c1d95');
  px(ctx, 28, 1, 9, 10, '#6366f1');
  px(ctx, 40, 2, 10, 10, '#4f46e5');
  px(ctx, 52, 8, 8, 9, '#4338ca');

  // Sculpted masculine face, brow shadow, gold headband + red ruby jewel, glowing cyan eyes
  px(ctx, 30, 19, 24, 21, '#09060b');
  px(ctx, 32, 20, 20, 19, '#7c3aed');
  px(ctx, 34, 22, 16, 15, '#a78bfa');
  px(ctx, 35, 34, 14, 4, '#6d28d9'); // Strong jawline
  px(ctx, 30, 18, 24, 4, '#fbbf24');
  px(ctx, 40, 17, 5, 5, '#e11d48');
  px(ctx, 36, 25, 6, 4, '#09060b');
  px(ctx, 45, 25, 6, 4, '#09060b');
  px(ctx, 37, 26, 4, 2, '#22d3ee');
  px(ctx, 46, 26, 4, 2, '#22d3ee');
  px(ctx, 38, 26, 2, 1, '#ffffff');
  px(ctx, 47, 26, 2, 1, '#ffffff');

  // Broad muscular chest, 6-pack abs & crimson anime scarf/sash
  px(ctx, 20, 40, 44, 42, '#09060b');
  px(ctx, 22, 42, 40, 38, '#6d28d9');
  px(ctx, 26, 44, 15, 11, '#a78bfa'); // Left pec
  px(ctx, 43, 44, 15, 11, '#a78bfa'); // Right pec
  px(ctx, 32, 57, 8, 6, '#8b5cf6');
  px(ctx, 42, 57, 8, 6, '#8b5cf6');
  px(ctx, 32, 65, 8, 6, '#7c3aed');
  px(ctx, 42, 65, 8, 6, '#7c3aed');
  // Flowing crimson scarf & golden star waist belt
  px(ctx, 18, 40, 48, 6, '#be123c');
  px(ctx, 10, 45, 13, 24, '#e11d48');
  px(ctx, 12, 47, 6, 18, '#fb7185');
  px(ctx, 25, 74, 34, 6, '#fbbf24');
  px(ctx, 39, 73, 7, 7, '#fef08a');

  // Spiked golden-trimmed shoulder pauldrons
  px(ctx, 12, 38, 16, 17, '#09060b');
  px(ctx, 14, 40, 12, 13, '#d97706');
  px(ctx, 16, 42, 8, 7, '#fde047');
  px(ctx, 54, 38, 16, 17, '#09060b');
  px(ctx, 56, 40, 12, 13, '#d97706');
  px(ctx, 58, 42, 8, 7, '#fde047');

  // Tall muscular legs, crimson loincloth, gold knee-guards & boots!
  px(ctx, 24, 80, 16, 38, '#09060b');
  px(ctx, 26, 81, 12, 35, '#5b21b6');
  px(ctx, 27, 84, 8, 14, '#8b5cf6');
  px(ctx, 42, 80, 16, 38, '#09060b');
  px(ctx, 44, 81, 12, 35, '#6d28d9');
  px(ctx, 45, 84, 8, 14, '#a78bfa');
  // Crimson loincloth between legs
  px(ctx, 34, 80, 14, 24, '#9f1239');
  px(ctx, 37, 81, 8, 20, '#e11d48');
  // Knee pads & dark armored boots
  px(ctx, 25, 98, 14, 7, '#fbbf24');
  px(ctx, 43, 98, 14, 7, '#fbbf24');
  px(ctx, 23, 114, 18, 28, '#1e1b4b');
  px(ctx, 25, 116, 14, 22, '#312e81');
  px(ctx, 24, 135, 20, 8, '#fbbf24');
  px(ctx, 41, 114, 18, 28, '#1e1b4b');
  px(ctx, 43, 116, 14, 22, '#312e81');
  px(ctx, 42, 135, 20, 8, '#fbbf24');

  // Rapid-fire ORA ORA spiked golden-violet punch barrage fists
  const f1X = frame === 0 ? 70 : 90;
  const f2X = frame === 0 ? 94 : 66;
  const f3X = frame === 0 ? 80 : 100;

  px(ctx, 56, 34, f1X - 52, 5, '#ddd6fe');
  px(ctx, 56, 52, f2X - 52, 5, '#c4b5fd');
  px(ctx, 56, 68, f3X - 52, 5, '#fbbf24');

  const drawFist = (fx: number, fy: number, w: number, h: number, main: string, knuck: string) => {
    px(ctx, fx, fy, w, h, '#09060b');
    px(ctx, fx + 2, fy + 2, w - 4, h - 4, main);
    px(ctx, fx + 4, fy + 3, w - 10, 4, '#f5f3ff');
    px(ctx, fx + w - 8, fy + 2, 6, h - 4, knuck);
    px(ctx, fx + w, fy + 4, 5, h - 8, '#ffffff');
  };
  drawFist(f1X, 28, 24, 15, '#a78bfa', '#fbbf24');
  drawFist(f2X, 46, 26, 15, '#8b5cf6', '#fef08a');
  drawFist(f3X, 62, 22, 13, '#a78bfa', '#fbbf24');

  starPlatinumCache.set(key, c);
  return c;
}

const standWorldSpriteCache = new Map<string, HTMLCanvasElement>();

/**
 * Baked high-resolution world manifestation sprites for all 10 JJBA Stands:
 * All Stands EXCEPT Chili Pepper use a tall, muscular, colorful 112x156 anime silhouette!
 */
export function getBakedStandWorldSprite(standId: StandId, frame: 0 | 1): HTMLCanvasElement {
  const key = `${standId}_tall_${frame}`;
  const existing = standWorldSpriteCache.get(key);
  if (existing) return existing;

  const def = STANDS[standId] ?? STANDS.star_platinum;
  const bob = frame === 0 ? 0 : -2;

  // Keep Red Hot Chili Pepper untouched per user request!
  if (standId === 'chili_pepper') {
    const c = document.createElement('canvas');
    c.width = 96;
    c.height = 96;
    const ctx = c.getContext('2d')!;
    ctx.imageSmoothingEnabled = false;
    const pRamp = makeRamp(def.primaryColor);
    const aRamp = makeRamp(def.accentColor);
    const rg = ctx.createRadialGradient(48, 48, 6, 48, 48, 44);
    rg.addColorStop(0, `${def.primaryColor}66`);
    rg.addColorStop(0.65, `${def.accentColor}22`);
    rg.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = rg;
    ctx.fillRect(0, 0, 96, 96);

    px(ctx, 28, 12 + bob, 36, 26, '#09060b');
    px(ctx, 22, 38 + bob, 48, 36, '#09060b');
    px(ctx, 30, 14 + bob, 32, 22, pRamp.base);
    px(ctx, 24, 40 + bob, 44, 32, pRamp.sh);
    px(ctx, 28, 42 + bob, 36, 24, pRamp.base);
    px(ctx, 32, 44 + bob, 14, 12, pRamp.hi);
    px(ctx, 48, 44 + bob, 14, 12, pRamp.hi);
    px(ctx, 14, 38 + bob, 14, 14, '#09060b');
    px(ctx, 16, 40 + bob, 10, 10, aRamp.base);
    px(ctx, 64, 38 + bob, 14, 14, '#09060b');
    px(ctx, 66, 40 + bob, 10, 10, aRamp.base);
    px(ctx, 32, 74 + bob, 28, 14, pRamp.deep);
    px(ctx, 38, 86 + bob, 16, 6, pRamp.base);
    px(ctx, 32, 4 + bob, 6, 12, '#facc15');
    px(ctx, 54, 4 + bob, 6, 12, '#facc15');
    px(ctx, 32, 16 + bob, 28, 20, '#fef08a');
    px(ctx, 37, 23 + bob, 6, 4, '#09060b');
    px(ctx, 49, 23 + bob, 6, 4, '#09060b');
    px(ctx, 39, 24 + bob, 4, 3, '#22d3ee');
    px(ctx, 51, 24 + bob, 4, 3, '#22d3ee');
    px(ctx, 8, 56, 18, 6, '#22d3ee');
    px(ctx, 68, 40 + bob * 2, 24, 5, '#38bdf8');
    px(ctx, 72, 42 + bob * 2, 18, 2, '#ffffff');
    standWorldSpriteCache.set(key, c);
    return c;
  }

  // Tall, Masculine, Colorful 112x156 Anime Stand Sprite Canvas
  const c = document.createElement('canvas');
  c.width = 112;
  c.height = 156;
  const ctx = c.getContext('2d')!;
  ctx.imageSmoothingEnabled = false;

  const pRamp = makeRamp(def.primaryColor);
  const sRamp = makeRamp(def.secondaryColor);
  const aRamp = makeRamp(def.accentColor);

  // Rich colorful Stand Aura Halo
  const rg = ctx.createRadialGradient(56, 76, 10, 56, 76, 66);
  rg.addColorStop(0, `${def.primaryColor}70`);
  rg.addColorStop(0.55, `${def.secondaryColor}35`);
  rg.addColorStop(0.82, `${def.accentColor}22`);
  rg.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = rg;
  ctx.fillRect(0, 0, 112, 156);

  // Helper to paint tall muscular humanoid body + legs + broad chest + sculpted biceps
  const paintTallHumanoidFrame = (
    skinMain: string,
    skinHi: string,
    skinSh: string,
    armorMain: string,
    armorAcc: string,
    legColor: string,
    bootColor: string,
  ) => {
    // Muscular V-taper torso outline + fill
    px(ctx, 24, 35 + bob, 60, 50, '#09060b');
    px(ctx, 26, 37 + bob, 56, 46, skinSh);
    px(ctx, 29, 39 + bob, 50, 40, skinMain);
    // Sculpted pecs, sternal cleft & 6-pack abs
    px(ctx, 31, 41 + bob, 20, 14, skinHi);
    px(ctx, 57, 41 + bob, 20, 14, skinHi);
    px(ctx, 53, 41 + bob, 2, 34, skinSh);
    px(ctx, 41, 57 + bob, 11, 6, armorMain);
    px(ctx, 56, 57 + bob, 11, 6, armorMain);
    px(ctx, 41, 65 + bob, 11, 6, armorMain);
    px(ctx, 56, 65 + bob, 11, 6, armorMain);
    px(ctx, 42, 72 + bob, 10, 4, skinHi);
    px(ctx, 56, 72 + bob, 10, 4, skinHi);
    // Broad sculpted shoulder pauldrons + bicep peak
    px(ctx, 11, 35 + bob, 18, 21, '#09060b');
    px(ctx, 13, 37 + bob, 14, 17, armorMain);
    px(ctx, 15, 39 + bob, 10, 8, armorAcc);
    px(ctx, 79, 35 + bob, 18, 21, '#09060b');
    px(ctx, 81, 37 + bob, 14, 17, armorMain);
    px(ctx, 83, 39 + bob, 10, 8, armorAcc);
    // Strong forearms, wrist cuffs & waist belt
    px(ctx, 11, 55 + bob, 13, 27, '#09060b');
    px(ctx, 13, 57 + bob, 9, 23, skinMain);
    px(ctx, 14, 59 + bob, 5, 11, skinHi);
    px(ctx, 12, 73 + bob, 11, 5, armorAcc);
    px(ctx, 84, 55 + bob, 13, 27, '#09060b');
    px(ctx, 86, 57 + bob, 9, 23, skinMain);
    px(ctx, 89, 59 + bob, 5, 11, skinHi);
    px(ctx, 85, 73 + bob, 11, 5, armorAcc);
    px(ctx, 29, 77 + bob, 50, 7, armorAcc);
    px(ctx, 49, 77 + bob, 10, 7, armorMain);
    // Tall athletic legs, sculpted thighs, knee guards & tall boots
    px(ctx, 29, 84 + bob, 21, 42, '#09060b');
    px(ctx, 31, 85 + bob, 17, 39, legColor);
    px(ctx, 34, 87 + bob, 9, 17, skinHi);
    px(ctx, 58, 84 + bob, 21, 42, '#09060b');
    px(ctx, 60, 85 + bob, 17, 39, legColor);
    px(ctx, 63, 87 + bob, 9, 17, skinHi);
    px(ctx, 30, 102 + bob, 19, 8, armorAcc);
    px(ctx, 59, 102 + bob, 19, 8, armorAcc);
    px(ctx, 27, 122 + bob, 23, 25, '#09060b');
    px(ctx, 29, 124 + bob, 19, 20, bootColor);
    px(ctx, 30, 140 + bob, 18, 4, armorAcc);
    px(ctx, 58, 122 + bob, 23, 25, '#09060b');
    px(ctx, 60, 124 + bob, 19, 20, bootColor);
    px(ctx, 60, 140 + bob, 18, 4, armorAcc);
  };

  if (standId === 'gyro_ball') {
    // Tall Masculine BALL BREAKER (Gyro Zeppeli's True Stand!)
    paintTallHumanoidFrame('#16a34a', '#4ade80', '#166534', '#fbbf24', '#fef08a', '#15803d', '#064e3b');
    // Winged jester-crown anime head + twin gold ribbons
    px(ctx, 34, 10 + bob, 40, 28, '#09060b');
    px(ctx, 36, 12 + bob, 36, 24, '#22c55e');
    px(ctx, 26, 2 + bob, 13, 18, '#fbbf24');
    px(ctx, 69, 2 + bob, 13, 18, '#fbbf24');
    px(ctx, 23, 0 + bob, 6, 8, '#fef08a');
    px(ctx, 79, 0 + bob, 6, 8, '#fef08a');
    px(ctx, 42, 12 + bob, 24, 8, '#fde047');
    px(ctx, 42, 22 + bob, 8, 5, '#09060b');
    px(ctx, 58, 22 + bob, 8, 5, '#09060b');
    px(ctx, 44, 23 + bob, 5, 3, '#fef08a');
    px(ctx, 60, 23 + bob, 5, 3, '#fef08a');
    // Golden Ratio chest & shoulder Spin rings
    px(ctx, 44, 42 + bob, 20, 20, '#fbbf24');
    px(ctx, 47, 45 + bob, 14, 14, '#166534');
    px(ctx, 50, 48 + bob, 8, 8, '#86efac');
    px(ctx, 16, 40 + bob, 8, 8, '#22c55e');
    px(ctx, 84, 40 + bob, 8, 8, '#22c55e');
    // Giant spinning Golden Spin Steel Balls in both hands!
    const bx = frame === 0 ? 84 : 88;
    px(ctx, bx - 2, 46 + bob, 24, 24, '#09060b');
    px(ctx, bx, 48 + bob, 20, 20, '#22c55e');
    px(ctx, bx + 4, 52 + bob, 12, 12, '#86efac');
    px(ctx, bx + 8, 48 + bob, 4, 20, '#fde047');
    px(ctx, bx, 56 + bob, 20, 4, '#fbbf24');
    px(ctx, 2, 50 + bob, 20, 20, '#09060b');
    px(ctx, 4, 52 + bob, 16, 16, '#16a34a');
    px(ctx, 8, 56 + bob, 8, 8, '#fef08a');
  } else if (standId === 'scary_monsters') {
    // Tall Masculine Hybrid Dinosaur Warrior (Diego Brando Scary Monsters!)
    paintTallHumanoidFrame('#15803d', '#4ade80', '#064e3b', '#fbbf24', '#fef08a', '#166534', '#14532d');
    // Muscular raptor tail & dorsal spikes
    px(ctx, 2, 85 + bob, 30, 15, '#09060b');
    px(ctx, 4, 87 + bob, 28, 11, '#16a34a');
    px(ctx, 6, 82 + bob, 6, 6, '#fbbf24');
    px(ctx, 16, 82 + bob, 6, 6, '#fbbf24');
    // Bio-stripes across pecs & arms
    px(ctx, 33, 45 + bob, 14, 3, '#fde047');
    px(ctx, 61, 45 + bob, 14, 3, '#fde047');
    // Fierce Velociraptor-hybrid head + jaws + golden feather crest
    px(ctx, 32, 8 + bob, 46, 28, '#09060b');
    px(ctx, 34, 10 + bob, 42, 24, '#16a34a');
    px(ctx, 56, 14 + bob, 34, 16, '#22c55e');
    px(ctx, 58, 26 + bob, 28, 5, '#f8fafc');
    px(ctx, 62, 26 + bob, 3, 4, '#09060b');
    px(ctx, 70, 26 + bob, 3, 4, '#09060b');
    px(ctx, 78, 26 + bob, 3, 4, '#09060b');
    px(ctx, 36, 2 + bob, 26, 8, '#fbbf24');
    px(ctx, 29, 6 + bob, 10, 6, '#fef08a');
    px(ctx, 48, 15 + bob, 9, 6, '#fef08a');
    px(ctx, 52, 16 + bob, 3, 4, '#09060b');
    // Razor golden-emerald claw slash trails
    const sx = frame === 0 ? 84 : 90;
    px(ctx, sx, 46, 24, 4, '#fef08a');
    px(ctx, sx + 2, 57, 24, 4, '#4ade80');
    px(ctx, sx, 68, 24, 4, '#fef08a');
  } else if (standId === 'the_hand') {
    // Tall Broad-Shouldered THE HAND (Snow-White, Cobalt Blue & Gold '$')
    paintTallHumanoidFrame('#f8fafc', '#ffffff', '#cbd5e1', '#0284c7', '#fbbf24', '#f8fafc', '#0369a1');
    px(ctx, 36, 9 + bob, 36, 29, '#09060b');
    px(ctx, 38, 11 + bob, 32, 25, '#f8fafc');
    px(ctx, 33, 15 + bob, 8, 18, '#0284c7'); // Cheek blinders
    px(ctx, 67, 15 + bob, 8, 18, '#0284c7');
    px(ctx, 39, 5 + bob, 10, 8, '#38bdf8');
    px(ctx, 59, 5 + bob, 10, 8, '#38bdf8');
    px(ctx, 43, 19 + bob, 22, 6, '#0f172a');
    px(ctx, 45, 20 + bob, 6, 4, '#fde047');
    px(ctx, 57, 20 + bob, 6, 4, '#fde047');
    // Iconic Okuyasu circular shoulder-trim, arm piping & Gold '$' chest emblem
    px(ctx, 14, 42 + bob, 12, 10, '#fbbf24');
    px(ctx, 82, 42 + bob, 12, 10, '#fbbf24');
    px(ctx, 15, 62 + bob, 7, 10, '#0284c7');
    px(ctx, 48, 43 + bob, 12, 20, '#fbbf24');
    px(ctx, 52, 40 + bob, 4, 26, '#fef08a');
    // Blazing cyan Space-Erasure Right Palm!
    const pxX = frame === 0 ? 80 : 86;
    px(ctx, pxX - 2, 40, 30, 32, '#09060b');
    px(ctx, pxX, 42, 26, 28, '#0284c7');
    px(ctx, pxX + 3, 45, 20, 22, '#38bdf8');
    px(ctx, pxX + 6, 48, 14, 16, '#e0f2fe');
    px(ctx, pxX + 11, 36, 4, 40, '#ffffff');
  } else if (standId === 'crazy_diamond') {
    // Tall Masculine CRAZY DIAMOND (Bubblegum Pink, Sky Blue Armor, Silver Pipes & Hearts!)
    paintTallHumanoidFrame('#ec4899', '#f9a8d4', '#be185d', '#e2e8f0', '#38bdf8', '#f472b6', '#0284c7');
    px(ctx, 36, 10 + bob, 36, 28, '#09060b');
    px(ctx, 38, 12 + bob, 32, 24, '#f9a8d4');
    px(ctx, 41, 3 + bob, 26, 13, '#ec4899'); // Heart helm crest
    px(ctx, 49, 13 + bob, 10, 9, '#be185d');
    px(ctx, 43, 21 + bob, 7, 5, '#09060b');
    px(ctx, 58, 21 + bob, 7, 5, '#09060b');
    px(ctx, 44, 22 + bob, 5, 3, '#38bdf8');
    px(ctx, 59, 22 + bob, 5, 3, '#38bdf8');
    // Iconic chest tubes + heart medallions on chest, shoulders & knees + DORA fist!
    px(ctx, 33, 40 + bob, 4, 24, '#cbd5e1');
    px(ctx, 71, 40 + bob, 4, 24, '#cbd5e1');
    px(ctx, 47, 45 + bob, 14, 12, '#f43f5e');
    px(ctx, 51, 48 + bob, 6, 5, '#fef08a');
    px(ctx, 16, 40 + bob, 10, 10, '#ec4899');
    px(ctx, 82, 40 + bob, 10, 10, '#ec4899');
    px(ctx, 36, 103 + bob, 7, 6, '#ec4899');
    px(ctx, 65, 103 + bob, 7, 6, '#ec4899');
    const dx = frame === 0 ? 84 : 90;
    px(ctx, dx - 2, 46, 26, 20, '#09060b');
    px(ctx, dx, 48, 22, 16, '#f472b6');
    px(ctx, dx + 12, 51, 8, 10, '#38bdf8');
  } else if (standId === 'killer_queen') {
    // Tall Masculine KILLER QUEEN (Lavender-Pink Feline, Skull Belt & Stray Cat Bomb!)
    paintTallHumanoidFrame('#d8b4fe', '#f5d0fe', '#a855f7', '#18181b', '#fbbf24', '#c084fc', '#18181b');
    px(ctx, 34, 3 + bob, 10, 15, '#f472b6'); // Cat ear L
    px(ctx, 64, 3 + bob, 10, 15, '#f472b6'); // Cat ear R
    px(ctx, 36, 12 + bob, 36, 26, '#09060b');
    px(ctx, 38, 14 + bob, 32, 22, '#f9a8d4');
    px(ctx, 43, 21 + bob, 7, 6, '#09060b');
    px(ctx, 58, 21 + bob, 7, 6, '#09060b');
    px(ctx, 45, 22 + bob, 4, 4, '#fbbf24');
    px(ctx, 60, 22 + bob, 4, 4, '#fbbf24');
    // Black leather waist skirt + Skull-and-crossbones crest + Stray Cat chest window!
    px(ctx, 29, 76 + bob, 50, 15, '#18181b');
    px(ctx, 46, 77 + bob, 16, 10, '#fbbf24');
    px(ctx, 49, 79 + bob, 10, 6, '#f8fafc');
    // Chest compartment with Stray Cat peeking out!
    px(ctx, 43, 44 + bob, 22, 20, '#18181b');
    px(ctx, 46, 47 + bob, 16, 14, '#e0f2fe');
    px(ctx, 49, 49 + bob, 10, 10, '#86efac');
    px(ctx, 50, 52 + bob, 3, 3, '#09060b');
    px(ctx, 55, 52 + bob, 3, 3, '#09060b');
    // Spiked wristlets & blazing pink air-bomb in hand
    px(ctx, 12, 71 + bob, 11, 5, '#fbbf24');
    px(ctx, 84, 36 + bob, 18, 18, '#09060b');
    px(ctx, 86, 38 + bob, 14, 14, '#f43f5e');
    px(ctx, 89, 41 + bob, 8, 8, '#fef08a');
  } else if (standId === 'golden_experience') {
    // Tall Radiant GOLD EXPERIENCE (Brilliant Gold, Winged Helm, Emerald Ladybugs!)
    paintTallHumanoidFrame('#f59e0b', '#fef08a', '#b45309', '#facc15', '#22c55e', '#eab308', '#ca8a04');
    px(ctx, 36, 9 + bob, 36, 29, '#09060b');
    px(ctx, 38, 11 + bob, 32, 25, '#facc15');
    px(ctx, 46, 2 + bob, 16, 10, '#fef08a'); // Tall crown crest
    px(ctx, 26, 11 + bob, 12, 18, '#fef08a'); // Winged helm L
    px(ctx, 70, 11 + bob, 12, 18, '#fef08a'); // Winged helm R
    px(ctx, 43, 22 + bob, 7, 4, '#16a34a');
    px(ctx, 58, 22 + bob, 7, 4, '#16a34a');
    // Emerald Ladybug brooches on chest, shoulders, waist & knees
    px(ctx, 47, 45 + bob, 14, 14, '#10b981');
    px(ctx, 50, 48 + bob, 8, 8, '#bbf7d0');
    px(ctx, 16, 40 + bob, 10, 10, '#22c55e');
    px(ctx, 82, 40 + bob, 10, 10, '#22c55e');
    px(ctx, 48, 76 + bob, 12, 8, '#10b981');
    px(ctx, 36, 103 + bob, 7, 6, '#22c55e');
    px(ctx, 65, 103 + bob, 7, 6, '#22c55e');
    // Life energy lotus halo behind fists
    px(ctx, frame === 0 ? 84 : 88, 46, 20, 16, '#a3e635');
    px(ctx, frame === 0 ? 88 : 92, 50, 12, 8, '#fef08a');
  } else if (standId === 'king_crimson') {
    // Tall Checkered KING CRIMSON (Blood Crimson, White Lattice Grid, Epitaph Forehead Face!)
    paintTallHumanoidFrame('#dc2626', '#f87171', '#991b1b', '#f8fafc', '#4ade80', '#b91c1c', '#7f1d1d');
    px(ctx, 36, 7 + bob, 36, 31, '#09060b');
    px(ctx, 38, 9 + bob, 32, 27, '#dc2626');
    // Screaming Epitaph miniature face on forehead!
    px(ctx, 46, 10 + bob, 16, 11, '#fca5a5');
    px(ctx, 49, 12 + bob, 3, 3, '#09060b');
    px(ctx, 56, 12 + bob, 3, 3, '#09060b');
    px(ctx, 51, 17 + bob, 6, 3, '#7f1d1d');
    // Glowing acid-green King Crimson eyes
    px(ctx, 41, 24 + bob, 9, 5, '#09060b');
    px(ctx, 58, 24 + bob, 9, 5, '#09060b');
    px(ctx, 43, 25 + bob, 6, 3, '#4ade80');
    px(ctx, 60, 25 + bob, 6, 3, '#4ade80');
    // Iconic White-and-Crimson Diagonal Diamond Grid across chest, arms & thighs!
    px(ctx, 33, 41 + bob, 12, 12, '#f8fafc');
    px(ctx, 61, 41 + bob, 12, 12, '#f8fafc');
    px(ctx, 47, 53 + bob, 14, 12, '#f8fafc');
    px(ctx, 33, 65 + bob, 12, 10, '#f8fafc');
    px(ctx, 61, 65 + bob, 12, 10, '#f8fafc');
    px(ctx, 14, 59 + bob, 7, 8, '#f8fafc');
    px(ctx, 87, 59 + bob, 7, 8, '#f8fafc');
    px(ctx, 34, 88 + bob, 10, 10, '#f8fafc');
    px(ctx, 64, 88 + bob, 10, 10, '#f8fafc');
    // Crimson Time-Erase slash streak
    px(ctx, 6, 25, 98, 4, '#f43f5e');
    px(ctx, 12, 26, 86, 2, '#fef08a');
  } else if (standId === 'silver_chariot') {
    // Tall Gleaming Chrome SILVER CHARIOT (Tall Spire Helm, Floating Pauldrons, Shining Rapier!)
    paintTallHumanoidFrame('#cbd5e1', '#f8fafc', '#64748b', '#e2e8f0', '#38bdf8', '#475569', '#94a3b8');
    // Tall tapered knight spire helm + floating winged pauldrons
    px(ctx, 43, 0 + bob, 22, 14, '#09060b');
    px(ctx, 45, 1 + bob, 18, 12, '#f8fafc');
    px(ctx, 49, 0 + bob, 10, 8, '#ffffff');
    px(ctx, 8, 30 + bob, 14, 12, '#f8fafc');
    px(ctx, 86, 30 + bob, 14, 12, '#f8fafc');
    px(ctx, 36, 10 + bob, 36, 28, '#09060b');
    px(ctx, 38, 12 + bob, 32, 24, '#e2e8f0');
    px(ctx, 42, 21 + bob, 24, 6, '#0f172a');
    px(ctx, 44, 22 + bob, 6, 4, '#38bdf8');
    px(ctx, 58, 22 + bob, 6, 4, '#38bdf8');
    // Ornate chest plate & long needle rapier + afterimage blade!
    px(ctx, 38, 41 + bob, 32, 30, '#f8fafc');
    px(ctx, 49, 44 + bob, 10, 24, '#38bdf8');
    const rx = frame === 0 ? 74 : 82;
    px(ctx, rx, 51, 35, 6, '#09060b');
    px(ctx, rx + 1, 52, 33, 4, '#f8fafc');
    px(ctx, rx + 4, 53, 27, 2, '#38bdf8');
    px(ctx, rx + 4, 46, 24, 2, '#bae6fd');
  } else {
    // Tall Star Platinum world sprite (when rendered via Stand Summon / Guard)
    paintTallHumanoidFrame('#7c3aed', '#a78bfa', '#5b21b6', '#d97706', '#fbbf24', '#6d28d9', '#312e81');
    px(ctx, 34, 4 + bob, 38, 20, '#312e81');
    px(ctx, 36, 14 + bob, 34, 24, '#7c3aed');
    px(ctx, 36, 14 + bob, 34, 4, '#fbbf24');
    px(ctx, 43, 22 + bob, 6, 4, '#22d3ee');
    px(ctx, 59, 22 + bob, 6, 4, '#22d3ee');
    px(ctx, 30, 38 + bob, 48, 7, '#be123c');
    px(ctx, frame === 0 ? 82 : 90, 50, 24, 14, sRamp.base);
  }

  standWorldSpriteCache.set(key, c);
  return c;
}

const floorStripCache = new Map<BiomeId, HTMLCanvasElement>();

/**
 * Pre-baked 2x-resolution seamless 1280x92 biome floor strip (drawn into 640x46 logical coords for sharp HD stone & gold trim!).
 */
export function getBakedFloorStrip(biome: BiomeId): HTMLCanvasElement {
  const existing = floorStripCache.get(biome);
  if (existing) return existing;

  const W = 1280;
  const H = 92;
  const c = document.createElement('canvas');
  c.width = W;
  c.height = H;
  const ctx = c.getContext('2d')!;
  ctx.imageSmoothingEnabled = false;

  if (biome === 'castle') {
    px(ctx, 0, 4, W, 88, '#140e12');
    px(ctx, 0, 0, W, 12, '#362730');
    for (let bx = 0; bx < W; bx += 48) {
      const tileIdx = Math.floor(bx / 48);
      const broken = tileIdx % 5 === 0;
      const mossy = tileIdx % 7 === 0;
      px(ctx, bx, 0, 44, 8, broken ? '#2a1e24' : '#4a3742');
      px(ctx, bx, 0, 44, 2, '#735867');
      px(ctx, bx + 44, 0, 4, 10, '#0b0709');
      px(ctx, bx, 16, 44, 20, broken ? '#1b1318' : '#32242c');
      px(ctx, bx, 16, 44, 3, '#523c48');
      px(ctx, bx + 16, 40, 44, 20, '#271c22');
      px(ctx, bx + 16, 40, 44, 2, '#3d2d36');
      px(ctx, bx, 64, 44, 24, '#1b1317');
      if (broken) {
        px(ctx, bx + 12, 20, 3, 14, '#090609');
        px(ctx, bx + 15, 26, 10, 3, '#090609');
      }
      if (mossy) {
        px(ctx, bx + 4, 12, 14, 4, '#166534');
        px(ctx, bx + 8, 16, 6, 4, '#22c55e');
      }
    }
    // Royal Bastera Crimson-and-Gold Velvet Floor Runner
    px(ctx, 0, 2, W, 12, '#5c1118');
    px(ctx, 0, 4, W, 8, '#be123c');
    px(ctx, 0, 2, W, 2, '#fbbf24');
    px(ctx, 0, 12, W, 2, '#b45309');
    for (let gx = 8; gx < W; gx += 32) {
      if (gx % 224 !== 0) {
        px(ctx, gx, 6, 10, 4, '#fde047');
        px(ctx, gx + 4, 4, 2, 8, '#fbbf24');
      } else {
        px(ctx, gx - 4, 2, 18, 12, '#32242c');
        px(ctx, gx - 6, 10, 4, 4, '#f59e0b');
        px(ctx, gx + 14, 10, 4, 4, '#f59e0b');
      }
    }
  } else if (biome === 'forest') {
    px(ctx, 0, 4, W, 88, '#0d1a16');
    px(ctx, 0, 0, W, 12, '#1b4735');
    px(ctx, 0, 0, W, 2, '#6ee7b7');
    for (let bx = 0; bx < W; bx += 40) {
      px(ctx, bx, 16, 36, 24, '#182b24');
      px(ctx, bx, 16, 36, 3, '#2d5445');
      px(ctx, bx + 8, 2, 16, 4, '#34d399');
      if (bx % 80 === 0) {
        px(ctx, bx + 20, 4, 4, 4, '#fef08a');
      }
    }
  } else {
    px(ctx, 0, 4, W, 88, '#130505');
    px(ctx, 0, 0, W, 12, '#431410');
    px(ctx, 0, 0, W, 2, '#fb923c');
    for (let bx = 0; bx < W; bx += 56) {
      const tileIdx = Math.floor(bx / 56);
      px(ctx, bx, 2, 50, 8, tileIdx % 3 === 0 ? '#5c1914' : '#42120f');
      px(ctx, bx, 16, 48, 24, '#260b0a');
      px(ctx, bx, 16, 48, 3, '#6b251e');
      px(ctx, bx + 12, 42, 32, 24, '#1c0807');
      px(ctx, bx + 8, 48, 32, 8, '#ea580c');
      if (tileIdx % 4 === 0) {
        px(ctx, bx + 18, 50, 12, 4, '#fde047');
      }
    }
  }

  floorStripCache.set(biome, c);
  return c;
}

/**
 * Crisp 64x64 high-resolution pixelated portraits for all 10 JJBA-inspired Stands.
 */
export function drawStandPortrait(
  ctx: CanvasRenderingContext2D,
  standId: StandId,
  size: number,
) {
  const def = STANDS[standId];
  ctx.save();
  ctx.imageSmoothingEnabled = false;
  ctx.scale(size / 64, size / 64);

  // Obsidian royal frame & vibrant anime aura halo
  px(ctx, 0, 0, 64, 64, '#09060d');
  px(ctx, 2, 2, 60, 60, '#140c1f');
  px(ctx, 4, 4, 56, 56, `${def.primaryColor}22`);

  if (standId === 'chili_pepper') {
    px(ctx, 20, 6, 6, 14, '#facc15');
    px(ctx, 38, 6, 6, 14, '#facc15');
    px(ctx, 20, 16, 24, 18, '#eab308');
    px(ctx, 24, 18, 16, 14, '#fef08a');
    px(ctx, 24, 22, 6, 4, '#09060b');
    px(ctx, 34, 22, 6, 4, '#09060b');
    px(ctx, 26, 22, 4, 3, '#38bdf8');
    px(ctx, 36, 22, 4, 3, '#38bdf8');
    px(ctx, 18, 34, 28, 24, '#ca8a04');
    px(ctx, 22, 36, 20, 20, '#facc15');
    px(ctx, 8, 16, 8, 4, '#22d3ee');
    px(ctx, 12, 20, 6, 8, '#e0f2fe');
    px(ctx, 48, 28, 10, 4, '#22d3ee');
    px(ctx, 44, 32, 8, 8, '#ffffff');
    px(ctx, 50, 40, 8, 4, '#38bdf8');
  } else {
    // Draw the tall 112x156 anime Stand portrait zoomed cleanly onto upper head & broad heroic shoulders!
    const worldSprite = getBakedStandWorldSprite(standId, 0);
    ctx.drawImage(worldSprite, 8, 0, 96, 94, 4, 4, 56, 54);
  }

  px(ctx, 4, 58, 56, 4, def.accentColor);
  ctx.restore();
}

export function drawSideQuestNpcPortrait(
  ctx: CanvasRenderingContext2D,
  questIndex: number,
  coatColor: string,
  hairColor: string,
  shirtColor: string,
  twistRevealed: boolean,
  size = 64,
): void {
  ctx.save();
  ctx.imageSmoothingEnabled = false;
  const s = size / 64;
  ctx.scale(s, s);

  const coat = makeRamp(coatColor);
  const hair = makeRamp(hairColor);
  const shirt = makeRamp(shirtColor);

  // Dark gothic parchment backdrop
  px(ctx, 0, 0, 64, 64, '#09060b');
  px(ctx, 2, 2, 60, 60, twistRevealed ? '#1e0910' : '#140c14');
  const g = ctx.createRadialGradient(32, 26, 4, 32, 32, 30);
  g.addColorStop(0, twistRevealed ? 'rgba(244, 63, 94, 0.35)' : `${coatColor}44`);
  g.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = g;
  ctx.fillRect(2, 2, 60, 60);

  // Shoulders & Coat silhouette with ink outline
  px(ctx, 11, 37, 42, 25, '#09060b');
  px(ctx, 13, 39, 38, 22, coat.base);
  px(ctx, 13, 39, 10, 22, coat.sh);
  px(ctx, 25, 40, 14, 21, shirt.base);
  px(ctx, 21, 39, 4, 16, coat.hi);
  px(ctx, 39, 39, 4, 16, coat.hi);

  // Neck & Head
  px(ctx, 27, 34, 10, 7, '#d9a679');
  px(ctx, 19, 13, 26, 23, '#09060b');
  px(ctx, 21, 15, 22, 19, '#f3c69f');
  px(ctx, 21, 15, 22, 4, '#d9a679');
  px(ctx, 21, 29, 22, 5, '#e2b28b');

  // Hair silhouette
  px(ctx, 18, 9, 28, 10, '#09060b');
  px(ctx, 20, 10, 24, 8, hair.base);
  px(ctx, 22, 10, 16, 3, hair.hi);
  px(ctx, 19, 15, 4, 12, hair.sh);
  px(ctx, 41, 15, 4, 12, hair.sh);

  // Eyes (shifty/unhinged after twist, suspicious smirk/sweat before)
  if (twistRevealed) {
    // Glowing sinister slit eyes + wicked grin
    px(ctx, 23, 21, 6, 4, '#09060b');
    px(ctx, 35, 21, 6, 4, '#09060b');
    px(ctx, 25, 22, 3, 2, '#f43f5e');
    px(ctx, 37, 22, 3, 2, '#f43f5e');
    px(ctx, 26, 29, 12, 3, '#09060b');
    px(ctx, 27, 30, 10, 1, '#fef2f2');
  } else {
    px(ctx, 24, 22, 5, 4, '#ffffff');
    px(ctx, 35, 22, 5, 4, '#ffffff');
    px(ctx, 26, 23, 3, 3, '#0f172a');
    px(ctx, 37, 23, 3, 3, '#0f172a');
    px(ctx, 23, 20, 6, 2, '#1e1b4b');
    px(ctx, 35, 20, 6, 2, '#1e1b4b');
    // Subtle nervous anime sweatdrop
    px(ctx, 44, 18, 3, 5, '#38bdf8');
    px(ctx, 45, 19, 1, 2, '#e0f2fe');
    px(ctx, 28, 30, 8, 2, '#78350f');
  }

  // Unique per-NPC props for all 10 quests
  if (questIndex === 1) {
    // Kaelen: crooked captain peaked cap & chocolate-foil gold coin
    px(ctx, 18, 7, 28, 7, '#09060b');
    px(ctx, 20, 8, 24, 5, '#991b1b');
    px(ctx, 17, 13, 30, 2, '#fbbf24');
    px(ctx, 48, 42, 10, 10, '#09060b');
    px(ctx, 49, 43, 8, 8, '#fbbf24');
  } else if (questIndex === 2) {
    // Marlowe: giant red-tipped tailor shears & stitched collar
    px(ctx, 46, 36, 12, 20, '#94a3b8');
    px(ctx, 48, 38, 3, 12, '#f43f5e');
    px(ctx, 26, 42, 12, 3, '#f43f5e');
  } else if (questIndex === 3) {
    // Severin: tall inquisitor collar & blood-red chalice
    px(ctx, 18, 36, 28, 5, '#fef2f2');
    px(ctx, 47, 40, 10, 12, '#fbbf24');
    px(ctx, 49, 41, 6, 4, '#dc2626');
  } else if (questIndex === 4) {
    // Gideon: glowing toxic green plague goggles + "miracle" vial
    px(ctx, 22, 20, 8, 6, '#09060b');
    px(ctx, 34, 20, 8, 6, '#09060b');
    px(ctx, 24, 21, 4, 4, '#4ade80');
    px(ctx, 36, 21, 4, 4, '#4ade80');
    px(ctx, 47, 41, 9, 14, '#09060b');
    px(ctx, 48, 44, 7, 10, '#22c55e');
  } else if (questIndex === 5) {
    // Lyra: scout hood + flashy gold traitor whistle
    px(ctx, 15, 7, 34, 7, '#14532d');
    px(ctx, 26, 45, 10, 6, '#fbbf24');
  } else if (questIndex === 6) {
    // Thorne: suspiciously pinned empty sleeve + medal
    px(ctx, 13, 44, 8, 14, '#18181b');
    px(ctx, 34, 44, 6, 8, '#fbbf24');
  } else if (questIndex === 7) {
    // Vesper: scorched brass monocle + cursed flesh-bound tome
    px(ctx, 34, 20, 8, 7, '#f59e0b');
    px(ctx, 45, 39, 13, 16, '#7f1d1d');
    px(ctx, 48, 42, 7, 10, '#fecdd3');
  } else if (questIndex === 8) {
    // Balthus: iron mining helmet + glowing quartz detonator
    px(ctx, 17, 6, 30, 8, '#f59e0b');
    px(ctx, 29, 7, 6, 5, '#fef08a');
    px(ctx, 47, 43, 10, 11, '#ef4444');
  } else if (questIndex === 9) {
    // Mireille: crimson velvet judicial veil + gilded dagger pin
    px(ctx, 16, 8, 32, 6, '#9f1239');
    px(ctx, 29, 43, 4, 12, '#fef08a');
  } else {
    // Alistair: crooked prince circlet + glowing violet poison vial
    px(ctx, 20, 7, 24, 5, '#fbbf24');
    px(ctx, 24, 5, 4, 3, '#fde047');
    px(ctx, 36, 5, 4, 3, '#fde047');
    px(ctx, 47, 41, 9, 14, '#a855f7');
  }

  px(ctx, 2, 59, 60, 3, twistRevealed ? '#f43f5e' : '#fbbf24');
  ctx.restore();
}

const gunIconCache = new Map<GunId, HTMLCanvasElement>();
const gunWorldSpriteCache = new Map<GunId, HTMLCanvasElement>();

function paintPg3dGunBody(ctx: CanvasRenderingContext2D, gunId: GunId): void {
  const gun = GUNS[gunId];
  const p = gun.primaryColor;
  const s = gun.secondaryColor;
  const a = gun.accentColor;

  if (gunId === 'pixel_peacemaker') {
    // Sleek futuristic Prototype neon-magenta sidearm
    px(ctx, 6, 18, 22, 9, '#09060b');
    px(ctx, 7, 19, 20, 7, '#1e1b4b');
    px(ctx, 9, 20, 17, 4, p);
    px(ctx, 13, 21, 9, 2, a);
    px(ctx, 25, 20, 5, 5, s);
    px(ctx, 27, 21, 3, 3, a);
    // Grip + energy clip
    px(ctx, 7, 25, 7, 9, '#09060b');
    px(ctx, 8, 26, 5, 7, '#312e81');
    px(ctx, 9, 27, 3, 5, s);
    px(ctx, 13, 16, 7, 3, s);
  } else if (gunId === 'neon_spark_blaster') {
    // PG3D Laser Bouncer twin-rail neon blaster
    px(ctx, 4, 16, 25, 11, '#09060b');
    px(ctx, 5, 17, 23, 9, '#0f172a');
    px(ctx, 7, 17, 20, 3, p);
    px(ctx, 7, 22, 20, 3, s);
    px(ctx, 24, 19, 6, 4, a);
    px(ctx, 8, 26, 7, 8, '#09060b');
    px(ctx, 9, 27, 5, 6, p);
    px(ctx, 14, 14, 7, 3, a);
  } else if (gunId === 'solar_flare_carbine') {
    // PG3D Solar Power gold-orange photon carbine
    px(ctx, 3, 15, 26, 12, '#09060b');
    px(ctx, 4, 16, 24, 10, '#451a03');
    px(ctx, 6, 17, 18, 4, p);
    px(ctx, 8, 21, 16, 4, s);
    px(ctx, 13, 18, 5, 5, a);
    px(ctx, 25, 17, 6, 7, s);
    px(ctx, 28, 19, 3, 3, '#ffffff');
    px(ctx, 7, 26, 6, 8, '#78350f');
    px(ctx, 16, 26, 4, 6, p);
  } else if (gunId === 'crystal_prism_shotgun') {
    // Chunky crystal-studded rainbow dispenser scattergun
    px(ctx, 3, 14, 27, 13, '#09060b');
    px(ctx, 4, 15, 25, 11, '#1e1b4b');
    px(ctx, 7, 16, 18, 4, p);
    px(ctx, 7, 21, 18, 4, s);
    // Chunky prism spikes on top
    px(ctx, 10, 11, 4, 4, s);
    px(ctx, 16, 10, 4, 5, p);
    px(ctx, 22, 12, 3, 3, a);
    px(ctx, 26, 16, 5, 9, a);
    px(ctx, 6, 26, 7, 8, '#312e81');
  } else if (gunId === 'cyber_pulse_smg') {
    // Compact purple-emerald SMG with holo sight & drum cell
    px(ctx, 5, 15, 24, 11, '#09060b');
    px(ctx, 6, 16, 22, 9, '#1e1b4b');
    px(ctx, 8, 17, 16, 4, p);
    px(ctx, 11, 21, 14, 3, s);
    px(ctx, 12, 12, 6, 4, s); // Holo sight
    px(ctx, 14, 13, 2, 2, a);
    px(ctx, 16, 25, 6, 9, p); // Energy mag
    px(ctx, 8, 25, 5, 8, '#334155');
    px(ctx, 26, 18, 4, 4, a);
  } else if (gunId === 'cryo_frost_ray') {
    // Sub-zero sapphire cryo freeze cannon with icy tank
    px(ctx, 3, 14, 27, 13, '#09060b');
    px(ctx, 4, 15, 25, 11, '#0c4a6e');
    px(ctx, 6, 16, 14, 8, s);
    px(ctx, 8, 17, 10, 6, a); // Glowing frost core cylinder
    px(ctx, 19, 17, 9, 7, p);
    px(ctx, 27, 15, 4, 11, a); // Flared cryo nozzle
    px(ctx, 7, 26, 6, 8, '#0284c7');
  } else if (gunId === 'gravity_singularity') {
    // Void-indigo dark matter vortex launcher with glowing crimson core orb
    px(ctx, 3, 13, 27, 14, '#09060b');
    px(ctx, 4, 14, 25, 12, '#1e1b4b');
    px(ctx, 6, 15, 19, 10, p);
    px(ctx, 13, 16, 7, 7, '#09060b');
    px(ctx, 14, 17, 5, 5, s);
    px(ctx, 16, 19, 2, 2, a);
    px(ctx, 25, 13, 5, 4, s); // Top claw prong
    px(ctx, 25, 23, 5, 4, s); // Bottom claw prong
    px(ctx, 7, 26, 6, 8, '#312e81');
  } else if (gunId === 'dragon_plasma_gatling') {
    // Multi-barrel crimson & gold Dragon-Core rotary cannon
    px(ctx, 2, 13, 28, 15, '#09060b');
    px(ctx, 3, 14, 17, 12, p);
    px(ctx, 5, 16, 12, 5, s); // Gold dragon crest
    px(ctx, 19, 14, 11, 3, s); // Barrel 1
    px(ctx, 19, 18, 12, 3, a); // Barrel 2
    px(ctx, 19, 22, 11, 3, s); // Barrel 3
    px(ctx, 7, 27, 8, 7, '#7f1d1d');
    px(ctx, 16, 26, 5, 6, '#fbbf24');
  } else if (gunId === 'starlight_railgun') {
    // Sleek long astral gold-cyan Anti-Champion railgun
    px(ctx, 1, 15, 30, 10, '#09060b');
    px(ctx, 2, 16, 28, 8, '#172554');
    px(ctx, 4, 17, 24, 3, p);
    px(ctx, 11, 19, 18, 3, s);
    px(ctx, 9, 11, 10, 4, s); // Long precision scope
    px(ctx, 12, 12, 4, 2, a);
    px(ctx, 27, 17, 4, 5, a);
    px(ctx, 5, 24, 6, 9, p);
  } else if (gunId === 'quantum_ultimatum') {
    // quantum_ultimatum: Heavy blocky prismatic violet-gold-cyan Ultimatum cannon
    px(ctx, 2, 12, 29, 16, '#09060b');
    px(ctx, 3, 13, 27, 14, '#2e1065');
    px(ctx, 5, 14, 22, 5, p);
    px(ctx, 5, 20, 22, 5, s);
    px(ctx, 11, 16, 8, 7, a);
    px(ctx, 26, 13, 5, 13, a);
    px(ctx, 28, 15, 3, 9, '#ffffff');
    px(ctx, 6, 27, 7, 7, p);
    px(ctx, 16, 27, 6, 6, s);
  } else if (gunId === 'pg3d_singularity_cube') {
    // Top-left hovering cube device on U-frame with glowing cyan grid core
    px(ctx, 6, 22, 20, 6, '#09060b');
    px(ctx, 8, 24, 16, 4, '#334155');
    px(ctx, 11, 28, 10, 6, '#1e293b');
    px(ctx, 8, 7, 16, 15, '#09060b');
    px(ctx, 9, 8, 14, 13, '#334155');
    px(ctx, 11, 10, 10, 9, '#0f172a');
    px(ctx, 13, 12, 6, 5, p);
    px(ctx, 15, 13, 2, 3, a);
  } else if (gunId === 'pg3d_cyber_plasma_rifle') {
    // Sleek dark-blue rifle with glowing cyan core stripes
    px(ctx, 3, 15, 26, 11, '#09060b');
    px(ctx, 4, 16, 24, 9, '#1e293b');
    px(ctx, 6, 17, 20, 3, p);
    px(ctx, 8, 21, 17, 3, '#0284c7');
    px(ctx, 12, 13, 7, 3, s);
    px(ctx, 26, 17, 5, 5, a);
    px(ctx, 7, 25, 6, 9, '#0f172a');
    px(ctx, 9, 26, 3, 7, p);
  } else if (gunId === 'pg3d_prototype_gold_scope') {
    // Gold-chassis heavy rifle with cyan energy block cube & scope
    px(ctx, 3, 15, 27, 11, '#09060b');
    px(ctx, 4, 16, 25, 9, s);
    px(ctx, 6, 17, 21, 4, '#475569');
    px(ctx, 9, 10, 7, 6, p); // Glowing cyan cube module
    px(ctx, 11, 11, 4, 4, a);
    px(ctx, 19, 12, 7, 4, '#1e293b'); // Precision scope
    px(ctx, 25, 13, 2, 2, p);
    px(ctx, 27, 17, 4, 4, a);
    px(ctx, 7, 25, 6, 9, '#78350f');
  } else if (gunId === 'pg3d_tricore_prism') {
    // Triple glowing cyan energy claw modules
    px(ctx, 3, 14, 27, 13, '#09060b');
    px(ctx, 4, 15, 24, 11, '#1e293b');
    px(ctx, 6, 17, 6, 7, '#0284c7');
    px(ctx, 13, 16, 6, 8, p);
    px(ctx, 20, 15, 9, 10, p);
    px(ctx, 22, 17, 5, 6, a);
    px(ctx, 8, 14, 12, 2, s);
    px(ctx, 7, 26, 6, 8, s);
  } else if (gunId === 'pg3d_dragon_breath_bazooka') {
    // Fierce red & gold dragon-head bazooka
    px(ctx, 2, 13, 28, 14, '#09060b');
    px(ctx, 3, 14, 18, 12, p);
    px(ctx, 5, 15, 12, 4, s); // Gold spine plates
    px(ctx, 19, 12, 11, 14, '#b91c1c'); // Dragon skull front
    px(ctx, 21, 10, 4, 3, s); // Dragon horns
    px(ctx, 24, 14, 3, 3, a); // Glowing eye
    px(ctx, 26, 19, 5, 5, '#fef08a'); // Fiery maw
    px(ctx, 7, 26, 7, 8, '#7f1d1d');
  } else if (gunId === 'pg3d_crocodile_acid') {
    // Emerald snapping crocodile cannon with jagged white teeth & tongue
    px(ctx, 3, 15, 27, 12, '#09060b');
    px(ctx, 4, 16, 16, 10, '#15803d');
    px(ctx, 18, 14, 13, 5, p); // Upper snout
    px(ctx, 20, 15, 3, 2, '#fef08a'); // Croc eye
    px(ctx, 18, 22, 13, 4, '#16a34a'); // Lower jaw
    px(ctx, 20, 19, 10, 3, s); // Red mouth interior
    px(ctx, 21, 19, 2, 2, '#ffffff');
    px(ctx, 25, 19, 2, 2, '#ffffff');
    px(ctx, 29, 19, 2, 2, '#ffffff');
    px(ctx, 7, 26, 6, 8, '#14532d');
  } else if (gunId === 'pg3d_bioreactor_cannon') {
    // Neon-green glowing bio-reactor core barrel
    px(ctx, 3, 13, 27, 14, '#09060b');
    px(ctx, 4, 14, 25, 12, '#064e3b');
    px(ctx, 7, 16, 14, 8, p);
    px(ctx, 9, 17, 10, 6, a);
    px(ctx, 13, 18, 3, 4, '#ffffff');
    px(ctx, 22, 15, 8, 9, '#1e293b');
    px(ctx, 26, 17, 4, 5, p);
    px(ctx, 7, 26, 6, 8, '#0f172a');
  } else if (gunId === 'pg3d_circular_saw_ripper') {
    // Crimson/orange launcher with spinning silver sawblade disc
    px(ctx, 3, 15, 26, 12, '#09060b');
    px(ctx, 4, 16, 23, 10, p);
    px(ctx, 6, 18, 14, 5, s);
    px(ctx, 19, 11, 11, 11, '#09060b'); // Circular saw disc casing
    px(ctx, 20, 12, 9, 9, a);
    px(ctx, 21, 13, 7, 7, '#f8fafc');
    px(ctx, 24, 15, 2, 2, '#64748b');
    px(ctx, 7, 26, 6, 8, '#7f1d1d');
  } else if (gunId === 'pg3d_cosmic_nebula') {
    // Violet-magenta alien crystal cannon
    px(ctx, 3, 14, 27, 13, '#09060b');
    px(ctx, 4, 15, 25, 11, '#4c1d95');
    px(ctx, 7, 16, 19, 7, p);
    px(ctx, 10, 11, 5, 5, s);
    px(ctx, 17, 12, 5, 5, a);
    px(ctx, 26, 16, 5, 8, s);
    px(ctx, 7, 26, 6, 8, '#3b0764');
  } else if (gunId === 'pg3d_magma_gauntlet') {
    // Heavy black-gold-amber blaster with twin red-gold power canisters
    px(ctx, 5, 13, 24, 12, '#09060b');
    px(ctx, 6, 14, 22, 10, '#1e293b');
    px(ctx, 8, 15, 15, 4, s);
    px(ctx, 22, 16, 6, 6, a);
    px(ctx, 11, 24, 5, 9, p);
    px(ctx, 17, 24, 5, 9, p);
    px(ctx, 12, 25, 3, 6, a);
    px(ctx, 18, 25, 3, 6, a);
  } else if (gunId === 'pg3d_baby_dragon_pet') {
    // Pixel wyrmling dragon weapon with crimson horns & leathery wings
    px(ctx, 6, 20, 20, 8, '#09060b');
    px(ctx, 7, 21, 18, 6, '#334155');
    px(ctx, 8, 12, 9, 9, p); // Spread dragon wing
    px(ctx, 10, 14, 5, 5, '#7f1d1d');
    px(ctx, 19, 14, 10, 9, '#1e293b'); // Dragon head
    px(ctx, 21, 10, 3, 4, s); // Crimson horns
    px(ctx, 25, 11, 3, 3, s);
    px(ctx, 24, 16, 2, 2, a); // Glowing gold eye
    px(ctx, 28, 18, 4, 4, '#f97316'); // Flame breath
  } else {
    // pg3d_spellbook_special: Open enchanted pixel grimoire with glowing cross rune
    px(ctx, 4, 10, 24, 18, '#09060b');
    px(ctx, 5, 11, 22, 16, p); // Leather cover
    px(ctx, 7, 13, 8, 12, s); // Left ivory page
    px(ctx, 17, 13, 8, 12, s); // Right ivory page
    px(ctx, 15, 12, 2, 14, '#78350f'); // Spine
    px(ctx, 10, 16, 2, 6, a); // Glowing rune cross L
    px(ctx, 9, 18, 4, 2, a);
    px(ctx, 20, 16, 2, 6, a); // Glowing rune cross R
    px(ctx, 19, 18, 4, 2, a);
  }
}

export function getBakedGunIcon(gunId: GunId): HTMLCanvasElement {
  const existing = gunIconCache.get(gunId);
  if (existing) return existing;
  const gun = GUNS[gunId];
  const c = document.createElement('canvas');
  c.width = 64;
  c.height = 64;
  const ctx = c.getContext('2d')!;
  ctx.imageSmoothingEnabled = false;

  // Dark cyber-vault backing with vibrant radial glow matching gun palette
  px(ctx, 0, 0, 64, 64, '#09060f');
  px(ctx, 2, 2, 60, 60, '#130c22');
  const rad = ctx.createRadialGradient(32, 32, 4, 32, 32, 28);
  rad.addColorStop(0, `${gun.primaryColor}48`);
  rad.addColorStop(0.65, `${gun.secondaryColor}22`);
  rad.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = rad;
  ctx.fillRect(2, 2, 60, 60);

  // Diagonal PG3D burst sparkles
  px(ctx, 10, 12, 3, 3, gun.accentColor);
  px(ctx, 50, 14, 3, 3, gun.secondaryColor);
  px(ctx, 48, 48, 3, 3, gun.primaryColor);

  ctx.save();
  ctx.scale(2, 2);
  ctx.translate(0, -3);
  paintPg3dGunBody(ctx, gunId);
  ctx.restore();

  px(ctx, 4, 57, 56, 4, gun.primaryColor);
  px(ctx, 4, 57, 28, 2, gun.secondaryColor);

  gunIconCache.set(gunId, c);
  return c;
}

export function getBakedGunWorldSprite(gunId: GunId): HTMLCanvasElement {
  const existing = gunWorldSpriteCache.get(gunId);
  if (existing) return existing;
  const c = document.createElement('canvas');
  c.width = 32;
  c.height = 36;
  const ctx = c.getContext('2d')!;
  ctx.imageSmoothingEnabled = false;
  paintPg3dGunBody(ctx, gunId);
  gunWorldSpriteCache.set(gunId, c);
  return c;
}






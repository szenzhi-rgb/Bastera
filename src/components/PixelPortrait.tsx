import React, { useEffect, useRef } from 'react';
import { TOTAL_BOSSES, createGyroZeppeliBossDef, getBossDef } from '../game/data';
import { createMegaBossDef } from '../game/megaBoss';
import {
  AnimeExpression,
  drawBossPortrait,
  drawSideQuestNpcPortrait,
  drawStandPortrait,
  drawWarriorPortrait,
  getBakedGunIcon,
  getBakedItemIcon,
  getBakedSkillIcon,
  getBakedWeaponIcon,
} from '../game/pixelArtAtlas';
import type { GunId, MegaBossArchetype, SkillId, StandId, WarriorCustomization, WeaponId } from '../game/types';

interface BossPortraitProps {
  bossIndex: number;
  megaArchetype?: MegaBossArchetype;
  isGyroBoss?: boolean;
  expression: AnimeExpression;
  size?: number;
  className?: string;
}

export const PixelBossPortrait: React.FC<BossPortraitProps> = ({
  bossIndex,
  megaArchetype,
  isGyroBoss,
  expression,
  size = 56,
  className = '',
}) => {
  const ref = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = ref.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    ctx.clearRect(0, 0, 48, 48);
    const def =
      isGyroBoss || bossIndex === TOTAL_BOSSES + 1
        ? createGyroZeppeliBossDef(115, 28)
        : megaArchetype
          ? createMegaBossDef(megaArchetype, Math.max(1, bossIndex % TOTAL_BOSSES), 'castle')
          : getBossDef(bossIndex);
    drawBossPortrait(ctx, def, expression, 48);
  }, [bossIndex, megaArchetype, isGyroBoss, expression]);

  return (
    <canvas
      ref={ref}
      width={48}
      height={48}
      style={{ width: size, height: size }}
      className={`pixel-canvas shrink-0 border border-amber-400/80 bg-[#09060b] ${className}`}
      aria-label={`Boss portrait showing ${expression} expression`}
    />
  );
};

interface WarriorPortraitProps {
  weaponId: WeaponId;
  customization?: WarriorCustomization;
  size?: number;
  className?: string;
}

export const PixelWarriorPortrait: React.FC<WarriorPortraitProps> = ({
  weaponId,
  customization,
  size = 44,
  className = '',
}) => {
  const ref = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = ref.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    ctx.clearRect(0, 0, 32, 32);
    drawWarriorPortrait(ctx, weaponId, 32, customization);
  }, [
    weaponId,
    customization?.cloakColor,
    customization?.armorColor,
    customization?.visorColor,
    customization?.plumeColor,
    customization?.outfitStyle,
    customization?.headgearStyle,
    customization?.crownEquipped,
    customization?.crownStyle,
  ]);

  return (
    <canvas
      ref={ref}
      width={32}
      height={32}
      style={{ width: size, height: size }}
      className={`pixel-canvas shrink-0 border border-amber-400/80 bg-[#140b12] ${className}`}
      aria-label="Warrior portrait"
    />
  );
};

export const PixelItemIcon: React.FC<{
  itemId: string;
  size?: number;
  className?: string;
}> = ({ itemId, size = 44, className = '' }) => {
  const ref = useRef<HTMLCanvasElement | null>(null);
  useEffect(() => {
    const canvas = ref.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    ctx.imageSmoothingEnabled = false;
    ctx.clearRect(0, 0, 64, 64);
    ctx.drawImage(getBakedItemIcon(itemId), 0, 0, 64, 64);
  }, [itemId]);
  return (
    <canvas
      ref={ref}
      width={64}
      height={64}
      style={{ width: size, height: size }}
      className={`pixel-canvas shrink-0 border border-amber-500/60 bg-[#120a0e] ${className}`}
      aria-label={`${itemId} icon`}
    />
  );
};

export const PixelWeaponIcon: React.FC<{
  weaponId: WeaponId;
  size?: number;
  className?: string;
}> = ({ weaponId, size = 44, className = '' }) => {
  const ref = useRef<HTMLCanvasElement | null>(null);
  useEffect(() => {
    const canvas = ref.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    ctx.imageSmoothingEnabled = false;
    ctx.clearRect(0, 0, 64, 64);
    ctx.drawImage(getBakedWeaponIcon(weaponId), 0, 0, 64, 64);
  }, [weaponId]);
  return (
    <canvas
      ref={ref}
      width={64}
      height={64}
      style={{ width: size, height: size }}
      className={`pixel-canvas shrink-0 border border-amber-500/60 bg-[#120a0e] ${className}`}
      aria-label={`${weaponId} weapon icon`}
    />
  );
};

export const PixelGunIcon: React.FC<{
  gunId: GunId;
  size?: number;
  className?: string;
}> = ({ gunId, size = 44, className = '' }) => {
  const ref = useRef<HTMLCanvasElement | null>(null);
  useEffect(() => {
    const canvas = ref.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    ctx.imageSmoothingEnabled = false;
    ctx.clearRect(0, 0, 64, 64);
    ctx.drawImage(getBakedGunIcon(gunId), 0, 0, 64, 64);
  }, [gunId]);
  return (
    <canvas
      ref={ref}
      width={64}
      height={64}
      style={{ width: size, height: size }}
      className={`pixel-canvas shrink-0 border border-cyan-400/70 bg-[#09060f] ${className}`}
      aria-label={`${gunId} gun icon`}
    />
  );
};

export const PixelSkillIcon: React.FC<{
  skillId: SkillId;
  size?: number;
  className?: string;
}> = ({ skillId, size = 40, className = '' }) => {
  const ref = useRef<HTMLCanvasElement | null>(null);
  useEffect(() => {
    const canvas = ref.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    ctx.imageSmoothingEnabled = false;
    ctx.clearRect(0, 0, 64, 64);
    ctx.drawImage(getBakedSkillIcon(skillId), 0, 0, 64, 64);
  }, [skillId]);
  return (
    <canvas
      ref={ref}
      width={64}
      height={64}
      style={{ width: size, height: size }}
      className={`pixel-canvas shrink-0 border border-amber-500/50 bg-[#100a14] ${className}`}
      aria-label={`${skillId} skill icon`}
    />
  );
};

export const PixelStandPortrait: React.FC<{
  standId: StandId;
  size?: number;
  className?: string;
}> = ({ standId, size = 56, className = '' }) => {
  const ref = useRef<HTMLCanvasElement | null>(null);
  useEffect(() => {
    const canvas = ref.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    ctx.imageSmoothingEnabled = false;
    ctx.clearRect(0, 0, 64, 64);
    drawStandPortrait(ctx, standId, 64);
  }, [standId]);
  return (
    <canvas
      ref={ref}
      width={64}
      height={64}
      style={{ width: size, height: size }}
      className={`pixel-canvas shrink-0 border border-amber-400/75 bg-[#120810] ${className}`}
      aria-label={`${standId} stand portrait`}
    />
  );
};

export const PixelSideQuestNpcPortrait: React.FC<{
  questIndex: number;
  coatColor: string;
  hairColor: string;
  shirtColor: string;
  twistRevealed: boolean;
  size?: number;
  className?: string;
}> = ({ questIndex, coatColor, hairColor, shirtColor, twistRevealed, size = 64, className = '' }) => {
  const ref = useRef<HTMLCanvasElement | null>(null);
  useEffect(() => {
    const canvas = ref.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    ctx.imageSmoothingEnabled = false;
    ctx.clearRect(0, 0, 64, 64);
    drawSideQuestNpcPortrait(ctx, questIndex, coatColor, hairColor, shirtColor, twistRevealed, 64);
  }, [questIndex, coatColor, hairColor, shirtColor, twistRevealed]);
  return (
    <canvas
      ref={ref}
      width={64}
      height={64}
      style={{ width: size, height: size }}
      className={`pixel-canvas shrink-0 border border-amber-400/80 bg-[#09060b] ${className}`}
      aria-label={`Quest giver ${questIndex} portrait`}
    />
  );
};


import React, { useState } from 'react';
import { GUNS, GUN_ORDER } from '../game/data';
import type { GunId, HudSnapshot, WeaponMode } from '../game/types';
import { PixelGunIcon } from './PixelPortrait';

interface RaiderGuildModalProps {
  hud: HudSnapshot;
  onClose: () => void;
  onBuyOrEquipGun: (gunId: GunId) => { ok: boolean; purchased: boolean; message: string };
  onSwitchWeaponMode: (mode?: WeaponMode) => void;
}

export const RaiderGuildModal: React.FC<RaiderGuildModalProps> = ({
  hud,
  onClose,
  onBuyOrEquipGun,
  onSwitchWeaponMode,
}) => {
  const [feedbackMsg, setFeedbackMsg] = useState<string | null>(null);
  const [feedbackOk, setFeedbackOk] = useState(false);

  const handleGunAction = (gunId: GunId) => {
    const res = onBuyOrEquipGun(gunId);
    setFeedbackOk(res.ok);
    setFeedbackMsg(res.message);
  };

  const ownedStandardCount = GUN_ORDER.filter((id) => hud.unlockedGuns.includes(id)).length;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-2 sm:p-4 bg-black/84"
      role="dialog"
      aria-modal="true"
      aria-label="Raider Guild PG3D Gun Armory"
      data-testid="raider-guild-modal"
    >
      <div className="relative w-full max-w-[94%] sm:max-w-3xl max-h-[86%] flex flex-col bg-[#110a14] border-2 border-cyan-400/85 text-amber-50 shadow-[0_12px_36px_rgba(0,0,0,0.95)] overflow-hidden">
        <span className="absolute top-0 left-0 w-1.5 h-1.5 bg-cyan-300" />
        <span className="absolute top-0 right-0 w-1.5 h-1.5 bg-cyan-300" />
        <span className="absolute bottom-0 left-0 w-1.5 h-1.5 bg-cyan-300" />
        <span className="absolute bottom-0 right-0 w-1.5 h-1.5 bg-cyan-300" />

        {/* Header */}
        <div className="flex items-center justify-between gap-2 px-3 sm:px-4 py-2 sm:py-2.5 bg-[#121629] border-b border-cyan-400/45 shrink-0">
          <div className="min-w-0">
            <div className="flex items-center gap-1.5 flex-wrap">
              <h2 className="font-display text-sm sm:text-base font-bold text-amber-100">
                Raider Guild · PG3D Gun Armory ({ownedStandardCount}/{GUN_ORDER.length})
              </h2>
              <span
                data-testid="raider-magic-stones"
                className="px-1.5 py-0.5 border border-cyan-400/80 bg-[#08222b] font-pixel-mono text-[9px] font-bold text-cyan-200 whitespace-nowrap tabular-nums"
              >
                ◆ {hud.magicStones} Magic Stones
              </span>
            </div>
            <div className="font-pixel-mono text-[9px] sm:text-[10px] text-cyan-200/85 mt-0.5 flex flex-wrap items-center gap-x-2 tabular-nums">
              <span>Adv Rank: <strong className="text-yellow-300">{hud.guildRank}</strong></span>
              <span>·</span>
              <span>Meet Expedition Scouts outside the Guild for 3-Biome Princess Rescues (Auto S-Rank)</span>
            </div>
          </div>
          <button
            type="button"
            tabIndex={-1}
            data-testid="raider-guild-close-btn"
            onClick={(e) => {
              e.currentTarget.blur();
              onClose();
            }}
            className="px-2.5 py-1 bg-[#1e2642] hover:bg-[#2a365c] border border-cyan-300/80 font-pixel-mono text-[10px] sm:text-xs text-cyan-100 cursor-pointer whitespace-nowrap shrink-0"
          >
            Close [Esc]
          </button>
        </div>

        {/* Mode Bar */}
        <div className="px-3 py-1.5 bg-[#0e1222] border-b border-cyan-500/35 flex items-center justify-between gap-2 shrink-0 flex-wrap">
          <span className="font-pixel-mono text-[9px] sm:text-[10px] text-cyan-200">
            Guns Only Exchange · Looking for 12 Special PG3D Guns? Ride Caravan to Valdris Enemy Country (C-Rank+)
          </span>
          {hud.equippedGun && (
            <button
              type="button"
              tabIndex={-1}
              data-testid="raider-switch-weapon-mode-btn"
              onClick={(e) => {
                e.currentTarget.blur();
                onSwitchWeaponMode(hud.weaponMode === 'gun' ? 'sword' : 'gun');
              }}
              className={`px-2 py-0.5 border font-pixel-mono text-[9px] font-bold cursor-pointer whitespace-nowrap ${
                hud.weaponMode === 'gun'
                  ? 'bg-cyan-900/90 border-cyan-300 text-cyan-100'
                  : 'bg-amber-900/90 border-amber-300 text-amber-100'
              }`}
            >
              Mode: {hud.weaponMode === 'gun' ? 'GUN (Switch Sword)' : 'SWORD (Switch Gun)'}
            </button>
          )}
        </div>

        {feedbackMsg && (
          <div
            data-testid="raider-guild-feedback"
            className={`px-3 py-1 border-b font-pixel-mono text-[10px] shrink-0 ${
              feedbackOk
                ? 'bg-emerald-950 border-emerald-400 text-emerald-100'
                : 'bg-rose-950 border-rose-400 text-rose-100'
            }`}
          >
            {feedbackMsg}
          </div>
        )}

        {/* Body */}
        <div className="p-2.5 sm:p-3 overflow-y-auto space-y-2" data-testid="raider-gun-armory">
          <div className="px-2.5 py-1.5 bg-[#081b26] border border-cyan-400/50 font-pixel-mono text-[9px] sm:text-[10px] text-cyan-100 leading-snug">
            Earn <strong className="text-cyan-300">Magic Stones (◆)</strong> by slaying Sandworms, Jungle Golems, and Eclipse Wardens on Grand Expeditions! Guns work in <strong className="text-emerald-300">Expeditions, Colosseums &amp; Open Realms</strong> (locked inside Dungeons). <strong className="text-yellow-300">2x Shoot</strong>: Wide AoE Combo (3s CD) · <strong className="text-yellow-300">Shoot + Dash</strong>: Piercing Energy Ray +40% SPD (3s CD).
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
            {GUN_ORDER.map((gunId) => {
              const gun = GUNS[gunId];
              const owned = hud.unlockedGuns.includes(gunId);
              const equipped = hud.equippedGun === gunId;
              const canAfford = hud.magicStones >= gun.magicStoneCost;

              return (
                <div
                  key={gun.id}
                  data-testid={`raider-gun-card-${gun.id}`}
                  className={`p-2 border flex flex-col justify-between gap-1.5 ${
                    equipped
                      ? 'bg-[#092330] border-cyan-300'
                      : owned
                        ? 'bg-[#121629] border-purple-400/70'
                        : 'bg-[#120b18] border-purple-700/55'
                  }`}
                >
                  <div className="flex items-start gap-2">
                    <PixelGunIcon gunId={gun.id} size={36} />
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center justify-between gap-1">
                        <span
                          className="font-display text-xs font-bold truncate"
                          style={{ color: gun.primaryColor }}
                        >
                          {gun.name}
                        </span>
                        <span className="px-1 py-0.5 border border-purple-400/50 font-pixel-mono text-[8px] text-amber-200 shrink-0">
                          {gun.rarity}
                        </span>
                      </div>
                      <div className="font-pixel-mono text-[8px] text-cyan-300 truncate">
                        {gun.pg3dInspiration}
                      </div>
                      <p className="font-pixel-mono text-[8px] text-amber-100/80 mt-0.5 leading-tight line-clamp-2">
                        {gun.description}
                      </p>
                    </div>
                  </div>

                  <div className="font-pixel-mono text-[8px] text-purple-200 flex flex-wrap gap-x-2 tabular-nums">
                    <span>DMG: <strong className="text-yellow-300">{gun.damage}{gun.pellets > 1 ? `×${gun.pellets}` : ''}</strong></span>
                    <span>CD: <strong className="text-cyan-200">{gun.fireCooldown}s</strong></span>
                    <span className="truncate">Ray: <strong style={{ color: gun.secondaryColor }}>{gun.rayName}</strong></span>
                  </div>

                  <div className="flex items-center justify-between gap-2 pt-1 border-t border-cyan-500/20">
                    <span className="font-pixel-mono text-[9px] font-bold text-cyan-300 tabular-nums">
                      {owned ? (equipped ? 'EQUIPPED' : 'OWNED') : `◆ ${gun.magicStoneCost} Magic Stones`}
                    </span>
                    <button
                      type="button"
                      tabIndex={-1}
                      data-testid={`gun-action-btn-${gun.id}`}
                      disabled={!owned && !canAfford}
                      onClick={(e) => {
                        e.currentTarget.blur();
                        handleGunAction(gun.id);
                      }}
                      className={`px-2.5 py-1 border font-pixel-mono text-[9px] font-bold whitespace-nowrap cursor-pointer ${
                        equipped
                          ? 'bg-emerald-800 hover:bg-emerald-700 border-emerald-300 text-white'
                          : owned
                            ? 'bg-cyan-800 hover:bg-cyan-700 border-cyan-300 text-white'
                            : canAfford
                              ? 'bg-[#7c2d12] hover:bg-[#9a3412] border-amber-300 text-amber-50'
                              : 'bg-slate-900 border-slate-700 text-slate-500 cursor-not-allowed'
                      }`}
                    >
                      {equipped ? 'Use Gun' : owned ? 'Equip' : `Buy ◆${gun.magicStoneCost}`}
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
};

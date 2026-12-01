import React, { useState } from 'react';
import { ENEMY_COUNTRY_GUN_ORDER, GUNS } from '../game/data';
import type { GunId, HudSnapshot, WeaponMode } from '../game/types';
import { PixelGunIcon } from './PixelPortrait';

interface EnemyCountryShopModalProps {
  hud: HudSnapshot;
  onClose: () => void;
  onBuyOrEquipGun: (gunId: GunId) => { ok: boolean; purchased: boolean; message: string };
  onSwitchWeaponMode: (mode?: WeaponMode) => void;
}

export const EnemyCountryShopModal: React.FC<EnemyCountryShopModalProps> = ({
  hud,
  onClose,
  onBuyOrEquipGun,
  onSwitchWeaponMode,
}) => {
  const [feedbackMsg, setFeedbackMsg] = useState<string | null>(null);
  const [feedbackOk, setFeedbackOk] = useState(false);

  const inEnemyCountry = hud.realm === 'enemy_colosseum';
  const ownedSpecialCount = ENEMY_COUNTRY_GUN_ORDER.filter((id) =>
    hud.unlockedGuns.includes(id),
  ).length;

  const handleGunAction = (gunId: GunId) => {
    const res = onBuyOrEquipGun(gunId);
    setFeedbackOk(res.ok);
    setFeedbackMsg(res.message);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-2 sm:p-4 bg-black/86"
      role="dialog"
      aria-modal="true"
      aria-label="Valdris Enemy Country PG3D Special Armory"
      data-testid="enemy-country-shop-modal"
    >
      <div className="relative w-full max-w-[94%] sm:max-w-3xl max-h-[86%] flex flex-col bg-[#16090d] border-2 border-amber-400/90 text-amber-50 shadow-[0_12px_36px_rgba(0,0,0,0.96)] overflow-hidden">
        <span className="absolute top-0 left-0 w-1.5 h-1.5 bg-amber-300" />
        <span className="absolute top-0 right-0 w-1.5 h-1.5 bg-amber-300" />
        <span className="absolute bottom-0 left-0 w-1.5 h-1.5 bg-amber-300" />
        <span className="absolute bottom-0 right-0 w-1.5 h-1.5 bg-amber-300" />

        {/* Header */}
        <div className="flex items-center justify-between gap-2 px-3 sm:px-4 py-2 sm:py-2.5 bg-[#290c14] border-b border-amber-400/50 shrink-0">
          <div className="min-w-0">
            <div className="flex items-center gap-1.5 flex-wrap">
              <span className="px-1.5 py-0.5 bg-rose-950 border border-rose-400 font-pixel-mono text-[8.5px] font-bold text-rose-200 uppercase">
                Valdris Special Showcase
              </span>
              <h2 className="font-display text-sm sm:text-base font-bold text-amber-100 truncate">
                Enemy Country PG3D SPECIAL Armory ({ownedSpecialCount}/{ENEMY_COUNTRY_GUN_ORDER.length})
              </h2>
              <span
                data-testid="enemy-shop-magic-stones"
                className="px-1.5 py-0.5 border border-cyan-400/80 bg-[#08222b] font-pixel-mono text-[9px] font-bold text-cyan-200 whitespace-nowrap tabular-nums"
              >
                ◆ {hud.magicStones} Magic Stones
              </span>
            </div>
            <div className="font-pixel-mono text-[9px] sm:text-[10px] text-rose-200/85 mt-0.5">
              Enemy Country Exclusive · Can ONLY be purchased inside the Valdris Colosseum Bazaar!
            </div>
          </div>
          <button
            type="button"
            tabIndex={-1}
            data-testid="enemy-country-shop-close-btn"
            onClick={(e) => {
              e.currentTarget.blur();
              onClose();
            }}
            className="px-2.5 py-1 bg-[#3f121d] hover:bg-[#571928] border border-amber-300/80 font-pixel-mono text-[10px] sm:text-xs text-amber-100 cursor-pointer whitespace-nowrap shrink-0"
          >
            Close [Esc]
          </button>
        </div>

        {/* Sub-bar */}
        <div className="px-3 py-1.5 bg-[#1e0a10] border-b border-rose-500/35 flex items-center justify-between gap-2 shrink-0 flex-wrap">
          <span className="font-pixel-mono text-[9px] sm:text-[10px] text-amber-200/90">
            “Spend your Solaris stones quick, outsider—Varkas waits in the blood pit!”
          </span>
          {hud.equippedGun && (
            <button
              type="button"
              tabIndex={-1}
              data-testid="enemy-shop-switch-mode-btn"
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
            data-testid="enemy-country-shop-feedback"
            className={`px-3 py-1 border-b font-pixel-mono text-[10px] shrink-0 ${
              feedbackOk
                ? 'bg-emerald-950 border-emerald-400 text-emerald-100'
                : 'bg-rose-950 border-rose-400 text-rose-100'
            }`}
          >
            {feedbackMsg}
          </div>
        )}

        {/* 12 Special Showcase Guns */}
        <div className="p-2.5 sm:p-3 overflow-y-auto grid grid-cols-1 sm:grid-cols-2 gap-2">
          {ENEMY_COUNTRY_GUN_ORDER.map((gunId) => {
            const gun = GUNS[gunId];
            const owned = hud.unlockedGuns.includes(gunId);
            const equipped = hud.equippedGun === gunId;
            const canAfford = hud.magicStones >= gun.magicStoneCost;
            const disabled = !owned && (!canAfford || !inEnemyCountry);

            return (
              <div
                key={gun.id}
                data-testid={`enemy-gun-card-${gun.id}`}
                className={`p-2 border flex flex-col justify-between gap-1.5 ${
                  equipped
                    ? 'bg-[#2a170b] border-amber-300'
                    : owned
                      ? 'bg-[#1b1116] border-amber-500/65'
                      : 'bg-[#12080c] border-rose-700/55'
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
                      <span className="px-1 py-0.5 border border-amber-400/60 bg-amber-950/60 font-pixel-mono text-[8px] text-amber-200 shrink-0">
                        {gun.rarity}
                      </span>
                    </div>
                    <div className="font-pixel-mono text-[8px] text-amber-300 truncate">
                      {gun.pg3dInspiration}
                    </div>
                    <p className="font-pixel-mono text-[8px] text-amber-100/80 mt-0.5 leading-tight line-clamp-2">
                      {gun.description}
                    </p>
                  </div>
                </div>

                <div className="font-pixel-mono text-[8px] text-rose-200 flex flex-wrap gap-x-2 tabular-nums">
                  <span>DMG: <strong className="text-yellow-300">{gun.damage}{gun.pellets > 1 ? `×${gun.pellets}` : ''}</strong></span>
                  <span>CD: <strong className="text-cyan-200">{gun.fireCooldown}s</strong></span>
                  <span className="truncate">Ray: <strong style={{ color: gun.secondaryColor }}>{gun.rayName}</strong></span>
                </div>

                <div className="flex items-center justify-between gap-2 pt-1 border-t border-amber-500/20">
                  <span className="font-pixel-mono text-[9px] font-bold text-cyan-300 tabular-nums">
                    {owned ? (equipped ? 'EQUIPPED' : 'OWNED') : `◆ ${gun.magicStoneCost} Magic Stones`}
                  </span>
                  <button
                    type="button"
                    tabIndex={-1}
                    data-testid={`enemy-gun-action-btn-${gun.id}`}
                    disabled={disabled}
                    onClick={(e) => {
                      e.currentTarget.blur();
                      handleGunAction(gun.id);
                    }}
                    className={`px-2.5 py-1 border font-pixel-mono text-[9px] font-bold whitespace-nowrap cursor-pointer ${
                      equipped
                        ? 'bg-emerald-800 hover:bg-emerald-700 border-emerald-300 text-white'
                        : owned
                          ? 'bg-amber-800 hover:bg-amber-700 border-amber-300 text-white'
                          : !disabled
                            ? 'bg-rose-800 hover:bg-rose-700 border-amber-300 text-amber-50'
                            : 'bg-slate-900 border-slate-700 text-slate-500 cursor-not-allowed'
                    }`}
                  >
                    {equipped
                      ? 'Use Gun'
                      : owned
                        ? 'Equip'
                        : !inEnemyCountry
                          ? 'Valdris Only'
                          : `Buy ◆${gun.magicStoneCost}`}
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};

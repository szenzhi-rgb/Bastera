import React, { useMemo, useState } from 'react';
import { GUNS, GUN_ORDER } from '../game/data';
import {
  RAIDER_DUNGEONS,
  RAIDER_RANKS,
  getNextRaiderRankInfo,
  getRaiderRankDef,
  isRaiderDungeonUnlocked,
} from '../game/raiderGuild';
import type { GunId, HudSnapshot, RaiderRankId, WeaponMode } from '../game/types';
import { PixelGunIcon } from './PixelPortrait';

interface RaiderGuildModalProps {
  hud: HudSnapshot;
  onClose: () => void;
  onEnterDungeon: (dungeonId: number) => { ok: boolean; message: string };
  onBuyOrEquipGun: (gunId: GunId) => { ok: boolean; purchased: boolean; message: string };
  onSwitchWeaponMode: (mode?: WeaponMode) => void;
}

export const RaiderGuildModal: React.FC<RaiderGuildModalProps> = ({
  hud,
  onClose,
  onEnterDungeon,
  onBuyOrEquipGun,
  onSwitchWeaponMode,
}) => {
  const [activeTab, setActiveTab] = useState<'raids' | 'guns'>('raids');
  const [rankFilter, setRankFilter] = useState<'ALL' | RaiderRankId>('ALL');
  const [statusFilter, setStatusFilter] = useState<'all' | 'unlocked' | 'cleared'>('all');
  const [feedbackMsg, setFeedbackMsg] = useState<string | null>(null);
  const [feedbackOk, setFeedbackOk] = useState(false);

  const rankDef = getRaiderRankDef(hud.raiderRank);
  const nextInfo = getNextRaiderRankInfo(hud.raiderPoints);

  const filteredDungeons = useMemo(() => {
    return RAIDER_DUNGEONS.filter((d) => {
      if (rankFilter !== 'ALL' && d.requiredRank !== rankFilter) return false;
      const unlocked = isRaiderDungeonUnlocked(d, hud.raiderRank);
      const cleared = hud.clearedRaiderDungeons.includes(d.id);
      if (statusFilter === 'unlocked' && !unlocked) return false;
      if (statusFilter === 'cleared' && !cleared) return false;
      return true;
    });
  }, [rankFilter, statusFilter, hud.raiderRank, hud.clearedRaiderDungeons]);

  const handleDispatch = (dungeonId: number) => {
    const res = onEnterDungeon(dungeonId);
    if (!res.ok) {
      setFeedbackOk(false);
      setFeedbackMsg(res.message);
      return;
    }
    setFeedbackMsg(null);
    onClose();
  };

  const handleGunAction = (gunId: GunId) => {
    const res = onBuyOrEquipGun(gunId);
    setFeedbackOk(res.ok);
    setFeedbackMsg(res.message);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-2 sm:p-4 bg-black/84"
      role="dialog"
      aria-modal="true"
      aria-label="Dungeon Raider Guild Dispatch"
      data-testid="raider-guild-modal"
    >
      <div className="relative w-full max-w-[94%] sm:max-w-3xl max-h-[86%] flex flex-col bg-[#110a14] border-2 border-purple-400/85 text-amber-50 shadow-[0_12px_36px_rgba(0,0,0,0.95)] overflow-hidden">
        <span className="absolute top-0 left-0 w-1.5 h-1.5 bg-purple-300" />
        <span className="absolute top-0 right-0 w-1.5 h-1.5 bg-purple-300" />
        <span className="absolute bottom-0 left-0 w-1.5 h-1.5 bg-purple-300" />
        <span className="absolute bottom-0 right-0 w-1.5 h-1.5 bg-purple-300" />

        {/* Header */}
        <div className="flex items-center justify-between gap-2 px-3 sm:px-4 py-2 sm:py-2.5 bg-[#1d0f26] border-b border-purple-400/45 shrink-0">
          <div className="min-w-0">
            <div className="flex items-center gap-1.5 flex-wrap">
              <h2 className="font-display text-sm sm:text-base font-bold text-amber-100">
                Dungeon Raider Guild · {RAIDER_DUNGEONS.length} Raids
              </h2>
              <span
                data-testid="raider-rank-badge"
                className="px-1.5 py-0.5 border font-pixel-mono text-[9px] font-bold whitespace-nowrap"
                style={{
                  borderColor: rankDef.borderColor,
                  color: rankDef.borderColor,
                  backgroundColor: '#13091a',
                }}
              >
                {rankDef.id} · {rankDef.title}
              </span>
              <span
                data-testid="raider-magic-stones"
                className="px-1.5 py-0.5 border border-cyan-400/80 bg-[#08222b] font-pixel-mono text-[9px] font-bold text-cyan-200 whitespace-nowrap tabular-nums"
              >
                ◆ {hud.magicStones} Magic Stones
              </span>
            </div>
            <div className="font-pixel-mono text-[9px] sm:text-[10px] text-purple-200/85 mt-0.5 flex flex-wrap items-center gap-x-2 tabular-nums">
              <span>Adv Rank: <strong className="text-yellow-300">{hud.guildRank}</strong></span>
              <span>Pts: <strong className="text-yellow-300">{hud.raiderPoints}</strong></span>
              <span>Cleared: <strong className="text-emerald-300">{hud.clearedRaiderDungeons.length}/{RAIDER_DUNGEONS.length}</strong></span>
              <span>3 Floors · Boss = <strong className="text-emerald-300">+1 Adv Rank</strong></span>
              {nextInfo.next && (
                <span className="text-amber-200/80">Next ({nextInfo.next.id}): {nextInfo.pointsToNext} pts</span>
              )}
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
            className="px-2.5 py-1 bg-[#2b1538] hover:bg-[#3f1f52] border border-purple-300/80 font-pixel-mono text-[10px] sm:text-xs text-purple-100 cursor-pointer whitespace-nowrap shrink-0"
          >
            Close [Esc]
          </button>
        </div>

        {/* Mode Tabs: 108 Raids vs PG3D Gun Armory */}
        <div className="px-3 py-1.5 bg-[#150b1c] border-b border-purple-500/35 flex items-center justify-between gap-2 shrink-0 flex-wrap">
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              tabIndex={-1}
              data-testid="raider-tab-raids"
              onClick={() => setActiveTab('raids')}
              className={`px-2.5 py-1 border font-pixel-mono text-[9px] sm:text-[10px] font-bold cursor-pointer whitespace-nowrap ${
                activeTab === 'raids'
                  ? 'bg-purple-800 border-amber-300 text-amber-50'
                  : 'bg-[#190e20] border-purple-700/60 text-purple-200/75 hover:text-white'
              }`}
            >
              108 Raids (3 Floors)
            </button>
            <button
              type="button"
              tabIndex={-1}
              data-testid="raider-tab-guns"
              onClick={() => setActiveTab('guns')}
              className={`px-2.5 py-1 border font-pixel-mono text-[9px] sm:text-[10px] font-bold cursor-pointer whitespace-nowrap ${
                activeTab === 'guns'
                  ? 'bg-cyan-900 border-cyan-300 text-cyan-50'
                  : 'bg-[#190e20] border-cyan-700/60 text-cyan-200/80 hover:text-white'
              }`}
            >
              PG3D Gun Armory ({hud.unlockedGuns.length}/10)
            </button>
          </div>
          {hud.equippedGun && (
            <button
              type="button"
              tabIndex={-1}
              data-testid="raider-switch-weapon-mode-btn"
              onClick={() => onSwitchWeaponMode(hud.weaponMode === 'gun' ? 'sword' : 'gun')}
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

        {/* Rank & Filter Strip (Raids Tab Only) */}
        {activeTab === 'raids' && (
          <div className="px-3 py-1.5 bg-[#0d0711] border-b border-purple-500/25 flex flex-col gap-1.5 shrink-0">
            <div className="flex items-center gap-1 overflow-x-auto pb-0.5">
              <button
                type="button"
                onClick={() => setRankFilter('ALL')}
                className={`px-2 py-0.5 border font-pixel-mono text-[9px] whitespace-nowrap shrink-0 cursor-pointer ${
                  rankFilter === 'ALL'
                    ? 'bg-purple-800 border-amber-300 text-white font-bold'
                    : 'bg-[#190e20] border-purple-700/50 text-purple-200/80'
                }`}
              >
                All 108
              </button>
              {RAIDER_RANKS.map((r) => (
                <button
                  key={r.id}
                  type="button"
                  data-testid={`raider-filter-${r.id}`}
                  onClick={() => setRankFilter(r.id)}
                  className={`px-2 py-0.5 border font-pixel-mono text-[9px] whitespace-nowrap shrink-0 cursor-pointer ${
                    rankFilter === r.id
                      ? 'bg-purple-800 border-amber-300 text-white font-bold'
                      : 'bg-[#190e20] border-purple-700/50 text-purple-200/80'
                  }`}
                >
                  {r.id}
                </button>
              ))}
            </div>
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-1">
                {(
                  [
                    ['all', 'All'],
                    ['unlocked', 'Unlocked'],
                    ['cleared', 'Cleared'],
                  ] as const
                ).map(([k, label]) => (
                  <button
                    key={k}
                    type="button"
                    onClick={() => setStatusFilter(k)}
                    className={`px-2 py-0.5 border font-pixel-mono text-[9px] cursor-pointer whitespace-nowrap ${
                      statusFilter === k
                        ? 'bg-[#7c2d12] border-amber-300 text-amber-50 font-bold'
                        : 'bg-[#150b1a] border-purple-800/60 text-purple-200/75'
                    }`}
                  >
                    {label}
                  </button>
                ))}
              </div>
              <span className="font-pixel-mono text-[9px] text-purple-200/70 tabular-nums">
                Showing {filteredDungeons.length} raids · Kill monsters for Magic Stones!
              </span>
            </div>
          </div>
        )}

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
        {activeTab === 'raids' ? (
          <div className="p-2.5 sm:p-3 overflow-y-auto grid grid-cols-1 sm:grid-cols-2 gap-2">
            {filteredDungeons.map((d) => {
              const unlocked = isRaiderDungeonUnlocked(d, hud.raiderRank);
              const cleared = hud.clearedRaiderDungeons.includes(d.id);
              const reqRank = getRaiderRankDef(d.requiredRank);

              return (
                <div
                  key={d.id}
                  data-testid={`raider-dungeon-card-${d.id}`}
                  className={`p-2 border flex flex-col justify-between gap-1.5 ${
                    cleared
                      ? 'bg-[#0e1c17] border-emerald-400/65'
                      : unlocked
                        ? 'bg-[#190e20] border-purple-400/55'
                        : 'bg-[#110a15] border-slate-700/60 opacity-75'
                  }`}
                >
                  <div>
                    <div className="flex items-center justify-between gap-1.5">
                      <span className="font-pixel-mono text-[9px] font-bold text-amber-300 tabular-nums">
                        {d.code} · {d.floors} FLOORS · +1 RANK
                      </span>
                      <span
                        className="px-1 py-0.5 border font-pixel-mono text-[8px] font-bold shrink-0"
                        style={{
                          borderColor: reqRank.borderColor,
                          color: reqRank.borderColor,
                        }}
                      >
                        {d.requiredRank}
                      </span>
                    </div>
                    <div className="font-display text-xs sm:text-sm font-bold text-amber-50 truncate mt-0.5">
                      {d.name}
                    </div>
                    <div className="font-pixel-mono text-[9px] text-rose-300 truncate">
                      Boss: {d.bossName} ({d.bossTitle})
                    </div>
                  </div>

                  <div className="flex items-center justify-between gap-2 pt-1 border-t border-purple-500/20">
                    <div className="font-pixel-mono text-[9px] text-amber-200/85 tabular-nums">
                      +{d.rewardGold}G · ◆MS · ★{d.rewardStarStones}
                    </div>
                    <button
                      type="button"
                      tabIndex={-1}
                      disabled={!unlocked}
                      data-testid={`enter-raider-dungeon-${d.id}`}
                      onClick={() => handleDispatch(d.id)}
                      className={`px-2.5 py-1 border font-pixel-mono text-[9px] font-bold whitespace-nowrap shrink-0 cursor-pointer ${
                        !unlocked
                          ? 'bg-slate-900 border-slate-700 text-slate-500 cursor-not-allowed'
                          : cleared
                            ? 'bg-emerald-800 hover:bg-emerald-700 border-emerald-300 text-white'
                            : 'bg-[#7c2d12] hover:bg-[#9a3412] border-amber-300 text-amber-50'
                      }`}
                    >
                      {!unlocked ? `Need ${d.requiredRank}` : cleared ? 'Raid Again' : 'Enter Raid'}
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        ) : (
          <div className="p-2.5 sm:p-3 overflow-y-auto space-y-2" data-testid="raider-gun-armory">
            <div className="px-2.5 py-1.5 bg-[#081b26] border border-cyan-400/50 font-pixel-mono text-[9px] sm:text-[10px] text-cyan-100 leading-snug">
              Slay monsters across the 3-floor Raids to earn <strong className="text-cyan-300">Magic Stones (◆)</strong>. Guns work in <strong className="text-emerald-300">Raids &amp; Open Realms</strong> (locked inside Dungeons). <strong className="text-yellow-300">2x Shoot</strong>: Wide AoE Combo (3s CD) · <strong className="text-yellow-300">Shoot + Dash</strong>: Piercing Energy Ray +40% SPD (3s CD).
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
                        onClick={() => handleGunAction(gun.id)}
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
        )}
      </div>
    </div>
  );
};


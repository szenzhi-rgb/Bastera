import React from 'react';
import type { ExpeditionInviteHud } from '../game/types';

interface ExpeditionInviteModalProps {
  invite: ExpeditionInviteHud;
  onAccept: (recruiterId: string) => void;
  onDecline: () => void;
}

export const ExpeditionInviteModal: React.FC<ExpeditionInviteModalProps> = ({
  invite,
  onAccept,
  onDecline,
}) => {
  const isFemale = invite.gender === 'female';

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-2 sm:p-4 bg-black/84"
      role="dialog"
      aria-modal="true"
      aria-label="Grand Expedition Scout Invitation"
      data-testid="expedition-invite-modal"
    >
      <div className="relative w-full max-w-[92%] sm:max-w-lg max-h-[86%] flex flex-col bg-[#120d0a] border-2 border-amber-400 text-amber-50 shadow-[0_12px_36px_rgba(0,0,0,0.95)] overflow-hidden">
        <span className="absolute top-0 left-0 w-1.5 h-1.5 bg-amber-300" />
        <span className="absolute top-0 right-0 w-1.5 h-1.5 bg-amber-300" />
        <span className="absolute bottom-0 left-0 w-1.5 h-1.5 bg-amber-300" />
        <span className="absolute bottom-0 right-0 w-1.5 h-1.5 bg-amber-300" />

        {/* Header */}
        <div className="flex items-center justify-between gap-2 px-3 sm:px-4 py-2 sm:py-2.5 bg-[#23160d] border-b border-amber-400/45 shrink-0">
          <div className="min-w-0">
            <div className="flex items-center gap-1.5 flex-wrap">
              <span className="px-1.5 py-0.5 bg-amber-950 border border-amber-400 font-pixel-mono text-[8.5px] font-bold text-amber-200 uppercase">
                Grand Expedition
              </span>
              {isFemale ? (
                <span
                  data-testid="expedition-romance-badge"
                  className="px-1.5 py-0.5 bg-pink-950 border border-pink-400 font-pixel-mono text-[8.5px] font-bold text-pink-200"
                >
                  ♥ Campfire Romance Eligible
                </span>
              ) : (
                <span
                  data-testid="expedition-comrade-badge"
                  className="px-1.5 py-0.5 bg-sky-950 border border-sky-400 font-pixel-mono text-[8.5px] font-bold text-sky-200"
                >
                  ⚔ Shield Comrade
                </span>
              )}
            </div>
            <h2 className="font-display text-sm sm:text-base font-bold text-amber-100 mt-0.5 truncate">
              {invite.name} · {invite.title}
            </h2>
          </div>
          <button
            type="button"
            tabIndex={-1}
            data-testid="expedition-decline-x-btn"
            onClick={(e) => {
              e.currentTarget.blur();
              onDecline();
            }}
            className="px-2.5 py-1 bg-[#361e12] hover:bg-[#4d2b1a] border border-amber-400/75 font-pixel-mono text-[10px] sm:text-xs text-amber-100 cursor-pointer shrink-0"
          >
            Close [Esc]
          </button>
        </div>

        {/* Body */}
        <div className="p-3 sm:p-4 overflow-y-auto space-y-2.5">
          <div className="p-2.5 bg-[#19110c] border border-amber-500/45 space-y-1.5">
            <div className="font-pixel-mono text-[9.5px] font-bold text-emerald-300">
              Specialty: {invite.specialty}
            </div>
            {invite.introLines.map((line, i) => (
              <p key={i} className="font-pixel-mono text-[10px] sm:text-xs text-amber-100 leading-snug">
                &ldquo;{line}&rdquo;
              </p>
            ))}
            <div className="pt-1 border-t border-amber-700/40 font-pixel-mono text-[9px] text-amber-200/85">
              {invite.romanceHint}
            </div>
          </div>

          <div className="p-2 bg-[#0d1612] border border-emerald-500/45 font-pixel-mono text-[9px] text-emerald-100 space-y-1 leading-snug">
            <div className="text-yellow-300 font-bold">
              3-Biome Grand Expedition Route · Reward: Automatic S-Rank Promotion!
            </div>
            <div>• Biome 1: Sun-Scorched Sandworm Wastes (Giant Sandworms + Princess Calista)</div>
            <div>• Biome 2: Verdant Canopy Ruins (Lush Green Jungle + Traps + Princess Evelyn)</div>
            <div>• Biome 3: Shattered Eclipse Sanctum (Final Mysteries + Princess Seraphine)</div>
            <div className="text-cyan-200 pt-0.5">
              Companion fights with stat-matched skills (3m KO respawn) &amp; sets up a Fire Camp at night to rest!
            </div>
          </div>

          <div className="flex items-center justify-end gap-2 pt-0.5">
            <button
              type="button"
              tabIndex={-1}
              data-testid="expedition-decline-btn"
              onClick={(e) => {
                e.currentTarget.blur();
                onDecline();
              }}
              className="px-3 py-1.5 bg-[#251711] hover:bg-[#38231a] border border-amber-600/60 font-pixel-mono text-[10px] sm:text-xs text-amber-100 cursor-pointer"
            >
              Maybe Later
            </button>
            <button
              type="button"
              tabIndex={-1}
              data-testid="expedition-accept-btn"
              onClick={(e) => {
                e.currentTarget.blur();
                onAccept(invite.recruiterId);
              }}
              className="px-4 py-1.5 bg-emerald-800 hover:bg-emerald-700 border-2 border-emerald-300 font-pixel-mono text-[10px] sm:text-xs font-bold text-white cursor-pointer"
            >
              Embark on Grand Expedition ▶
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

import React, { useState } from 'react';
import { BODY_BUILDS, HAIR_COLORS, HAIR_STYLES, SKIN_TONES } from '../data/leagueData';
import { JerseyPattern, Player, Team } from '../types';
import { PlayerAvatar } from './PlayerAvatar';

const PRESETS = ['#FF1F40', '#E8A338', '#38BDF8', '#22C55E', '#A855F7', '#F97316', '#F5F7FA', '#111827'];

export const EditPlayerModal: React.FC<{
  player: Player;
  team?: Team;
  onClose: () => void;
  onSave: (updated: Player) => void;
}> = ({ player, team, onClose, onSave }) => {
  const [draft, setDraft] = useState<Player>(() => structuredClone(player));
  const app = draft.appearance;

  const updateApp = (patch: Partial<Player['appearance']>, isManualColor = false) => {
    setDraft((prev) => ({
      ...prev,
      appearance: {
        ...prev.appearance,
        ...patch,
        teamSynced: isManualColor ? false : prev.appearance.teamSynced,
      },
    }));
  };

  const resetToTeamColors = () => {
    if (!team) return;
    setDraft((prev) => ({
      ...prev,
      appearance: {
        ...prev.appearance,
        teamSynced: true,
        jerseyPrimaryColor: team.primaryColor,
        jerseySecondaryColor: team.secondaryColor,
        shortsColor: team.primaryColor,
        shoeColor: team.secondaryColor,
      },
    }));
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/80 flex items-center justify-center p-3 overflow-y-auto">
      <div className="w-full max-w-4xl rounded-2xl bg-[#141417] border border-[#232328] p-4 space-y-4">
        <div className="flex items-center justify-between border-b border-[#232328] pb-3">
          <div className="flex items-center gap-2.5">
            <h2 className="font-display text-2xl font-bold uppercase text-white">
              {team?.abbr ?? 'FA'} Team-Synced Uniform
            </h2>
            {app.teamSynced && (
              <span className="px-2 py-0.5 rounded-full text-[10px] font-mono-num uppercase bg-emerald-500/20 text-emerald-300 border border-emerald-500/40">
                AUTO-SYNCED
              </span>
            )}
          </div>
          <button onClick={onClose} className="px-3 py-1 rounded-lg bg-[#1B1B20] text-zinc-300 text-sm">Close</button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-12 gap-4 items-start">
          {/* Portrait stacks on top, side-by-side left on desktop */}
          <div className="md:col-span-5 rounded-xl bg-[#0E0E11] border border-[#232328] p-3 flex flex-col items-center gap-2">
            <PlayerAvatar player={draft} team={team} mode="full" />
            <div className="flex gap-2 w-full">
              {(['HOME', 'AWAY'] as const).map((m) => (
                <button
                  key={m}
                  onClick={() => updateApp({ uniformMode: m })}
                  className={`flex-1 py-1.5 rounded-lg text-xs font-bold uppercase ${
                    app.uniformMode === m ? 'bg-[#FF1F40] text-white' : 'bg-[#1B1B20] text-zinc-300'
                  }`}
                >
                  {m} Jersey
                </button>
              ))}
            </div>
            {!app.teamSynced && team && (
              <button
                onClick={resetToTeamColors}
                className="w-full py-1.5 rounded-lg text-xs font-bold uppercase bg-[#FF1F40]/20 text-[#FF3B57] border border-[#FF1F40]/50 hover:bg-[#FF1F40]/30"
              >
                Reset to Team Colors
              </button>
            )}
          </div>

          <div className="md:col-span-7 space-y-3 text-sm">
            <div className="grid grid-cols-2 gap-3">
              <label className="space-y-1">
                <span className="text-xs text-zinc-400">Jersey #</span>
                <input
                  type="number"
                  min={0}
                  max={99}
                  value={draft.jerseyNumber}
                  onChange={(e) => setDraft({ ...draft, jerseyNumber: Number(e.target.value) || 0 })}
                  className="w-full rounded-lg bg-[#1B1B20] border border-[#232328] px-3 py-1.5 font-mono-num"
                />
              </label>
              <label className="space-y-1">
                <span className="text-xs text-zinc-400">Body Build</span>
                <select
                  value={app.bodyBuild}
                  onChange={(e) => updateApp({ bodyBuild: e.target.value as Player['appearance']['bodyBuild'] })}
                  className="w-full rounded-lg bg-[#1B1B20] border border-[#232328] px-3 py-1.5"
                >
                  <option value="Auto">Auto</option>
                  {BODY_BUILDS.map((b) => (
                    <option key={b} value={b}>{b}</option>
                  ))}
                </select>
              </label>
            </div>

            <div className="space-y-1">
              <span className="text-xs text-zinc-400">Pattern</span>
              <div className="flex flex-wrap gap-1.5">
                {(['Classic', 'Side Panels', 'Chevron', 'Pinstripes', 'Bold Sash'] as JerseyPattern[]).map((pat) => (
                  <button
                    key={pat}
                    onClick={() => updateApp({ jerseyPattern: pat })}
                    className={`px-2.5 py-1 rounded-lg text-xs ${
                      app.jerseyPattern === pat ? 'bg-[#FF1F40] text-white' : 'bg-[#1B1B20] text-zinc-300'
                    }`}
                  >
                    {pat}
                  </button>
                ))}
              </div>
            </div>

            <div className="space-y-1">
              <span className="text-xs text-zinc-400">Jersey Primary Color (Team Swatches First)</span>
              <div className="flex flex-wrap gap-1.5">
                {[...(team ? [team.primaryColor, team.secondaryColor] : []), ...PRESETS].map((hex, i) => (
                  <button
                    key={`${hex}-${i}`}
                    onClick={() => updateApp({ jerseyPrimaryColor: hex, shortsColor: hex }, true)}
                    className="w-6 h-6 rounded-full border border-white/30"
                    style={{ backgroundColor: hex }}
                    title={hex}
                  />
                ))}
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <label className="space-y-1">
                <span className="text-xs text-zinc-400">Skin Tone</span>
                <select value={app.skinTone} onChange={(e) => updateApp({ skinTone: e.target.value })} className="w-full rounded-lg bg-[#1B1B20] border border-[#232328] px-2 py-1.5">
                  {SKIN_TONES.map((s, i) => <option key={s} value={s}>Tone #{i + 1}</option>)}
                </select>
              </label>
              <label className="space-y-1">
                <span className="text-xs text-zinc-400">Hair Style</span>
                <select value={app.hairStyle} onChange={(e) => updateApp({ hairStyle: Number(e.target.value) })} className="w-full rounded-lg bg-[#1B1B20] border border-[#232328] px-2 py-1.5">
                  {HAIR_STYLES.map((h, i) => <option key={h} value={i}>{h}</option>)}
                </select>
              </label>
            </div>

            <div className="flex justify-end gap-2 pt-2">
              <button onClick={onClose} className="px-4 py-2 rounded-full bg-[#1B1B20] text-zinc-300 text-sm">Cancel</button>
              <button
                onClick={() => { onSave(draft); onClose(); }}
                className="px-5 py-2 rounded-full bg-[#FF1F40] hover:bg-[#FF3B57] text-white font-semibold text-sm"
              >
                Save Player
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

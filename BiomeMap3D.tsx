import React, { useState } from 'react';
import { Conference, Team } from '../types';
import { TeamLogo } from './TeamLogo';

export const BiomeMap3D: React.FC<{
  teams: Team[];
  selectedTeamId: string;
  onSelectTeam: (id: string) => void;
  matchupAwayId?: string;
}> = ({ teams, selectedTeamId, onSelectTeam, matchupAwayId }) => {
  const [confFilter, setConfFilter] = useState<'ALL' | Conference>('ALL');
  const [zoom, setZoom] = useState(1);
  const [pan, setPan] = useState({ x: 0, y: 0 });

  const filtered = teams.filter((t) => confFilter === 'ALL' || t.conference === confFilter);
  const selected = teams.find((t) => t.id === selectedTeamId) ?? teams[0];
  const away = matchupAwayId ? teams.find((t) => t.id === matchupAwayId) : undefined;

  return (
    <div className="rounded-2xl bg-[#141417] border border-[#232328] p-4 space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h3 className="font-display text-xl font-bold uppercase tracking-wide text-white">
            Valeria League — 30-Biome 3D Map
          </h3>
          <p className="text-xs text-zinc-400">Click any territory to inspect biome, conference & franchise</p>
        </div>
        <div className="flex items-center gap-1.5">
          {(['ALL', 'WEST', 'EAST'] as const).map((c) => (
            <button
              key={c}
              onClick={() => setConfFilter(c)}
              className={`px-2.5 py-1 rounded-full text-xs font-semibold transition ${
                confFilter === c ? 'bg-[#FF1F40] text-white' : 'bg-[#1B1B20] text-zinc-300 hover:bg-[#232328]'
              }`}
            >
              {c}
            </button>
          ))}
          <button onClick={() => setZoom((z) => Math.min(1.6, +(z + 0.2).toFixed(1)))} className="px-2 py-1 rounded bg-[#1B1B20] text-xs">+</button>
          <button onClick={() => setZoom((z) => Math.max(0.8, +(z - 0.2).toFixed(1)))} className="px-2 py-1 rounded bg-[#1B1B20] text-xs">-</button>
          <button onClick={() => { setZoom(1); setPan({ x: 0, y: 0 }); }} className="px-2 py-1 rounded bg-[#1B1B20] text-xs">Reset</button>
        </div>
      </div>

      <div className="relative h-72 rounded-xl overflow-hidden bg-[#0B0B0D] border border-[#232328]">
        <svg
          viewBox="0 0 100 100"
          className="w-full h-full"
          style={{ transform: `translate(${pan.x}px, ${pan.y}px) scale(${zoom})`, transformOrigin: 'center' }}
        >
          {/* Isometric continent silhouette */}
          <polygon
            points="6,24 28,8 66,10 94,28 92,74 68,94 26,92 8,70"
            fill="#141417"
            stroke="#232328"
            strokeWidth="0.7"
          />
          <line x1="50" y1="6" x2="50" y2="96" stroke="#FF1F40" strokeOpacity="0.2" strokeDasharray="2 2" strokeWidth="0.4" />

          {selected && away && (
            <line
              x1={selected.mapX}
              y1={selected.mapY}
              x2={away.mapX}
              y2={away.mapY}
              stroke="#E8A338"
              strokeWidth="0.8"
              strokeDasharray="1.6 1.2"
            />
          )}

          {filtered.map((t) => {
            const isSel = t.id === selectedTeamId;
            return (
              <g
                key={t.id}
                onClick={() => onSelectTeam(t.id)}
                className="cursor-pointer"
              >
                <circle
                  cx={t.mapX}
                  cy={t.mapY}
                  r={isSel ? 3.5 : 2.3}
                  fill={t.primaryColor}
                  stroke={isSel ? '#FF1F40' : '#F8FAFC'}
                  strokeWidth={isSel ? 1.1 : 0.45}
                />
                <text
                  x={t.mapX}
                  y={t.mapY - 3.6}
                  textAnchor="middle"
                  fontSize="2.5"
                  fill="#E4E4E7"
                  fontFamily="JetBrains Mono, monospace"
                >
                  {t.abbr}
                </text>
              </g>
            );
          })}
        </svg>
      </div>

      {selected && (
        <div className="flex items-center justify-between gap-3 rounded-xl bg-[#1B1B20] border border-[#232328] p-3">
          <div className="flex items-center gap-3">
            <TeamLogo team={selected} size={44} />
            <div>
              <div className="font-display text-lg font-bold uppercase text-white">
                {selected.city} {selected.name}
              </div>
              <div className="text-xs text-zinc-400">
                {selected.conference} • Biome: <span className="text-[#E8A338] font-mono-num">{selected.biome}</span>
              </div>
            </div>
          </div>
          <div className="flex gap-1.5">
            <button onClick={() => setPan((p) => ({ ...p, x: p.x - 16 }))} className="px-2 py-1 rounded bg-[#141417] text-xs">←</button>
            <button onClick={() => setPan((p) => ({ ...p, x: p.x + 16 }))} className="px-2 py-1 rounded bg-[#141417] text-xs">→</button>
          </div>
        </div>
      )}
    </div>
  );
};

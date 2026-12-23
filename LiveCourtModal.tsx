import React, { useEffect, useState } from 'react';
import { GameScheduleItem, Player, Team } from '../types';
import { TeamLogo } from './TeamLogo';

const BIOME_COURTS: Record<string, { wood: string; line: string }> = {
  snowy_alpine: { wood: '#CBD5E1', line: '#0F172A' },
  glacial_ice: { wood: '#BAE6FD', line: '#0C4A6E' },
  volcanic_ridge: { wood: '#27272A', line: '#F97316' },
  desert_canyon: { wood: '#D97706', line: '#FEF3C7' },
  pine_forest: { wood: '#3F2E21', line: '#ECFDF5' },
  cyber_coast: { wood: '#0F172A', line: '#06B6D4' },
};

export const LiveCourtModal: React.FC<{
  game: GameScheduleItem;
  homeTeam: Team;
  awayTeam: Team;
  players: Player[];
  onClose: () => void;
  onFinishGame: (homeScore: number, awayScore: number) => void;
}> = ({ game, homeTeam, awayTeam, players, onClose, onFinishGame }) => {
  const [qtr, setQtr] = useState(1);
  const [clock, setClock] = useState(720);
  const [homeScore, setHomeScore] = useState(0);
  const [awayScore, setAwayScore] = useState(0);
  const [running, setRunning] = useState(true);
  const [courtMode, setCourtMode] = useState<'HOME' | 'AWAY'>('HOME');
  const [showShots, setShowShots] = useState(true);
  const [callout, setCallout] = useState<string>('TIP-OFF');
  const [shots, setShots] = useState<Array<{ x: number; y: number; made: boolean; team: 'H' | 'A' }>>([]);

  const activeTeam = courtMode === 'HOME' ? homeTeam : awayTeam;
  const courtTheme = BIOME_COURTS[activeTeam.biome] ?? { wood: '#C49A6C', line: '#111827' };

  const homeRoster = players.filter((p) => p.teamId === homeTeam.id).slice(0, 5);
  const awayRoster = players.filter((p) => p.teamId === awayTeam.id).slice(0, 5);

  useEffect(() => {
    if (!running) return;
    const timer = setInterval(() => {
      setClock((c) => {
        if (c <= 24) {
          const hInc = Math.random() > 0.48 ? (Math.random() > 0.65 ? 3 : 2) : 0;
          const aInc = Math.random() > 0.5 ? (Math.random() > 0.68 ? 3 : 2) : 0;
          setHomeScore((s) => s + hInc);
          setAwayScore((s) => s + aInc);
          if (hInc === 3) setCallout('+3 SPLASH');
          else if (aInc === 3) setCallout('+3 AWAY');
          else if (hInc === 2) setCallout('AND-1 / PAINT');
          else setCallout('DEFENSIVE STOP');
          setShots((prev) => [
            ...prev.slice(-28),
            { x: 18 + Math.random() * 64, y: 18 + Math.random() * 64, made: hInc > 0, team: 'H' },
          ]);
          if (qtr < 4) {
            setQtr((q) => q + 1);
            return 720;
          }
          setRunning(false);
          return 0;
        }
        return c - 24;
      });
    }, 380);
    return () => clearInterval(timer);
  }, [running, qtr]);

  const finalHome = homeScore === awayScore ? homeScore + 4 : homeScore;
  const finalAway = awayScore;

  return (
    <div className="fixed inset-0 z-50 bg-black/85 flex items-center justify-center p-3">
      <div className="w-full max-w-4xl rounded-2xl bg-[#141417] border border-[#232328] p-4 space-y-3">
        {/* Broadcast HUD */}
        <div className="flex items-center justify-between rounded-xl bg-[#0B0B0D] border border-[#232328] px-3 py-2 border-b-2 border-b-[#FF1F40]">
          <div className="flex items-center gap-2">
            <TeamLogo team={awayTeam} size={34} />
            <span className="font-display text-xl font-bold">{awayTeam.abbr}</span>
            <span className="font-mono-num text-2xl font-bold text-[#E8A338]">{awayScore}</span>
          </div>
          <div className="text-center">
            <div className="text-[11px] uppercase tracking-wider text-zinc-400">Q{qtr} • {Math.floor(clock / 60)}:{String(clock % 60).padStart(2, '0')}</div>
            <div className="text-xs font-bold text-[#FF3B57]">{callout}</div>
          </div>
          <div className="flex items-center gap-2">
            <span className="font-mono-num text-2xl font-bold text-white">{homeScore}</span>
            <span className="font-display text-xl font-bold">{homeTeam.abbr}</span>
            <TeamLogo team={homeTeam} size={34} />
          </div>
        </div>

        {/* Biome Court */}
        <div className="relative h-64 rounded-xl overflow-hidden border border-[#232328]" style={{ backgroundColor: courtTheme.wood }}>
          <svg viewBox="0 0 100 100" className="w-full h-full">
            <rect x="4" y="8" width="92" height="84" fill="none" stroke={courtTheme.line} strokeWidth="1.2" />
            <line x1="50" y1="8" x2="50" y2="92" stroke={courtTheme.line} strokeWidth="1" />
            <circle cx="50" cy="50" r="12" fill="none" stroke={courtTheme.line} strokeWidth="1" />
            {showShots &&
              shots.map((s, idx) => (
                <circle key={idx} cx={s.x} cy={s.y} r="1.8" fill={s.made ? '#22C55E' : '#EF4444'} opacity="0.85" />
              ))}
          </svg>
          <div className="pointer-events-none absolute inset-0 flex items-center justify-center opacity-35">
            <TeamLogo team={activeTeam} size={72} />
          </div>
          {homeRoster.map((p, i) => (
            <div
              key={p.id}
              className="absolute w-7 h-7 -translate-x-1/2 -translate-y-1/2 rounded-full flex items-center justify-center text-[10px] font-mono-num font-bold border border-white"
              style={{
                left: `${56 + i * 7}%`,
                top: `${24 + (i % 3) * 24}%`,
                backgroundColor: homeTeam.primaryColor,
                color: '#FFFFFF',
              }}
            >
              {p.jerseyNumber}
            </div>
          ))}
          {awayRoster.map((p, i) => (
            <div
              key={p.id}
              className="absolute w-7 h-7 -translate-x-1/2 -translate-y-1/2 rounded-full flex items-center justify-center text-[10px] font-mono-num font-bold border border-black"
              style={{
                left: `${16 + i * 7}%`,
                top: `${28 + (i % 3) * 22}%`,
                backgroundColor: awayTeam.secondaryColor,
                color: '#0B0B0D',
              }}
            >
              {p.jerseyNumber}
            </div>
          ))}
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex gap-1.5">
            <button onClick={() => setRunning((r) => !r)} className="px-3 py-1.5 rounded-full bg-[#1B1B20] text-xs font-semibold">
              {running ? 'Pause' : 'Resume'}
            </button>
            <button onClick={() => setCourtMode((m) => (m === 'HOME' ? 'AWAY' : 'HOME'))} className="px-3 py-1.5 rounded-full bg-[#1B1B20] text-xs font-semibold">
              Court: {courtMode}
            </button>
            <button onClick={() => setShowShots((s) => !s)} className="px-3 py-1.5 rounded-full bg-[#1B1B20] text-xs font-semibold">
              Shots: {showShots ? 'ON' : 'OFF'}
            </button>
          </div>
          <div className="flex gap-2">
            <button onClick={onClose} className="px-3 py-1.5 rounded-full bg-[#1B1B20] text-xs">Close</button>
            <button
              onClick={() => onFinishGame(finalHome, finalAway)}
              className="px-4 py-1.5 rounded-full bg-[#FF1F40] hover:bg-[#FF3B57] text-white text-xs font-bold"
            >
              Finalize Box Score
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

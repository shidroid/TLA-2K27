import React, { useEffect, useMemo, useState } from 'react';
import {
  Award, BarChart3, Calendar, Coach, Repeat, Shield, Trophy, Users, Volume2, VolumeX, Wrench,
} from 'lucide-react';
import { BADGE_LIST, getBadgeTier } from './data/badges';
import { createInitialLeague, loadLeagueState, MAX_ROSTER_SIZE, MIN_ROSTER_SIZE, saveLeagueState } from './data/leagueData';
import { getHardCapRoom, getSchemeFit, getTeamPayroll, getTeamRatings, pushToast, rollCoachDraw, simulateSingleDay } from './engine/simulation';
import { BiomeMap3D } from './components/BiomeMap3D';
import { EditPlayerModal } from './components/EditPlayerModal';
import { LiveCourtModal } from './components/LiveCourtModal';
import { PlayerAvatar } from './components/PlayerAvatar';
import { RadarChart } from './components/RadarChart';
import { TeamLogo } from './components/TeamLogo';
import { GameScheduleItem, LeagueState, Player } from './types';

type TabKey = 'Calendar' | 'Roster' | 'Coaches' | 'Standings' | 'Training' | 'Trades' | 'Stats' | 'Awards';

const TABS: Array<{ key: TabKey; icon: React.ComponentType<{ className?: string }> }> = [
  { key: 'Calendar', icon: Calendar },
  { key: 'Roster', icon: Users },
  { key: 'Coaches', icon: Shield },
  { key: 'Standings', icon: Trophy },
  { key: 'Training', icon: Wrench },
  { key: 'Trades', icon: Repeat },
  { key: 'Stats', icon: BarChart3 },
  { key: 'Awards', icon: Award },
];

export default function App() {
  const [state, setState] = useState<LeagueState>(() => loadLeagueState());
  const [splash, setSplash] = useState(true);
  const [activeTab, setActiveTab] = useState<TabKey>('Calendar');
  const [editingPlayer, setEditingPlayer] = useState<Player | null>(null);
  const [watchingGame, setWatchingGame] = useState<GameScheduleItem | null>(null);
  const [wireFilter, setWireFilter] = useState<'ALL' | 'my_team' | 'cpu_trade' | 'signing_waiver'>('ALL');
  const [tradeTargetId, setTradeTargetId] = useState<string>('team-1');
  const [selectedDrill, setSelectedDrill] = useState<number>(0);

  useEffect(() => {
    saveLeagueState(state);
  }, [state]);

  useEffect(() => {
    const t = setTimeout(() => setSplash(false), 1100);
    return () => clearTimeout(t);
  }, []);

  useEffect(() => {
    if (!state.toastQueue.length) return;
    const t = setTimeout(() => {
      setState((prev) => ({ ...prev, toastQueue: prev.toastQueue.slice(1) }));
    }, 3400);
    return () => clearTimeout(t);
  }, [state.toastQueue]);

  const userTeam = useMemo(
    () => state.teams.find((t) => t.id === state.userTeamId) ?? state.teams[0],
    [state.teams, state.userTeamId]
  );

  const userRoster = useMemo(
    () => state.players.filter((p) => p.teamId === userTeam.id).sort((a, b) => b.ovr - a.ovr),
    [state.players, userTeam.id]
  );

  const ratings = getTeamRatings(userTeam, state.players);
  const schemeFit = getSchemeFit(userTeam, state.players);
  const nextUserGame = state.schedule.find(
    (g) => !g.played && !g.isAllStar && (g.homeTeamId === userTeam.id || g.awayTeamId === userTeam.id)
  );

  const handleSimNextDay = () => {
    setState((prev) => simulateSingleDay(prev));
  };

  const handleSimDays = (count: number) => {
    setState((prev) => {
      let cur = prev;
      for (let i = 0; i < count; i++) {
        if (cur.offseasonPhase !== 'NONE') break;
        cur = simulateSingleDay(cur);
      }
      return cur;
    });
  };

  const handleCoachDraw = (role: 'HEAD' | 'ASSISTANT') => {
    const cost = role === 'HEAD' ? 350 : 250;
    if (state.coins < cost) return;
    setState((prev) => {
      const { coach, nextPityCount, wasHardPity } = rollCoachDraw(prev, role);
      const teams = prev.teams.map((t) =>
        t.id === prev.userTeamId
          ? { ...t, headCoach: role === 'HEAD' ? coach : t.headCoach, assistantCoach: role === 'ASSISTANT' ? coach : t.assistantCoach }
          : t
      );
      let next = {
        ...prev,
        coins: prev.coins - cost,
        coachPityCount: nextPityCount,
        teams,
      };
      next = pushToast(next, {
        title: wasHardPity ? 'PITY GUARANTEED 5★' : `${coach.stars}★ ${role} COACH`,
        message: `${coach.name} signed (${coach.playstyle}).`,
        tone: coach.stars === 5 ? 'gold' : 'crimson',
      });
      return next;
    });
  };

  const drills = [
    { name: 'Shooting Lab', cost: 325, badges: ['clutch_sniper', 'mamba_midrange'] as const },
    { name: 'Defensive Shell', cost: 325, badges: ['lockdown_reaper', 'paint_beast'] as const },
    { name: 'Playmaking & Pace', cost: 325, badges: ['floor_general', 'skywalker'] as const },
    { name: 'Star Focus Intensive', cost: 650, badges: ['clutch_sniper', 'mamba_midrange', 'floor_general', 'lockdown_reaper'] as const },
    { name: 'Rest & Recovery', cost: 0, badges: [] as const },
  ];

  const handleRunDrill = () => {
    const drill = drills[selectedDrill];
    const mult = state.difficulty === 'Balanced' ? 0.85 : state.difficulty === 'All-TLA' ? 1.15 : 1.0;
    const cost = Math.round(drill.cost * mult);
    if (state.coins < cost) return;

    setState((prev) => {
      const players = prev.players.map((p) => {
        if (p.teamId !== prev.userTeamId) return p;
        if (drill.name === 'Rest & Recovery') {
          return { ...p, stamina: Math.min(100, p.stamina + 24), morale: Math.min(100, p.morale + 6), injuryDays: Math.max(0, p.injuryDays - 1) };
        }
        const badgeXP = { ...p.badgeXP };
        for (const b of drill.badges) badgeXP[b] = (badgeXP[b] ?? 0) + 55;
        return {
          ...p,
          stamina: Math.max(40, p.stamina - 14),
          ovr: Math.min(99, p.ovr + (drill.name === 'Star Focus Intensive' ? 1 : 0)),
          badgeXP,
        };
      });
      let next = { ...prev, coins: prev.coins - cost, players };
      next = pushToast(next, { title: 'TRAINING COMPLETE', message: `${drill.name} finished (-${cost} TLA).`, tone: 'emerald' });
      return next;
    });
  };

  if (splash) {
    return (
      <div className="min-h-dvh bg-[#0B0B0D] flex flex-col items-center justify-center gap-4">
        <div className="w-20 h-20 rounded-full border-2 border-[#FF1F40] flex items-center justify-center shadow-[0_0_40px_rgba(255,31,64,0.45)] animate-pulse">
          <span className="font-display text-3xl font-extrabold text-[#FF1F40]">TLA</span>
        </div>
        <div className="font-display text-4xl font-extrabold tracking-widest uppercase text-white">TLA 2K27</div>
      </div>
    );
  }

  return (
    <div className="min-h-dvh flex bg-[#0B0B0D] text-white">
      {/* Desktop Sidebar */}
      <aside className="hidden md:flex w-60 flex-col justify-between bg-[#0B0B0D] border-r border-[#232328] p-4 shrink-0">
        <div className="space-y-6">
          <div>
            <div className="font-display text-3xl font-extrabold uppercase tracking-tight text-white">
              TLA <span className="text-[#FF1F40]">2K27</span>
            </div>
            <div className="text-[11px] text-zinc-400">The League Association</div>
          </div>
          <nav className="space-y-1">
            {TABS.map(({ key, icon: Icon }) => {
              const active = activeTab === key;
              return (
                <button
                  key={key}
                  onClick={() => setActiveTab(key)}
                  className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-semibold transition relative ${
                    active ? 'bg-[#1B1B20] text-white' : 'text-zinc-400 hover:bg-[#141417] hover:text-white'
                  }`}
                >
                  {active && <span className="absolute left-0 top-2 bottom-2 w-1 rounded-r bg-[#FF1F40] shadow-[0_0_12px_#FF1F40]" />}
                  <Icon className="w-4 h-4 text-[#FF1F40]" />
                  {key}
                </button>
              );
            })}
          </nav>
        </div>
        <div className="space-y-2 border-t border-[#232328] pt-3">
          <button
            onClick={() => setState((p) => ({ ...p, soundEnabled: !p.soundEnabled }))}
            className="w-full flex items-center gap-2 px-3 py-2 rounded-lg bg-[#141417] text-xs text-zinc-300"
          >
            {state.soundEnabled ? <Volume2 className="w-4 h-4 text-[#E8A338]" /> : <VolumeX className="w-4 h-4" />}
            Sound: {state.soundEnabled ? 'ON' : 'OFF'}
          </button>
          <button
            onClick={() => setState(createInitialLeague())}
            className="w-full px-3 py-2 rounded-lg bg-[#1B1B20] hover:bg-[#FF1F40] text-xs font-semibold transition"
          >
            New League
          </button>
        </div>
      </aside>

      {/* Main Column */}
      <div className="flex-1 flex flex-col min-w-0 arena-bg">
        {/* Top Header */}
        <header className="tla-header h-16 px-4 border-b border-[#232328] bg-[#0B0B0D]/90 backdrop-blur flex items-center justify-between gap-3 sticky top-0 z-30">
          <div className="flex items-center gap-3 min-w-0">
            <TeamLogo team={userTeam} size={34} />
            <div className="truncate">
              <h1 className="font-display text-2xl font-extrabold uppercase leading-none text-white">{activeTab}</h1>
              <p className="text-[11px] text-zinc-400 font-mono-num">
                {userTeam.abbr} ({userTeam.wins}-{userTeam.losses}) • {state.date} • Day {state.day}
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            <span className="px-3 py-1 rounded-full bg-[#1B1B20] border border-[#E8A338]/40 text-[#E8A338] font-mono-num text-xs font-bold">
              {state.coins} TLA
            </span>
          </div>
        </header>

        {/* Workspace */}
        <main className="flex-1 p-4 md:p-6 space-y-5 max-w-7xl w-full mx-auto">
          {/* Ratings Strip */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <div className="rounded-xl bg-[#141417] border border-[#232328] p-3">
              <div className="text-[11px] text-zinc-400 uppercase">OVR | OFF | DEF</div>
              <div className="font-mono-num text-lg font-bold text-white">{ratings.ovr} | {ratings.off} | {ratings.def}</div>
            </div>
            <div className="rounded-xl bg-[#141417] border border-[#232328] p-3">
              <div className="text-[11px] text-zinc-400 uppercase">Payroll / Hard Cap</div>
              <div className="font-mono-num text-lg font-bold text-[#E8A338]">${ratings.payroll}M / $175M</div>
            </div>
            <div className="rounded-xl bg-[#141417] border border-[#232328] p-3">
              <div className="text-[11px] text-zinc-400 uppercase">Roster Size</div>
              <div className="font-mono-num text-lg font-bold">{userRoster.length} / {MAX_ROSTER_SIZE} (Min {MIN_ROSTER_SIZE})</div>
            </div>
            <div className="rounded-xl bg-[#141417] border border-[#232328] p-3">
              <div className="text-[11px] text-zinc-400 uppercase">Scheme Fit</div>
              <div className="font-mono-num text-lg font-bold text-emerald-400">{schemeFit.label} ({schemeFit.score})</div>
            </div>
          </div>

          {activeTab === 'Calendar' && (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
              <div className="lg:col-span-7 space-y-4">
                <div className="rounded-2xl bg-[#141417] border border-[#232328] p-4 space-y-3">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <h2 className="font-display text-2xl font-bold uppercase">Simulation Controls</h2>
                    <div className="flex flex-wrap gap-2">
                      <button onClick={handleSimNextDay} className="px-4 py-2 rounded-full bg-[#FF1F40] hover:bg-[#FF3B57] text-xs font-bold uppercase">
                        Sim Next Day
                      </button>
                      <button onClick={() => handleSimDays(7)} className="px-3 py-2 rounded-full bg-[#1B1B20] text-xs font-semibold">
                        Sim Week
                      </button>
                      <button onClick={() => handleSimDays(30)} className="px-3 py-2 rounded-full bg-[#1B1B20] text-xs font-semibold">
                        Sim Month
                      </button>
                      {nextUserGame && (
                        <button
                          onClick={() => setWatchingGame(nextUserGame)}
                          className="px-3 py-2 rounded-full bg-[#E8A338] text-black text-xs font-bold"
                        >
                          Watch Live Sim
                        </button>
                      )}
                    </div>
                  </div>
                  {nextUserGame && (
                    <div className="rounded-xl bg-[#1B1B20] border border-[#232328] p-3 flex items-center justify-between">
                      <span className="text-xs text-zinc-300">
                        Next Matchup: Day {nextUserGame.day} ({nextUserGame.date})
                      </span>
                      <span className="font-mono-num text-xs text-[#E8A338]">
                        {state.teams.find((t) => t.id === nextUserGame.awayTeamId)?.abbr} @{' '}
                        {state.teams.find((t) => t.id === nextUserGame.homeTeamId)?.abbr}
                      </span>
                    </div>
                  )}
                </div>

                <BiomeMap3D
                  teams={state.teams}
                  selectedTeamId={userTeam.id}
                  matchupAwayId={nextUserGame?.awayTeamId}
                  onSelectTeam={(id) => setState((prev) => ({ ...prev, userTeamId: id }))}
                />
              </div>

              <div className="lg:col-span-5 rounded-2xl bg-[#141417] border border-[#232328] p-4 space-y-3">
                <div className="flex items-center justify-between">
                  <h2 className="font-display text-2xl font-bold uppercase">League Wire</h2>
                  <div className="flex gap-1">
                    {(['ALL', 'my_team', 'cpu_trade', 'signing_waiver'] as const).map((f) => (
                      <button
                        key={f}
                        onClick={() => setWireFilter(f)}
                        className={`px-2 py-0.5 rounded-full text-[10px] uppercase ${
                          wireFilter === f ? 'bg-[#FF1F40] text-white' : 'bg-[#1B1B20] text-zinc-400'
                        }`}
                      >
                        {f.replace('_', ' ')}
                      </button>
                    ))}
                  </div>
                </div>
                <div className="space-y-2 max-h-[420px] overflow-y-auto pr-1">
                  {state.wire
                    .filter((w) => wireFilter === 'ALL' || w.tag === wireFilter)
                    .slice(0, 30)
                    .map((w) => (
                      <div
                        key={w.id}
                        className={`rounded-xl p-3 text-xs border ${
                          w.isLegendSigning
                            ? 'bg-[#E8A338]/15 border-[#E8A338]/50 text-[#FDE68A]'
                            : 'bg-[#1B1B20] border-[#232328] text-zinc-200'
                        }`}
                      >
                        <div className="text-[10px] font-mono-num text-zinc-400 mb-0.5">DAY {w.day} • {w.tag.toUpperCase()}</div>
                        {w.text}
                      </div>
                    ))}
                </div>
              </div>
            </div>
          )}

          {activeTab === 'Roster' && (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {userRoster.map((p) => (
                <div key={p.id} className="rounded-2xl bg-[#141417] border border-[#232328] p-4 space-y-3">
                  <div className="flex items-center gap-3">
                    <div className="w-16 h-16 rounded-xl overflow-hidden shrink-0">
                      <PlayerAvatar player={p} team={userTeam} mode="head" />
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="font-display text-xl font-bold uppercase truncate">{p.name}</div>
                      <div className="text-xs text-zinc-400 font-mono-num">
                        {p.pos} • #{p.jerseyNumber} • {p.ovr} OVR • ${p.salary}M
                      </div>
                    </div>
                  </div>
                  <RadarChart player={p} />
                  <button
                    onClick={() => setEditingPlayer(p)}
                    className="w-full py-2 rounded-full bg-[#1B1B20] hover:bg-[#FF1F40] text-xs font-bold uppercase transition"
                  >
                    Edit Player & Uniform
                  </button>
                </div>
              ))}
            </div>
          )}

          {activeTab === 'Coaches' && (
            <div className="rounded-2xl bg-[#141417] border border-[#232328] p-5 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h2 className="font-display text-2xl font-bold uppercase">Coach Recruitment & Pity</h2>
                  <p className="text-xs text-zinc-400 font-mono-num">
                    Pity: {state.coachPityCount} / 50 — Guaranteed 5-Star Coach at 50 draws
                  </p>
                </div>
                <div className="flex gap-2">
                  <button onClick={() => handleCoachDraw('HEAD')} className="px-4 py-2 rounded-full bg-[#FF1F40] text-xs font-bold">
                    Draw Head Coach (350)
                  </button>
                  <button onClick={() => handleCoachDraw('ASSISTANT')} className="px-4 py-2 rounded-full bg-[#E8A338] text-black text-xs font-bold">
                    Draw Assistant (250)
                  </button>
                </div>
              </div>
              <div className="w-full h-3 rounded-full bg-[#0B0B0D] overflow-hidden border border-[#232328]">
                <div
                  className="h-full bg-gradient-to-r from-[#FF1F40] to-[#E8A338]"
                  style={{ width: `${(state.coachPityCount / 50) * 100}%` }}
                />
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {[userTeam.headCoach, userTeam.assistantCoach].map((c, i) => (
                  <div key={i} className="rounded-xl bg-[#1B1B20] border border-[#232328] p-4">
                    <div className="text-xs text-zinc-400 uppercase">{i === 0 ? 'Head Coach' : 'Assistant Coach'}</div>
                    <div className="font-display text-xl font-bold">{c?.name ?? 'Vacant'}</div>
                    <div className="text-xs text-[#E8A338] font-mono-num">
                      {c ? `${'★'.repeat(c.stars)} • ${c.playstyle} • +${c.ovrBoost} OVR / +${c.chemBoost}% CHEM` : '—'}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {activeTab === 'Standings' && (
            <div className="rounded-2xl bg-[#141417] border border-[#232328] overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-[#1B1B20] text-zinc-400 uppercase">
                  <tr>
                    <th className="p-3">Team</th>
                    <th className="p-3">Conf</th>
                    <th className="p-3">W-L</th>
                    <th className="p-3">OVR</th>
                    <th className="p-3">Payroll</th>
                  </tr>
                </thead>
                <tbody>
                  {[...state.teams]
                    .sort((a, b) => b.wins - a.wins)
                    .map((t) => {
                      const r = getTeamRatings(t, state.players);
                      return (
                        <tr key={t.id} className="border-t border-[#232328]">
                          <td className="p-3 flex items-center gap-2 font-semibold">
                            <TeamLogo team={t} size={24} />
                            {t.city} {t.name}
                          </td>
                          <td className="p-3">{t.conference}</td>
                          <td className="p-3 font-mono-num">{t.wins}-{t.losses}</td>
                          <td className="p-3 font-mono-num">{r.ovr}</td>
                          <td className="p-3 font-mono-num">${getTeamPayroll(t.id, state.players)}M</td>
                        </tr>
                      );
                    })}
                </tbody>
              </table>
            </div>
          )}

          {activeTab === 'Training' && (
            <div className="rounded-2xl bg-[#141417] border border-[#232328] p-5 space-y-4">
              <div className="flex flex-wrap gap-2">
                {drills.map((d, i) => (
                  <button
                    key={d.name}
                    onClick={() => setSelectedDrill(i)}
                    className={`px-3.5 py-2 rounded-full text-xs font-bold ${
                      selectedDrill === i ? 'bg-[#FF1F40] text-white' : 'bg-[#1B1B20] text-zinc-300'
                    }`}
                  >
                    {d.name} ({d.cost} TLA)
                  </button>
                ))}
                <button onClick={handleRunDrill} className="px-5 py-2 rounded-full bg-[#E8A338] text-black text-xs font-extrabold">
                  Run Drill
                </button>
              </div>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                {BADGE_LIST.map((b) => {
                  const xp = userRoster[0]?.badgeXP[b.id] ?? 0;
                  const tier = getBadgeTier(xp);
                  return (
                    <div key={b.id} className="rounded-xl bg-[#1B1B20] border border-[#232328] p-3">
                      <div className="font-display text-lg font-bold">{b.name}</div>
                      <div className="text-xs text-[#E8A338] font-mono-num">{tier.tier} ({xp} XP • {tier.mult}x)</div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {activeTab === 'Trades' && (
            <div className="rounded-2xl bg-[#141417] border border-[#232328] p-5 space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="font-display text-2xl font-bold uppercase">Trade Machine & Free Agency</h2>
                <select
                  value={tradeTargetId}
                  onChange={(e) => setTradeTargetId(e.target.value)}
                  className="rounded-lg bg-[#1B1B20] border border-[#232328] px-3 py-1.5 text-xs"
                >
                  {state.teams.filter((t) => t.id !== userTeam.id).map((t) => (
                    <option key={t.id} value={t.id}>
                      {t.city} {t.name} (Cap Room: ${getHardCapRoom(t.id, state.players)}M)
                    </option>
                  ))}
                </select>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {state.freeAgents.map((fa) => (
                  <div key={fa.id} className="rounded-xl bg-[#1B1B20] border border-[#232328] p-3 flex items-center justify-between">
                    <div>
                      <div className="font-semibold text-sm">
                        {fa.name} {fa.isLegend && <span className="text-[#E8A338]">★ LEGEND</span>}
                      </div>
                      <div className="text-xs text-zinc-400 font-mono-num">{fa.pos} • {fa.ovr} OVR • ${fa.salary}M</div>
                    </div>
                    <button
                      onClick={() => {
                        if (userRoster.length >= MAX_ROSTER_SIZE) return;
                        if (getTeamPayroll(userTeam.id, state.players) + fa.salary > 175) return;
                        setState((prev) => ({
                          ...prev,
                          freeAgents: prev.freeAgents.filter((x) => x.id !== fa.id),
                          players: [...prev.players, { ...fa, teamId: userTeam.id }],
                        }));
                      }}
                      className="px-3 py-1.5 rounded-full bg-[#FF1F40] text-xs font-bold"
                    >
                      Sign
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}

          {activeTab === 'Stats' && (
            <div className="rounded-2xl bg-[#141417] border border-[#232328] overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-[#1B1B20] text-zinc-400 uppercase">
                  <tr>
                    <th className="p-3">Player</th>
                    <th className="p-3">GP</th>
                    <th className="p-3">PTS</th>
                    <th className="p-3">REB</th>
                    <th className="p-3">AST</th>
                  </tr>
                </thead>
                <tbody>
                  {[...state.players]
                    .sort((a, b) => b.stats.pts - a.stats.pts)
                    .slice(0, 20)
                    .map((p) => (
                      <tr key={p.id} className="border-t border-[#232328]">
                        <td className="p-3 font-semibold">{p.name}</td>
                        <td className="p-3 font-mono-num">{p.stats.gp}</td>
                        <td className="p-3 font-mono-num text-[#E8A338]">{p.stats.pts}</td>
                        <td className="p-3 font-mono-num">{p.stats.reb}</td>
                        <td className="p-3 font-mono-num">{p.stats.ast}</td>
                      </tr>
                    ))}
                </tbody>
              </table>
            </div>
          )}

          {activeTab === 'Awards' && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {state.achievements.map((a) => (
                <div key={a.id} className="rounded-2xl bg-[#141417] border border-[#232328] p-4 flex items-center justify-between">
                  <div>
                    <div className="font-display text-xl font-bold">{a.title}</div>
                    <div className="text-xs text-zinc-400">{a.rarity} • +{a.reward} TLA</div>
                  </div>
                  <span className={`px-3 py-1 rounded-full text-xs font-bold ${a.unlocked ? 'bg-emerald-500/20 text-emerald-300' : 'bg-[#1B1B20] text-zinc-500'}`}>
                    {a.unlocked ? 'UNLOCKED' : 'LOCKED'}
                  </span>
                </div>
              ))}
            </div>
          )}
        </main>

        {/* Mobile Bottom Nav */}
        <nav className="tla-bottom-nav md:hidden sticky bottom-0 z-30 h-16 bg-[#0B0B0D]/95 border-t border-[#232328] flex items-center justify-around px-1">
          {TABS.slice(0, 5).map(({ key, icon: Icon }) => (
            <button
              key={key}
              onClick={() => setActiveTab(key)}
              className={`flex flex-col items-center gap-0.5 text-[10px] ${activeTab === key ? 'text-[#FF1F40]' : 'text-zinc-400'}`}
            >
              <Icon className="w-4 h-4" />
              {key}
            </button>
          ))}
        </nav>
      </div>

      {/* Modals */}
      {editingPlayer && (
        <EditPlayerModal
          player={editingPlayer}
          team={state.teams.find((t) => t.id === editingPlayer.teamId)}
          onClose={() => setEditingPlayer(null)}
          onSave={(updated) =>
            setState((prev) => ({
              ...prev,
              players: prev.players.map((p) => (p.id === updated.id ? updated : p)),
            }))
          }
        />
      )}

      {watchingGame && (
        <LiveCourtModal
          game={watchingGame}
          homeTeam={state.teams.find((t) => t.id === watchingGame.homeTeamId) ?? userTeam}
          awayTeam={state.teams.find((t) => t.id === watchingGame.awayTeamId) ?? userTeam}
          players={state.players}
          onClose={() => setWatchingGame(null)}
          onFinishGame={(h, a) => {
            setState((prev) => ({
              ...prev,
              schedule: prev.schedule.map((g) => (g.id === watchingGame.id ? { ...g, played: true, homeScore: h, awayScore: a } : g)),
            }));
            setWatchingGame(null);
          }}
        />
      )}

      {/* Toast Queue */}
      <div className="fixed bottom-20 md:bottom-5 right-4 z-50 space-y-2 max-w-sm">
        {state.toastQueue.map((t) => (
          <div key={t.id} className="rounded-xl bg-[#141417] border border-[#E8A338]/60 px-4 py-3 shadow-xl">
            <div className="font-display text-sm font-bold uppercase text-[#E8A338]">{t.title}</div>
            <div className="text-xs text-zinc-200">{t.message}</div>
          </div>
        ))}
      </div>
    </div>
  );
}

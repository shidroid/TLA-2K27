import { HARD_CAP, LUXURY_TAX_LINE, MAX_ROSTER_SIZE, MIN_ROSTER_SIZE, SOFT_CAP, VET_MIN_SALARY, makeCoach } from '../data/leagueData';
import { Coach, DefenseScheme, LeagueState, OffenseScheme, Player, Team, ToastItem } from '../types';

const COUNTERS: Record<OffenseScheme, { strong: DefenseScheme[]; weak: DefenseScheme[] }> = {
  'Pace & Space (5-Out)': { strong: ['2-3 Zone'], weak: ['3-2 Zone'] },
  'Motion / Ball Movement': { strong: ['Man-to-Man'], weak: ['Half-Court Trap'] },
  'Pick & Roll Heavy': { strong: ['Drop Coverage'], weak: ['Switch Everything'] },
  'Inside-Out / Post Up': { strong: ['3-2 Zone'], weak: ['2-3 Zone'] },
  'Isolation / Feed Star': { strong: ['Drop Coverage'], weak: ['Box-and-One'] },
  'Run & Gun / Transition': { strong: ['2-3 Zone'], weak: ['Full-Court Press'] },
  'Triangle Offense': { strong: ['2-3 Zone'], weak: ['Full-Court Press'] },
};

export function getTeamPayroll(teamId: string, players: Player[]): number {
  return Number(
    players
      .filter((p) => p.teamId === teamId)
      .reduce((sum, p) => sum + p.salary, 0)
      .toFixed(1)
  );
}

export function getHardCapRoom(teamId: string, players: Player[]): number {
  return Number((HARD_CAP - getTeamPayroll(teamId, players)).toFixed(1));
}

export function getTeamRatings(team: Team, players: Player[]) {
  const roster = players.filter((p) => p.teamId === team.id).sort((a, b) => b.ovr - a.ovr);
  const top = roster.slice(0, 8);
  const avg = top.length ? top.reduce((s, p) => s + p.ovr, 0) / top.length : 70;
  const hcBoost = team.headCoach?.ovrBoost ?? 0;
  const chemBonus = (team.chemistry - 75) * 0.12;
  const ovr = Math.min(99, Math.round(avg + hcBoost + chemBonus));
  const off = Math.min(99, Math.round(ovr + (team.headCoach?.playstyle === 'Offense' ? 3 : 0)));
  const def = Math.min(99, Math.round(ovr + (team.headCoach?.playstyle === 'Defense' ? 3 : 0)));
  return { ovr, off, def, payroll: getTeamPayroll(team.id, players), softCap: SOFT_CAP, taxLine: LUXURY_TAX_LINE, hardCap: HARD_CAP };
}

export function getSchemeFit(team: Team, players: Player[]): { score: number; label: 'Poor' | 'Good' | 'Elite' } {
  const r = getTeamRatings(team, players);
  const score = Math.min(99, Math.round(r.ovr * 0.72 + team.chemistry * 0.34));
  if (score >= 80) return { score, label: 'Elite' };
  if (score >= 70) return { score, label: 'Good' };
  return { score, label: 'Poor' };
}

export function pushToast(state: LeagueState, toast: Omit<ToastItem, 'id'>): LeagueState {
  const item: ToastItem = { ...toast, id: `toast-${Date.now()}-${Math.random().toString(36).slice(2, 6)}` };
  return { ...state, toastQueue: [...state.toastQueue.slice(-3), item] };
}

export function rollCoachDraw(state: LeagueState, role: 'HEAD' | 'ASSISTANT'): {
  coach: Coach;
  nextPityCount: number;
  wasHardPity: boolean;
} {
  const pity = state.coachPityCount;
  const isHardPity = pity >= 49;
  const softBonus = pity >= 39 ? (pity - 38) * 0.08 : 0;
  const fiveStarChance = Math.min(0.95, 0.05 + softBonus);
  const roll = Math.random();

  let stars = 1;
  if (isHardPity || roll < fiveStarChance) {
    stars = 5;
  } else if (roll < fiveStarChance + 0.14) {
    stars = 4;
  } else if (roll < fiveStarChance + 0.36) {
    stars = 3;
  } else if (roll < fiveStarChance + 0.66) {
    stars = 2;
  }

  const coach = makeCoach(`coach-${Date.now()}-${Math.floor(Math.random() * 999)}`, role, stars, Math.floor(Math.random() * 1000));
  if (isHardPity) coach.pityGuaranteed = true;

  const nextPityCount = stars === 5 ? 0 : pity + 1;
  return { coach, nextPityCount, wasHardPity: isHardPity };
}

export function runAutonomousCPUFreeAgency(state: LeagueState, isOffseason = false): LeagueState {
  let nextPlayers = [...state.players];
  let nextFA = [...state.freeAgents];
  const nextWire = [...state.wire];
  let nextState = { ...state };

  // Pass 1: Emergency Minimum Fill (< 12 players)
  for (const team of state.teams) {
    if (team.id === state.userTeamId) continue;
    let count = nextPlayers.filter((p) => p.teamId === team.id).length;
    while (count < MIN_ROSTER_SIZE && nextFA.length > 0) {
      const idx = nextFA.findIndex((p) => !p.isLegend || isOffseason);
      const pickIdx = idx >= 0 ? idx : 0;
      const signing = { ...nextFA[pickIdx], teamId: team.id, salary: Math.min(nextFA[pickIdx].salary, VET_MIN_SALARY) };
      nextFA.splice(pickIdx, 1);
      nextPlayers.push(signing);
      count++;
      nextWire.unshift({
        id: `w-em-${Date.now()}-${signing.id}`,
        day: state.day,
        tag: 'signing_waiver',
        text: `${team.abbr} signed ${signing.name} to an emergency minimum deal.`,
      });
    }
  }

  // Pass 2: Opportunistic Legend Hunting
  const legends = nextFA.filter((p) => p.isLegend || p.ovr >= 91);
  for (const legend of legends) {
    const contenders = state.teams
      .filter((t) => t.id !== state.userTeamId)
      .map((t) => {
        const roster = nextPlayers.filter((p) => p.teamId === t.id);
        const payroll = roster.reduce((s, p) => s + p.salary, 0);
        const winPct = t.wins + t.losses > 0 ? t.wins / (t.wins + t.losses) : 0.5;
        const stars = roster.filter((p) => p.ovr >= 85).length;
        const score = (winPct >= 0.5 ? 18 : 0) + stars * 4 + (HARD_CAP - payroll);
        return { team: t, roster, payroll, score };
      })
      .sort((a, b) => b.score - a.score);

    for (const c of contenders) {
      if (c.roster.length >= MAX_ROSTER_SIZE) {
        const cutIdx = nextPlayers.findIndex((p) => p.teamId === c.team.id && !p.isLegend && p.ovr < 78);
        if (cutIdx === -1) continue;
        const waived = nextPlayers[cutIdx];
        nextPlayers.splice(cutIdx, 1);
        nextFA.push({ ...waived, teamId: null });
        nextWire.unshift({
          id: `w-wv-${Date.now()}-${waived.id}`,
          day: state.day,
          tag: 'signing_waiver',
          text: `${c.team.abbr} waived ${waived.name} to clear cap space.`,
        });
      }
      const payrollNow = nextPlayers.filter((p) => p.teamId === c.team.id).reduce((s, p) => s + p.salary, 0);
      if (payrollNow + legend.salary <= HARD_CAP) {
        nextFA = nextFA.filter((p) => p.id !== legend.id);
        nextPlayers.push({ ...legend, teamId: c.team.id });
        nextWire.unshift({
          id: `w-leg-${Date.now()}-${legend.id}`,
          day: state.day,
          tag: 'signing_waiver',
          text: `BLOCKBUSTER: ${c.team.city} ${c.team.name} landed Legend ${legend.name} (${legend.ovr} OVR)!`,
          isLegendSigning: true,
        });
        nextState = pushToast(nextState, {
          title: 'LEGEND SIGNING',
          message: `${c.team.abbr} signed ${legend.name} (${legend.ovr} OVR)!`,
          tone: 'gold',
        });
        break;
      }
    }
  }

  // Pass 3: Depth & Rebuilding
  for (const team of state.teams) {
    if (team.id === state.userTeamId) continue;
    const count = nextPlayers.filter((p) => p.teamId === team.id).length;
    if (count >= MAX_ROSTER_SIZE || nextFA.length === 0) continue;
    const payroll = nextPlayers.filter((p) => p.teamId === team.id).reduce((s, p) => s + p.salary, 0);
    const candidateIdx = nextFA.findIndex((p) => !p.isLegend && payroll + p.salary <= HARD_CAP);
    if (candidateIdx >= 0 && Math.random() < 0.22) {
      const signed = { ...nextFA[candidateIdx], teamId: team.id };
      nextFA.splice(candidateIdx, 1);
      nextPlayers.push(signed);
    }
  }

  return {
    ...nextState,
    players: nextPlayers,
    freeAgents: nextFA,
    wire: nextWire.slice(0, 120),
  };
}

export function simulateSingleDay(state: LeagueState): LeagueState {
  if (state.offseasonPhase !== 'NONE') return state;
  let next = { ...state, teams: state.teams.map((t) => ({ ...t })), players: state.players.map((p) => ({ ...p, stats: { ...p.stats } })) };
  const wire = [...next.wire];
  const records = { ...next.records };

  const dayGames = next.schedule.filter((g) => g.day === next.day && !g.played);
  for (const game of dayGames) {
    const home = next.teams.find((t) => t.id === game.homeTeamId);
    const away = next.teams.find((t) => t.id === game.awayTeamId);
    if (!home || !away) continue;
    const hRat = getTeamRatings(home, next.players);
    const aRat = getTeamRatings(away, next.players);

    const counter = COUNTERS[home.tactics.offense];
    let homeEdge = (hRat.ovr - aRat.ovr) * 0.65 + 2.2;
    if (counter.strong.includes(away.tactics.defense)) homeEdge += 3.5;
    if (counter.weak.includes(away.tactics.defense)) homeEdge -= 3.5;

    const paceBonus = home.tactics.pace === 'Fast Break' || away.tactics.pace === 'Fast Break' ? 7 : 0;
    const basePts = 106 + paceBonus;
    let homeScore = Math.max(84, Math.round(basePts + homeEdge * 0.5 + (Math.random() - 0.5) * 18));
    let awayScore = Math.max(82, Math.round(basePts - homeEdge * 0.5 + (Math.random() - 0.5) * 18));
    if (homeScore === awayScore) homeScore += 3;

    game.played = true;
    game.homeScore = homeScore;
    game.awayScore = awayScore;

    const homeWon = homeScore > awayScore;
    home.wins += homeWon ? 1 : 0;
    home.losses += homeWon ? 0 : 1;
    away.wins += homeWon ? 0 : 1;
    away.losses += homeWon ? 1 : 0;
    home.pointsFor += homeScore;
    home.pointsAgainst += awayScore;
    away.pointsFor += awayScore;
    away.pointsAgainst += homeScore;

    if (home.wins > records.seasonWins.value) {
      records.seasonWins = { value: home.wins, team: `${home.city} ${home.name}`, season: next.season };
    }
    if (away.wins > records.seasonWins.value) {
      records.seasonWins = { value: away.wins, team: `${away.city} ${away.name}`, season: next.season };
    }

    // Update player box stats
    const scorers = next.players.filter((p) => p.teamId === home.id || p.teamId === away.id);
    for (const p of scorers.slice(0, 10)) {
      const pts = Math.max(2, Math.round((p.ovr / 95) * (10 + Math.random() * 18)));
      p.stats.gp += 1;
      p.stats.pts += pts;
      p.stats.reb += Math.round(Math.random() * 8);
      p.stats.ast += Math.round(Math.random() * 6);
      if (pts > records.singleGamePts.value) {
        records.singleGamePts = { value: pts, holder: p.name, day: next.day };
      }
    }

    if (game.homeTeamId === next.userTeamId || game.awayTeamId === next.userTeamId) {
      const userWon = (game.homeTeamId === next.userTeamId && homeWon) || (game.awayTeamId === next.userTeamId && !homeWon);
      next.coins += userWon ? 65 : 25;
      wire.unshift({
        id: `w-g-${game.id}`,
        day: next.day,
        tag: 'my_team',
        text: `FINAL: ${away.abbr} ${awayScore} @ ${home.abbr} ${homeScore} (${userWon ? 'WIN +65 TLA' : 'LOSS +25 TLA'})`,
      });
    }
  }

  // CPU Trade Engine
  const tradeProb =
    next.cpuTradeFrequency === 'Off'
      ? 0
      : next.cpuTradeFrequency === 'Low'
        ? 0.06
        : next.cpuTradeFrequency === 'Normal'
          ? 0.16
          : 0.34;
  if (Math.random() < tradeProb) {
    const cpuTeams = next.teams.filter((t) => t.id !== next.userTeamId);
    const tA = cpuTeams[Math.floor(Math.random() * cpuTeams.length)];
    const tB = cpuTeams[Math.floor(Math.random() * cpuTeams.length)];
    if (tA && tB && tA.id !== tB.id) {
      const pA = next.players.find((p) => p.teamId === tA.id && !p.isLegend);
      const pB = next.players.find((p) => p.teamId === tB.id && !p.isLegend);
      if (pA && pB) {
        pA.teamId = tB.id;
        pB.teamId = tA.id;
        wire.unshift({
          id: `w-tr-${Date.now()}`,
          day: next.day,
          tag: 'cpu_trade',
          text: `CPU TRADE: ${tA.abbr} sends ${pA.name} to ${tB.abbr} for ${pB.name}.`,
        });
      }
    }
  }

  next.wire = wire.slice(0, 120);
  next.records = records;
  next = runAutonomousCPUFreeAgency(next, false);

  const nextDay = next.day + 1;
  const d = new Date('2026-10-20T00:00:00Z');
  d.setUTCDate(d.getUTCDate() + (nextDay - 1));
  next.day = nextDay;
  next.date = d.toISOString().slice(0, 10);

  if (next.day > 154) {
    const sorted = [...next.teams].sort((a, b) => b.wins - a.wins);
    const champ = sorted[0];
    next.playoffChampionId = champ.id;
    next.offseasonPhase = 'RETIREMENTS_HOF';
    next.records.history.unshift({
      season: next.season,
      champion: `${champ.city} ${champ.name}`,
      fmvp: next.players.find((p) => p.teamId === champ.id)?.name ?? 'Star Forward',
      mvp: [...next.players].sort((a, b) => b.stats.pts - a.stats.pts)[0]?.name ?? 'League MVP',
    });
    next = pushToast(next, {
      title: 'CHAMPION CROWNED',
      message: `${champ.city} ${champ.name} won the ${next.season} TLA Finals!`,
      tone: 'gold',
    });
  }

  // Unlock First Win achievement
  const userTeam = next.teams.find((t) => t.id === next.userTeamId);
  if (userTeam && userTeam.wins >= 1) {
    const ach = next.achievements.find((a) => a.id === 'first_win');
    if (ach && !ach.unlocked) {
      ach.unlocked = true;
      next.coins += ach.reward;
      next = pushToast(next, { title: 'ACHIEVEMENT UNLOCKED', message: `${ach.title} (+${ach.reward} TLA)`, tone: 'emerald' });
    }
  }

  return next;
}

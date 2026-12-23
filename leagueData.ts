import { AchievementItem, BiomeKind, Coach, Conference, DraftPick, LeagueState, Player, Position, Team } from '../types';
import { getPotentialGrade } from './badges';

export const SAVE_KEY = 'the_league_association_save_v5';
export const MIN_ROSTER_SIZE = 12;
export const MAX_ROSTER_SIZE = 15;
export const SOFT_CAP = 140;
export const LUXURY_TAX_LINE = 165;
export const HARD_CAP = 175;
export const VET_MIN_SALARY = 1.2;

export const BADGE_TYPES = [
  'anchor','bridge','scorpion','wolf','crown','crescent','shark','peak','rocket','star','flame','bolt','ball',
  'shield','sword','axe','arrow','compass','sun','snowflake','tornado','leaf','pine','cactus','wave','trident',
  'eagle','owl','lion','bear','tiger','dragon','phoenix','snake','bull','ram','stag','fox','panther','falcon',
  'raven','diamond','gem','atom','gear','hammer','anvil','tower','castle','skull','wing','horn'
];

export const SKIN_TONES = ['#F7D6BE','#E8BE9E','#D4A37E','#BC8963','#9E6B47','#7F5033','#5F3A24','#462A19','#321D12','#21130C'];
export const HAIR_COLORS = ['#121214','#2B1D16','#4A2E1B','#6E472B','#9C6B3F','#C89D66','#D9D9DF','#8B1E24','#1E4B7A','#E8A338'];
export const HAIR_STYLES = [
  'Buzz Cut','Fade Crop','Short Dreads','Long Dreads','Box Braids','Braided Bun','Afro','Man Bun',
  'Pompadour','Waves','High Top','Curly Taper','Side Part','Slick Back','Locs Shoulder','Twin Twists'
];
export const FACIAL_HAIR_STYLES = [
  'Clean Shaven','Stubble','Goatee','Full Beard','Chin Strap','Mustache','Van Dyke','Boxed Beard',
  'Anchor','Circle Beard','Soul Patch','Heavy Lumberjack','Designer Scruff'
];
export const BODY_BUILDS = ['Lean Guard','Athletic Guard','Long Wing','Tall Athletic','Stocky Power','Giant Center'] as const;

const RAW_TEAMS: Array<[string, string, string, Conference, string, string, string, BiomeKind, number, number]> = [
  ['Valeria','Vanguards','VNG','WEST','#FF1F40','#E8A338','snowy_alpine',14,22],
  ['Frostpeak','Avalanche','FRK','WEST','#38BDF8','#E2E8F0','glacial_ice',24,14],
  ['Caldera','Magma','CLD','WEST','#F97316','#1C1917','volcanic_ridge',18,46],
  ['Mesa','Canyons','MSA','WEST','#D97706','#FEF3C7','desert_canyon',28,62],
  ['Cascadia','Timber','CSC','WEST','#22C55E','#064E3B','pine_forest',12,34],
  ['Neonbay','Surge','NBY','WEST','#06B6D4','#F43F5E','cyber_coast',8,58],
  ['Solari','Mirage','SLR','WEST','#EAB308','#7C2D12','golden_desert',36,74],
  ['Atoll','Reefs','ATL','WEST','#14B8A6','#FDE68A','coral_ocean',20,84],
  ['Skye','Tempests','SKY','WEST','#6366F1','#E0E7FF','highland_storm',34,26],
  ['Ironworks','Foundry','IRN','WEST','#94A3B8','#F59E0B','industrial_steampunk',40,44],
  ['Amazonia','Canopy','AMZ','WEST','#16A34A','#BEF264','rainforest',32,68],
  ['Crater','Asteroids','CRT','WEST','#A855F7','#F8FAFC','meteor_basin',42,58],
  ['Cinder','Ash','CND','WEST','#71717A','#EF4444','ash_wasteland',45,78],
  ['Belfry','Cliffs','BLF','WEST','#0EA5E9','#F8FAFC','coastal_cliffs',16,74],
  ['Redwood','Sentinels','RDW','WEST','#15803D','#FCA5A5','foggy_redwood',22,40],
  ['Crownport','Corsairs','CRP','EAST','#E8A338','#0F172A','royal_port',62,32],
  ['Metro','Titans','MTR','EAST','#EF4444','#F8FAFC','metropolis',72,44],
  ['Bayou','Gators','BYU','EAST','#84CC16','#14532D','swamp_bayou',66,72],
  ['Lagoon','Drifters','LGN','EAST','#2DD4BF','#FEF08A','tropical_island',80,82],
  ['Bastion','Wardens','BST','EAST','#64748B','#FBBF24','mountain_fortress',74,20],
  ['Savanna','Pride','SVN','EAST','#CA8A04','#FEF9C3','savanna_grasslands',64,60],
  ['Archipelago',' Mariners','ARC','EAST','#0284C7','#E0F2FE','harbor_archipelago',86,52],
  ['Amberwood','Foxes','AMB','EAST','#EA580C','#FEF3C7','autumn_woods',78,36],
  ['Aurora','Drakes','AUR','EAST','#34D399','#818CF8','northern_lights',68,12],
  ['Cascade','Falls','CSG','EAST','#3B82F6','#BAE6FD','waterfall_canyon',56,48],
  ['Railton','Express','RLT','EAST','#DC2626','#FDE047','canyon_railway',58,66],
  ['Estuary','Herons','EST','EAST','#0D9488','#CCFBF1','estuary_lagoon',84,68],
  ['Stormcape','Hawks','STM','EAST','#475569','#FF1F40','stormy_cape',90,34],
  ['Arcadia','Chronicles','ARC2','EAST','#A3E635','#1E293B','ancient_meadow',54,80],
  ['Olympia','Marbles','OLY','EAST','#E2E8F0','#D97706','marble_highlands',82,24],
];

const FIRST_NAMES = ['Mateo','Darius','Jalen','Kairo','Devon','Tariq','Luka','Malik','Cade','Zion','Rohan','Soren','Kobe','Enzo','Trey','Amir','Cole','Jonas','Noel','Bram'];
const LAST_NAMES = ['Cruz','Vance','Sterling','Kovacs','Mercer','Hayes','Reyes','Bauer','Okafor','Lin','Moreau','Diaz','Kerr','Sato','Grant','Nwosu','Solis','Vega','Cross','Cole'];

function seeded(i: number) {
  const x = Math.sin(i * 9301 + 49297) * 233280;
  return x - Math.floor(x);
}

export function makeCoach(id: string, role: 'HEAD' | 'ASSISTANT', stars: number, seed: number): Coach {
  const playstyles: Coach['playstyle'][] = ['Offense', 'Defense', 'Balanced', 'Development'];
  const name = `${FIRST_NAMES[Math.floor(seeded(seed) * FIRST_NAMES.length)]} ${LAST_NAMES[Math.floor(seeded(seed + 7) * LAST_NAMES.length)]}`;
  return {
    id,
    name,
    role,
    stars,
    playstyle: playstyles[seed % playstyles.length],
    salary: Number((stars * 2.4 + 1.5).toFixed(1)),
    ovrBoost: role === 'HEAD' ? stars * 1.1 : 0,
    chemBoost: role === 'ASSISTANT' ? stars * 3.5 : 0,
    pityGuaranteed: stars === 5 && seed % 50 === 0,
  };
}

export function makePlayer(id: string, teamId: string | null, pos: Position, seed: number, isLegend = false): Player {
  const name = `${FIRST_NAMES[Math.floor(seeded(seed * 3) * FIRST_NAMES.length)]} ${LAST_NAMES[Math.floor(seeded(seed * 5 + 2) * LAST_NAMES.length)]}`;
  const age = isLegend ? 33 + (seed % 4) : 19 + (seed % 14);
  const ovr = isLegend ? 91 + (seed % 7) : 71 + (seed % 21);
  const salary = isLegend ? Number((28 + (seed % 14)).toFixed(1)) : Number((Math.max(VetMin(ovr), (ovr - 62) * 1.15)).toFixed(1));
  const buildMap: Record<Position, Player['appearance']['bodyBuild']> = {
    PG: 'Lean Guard',
    SG: 'Athletic Guard',
    SF: 'Long Wing',
    PF: 'Tall Athletic',
    C: 'Giant Center',
  };
  const team = RAW_TEAMS[seed % RAW_TEAMS.length];
  return {
    id,
    name,
    teamId,
    pos,
    age,
    ovr,
    potential: getPotentialGrade(ovr, age),
    jerseyNumber: (seed % 98) + 1,
    salary,
    contractYears: 1 + (seed % 4),
    contractOption: seed % 4 === 0 ? 'Team Option' : seed % 5 === 0 ? 'Player Option' : 'None',
    stamina: 95,
    morale: 80,
    injuryDays: 0,
    isLegend,
    ratings: {
      threePt: Math.min(99, ovr + (pos === 'PG' || pos === 'SG' ? 4 : -6)),
      midRange: Math.min(99, ovr + 1),
      dunk: Math.min(99, ovr + (pos === 'C' || pos === 'PF' ? 4 : -2)),
      ballHandle: Math.min(99, ovr + (pos === 'PG' ? 7 : -12)),
      perimeterDef: Math.min(99, ovr - (pos === 'C' ? 14 : 1)),
      interiorDef: Math.min(99, ovr + (pos === 'C' || pos === 'PF' ? 6 : -10)),
      rebounding: Math.min(99, ovr + (pos === 'C' || pos === 'PF' ? 8 : -11)),
    },
    badgeXP: {
      clutch_sniper: (seed % 5) * 110,
      mamba_midrange: (seed % 4) * 120,
      paint_beast: pos === 'C' || pos === 'PF' ? 280 : 60,
      lockdown_reaper: 110,
      floor_general: pos === 'PG' ? 290 : 80,
      skywalker: 140,
      two_way_titan: 130,
      triple_double_machine: 90,
    },
    stats: { gp: 0, pts: 0, reb: 0, ast: 0, stl: 0, blk: 0, tpm: 0 },
    appearance: {
      headBuild: seed % 6,
      skinTone: SKIN_TONES[seed % SKIN_TONES.length],
      hairStyle: seed % 16,
      hairColor: HAIR_COLORS[seed % HAIR_COLORS.length],
      facialHair: seed % 13,
      facialHairColor: HAIR_COLORS[seed % HAIR_COLORS.length],
      eyeShape: seed % 12,
      browStyle: seed % 4,
      headband: 'None',
      armSleeve: seed % 3 === 0 ? 'Left' : 'None',
      eyewear: 'None',
      compressionLeg: 'None',
      bodyBuild: buildMap[pos],
      jerseyPattern: (['Classic','Side Panels','Chevron','Pinstripes','Bold Sash'] as const)[seed % 5],
      uniformMode: 'HOME',
      teamSynced: true,
      jerseyPrimaryColor: team[4],
      jerseySecondaryColor: team[5],
      shortsColor: team[4],
      shoeColor: team[5],
    },
  };
}

function VetMin(ovr: number) {
  return ovr < 74 ? VET_MIN_SALARY : 2.5;
}

export function createInitialLeague(options?: {
  userTeamId?: string;
  difficulty?: LeagueState['difficulty'];
  cpuTradeFrequency?: LeagueState['cpuTradeFrequency'];
  fantasyDraft?: boolean;
}): LeagueState {
  const userTeamId = options?.userTeamId ?? 'team-0';
  const teams: Team[] = RAW_TEAMS.map((t, idx) => ({
    id: `team-${idx}`,
    city: t[0],
    name: t[1].trim(),
    abbr: t[2].trim(),
    conference: t[3],
    primaryColor: t[4],
    secondaryColor: t[5],
    homeJerseyColor: '#F5F7FA',
    awayJerseyColor: t[4],
    badgeType: BADGE_TYPES[idx % BADGE_TYPES.length],
    region: `${t[0]} Sector`,
    biome: t[7],
    mapX: t[8],
    mapY: t[9],
    wins: 0,
    losses: 0,
    pointsFor: 0,
    pointsAgainst: 0,
    streak: 0,
    chemistry: 76,
    headCoach: makeCoach(`hc-${idx}`, 'HEAD', (idx % 4) + 1, idx + 10),
    assistantCoach: makeCoach(`ac-${idx}`, 'ASSISTANT', (idx % 3) + 1, idx + 40),
    tactics: {
      offense: 'Pace & Space (5-Out)',
      defense: 'Man-to-Man',
      pace: 'Balanced',
      boards: 'Balanced',
      aggression: 'Balanced',
    },
    championships: idx === 0 ? 1 : 0,
  }));

  const positions: Position[] = ['PG', 'SG', 'SF', 'PF', 'C'];
  const players: Player[] = [];
  let pSeed = 1;

  for (const team of teams) {
    const count = 13; // 12-15 active range on Day 1
    for (let i = 0; i < count; i++) {
      const pos = positions[i % 5];
      const p = makePlayer(`p-${pSeed}`, team.id, pos, pSeed++, false);
      // Scale salary down so initial payroll stays safely under $165M
      p.salary = Number(Math.min(26, Math.max(VET_MIN_SALARY, p.salary * 0.55)).toFixed(1));
      players.push(p);
    }
  }

  const freeAgents: Player[] = [
    makePlayer('fa-leg-1', null, 'SG', 901, true),
    makePlayer('fa-leg-2', null, 'PF', 902, true),
    makePlayer('fa-leg-3', null, 'PG', 903, true),
    makePlayer('fa-1', null, 'C', 904, false),
    makePlayer('fa-2', null, 'SF', 905, false),
    makePlayer('fa-3', null, 'PG', 906, false),
  ];

  const draftClass: Player[] = Array.from({ length: 24 }, (_, i) =>
    makePlayer(`rookie-${i + 1}`, null, positions[i % 5], 1200 + i, false)
  );

  const draftPicks: DraftPick[] = [];
  for (const year of [2027, 2028, 2029]) {
    for (const round of [1, 2] as const) {
      for (const team of teams) {
        draftPicks.push({
          id: `pick-${year}-r${round}-${team.id}`,
          year,
          round,
          originalTeamId: team.id,
          ownerTeamId: team.id,
          projectedSlot: (round - 1) * 30 + (teams.findIndex((x) => x.id === team.id) % 30) + 1,
        });
      }
    }
  }

  // Generate 82-game-per-team schedule (1230 games across 154 days)
  const schedule: LeagueState['schedule'] = [];
  const baseDate = new Date('2026-10-20T00:00:00Z');
  let gameId = 1;
  for (let day = 1; day <= 154; day++) {
    const d = new Date(baseDate.getTime() + (day - 1) * 86400000);
    const dateStr = d.toISOString().slice(0, 10);
    if (day === 78) {
      schedule.push({
        id: `allstar-1`,
        day,
        date: dateStr,
        homeTeamId: 'team-0',
        awayTeamId: 'team-15',
        played: false,
        isAllStar: true,
      });
      continue;
    }
    for (let slot = 0; slot < 8; slot++) {
      const hIdx = (day * 3 + slot * 7) % teams.length;
      const aIdx = (hIdx + 1 + ((day + slot) % (teams.length - 1))) % teams.length;
      schedule.push({
        id: `g-${gameId++}`,
        day,
        date: dateStr,
        homeTeamId: teams[hIdx].id,
        awayTeamId: teams[aIdx].id,
        played: false,
      });
    }
  }

  const achievements: AchievementItem[] = [
    { id: 'first_win', title: 'First Win', rarity: 'Bronze', reward: 250, unlocked: false },
    { id: 'hot_streak', title: 'Hot Streak', rarity: 'Silver', reward: 400, unlocked: false },
    { id: 'def_lockdown', title: 'Defensive Lockdown', rarity: 'Bronze', reward: 350, unlocked: false },
    { id: 'shootout', title: 'Shootout', rarity: 'Silver', reward: 400, unlocked: false },
    { id: 'td_watch', title: 'Triple-Double Watch', rarity: 'Gold', reward: 600, unlocked: false },
    { id: 'master_neg', title: 'Master Negotiator', rarity: 'Silver', reward: 450, unlocked: false },
    { id: 'player_dev', title: 'Player Developer', rarity: 'Gold', reward: 600, unlocked: false },
    { id: 'coach_whisperer', title: 'Coach Whisperer', rarity: 'Silver', reward: 400, unlocked: false },
    { id: 'playoff_bound', title: 'Playoff Bound', rarity: 'Silver', reward: 500, unlocked: false },
    { id: 'clean_sweep', title: 'Clean Sweep', rarity: 'Gold', reward: 750, unlocked: false },
    { id: 'champion', title: 'Champion', rarity: 'Hall of Fame', reward: 1000, unlocked: false },
    { id: 'dynasty', title: 'Dynasty', rarity: 'Hall of Fame', reward: 1000, unlocked: false },
    { id: 'fifty_pt', title: '50-Point Night', rarity: 'Gold', reward: 700, unlocked: false },
    { id: 'ot_thriller', title: 'OT Thriller', rarity: 'Bronze', reward: 300, unlocked: false },
  ];

  return {
    version: 5,
    season: 2027,
    day: 1,
    date: '2026-10-20',
    userTeamId,
    coins: 1500,
    difficulty: options?.difficulty ?? 'Pro',
    cpuTradeFrequency: options?.cpuTradeFrequency ?? 'Normal',
    coachPityCount: 0,
    soundEnabled: true,
    teams,
    players,
    freeAgents,
    draftClass,
    draftPicks,
    schedule,
    wire: [
      { id: 'w-init', day: 1, tag: 'my_team', text: 'Tip-off approaching in Valeria League. 30 franchises ready for TLA 2K27.' },
      { id: 'w-leg', day: 1, tag: 'signing_waiver', text: 'Three Hall-caliber Legends remain unsigned on the open wire.', isLegendSigning: true },
    ],
    toastQueue: [],
    achievements,
    records: {
      singleGamePts: { value: 0, holder: '—', day: 0 },
      singleGameReb: { value: 0, holder: '—', day: 0 },
      singleGameAst: { value: 0, holder: '—', day: 0 },
      seasonWins: { value: 0, team: '—', season: 2027 },
      history: [],
    },
    offseasonPhase: 'NONE',
    playoffChampionId: null,
  };
}

export function loadLeagueState(): LeagueState {
  try {
    const raw = localStorage.getItem(SAVE_KEY);
    if (!raw) return createInitialLeague();
    const parsed = JSON.parse(raw) as Partial<LeagueState>;
    const base = createInitialLeague();
    return {
      ...base,
      ...parsed,
      toastQueue: [],
      coachPityCount: Math.max(0, Math.min(49, Number(parsed.coachPityCount ?? 0))),
      difficulty: parsed.difficulty ?? 'Pro',
      cpuTradeFrequency: parsed.cpuTradeFrequency ?? 'Normal',
    };
  } catch {
    return createInitialLeague();
  }
}

export function saveLeagueState(state: LeagueState): void {
  try {
    const { toastQueue: _ignored, ...persistable } = state;
    localStorage.setItem(SAVE_KEY, JSON.stringify(persistable));
  } catch {
    // Ignore quota errors
  }
}

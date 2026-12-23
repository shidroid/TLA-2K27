export type Conference = 'WEST' | 'EAST';
export type Position = 'PG' | 'SG' | 'SF' | 'PF' | 'C';
export type Difficulty = 'Balanced' | 'Pro' | 'All-TLA';
export type TradeFrequency = 'Off' | 'Low' | 'Normal' | 'High';
export type JerseyPattern = 'Classic' | 'Side Panels' | 'Chevron' | 'Pinstripes' | 'Bold Sash';
export type BodyBuildKey =
  | 'Auto'
  | 'Lean Guard'
  | 'Athletic Guard'
  | 'Long Wing'
  | 'Tall Athletic'
  | 'Stocky Power'
  | 'Giant Center';

export type BadgeId =
  | 'clutch_sniper'
  | 'mamba_midrange'
  | 'paint_beast'
  | 'lockdown_reaper'
  | 'floor_general'
  | 'skywalker'
  | 'two_way_titan'
  | 'triple_double_machine';

export type BadgeTier = 'None' | 'Bronze' | 'Silver' | 'Gold' | 'Hall of Fame';

export type OffenseScheme =
  | 'Pace & Space (5-Out)'
  | 'Motion / Ball Movement'
  | 'Pick & Roll Heavy'
  | 'Inside-Out / Post Up'
  | 'Isolation / Feed Star'
  | 'Run & Gun / Transition'
  | 'Triangle Offense';

export type DefenseScheme =
  | 'Man-to-Man'
  | '2-3 Zone'
  | '3-2 Zone'
  | 'Full-Court Press'
  | 'Half-Court Trap'
  | 'Switch Everything'
  | 'Drop Coverage'
  | 'Box-and-One';

export type BiomeKind =
  | 'snowy_alpine' | 'volcanic_ridge' | 'desert_canyon' | 'pine_forest' | 'cyber_coast'
  | 'golden_desert' | 'coral_ocean' | 'highland_storm' | 'industrial_steampunk' | 'rainforest'
  | 'meteor_basin' | 'glacial_ice' | 'ash_wasteland' | 'coastal_cliffs' | 'foggy_redwood'
  | 'royal_port' | 'metropolis' | 'swamp_bayou' | 'tropical_island' | 'mountain_fortress'
  | 'savanna_grasslands' | 'harbor_archipelago' | 'autumn_woods' | 'northern_lights' | 'waterfall_canyon'
  | 'canyon_railway' | 'estuary_lagoon' | 'stormy_cape' | 'ancient_meadow' | 'marble_highlands';

export interface PlayerAppearance {
  headBuild: number; // 0..5
  skinTone: string;
  hairStyle: number; // 0..15
  hairColor: string;
  facialHair: number; // 0..12
  facialHairColor: string;
  eyeShape: number; // 0..11
  browStyle: number; // 0..3
  headband: 'None' | 'Black' | 'Team';
  armSleeve: 'None' | 'Left' | 'Right' | 'Both';
  eyewear: 'None' | 'Goggles' | 'Glasses';
  compressionLeg: 'None' | 'Black' | 'Team';
  bodyBuild: BodyBuildKey;
  jerseyPattern: JerseyPattern;
  uniformMode: 'HOME' | 'AWAY';
  teamSynced: boolean;
  jerseyPrimaryColor: string;
  jerseySecondaryColor: string;
  shortsColor: string;
  shoeColor: string;
}

export interface Player {
  id: string;
  name: string;
  teamId: string | null;
  pos: Position;
  age: number;
  ovr: number;
  potential: string;
  jerseyNumber: number;
  salary: number; // $M
  contractYears: number;
  contractOption: 'None' | 'Team Option' | 'Player Option';
  stamina: number;
  morale: number;
  injuryDays: number;
  isLegend?: boolean;
  ratings: {
    threePt: number;
    midRange: number;
    dunk: number;
    ballHandle: number;
    perimeterDef: number;
    interiorDef: number;
    rebounding: number;
  };
  badgeXP: Record<BadgeId, number>;
  stats: {
    gp: number;
    pts: number;
    reb: number;
    ast: number;
    stl: number;
    blk: number;
    tpm: number;
  };
  appearance: PlayerAppearance;
}

export interface Coach {
  id: string;
  name: string;
  role: 'HEAD' | 'ASSISTANT';
  stars: number; // 1..5
  playstyle: 'Offense' | 'Defense' | 'Balanced' | 'Development';
  salary: number;
  ovrBoost: number;
  chemBoost: number;
  pityGuaranteed?: boolean;
}

export interface TeamTactics {
  offense: OffenseScheme;
  defense: DefenseScheme;
  pace: 'Slow / Grind' | 'Balanced' | 'Fast Break';
  boards: 'Crash Glass' | 'Balanced' | 'Get Back on D';
  aggression: 'Conservative' | 'Balanced' | 'Aggressive';
}

export interface DraftPick {
  id: string;
  year: number;
  round: 1 | 2;
  originalTeamId: string;
  ownerTeamId: string;
  projectedSlot: number;
}

export interface Team {
  id: string;
  city: string;
  name: string;
  abbr: string;
  conference: Conference;
  primaryColor: string;
  secondaryColor: string;
  homeJerseyColor: string;
  awayJerseyColor: string;
  badgeType: string;
  region: string;
  biome: BiomeKind;
  mapX: number;
  mapY: number;
  wins: number;
  losses: number;
  pointsFor: number;
  pointsAgainst: number;
  streak: number;
  chemistry: number;
  headCoach: Coach | null;
  assistantCoach: Coach | null;
  tactics: TeamTactics;
  championships: number;
}

export interface GameScheduleItem {
  id: string;
  day: number;
  date: string;
  homeTeamId: string;
  awayTeamId: string;
  played: boolean;
  homeScore?: number;
  awayScore?: number;
  isAllStar?: boolean;
  isPlayoff?: boolean;
  playoffRound?: string;
  seriesKey?: string;
  shots?: Array<{
    teamId: string;
    x: number;
    y: number;
    made: boolean;
    three: boolean;
    playerName: string;
    qtr: number;
  }>;
}

export interface WireItem {
  id: string;
  day: number;
  tag: 'my_team' | 'cpu_trade' | 'signing_waiver' | 'retirement' | 'game' | 'award' | 'record';
  text: string;
  isLegendSigning?: boolean;
}

export interface ToastItem {
  id: string;
  title: string;
  message: string;
  tone: 'crimson' | 'gold' | 'emerald' | 'neutral';
}

export interface AchievementItem {
  id: string;
  title: string;
  rarity: 'Bronze' | 'Silver' | 'Gold' | 'Hall of Fame';
  reward: number;
  unlocked: boolean;
}

export interface RecordBook {
  singleGamePts: { value: number; holder: string; day: number };
  singleGameReb: { value: number; holder: string; day: number };
  singleGameAst: { value: number; holder: string; day: number };
  seasonWins: { value: number; team: string; season: number };
  history: Array<{ season: number; champion: string; fmvp: string; mvp: string }>;
}

export type OffseasonPhase = 'NONE' | 'RETIREMENTS_HOF' | 'DRAFT' | 'FREE_AGENCY' | 'DEV_REPORT';

export interface LeagueState {
  version: number;
  season: number;
  day: number;
  date: string;
  userTeamId: string;
  coins: number;
  difficulty: Difficulty;
  cpuTradeFrequency: TradeFrequency;
  coachPityCount: number;
  soundEnabled: boolean;
  teams: Team[];
  players: Player[];
  freeAgents: Player[];
  draftClass: Player[];
  draftPicks: DraftPick[];
  schedule: GameScheduleItem[];
  wire: WireItem[];
  toastQueue: ToastItem[];
  achievements: AchievementItem[];
  records: RecordBook;
  offseasonPhase: OffseasonPhase;
  playoffChampionId: string | null;
}

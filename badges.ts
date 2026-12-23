import { BadgeId, BadgeTier } from '../types';

export interface BadgeMeta {
  id: BadgeId;
  name: string;
  abbr: string;
  desc: string;
  accent: string;
}

export const BADGE_LIST: BadgeMeta[] = [
  { id: 'clutch_sniper', name: 'Clutch Sniper', abbr: 'CLUTCH', desc: 'Boosts 3PT efficiency & Q4/OT clutch shots.', accent: '#FF1F40' },
  { id: 'mamba_midrange', name: 'Mamba Midrange', abbr: 'MAMBA', desc: 'Boosts pull-up midrange & late-game iso.', accent: '#E8A338' },
  { id: 'paint_beast', name: 'Paint Beast', abbr: 'PAINT', desc: 'Boosts rim finishing, rebounding & blocks.', accent: '#F59E0B' },
  { id: 'lockdown_reaper', name: 'Lockdown Reaper', abbr: 'LOCK', desc: 'Boosts steals & lowers opponent shooting %.', accent: '#38BDF8' },
  { id: 'floor_general', name: 'Floor General', abbr: 'FLOOR', desc: 'Boosts assists & teammate scoring %.', accent: '#22C55E' },
  { id: 'skywalker', name: 'Skywalker', abbr: 'SKY', desc: 'Boosts driving dunks, finishes & foul drawing.', accent: '#A855F7' },
  { id: 'two_way_titan', name: 'Two-Way Titan', abbr: '2-WAY', desc: 'Balanced scoring, steal & contest boosts.', accent: '#F97316' },
  { id: 'triple_double_machine', name: 'Triple-Double Machine', abbr: '3-DBL', desc: 'Elevates usage, playmaking & rebounding.', accent: '#EC4899' },
];

export function getBadgeTier(xp: number): { tier: BadgeTier; mult: number; nextXp: number | null } {
  if (xp >= 700) return { tier: 'Hall of Fame', mult: 2.8, nextXp: null };
  if (xp >= 450) return { tier: 'Gold', mult: 2.1, nextXp: 700 };
  if (xp >= 250) return { tier: 'Silver', mult: 1.5, nextXp: 450 };
  if (xp >= 100) return { tier: 'Bronze', mult: 1.0, nextXp: 250 };
  return { tier: 'None', mult: 0.75, nextXp: 100 };
}

export function getPotentialGrade(ovr: number, age: number): string {
  const peak = Math.min(99, ovr + Math.max(0, 26 - age) * 2);
  if (peak >= 98) return 'S+';
  if (peak >= 94) return 'S';
  if (peak >= 90) return 'S-';
  if (peak >= 86) return 'A+';
  if (peak >= 82) return 'A';
  if (peak >= 78) return 'A-';
  if (peak >= 74) return 'B+';
  if (peak >= 70) return 'B';
  if (peak >= 66) return 'B-';
  if (peak >= 62) return 'C+';
  if (peak >= 58) return 'C';
  if (peak >= 54) return 'C-';
  if (peak >= 50) return 'D+';
  if (peak >= 45) return 'D';
  return 'F';
}

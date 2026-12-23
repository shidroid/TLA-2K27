import React from 'react';
import { Team } from '../types';

function luminance(hex: string): number {
  const clean = hex.replace('#', '');
  if (clean.length !== 6) return 0.5;
  const [r, g, b] = [0, 2, 4].map((i) => {
    const c = parseInt(clean.slice(i, i + 2), 16) / 255;
    return c <= 0.03928 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4);
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

export const TeamLogo: React.FC<{ team: Team; size?: number; className?: string }> = ({
  team,
  size = 40,
  className = '',
}) => {
  const lum = luminance(team.primaryColor);
  const emblemStroke = lum > 0.45 ? '#0B0B0D' : '#F8FAFC';

  return (
    <div
      className={`inline-flex items-center justify-center rounded-full shrink-0 select-none border border-white/15 shadow-inner ${className}`}
      style={{
        width: size,
        height: size,
        background: `radial-gradient(circle at 30% 25%, ${team.secondaryColor}33, ${team.primaryColor})`,
      }}
      title={`${team.city} ${team.name}`}
    >
      <svg viewBox="0 0 64 64" width={size * 0.68} height={size * 0.68} aria-hidden="true">
        <circle cx="32" cy="32" r="24" fill="none" stroke={emblemStroke} strokeWidth="2.5" strokeDasharray="4 2" opacity="0.85" />
        <polygon points="32,12 46,32 32,52 18,32" fill="none" stroke={emblemStroke} strokeWidth="2.2" />
        <text
          x="32"
          y="37"
          textAnchor="middle"
          fill={emblemStroke}
          fontSize="14"
          fontWeight="800"
          fontFamily="Barlow Condensed, sans-serif"
        >
          {team.abbr.slice(0, 3)}
        </text>
      </svg>
    </div>
  );
};

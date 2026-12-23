import React from 'react';
import { Player } from '../types';

const AXES = ['POST D', 'I.Q.', 'PER D', 'IN', 'HNDL', 'REB', 'OUT', 'ATH'];

export const RadarChart: React.FC<{ player: Player }> = ({ player }) => {
  const vals = [
    player.ratings.interiorDef,
    Math.round((player.ratings.ballHandle + player.ratings.perimeterDef) / 2),
    player.ratings.perimeterDef,
    player.ratings.dunk,
    player.ratings.ballHandle,
    player.ratings.rebounding,
    player.ratings.threePt,
    Math.round((player.ratings.dunk + player.ratings.midRange) / 2),
  ];

  const cx = 100;
  const cy = 100;
  const rMax = 68;

  const pts = vals
    .map((v, i) => {
      const angle = (Math.PI * 2 * i) / AXES.length - Math.PI / 2;
      const r = (Math.max(35, Math.min(99, v)) / 100) * rMax;
      return `${cx + Math.cos(angle) * r},${cy + Math.sin(angle) * r}`;
    })
    .join(' ');

  return (
    <svg viewBox="0 0 200 200" className="w-full max-w-[210px] mx-auto">
      {[0.35, 0.65, 1].map((scale) => (
        <polygon
          key={scale}
          points={AXES.map((_, i) => {
            const a = (Math.PI * 2 * i) / AXES.length - Math.PI / 2;
            return `${cx + Math.cos(a) * rMax * scale},${cy + Math.sin(a) * rMax * scale}`;
          }).join(' ')}
          fill="none"
          stroke="#232328"
          strokeWidth="1"
        />
      ))}
      <polygon points={pts} fill="rgba(255, 31, 64, 0.28)" stroke="#FF1F40" strokeWidth="2" />
      {AXES.map((label, i) => {
        const a = (Math.PI * 2 * i) / AXES.length - Math.PI / 2;
        const x = cx + Math.cos(a) * (rMax + 18);
        const y = cy + Math.sin(a) * (rMax + 18);
        return (
          <text key={label} x={x} y={y} textAnchor="middle" dominantBaseline="middle" fill="#A1A1AA" fontSize="8" fontFamily="JetBrains Mono, monospace">
            {label}
          </text>
        );
      })}
    </svg>
  );
};

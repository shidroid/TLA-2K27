import React, { useId } from 'react';
import { BodyBuildKey, Player, Team } from '../types';
import { TeamLogo } from './TeamLogo';

const BUILD_SPECS: Record<
  Exclude<BodyBuildKey, 'Auto'>,
  { bodyScaleY: number; shoulderW: number; torsoW: number; waistW: number; thighW: number }
> = {
  'Lean Guard': { bodyScaleY: 0.87, shoulderW: 44, torsoW: 31, waistW: 25, thighW: 12.2 },
  'Athletic Guard': { bodyScaleY: 0.91, shoulderW: 49, torsoW: 34.5, waistW: 27, thighW: 13.4 },
  'Long Wing': { bodyScaleY: 0.98, shoulderW: 48.5, torsoW: 34, waistW: 26.5, thighW: 12.8 },
  'Tall Athletic': { bodyScaleY: 1.03, shoulderW: 55.5, torsoW: 39, waistW: 30, thighW: 14.5 },
  'Stocky Power': { bodyScaleY: 0.94, shoulderW: 61, torsoW: 43, waistW: 34.5, thighW: 16.5 },
  'Giant Center': { bodyScaleY: 1.09, shoulderW: 58.5, torsoW: 41, waistW: 32, thighW: 15.2 },
};

function relLum(hex: string): number {
  const c = hex.replace('#', '');
  if (c.length !== 6) return 0.5;
  const [r, g, b] = [0, 2, 4].map((i) => {
    const v = parseInt(c.slice(i, i + 2), 16) / 255;
    return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4);
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

function contrastRatio(fg: string, bg: string): number {
  const l1 = relLum(fg);
  const l2 = relLum(bg);
  return (Math.max(l1, l2) + 0.05) / (Math.min(l1, l2) + 0.05);
}

function pickReadableInk(bg: string, preferred: string): string {
  if (contrastRatio(preferred, bg) >= 2.8) return preferred;
  return contrastRatio('#F5F7FA', bg) >= contrastRatio('#111827', bg) ? '#F5F7FA' : '#111827';
}

export const PlayerAvatar: React.FC<{
  player: Player;
  team?: Team;
  mode?: 'head' | 'full';
  mirrorX?: boolean;
  className?: string;
}> = ({ player, team, mode = 'full', mirrorX = false, className = '' }) => {
  const uid = useId().replace(/:/g, '');
  const app = player.appearance;
  const resolvedBuild: Exclude<BodyBuildKey, 'Auto'> =
    app.bodyBuild === 'Auto'
      ? player.pos === 'PG'
        ? 'Lean Guard'
        : player.pos === 'SG'
          ? 'Athletic Guard'
          : player.pos === 'SF'
            ? 'Long Wing'
            : player.pos === 'PF'
              ? 'Tall Athletic'
              : 'Giant Center'
      : app.bodyBuild;

  const spec = BUILD_SPECS[resolvedBuild];
  const isHome = app.uniformMode === 'HOME';
  const baseColor = isHome
    ? '#F5F7FA'
    : app.teamSynced && team
      ? team.primaryColor
      : app.jerseyPrimaryColor;
  const accentColor = app.teamSynced && team ? team.secondaryColor : app.jerseySecondaryColor;
  const shortsBase = app.teamSynced && team ? team.primaryColor : app.shortsColor || baseColor;
  const numberInk = pickReadableInk(baseColor, accentColor);

  const cx = 130;
  const shoulderL = cx - spec.shoulderW;
  const shoulderR = cx + spec.shoulderW;
  const torsoL = cx - spec.torsoW;
  const torsoR = cx + spec.torsoW;
  const waistL = cx - spec.waistW;
  const waistR = cx + spec.waistW;

  const jerseyPath = `M ${shoulderL + 8} 148 Q ${cx} 166 ${shoulderR - 8} 148 L ${torsoR} 265 L ${waistR} 288 L ${waistL} 288 L ${torsoL} 265 Z`;
  const shortsPath = `M ${waistL - 4} 285 L ${waistR + 4} 285 L ${cx + spec.thighW * 2.25} 372 L ${cx + 8} 372 L ${cx} 324 L ${cx - 8} 372 L ${cx - spec.thighW * 2.25} 372 Z`;

  if (mode === 'head') {
    return (
      <svg viewBox="0 0 120 120" className={`w-full h-full ${className}`} aria-label={player.name}>
        <defs>
          <radialGradient id={`skin-${uid}`} cx="40%" cy="32%" r="65%">
            <stop offset="0%" stopColor={app.skinTone} />
            <stop offset="100%" stopColor="#141417" stopOpacity="0.45" />
          </radialGradient>
        </defs>
        <rect width="120" height="120" rx="16" fill="#141417" />
        <path d="M24 116 C28 92, 42 84, 60 84 C78 84, 92 92, 96 116 Z" fill={baseColor} />
        <ellipse cx="60" cy="58" rx={27 + app.headBuild * 1.1} ry={34} fill={`url(#skin-${uid})`} stroke="#0B0B0D" strokeWidth="2.5" />
        <path d="M32 45 Q60 16 88 45 Q78 24 60 22 Q42 24 32 45 Z" fill={app.hairColor} />
        {/* Eyes & Brows */}
        <path d="M40 52 Q48 48 55 52" stroke="#0B0B0D" strokeWidth="2.4" fill="none" />
        <path d="M65 52 Q72 48 80 52" stroke="#0B0B0D" strokeWidth="2.4" fill="none" />
        <circle cx="48" cy="59" r="3.2" fill="#0B0B0D" />
        <circle cx="72" cy="59" r="3.2" fill="#0B0B0D" />
        {app.facialHair > 0 && (
          <path d="M40 74 Q60 95 80 74 Q72 86 60 87 Q48 86 40 74 Z" fill={app.facialHairColor} opacity="0.72" />
        )}
      </svg>
    );
  }

  return (
    <div className={`relative w-full max-w-[260px] mx-auto select-none ${className}`}>
      <svg
        viewBox="0 0 260 470"
        className="w-full h-auto block"
        style={{ transform: mirrorX ? 'scaleX(-1)' : undefined }}
        aria-label={player.name}
      >
        <defs>
          <clipPath id={`jClip-${uid}`}>
            <path d={jerseyPath} />
          </clipPath>
          <clipPath id={`sClip-${uid}`}>
            <path d={shortsPath} />
          </clipPath>
          <linearGradient id={`clothShade-${uid}`} x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" stopColor="#000000" stopOpacity="0.28" />
            <stop offset="48%" stopColor="#FFFFFF" stopOpacity="0.06" />
            <stop offset="100%" stopColor="#000000" stopOpacity="0.34" />
          </linearGradient>
        </defs>

        {/* Ground shadow */}
        <ellipse cx={cx} cy="454" rx="58" ry="8" fill="#000000" opacity="0.55" />

        {/* Legs */}
        <g transform={`scale(1, ${spec.bodyScaleY})`} style={{ transformOrigin: '130px 280px' }}>
          <rect x={cx - spec.thighW * 2.1} y="340" width={spec.thighW * 1.65} height="106" rx="10" fill={app.skinTone} />
          <rect x={cx + spec.thighW * 0.45} y="340" width={spec.thighW * 1.65} height="106" rx="10" fill={app.skinTone} />
          {app.compressionLeg !== 'None' && (
            <rect
              x={cx + spec.thighW * 0.45}
              y="366"
              width={spec.thighW * 1.65}
              height="80"
              rx="8"
              fill={app.compressionLeg === 'Team' ? accentColor : '#111827'}
              opacity="0.88"
            />
          )}

          {/* Arms */}
          <path d={`M ${shoulderL + 6} 152 L ${shoulderL - 16} 274 L ${shoulderL - 4} 278 L ${shoulderL + 20} 168 Z`} fill={app.skinTone} />
          <path d={`M ${shoulderR - 6} 152 L ${shoulderR + 16} 274 L ${shoulderR + 4} 278 L ${shoulderR - 20} 168 Z`} fill={app.skinTone} />

          {/* Clipped Jersey Layer */}
          <g clipPath={`url(#jClip-${uid})`}>
            <rect x="0" y="130" width="260" height="175" fill={baseColor} />
            {app.jerseyPattern === 'Side Panels' && (
              <>
                <rect x="0" y="140" width="38" height="160" fill={accentColor} opacity="0.85" />
                <rect x="222" y="140" width="38" height="160" fill={accentColor} opacity="0.85" />
              </>
            )}
            {app.jerseyPattern === 'Chevron' && (
              <polygon points="40,185 130,235 220,185 220,205 130,255 40,205" fill={accentColor} opacity="0.85" />
            )}
            {app.jerseyPattern === 'Pinstripes' &&
              [96, 112, 128, 144, 160].map((x) => (
                <rect key={x} x={x} y="140" width="3" height="160" fill={accentColor} opacity="0.45" />
              ))}
            {app.jerseyPattern === 'Bold Sash' && (
              <polygon points="60,150 92,150 202,290 170,290" fill={accentColor} opacity="0.85" />
            )}
            <rect x="0" y="130" width="260" height="175" fill={`url(#clothShade-${uid})`} />
            <text
              x={cx}
              y="196"
              textAnchor="middle"
              fill={numberInk}
              fontSize="14"
              fontWeight="800"
              fontFamily="Barlow Condensed, sans-serif"
              letterSpacing="1.5"
            >
              {team?.abbr ?? 'TLA'}
            </text>
            <text
              x={cx}
              y="244"
              textAnchor="middle"
              fill={numberInk}
              fontSize="44"
              fontWeight="800"
              fontFamily="JetBrains Mono, monospace"
            >
              {player.jerseyNumber}
            </text>
          </g>
          <path d={jerseyPath} fill="none" stroke="#0B0B0D" strokeWidth="2.5" />

          {/* Clipped Shorts Layer */}
          <g clipPath={`url(#sClip-${uid})`}>
            <rect x="0" y="280" width="260" height="100" fill={shortsBase} />
            <rect x="0" y="280" width="260" height="100" fill={`url(#clothShade-${uid})`} />
            <rect x="0" y="282" width="260" height="8" fill={accentColor} opacity="0.9" />
          </g>
          <path d={shortsPath} fill="none" stroke="#0B0B0D" strokeWidth="2.5" />

          {/* Shoes */}
          <rect x={cx - spec.thighW * 2.15} y="432" width="38" height="18" rx="6" fill={app.shoeColor} stroke="#0B0B0D" strokeWidth="2" />
          <rect x={cx + spec.thighW * 0.4} y="432" width="38" height="18" rx="6" fill={app.shoeColor} stroke="#0B0B0D" strokeWidth="2" />
        </g>

        {/* Neck + Head */}
        <rect x={cx - 14} y="108" width="28" height="36" rx="10" fill={app.skinTone} />
        <ellipse cx={cx} cy="76" rx={28 + app.headBuild * 1.1} ry={36} fill={app.skinTone} stroke="#0B0B0D" strokeWidth="2.5" />
        <path d={`M ${cx - 30} 64 Q ${cx} 30 ${cx + 30} 64 Q ${cx + 20} 40 ${cx} 38 Q ${cx - 20} 40 ${cx - 30} 64 Z`} fill={app.hairColor} />
        {app.headband !== 'None' && (
          <rect
            x={cx - 30}
            y="53"
            width="60"
            height="9"
            rx="4"
            fill={app.headband === 'Team' ? accentColor : '#111827'}
          />
        )}
        <circle cx={cx - 11} cy="78" r="3" fill="#0B0B0D" />
        <circle cx={cx + 11} cy="78" r="3" fill="#0B0B0D" />
        {app.eyewear !== 'None' && (
          <rect
            x={cx - 23}
            y="71"
            width="46"
            height="14"
            rx="4"
            fill="rgba(255,255,255,0.18)"
            stroke="#E2E8F0"
            strokeWidth="1.6"
          />
        )}
      </svg>

      {/* Counter-flipped crisp HTML TeamLogo overlays (upper chest + lower left leg of shorts) */}
      {team && (
        <>
          <div
            className="pointer-events-none absolute top-[34%] left-1/2 -translate-x-1/2"
            style={{ transform: `translateX(-50%) scaleX(${mirrorX ? -1 : 1})` }}
          >
            <TeamLogo team={team} size={18} />
          </div>
          <div
            className="pointer-events-none absolute bottom-[24%]"
            style={{
              right: mirrorX ? 'auto' : '27%',
              left: mirrorX ? '27%' : 'auto',
              transform: `scaleX(${mirrorX ? -1 : 1})`,
            }}
          >
            <TeamLogo team={team} size={16} />
          </div>
        </>
      )}
    </div>
  );
};

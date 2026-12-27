import { useState } from 'react';
import { Check } from 'lucide-react';

type DifficultyKey = 'easy' | 'medium' | 'hard';

interface SolvedGaugeProps {
  easy: number;
  easyTotal?: number;
  medium: number;
  mediumTotal?: number;
  hard: number;
  hardTotal?: number;
  totalSolved: number;
  grandTotal?: number;
  /** Bottom subtle caption inside/below the open arc (e.g., "Streak: 11d") */
  footerLabel?: string;
  /** Optional tooltip breakdown showing LC vs GFG counts */
  easyTooltip?: string;
  mediumTooltip?: string;
  hardTooltip?: string;
  /** Compact mode for HeroSection */
  compact?: boolean;
  /** Background color of pill boxes */
  surface?: 'card' | 'hero';
}

function polarToCartesian(cx: number, cy: number, r: number, angleDeg: number) {
  const rad = ((angleDeg - 90) * Math.PI) / 180;
  return {
    x: cx + r * Math.cos(rad),
    y: cy + r * Math.sin(rad),
  };
}

function describeArc(cx: number, cy: number, r: number, startAngle: number, endAngle: number) {
  const start = polarToCartesian(cx, cy, r, endAngle);
  const end = polarToCartesian(cx, cy, r, startAngle);
  const largeArcFlag = endAngle - startAngle <= 180 ? '0' : '1';
  return `M ${start.x} ${start.y} A ${r} ${r} 0 ${largeArcFlag} 0 ${end.x} ${end.y}`;
}

const META: Record<
  DifficultyKey,
  {
    label: string;
    trackColor: string;
    activeColor: string;
    textColor: string;
  }
> = {
  easy: {
    label: 'Easy',
    trackColor: '#164e56',
    activeColor: '#2dd4bf',
    textColor: 'text-[#2dd4bf]',
  },
  medium: {
    label: 'Medium',
    trackColor: '#59471b',
    activeColor: '#f5b301',
    textColor: 'text-[#f5b301]',
  },
  hard: {
    label: 'Hard',
    trackColor: '#5c2329',
    activeColor: '#ef4444',
    textColor: 'text-[#ef4444]',
  },
};

function computeDynamicArcs(
  easyTotal: number,
  mediumTotal: number,
  hardTotal: number
): Record<DifficultyKey, { startAngle: number; endAngle: number }> {
  const startBase = 225;
  const totalSweep = 270;
  const gap = 8;
  const usable = totalSweep - gap * 2; // 254° across 3 segments

  const counts = {
    easy: Math.max(0, easyTotal),
    medium: Math.max(0, mediumTotal),
    hard: Math.max(0, hardTotal),
  };
  const sum = counts.easy + counts.medium + counts.hard;

  let spans: Record<DifficultyKey, number>;
  if (sum <= 0) {
    spans = { easy: usable / 3, medium: usable / 3, hard: usable / 3 };
  } else {
    const minSpan = 14;
    const raw = {
      easy: Math.max(minSpan, (counts.easy / sum) * usable),
      medium: Math.max(minSpan, (counts.medium / sum) * usable),
      hard: Math.max(minSpan, (counts.hard / sum) * usable),
    };
    const rawSum = raw.easy + raw.medium + raw.hard;
    spans = {
      easy: (raw.easy / rawSum) * usable,
      medium: (raw.medium / rawSum) * usable,
      hard: (raw.hard / rawSum) * usable,
    };
  }

  const easyStart = startBase;
  const easyEnd = easyStart + spans.easy;
  const medStart = easyEnd + gap;
  const medEnd = medStart + spans.medium;
  const hardStart = medEnd + gap;
  const hardEnd = hardStart + spans.hard;

  return {
    easy: { startAngle: easyStart, endAngle: easyEnd },
    medium: { startAngle: medStart, endAngle: medEnd },
    hard: { startAngle: hardStart, endAngle: hardEnd },
  };
}

/**
 * Interactive LeetCode-style segmented open-arc gauge (LC + GFG combined):
 * - Arc fill is strictly proportional to solved / catalogTotal (zero inflation).
 * - Hovering an arc segment smoothly zooms that segment while keeping the rest intact.
 * - Hovering an Easy / Med. / Hard box isolates ONLY that difficulty in the circle.
 */
export function SolvedGauge({
  easy,
  easyTotal = 1,
  medium,
  mediumTotal = 1,
  hard,
  hardTotal = 1,
  totalSolved,
  grandTotal,
  footerLabel,
  easyTooltip,
  mediumTooltip,
  hardTooltip,
  compact = false,
  surface = 'card',
}: SolvedGaugeProps) {
  const [hoveredArc, setHoveredArc] = useState<DifficultyKey | null>(null);
  const [hoveredBox, setHoveredBox] = useState<DifficultyKey | null>(null);

  const activeDiff = hoveredBox ?? hoveredArc;
  const isolateMode = hoveredBox !== null;

  const size = compact ? 106 : 124;
  const cx = size / 2;
  const cy = size / 2;
  const baseRadius = compact ? 43 : 51;
  const baseStroke = compact ? 4.2 : 4.8;
  const pillBg = surface === 'hero' ? 'bg-[#1c1c1c]' : 'bg-[#161616]';

  const stats: Record<DifficultyKey, { solved: number; total: number; tooltip?: string }> = {
    easy: { solved: easy, total: Math.max(1, easyTotal), tooltip: easyTooltip },
    medium: { solved: medium, total: Math.max(1, mediumTotal), tooltip: mediumTooltip },
    hard: { solved: hard, total: Math.max(1, hardTotal), tooltip: hardTooltip },
  };

  const arcs = computeDynamicArcs(easyTotal, mediumTotal, hardTotal);

  // True solved/catalog ratio (with a tiny 1.5° minimum dot only when solved > 0, like LeetCode)
  const getFillEndAngle = (key: DifficultyKey): number | null => {
    const { solved, total } = stats[key];
    if (solved <= 0) return null;
    const { startAngle, endAngle } = arcs[key];
    const span = endAngle - startAngle;
    const frac = Math.min(1, solved / total);
    const activeSpan = Math.max(1.2, span * frac);
    return startAngle + activeSpan;
  };

  const centerSolved = activeDiff ? stats[activeDiff].solved : totalSolved;
  const centerTotal = activeDiff ? stats[activeDiff].total : grandTotal;
  const centerPct =
    activeDiff && stats[activeDiff].total > 0
      ? ((stats[activeDiff].solved / stats[activeDiff].total) * 100).toFixed(1)
      : null;

  return (
    <div className={`flex items-center gap-3.5 ${compact ? 'sm:gap-3' : 'sm:gap-4'}`}>
      {/* Segmented open arc gauge */}
      <div className="relative flex shrink-0 flex-col items-center justify-center">
        <svg
          width={size}
          height={size}
          viewBox={`0 0 ${size} ${size}`}
          className="overflow-visible"
          role="img"
          aria-label={`${totalSolved} solved across LeetCode and GeeksforGeeks`}
        >
          {(['easy', 'medium', 'hard'] as DifficultyKey[]).map((key) => {
            const meta = META[key];
            const arc = arcs[key];
            const isHighlighted = activeDiff === key;
            const isHidden = isolateMode && hoveredBox !== key;
            const fillEnd = getFillEndAngle(key);

            // Zoom only the hovered arc segment cleanly around the same center
            const r = isHighlighted ? baseRadius + 1.5 : baseRadius;
            const strokeW = isHighlighted ? baseStroke + 2.8 : baseStroke;

            return (
              <g
                key={key}
                className="cursor-pointer transition-opacity duration-200"
                style={{ opacity: isHidden ? 0.08 : 1 }}
                onMouseEnter={() => setHoveredArc(key)}
                onMouseLeave={() => setHoveredArc(null)}
              >
                {/* Invisible wider hit target for effortless hovering */}
                <path
                  d={describeArc(cx, cy, baseRadius, arc.startAngle, arc.endAngle)}
                  fill="none"
                  stroke="transparent"
                  strokeWidth={14}
                  strokeLinecap="round"
                />

                {/* Dim base track */}
                <path
                  d={describeArc(cx, cy, r, arc.startAngle, arc.endAngle)}
                  fill="none"
                  stroke={meta.trackColor}
                  strokeWidth={strokeW}
                  strokeLinecap="round"
                  className="transition-all duration-200 ease-out"
                />

                {/* True proportional active progress */}
                {fillEnd !== null && (
                  <path
                    d={describeArc(cx, cy, r, arc.startAngle, fillEnd)}
                    fill="none"
                    stroke={meta.activeColor}
                    strokeWidth={strokeW}
                    strokeLinecap="round"
                    className="transition-all duration-200 ease-out"
                  />
                )}
              </g>
            );
          })}
        </svg>

        {/* Center readout — updates cleanly on arc or box hover without touching the ring */}
        <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center px-3 pt-1 text-center">
          <div className="flex items-baseline justify-center font-mono-num leading-none">
            <span
              className={`font-bold text-white transition-all duration-150 ${
                activeDiff
                  ? compact
                    ? 'text-[1.05rem]'
                    : 'text-[1.25rem]'
                  : compact
                    ? 'text-[1.35rem]'
                    : 'text-[1.65rem]'
              }`}
            >
              {centerSolved}
            </span>
            {centerTotal ? (
              <span
                className={`font-medium text-zinc-400 ${
                  activeDiff
                    ? compact
                      ? 'text-[8.5px]'
                      : 'text-[9.5px]'
                    : compact
                      ? 'text-[9.5px]'
                      : 'text-[10.5px]'
                }`}
              >
                /{centerTotal}
              </span>
            ) : null}
          </div>
          <span
            className={`mt-1 inline-flex items-center gap-0.5 whitespace-nowrap font-medium ${
              activeDiff ? META[activeDiff].textColor : 'text-zinc-200'
            } ${
              activeDiff
                ? compact
                  ? 'text-[8.5px]'
                  : 'text-[9.5px]'
                : compact
                  ? 'text-[9.5px]'
                  : 'text-[10.5px]'
            }`}
          >
            {activeDiff ? (
              <>
                {activeDiff === 'medium' ? 'Med.' : META[activeDiff].label}
                {centerPct ? ` • ${centerPct}%` : ''}
              </>
            ) : (
              <>
                <Check
                  className={compact ? 'h-2.5 w-2.5 text-[#22c55e]' : 'h-3 w-3 text-[#22c55e]'}
                  strokeWidth={2.8}
                  aria-hidden="true"
                />{' '}
                Solved
              </>
            )}
          </span>
        </div>

        {/* Subtle bottom caption */}
        {footerLabel && (
          <span
            className={`absolute -bottom-0.5 font-mono-num text-zinc-400 ${
              compact ? 'text-[9px]' : 'text-[10px]'
            }`}
          >
            {footerLabel}
          </span>
        )}
      </div>

      {/* Stacked Easy / Med. / Hard boxes — hovering isolates that difficulty in the circle */}
      <div className="flex flex-1 flex-col gap-1.5">
        {(['easy', 'medium', 'hard'] as DifficultyKey[]).map((key) => {
          const meta = META[key];
          const item = stats[key];
          const isHovered = activeDiff === key;
          const displayLabel = key === 'medium' ? 'Med.' : meta.label;
          return (
            <div
              key={key}
              onMouseEnter={() => setHoveredBox(key)}
              onMouseLeave={() => setHoveredBox(null)}
              className={`cursor-pointer rounded-lg border border-white/6 px-3 ${
                compact ? 'py-1' : 'py-1.5'
              } text-center transition-transform duration-200 ${pillBg} ${
                isHovered ? 'scale-[1.03]' : ''
              }`}
            >
              <p className={`${compact ? 'text-[9px]' : 'text-[10px]'} font-semibold ${meta.textColor}`}>
                {displayLabel}
              </p>
              <p className={`font-mono-num font-bold text-white ${compact ? 'text-[11px]' : 'text-xs'}`}>
                {item.solved}
                <span className="font-normal text-zinc-500">/{item.total}</span>
              </p>
            </div>
          );
        })}
      </div>
    </div>
  );
}

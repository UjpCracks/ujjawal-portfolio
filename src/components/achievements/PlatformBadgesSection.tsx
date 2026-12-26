import { CardHeader, DemoDataPill, SectionCard } from '../ui/Primitives';
import type { PlatformBadge } from '../../core/types';

export function PlatformBadgesSection({ badges }: { badges: PlatformBadge[] }) {
  return (
    <SectionCard>
      <CardHeader
        title="Awards & Platform Badges"
        subtitle="Coding-platform badges (kept separate from professional Credly certifications)"
        action={<DemoDataPill text="DEMO BADGES" />}
      />

      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
        {badges.map((badge) => (
          <div
            key={badge.id}
            className="flex flex-col items-center rounded-xl border border-white/8 bg-[#161616] p-4 text-center transition-colors hover:border-white/20"
          >
            {/* Monochromatic hexagon badge frame matching Ref 3 layout without bright fills */}
            <div
              className="mb-2.5 flex h-14 w-12 items-center justify-center border border-white/15 bg-[#222222] font-mono-num text-xs font-bold text-zinc-100"
              style={{
                clipPath:
                  'polygon(50% 0%, 100% 25%, 100% 75%, 50% 100%, 0% 75%, 0% 25%)',
              }}
            >
              {badge.imageLabel}
            </div>
            <p className="text-xs font-semibold text-zinc-100">{badge.title}</p>
            <p className="mt-0.5 text-[10px] text-zinc-500 capitalize">
              {badge.platform} {badge.achievedAt ? `• ${badge.achievedAt}` : ''}
            </p>
          </div>
        ))}
      </div>
    </SectionCard>
  );
}

import { BadgeCheck, Info } from 'lucide-react';
import type { ReactNode } from 'react';
import { SimpleTooltip } from './SimpleTooltip';

export function VerifiedTick({
  verified,
  label = 'Verified profile',
}: {
  verified: boolean;
  label?: string;
}) {
  if (!verified) return null;
  return (
    <SimpleTooltip content={label}>
      <span
        aria-label={label}
        className="inline-flex items-center text-[#22c55e]"
      >
        <BadgeCheck
          className="h-4 w-4 text-[#22c55e]"
          fill="#22c55e"
          stroke="#181818"
          strokeWidth={2.2}
        />
      </span>
    </SimpleTooltip>
  );
}

export function DemoDataPill({ text = 'DEMO DATA' }: { text?: string }) {
  return (
    <span className="inline-flex items-center gap-1 rounded-full border border-white/10 bg-[#181818] px-2.5 py-0.5 text-[10px] font-medium tracking-wider text-zinc-400 uppercase">
      <span className="h-1.5 w-1.5 rounded-full bg-[#22c55e]" />
      {text}
    </span>
  );
}

export function SectionCard({
  children,
  className = '',
  id,
}: {
  children: ReactNode;
  className?: string;
  id?: string;
}) {
  return (
    <section id={id} className={`dashboard-card p-4 ${className}`}>
      {children}
    </section>
  );
}

export function CardHeader({
  title,
  subtitle,
  infoTooltip,
  action,
}: {
  title: string;
  subtitle?: string;
  infoTooltip?: string;
  action?: ReactNode;
}) {
  return (
    <div className="mb-2.5 flex items-start justify-between gap-2">
      <div>
        <div className="flex items-center gap-1.5">
          <h3 className="text-xs font-semibold tracking-tight text-zinc-100">
            {title}
          </h3>
          {infoTooltip && (
            <SimpleTooltip content={infoTooltip}>
              <span
                aria-label={infoTooltip}
                className="inline-flex text-zinc-500 transition-colors hover:text-zinc-300"
              >
                <Info className="h-3 w-3" />
              </span>
            </SimpleTooltip>
          )}
        </div>
        {subtitle && <p className="mt-0.5 text-[10px] text-zinc-500">{subtitle}</p>}
      </div>
      {action}
    </div>
  );
}

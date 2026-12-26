import { useEffect, useState, type ReactNode } from 'react';

interface SimpleTooltipProps {
  content?: string;
  children: ReactNode;
  placement?: 'top' | 'bottom';
  className?: string;
}

/**
 * Simple flat dark tooltip box matching the heatmap hover box.
 * Uses viewport-clamped fixed positioning so it never clips or shifts layout.
 */
export function SimpleTooltip({
  content,
  children,
  placement = 'top',
  className = 'inline-flex',
}: SimpleTooltipProps) {
  const [pos, setPos] = useState<{ x: number; y: number } | null>(null);

  useEffect(() => {
    if (!pos) return;
    const dismiss = () => setPos(null);
    window.addEventListener('scroll', dismiss, { capture: true, passive: true });
    window.addEventListener('touchmove', dismiss, { passive: true });
    window.addEventListener('resize', dismiss, { passive: true });
    return () => {
      window.removeEventListener('scroll', dismiss, { capture: true });
      window.removeEventListener('touchmove', dismiss);
      window.removeEventListener('resize', dismiss);
    };
  }, [pos]);

  if (!content) return <>{children}</>;

  const show = (el: HTMLElement) => {
    if (typeof window !== 'undefined' && window.innerWidth < 768) return;
    const rect = el.getBoundingClientRect();
    setPos({
      x: rect.left + rect.width / 2,
      y: placement === 'bottom' ? rect.bottom : rect.top,
    });
  };

  const vw = typeof window !== 'undefined' ? window.innerWidth : 1280;
  const maxTooltipW = Math.min(300, Math.max(160, vw - 24));
  const halfW = maxTooltipW / 2;
  const clampedX = pos
    ? Math.min(Math.max(halfW + 12, pos.x), vw - halfW - 12)
    : 0;

  const showBelow = pos ? placement === 'bottom' || pos.y < 64 : false;

  return (
    <span
      className={className}
      onMouseEnter={(e) => show(e.currentTarget)}
      onMouseLeave={() => setPos(null)}
      onFocus={(e) => show(e.currentTarget)}
      onBlur={() => setPos(null)}
    >
      {children}
      {pos && (
        <span
          role="tooltip"
          style={{
            left: clampedX,
            top: showBelow ? pos.y + 8 : pos.y - 8,
            maxWidth: maxTooltipW,
            transform: showBelow ? 'translate(-50%, 0%)' : 'translate(-50%, -100%)',
          }}
          className="pointer-events-none fixed z-[60] hidden w-max whitespace-normal rounded-md border border-white/10 bg-[#181818] px-2.5 py-1.5 text-center text-[10px] font-normal leading-snug text-zinc-200 md:block"
        >
          {content}
        </span>
      )}
    </span>
  );
}

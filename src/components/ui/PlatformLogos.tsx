import { Code2, Database, Github, Terminal } from 'lucide-react';
import type { AllPlatformId, PlatformBadge } from '../../core/types';

export function PlatformLogo({
  platform,
  className = 'h-5 w-5',
}: {
  platform: AllPlatformId;
  className?: string;
}) {
  switch (platform) {
    case 'leetcode':
      return (
        <svg
          viewBox="0 0 24 24"
          className={className}
          fill="none"
          aria-hidden="true"
        >
          <path
            d="M13.483 0a1.374 1.374 0 0 0-.961.438L7.116 6.226l-3.854 4.126a5.266 5.266 0 0 0-1.209 2.104 5.35 5.35 0 0 0-.125.513 5.527 5.527 0 0 0 .062 2.362 5.83 5.83 0 0 0 .349 1.017 5.938 5.938 0 0 0 1.271 1.818l4.277 4.193.039.038c2.248 2.165 5.852 2.133 8.063-.074l2.396-2.392c.54-.54.54-1.414.003-1.955a1.378 1.378 0 0 0-1.951-.003l-2.396 2.392a3.021 3.021 0 0 1-4.205.038l-.02-.019-4.276-4.193c-.652-.64-.972-1.469-.948-2.263a2.68 2.68 0 0 1 .066-.523 2.545 2.545 0 0 1 .619-1.164L9.13 8.114c1.058-1.134 3.204-1.27 4.43-.278l3.501 2.831c.593.48 1.461.387 1.94-.207a1.384 1.384 0 0 0-.207-1.943l-3.5-2.831c-.8-.647-1.766-1.045-2.774-1.202l2.015-2.158A1.384 1.384 0 0 0 13.483 0z"
            fill="#FFA116"
          />
          <path
            d="M10.619 12.163a1.374 1.374 0 0 0-1.374 1.374 1.374 1.374 0 0 0 1.374 1.374h9.726a1.374 1.374 0 0 0 1.374-1.374 1.374 1.374 0 0 0-1.374-1.374h-9.726z"
            fill="#E5E7EB"
          />
        </svg>
      );

    case 'geeksforgeeks':
      return (
        <img
          src="/images/gfg-logo.svg"
          alt="GeeksforGeeks"
          className={`${className} object-contain`}
          draggable={false}
        />
      );

    case 'hackerrank':
      return (
        <svg
          viewBox="0 0 24 24"
          className={className}
          fill="none"
          aria-hidden="true"
        >
          <path
            d="M12 1.2 21.4 6.6v10.8L12 22.8 2.6 17.4V6.6L12 1.2z"
            fill="#2EC866"
          />
          <path
            d="M8.4 7.6v8.8M15.6 7.6v8.8M8.4 12h7.2"
            stroke="#101010"
            strokeWidth="2.1"
            strokeLinecap="round"
          />
        </svg>
      );

    case 'codechef':
      return (
        <img
          src="/images/codechef-logo.svg"
          alt="CodeChef"
          className={`${className} object-contain`}
          draggable={false}
        />
      );

    case 'codeforces':
      return (
        <svg
          viewBox="0 0 24 24"
          className={className}
          fill="none"
          aria-hidden="true"
        >
          <rect x="2.5" y="9" width="5" height="11" rx="1.2" fill="#FACC15" />
          <rect x="9.5" y="4" width="5" height="16" rx="1.2" fill="#3B82F6" />
          <rect x="16.5" y="11" width="5" height="9" rx="1.2" fill="#EF4444" />
        </svg>
      );

    case 'github':
      return <Github className={className} aria-hidden="true" />;

    case 'kaggle':
      return (
        <svg
          viewBox="0 0 24 24"
          className={className}
          fill="none"
          aria-hidden="true"
        >
          <path
            d="M18.825 23.859c-.022.092-.117.141-.281.141h-3.139c-.187 0-.351-.082-.492-.248l-5.178-6.589-1.448 1.374v5.111c0 .235-.117.352-.351.352H5.505a.332.332 0 0 1-.246-.105.332.332 0 0 1-.105-.247V.352c0-.235.117-.352.351-.352h2.431c.234 0 .351.117.351.352v14.376l6.178-6.284c.164-.164.328-.246.492-.246h3.244c.141 0 .234.059.281.176.047.141.023.258-.07.352l-6.495 6.319 6.812 8.468c.094.117.117.246.07.352z"
            fill="#20BEFF"
          />
        </svg>
      );

    default:
      return <Code2 className={className} aria-hidden="true" />;
  }
}

export function BrandMark({ className = 'h-5 w-5' }: { className?: string }) {
  return <Terminal className={`${className} text-[#22c55e]`} aria-hidden="true" />;
}

/**
 * Clean vector icon for coding-platform badges (no text abbreviations like LC/GG/PY).
 * Ready to be swapped for real live badge image URLs when connected.
 */
export function BadgeGlyph({
  badge,
  className = 'h-5 w-5',
}: {
  badge: Pick<PlatformBadge, 'id' | 'imageLabel' | 'platform' | 'title'>;
  className?: string;
}) {
  const key = `${badge.id} ${badge.imageLabel} ${badge.title}`.toLowerCase();

  if (key.includes('sql')) {
    return <Database className={className} strokeWidth={1.7} aria-hidden="true" />;
  }

  if (key.includes('python') || key.includes(' py')) {
    return (
      <svg viewBox="0 0 24 24" className={className} fill="currentColor" aria-hidden="true">
        <path d="M11.9 2c-3.9 0-3.7 1.7-3.7 1.7v1.8h3.8v.6H6.7S4 5.8 4 9.7s2.3 3.8 2.3 3.8h1.4v-1.8s-.1-2.3 2.3-2.3h3.9s2.2 0 2.2-2.1V3.9S16.4 2 11.9 2zm-2.1 1.1a.65.65 0 1 1 0 1.3.65.65 0 0 1 0-1.3z" />
        <path d="M12.1 22c3.9 0 3.7-1.7 3.7-1.7v-1.8H12v-.6h5.3S20 18.2 20 14.3s-2.3-3.8-2.3-3.8h-1.4v1.8s.1 2.3-2.3 2.3h-3.9s-2.2 0-2.2 2.1v3.4S7.6 22 12.1 22zm2.1-1.1a.65.65 0 1 1 0-1.3.65.65 0 0 1 0 1.3z" opacity="0.82" />
      </svg>
    );
  }

  if (key.includes('c++') || key.includes('cpp')) {
    return <Code2 className={className} strokeWidth={1.8} aria-hidden="true" />;
  }

  return <PlatformLogo platform={badge.platform} className={className} />;
}

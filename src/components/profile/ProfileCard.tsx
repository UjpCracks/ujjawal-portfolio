import { useState } from 'react';
import {
  ChevronDown,
  ChevronUp,
  ExternalLink,
  FileText,
  Github,
  GraduationCap,
  Linkedin,
  MapPin,
  RefreshCw,
} from 'lucide-react';
import { getSafeHref } from '../../core/utils/security';
import { GmailActionLink } from '../ui/GmailActionLink';
import { PlatformLogo } from '../ui/PlatformLogos';
import { VerifiedTick } from '../ui/Primitives';
import { SimpleTooltip } from '../ui/SimpleTooltip';
import type { ContactInfo, PlatformProfile, UserProfile } from '../../core/types';

function XMark({ className = 'h-3 w-3' }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden="true">
      <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
    </svg>
  );
}

interface ProfileCardProps {
  profile: UserProfile;
  contact: ContactInfo;
  platforms: PlatformProfile[];
  isSyncing?: boolean;
  onRefreshSync?: () => void;
}

export function ProfileCard({
  profile,
  contact,
  platforms,
  isSyncing = false,
  onRefreshSync,
}: ProfileCardProps) {
  const [psOpen, setPsOpen] = useState(() =>
    typeof window !== 'undefined' ? window.innerWidth >= 768 : true
  );
  const [devOpen, setDevOpen] = useState(() =>
    typeof window !== 'undefined' ? window.innerWidth >= 768 : true
  );
  const problemSolving = platforms.filter((p) => p.category === 'problem-solving');
  const development = platforms.filter((p) => p.category === 'development');

  return (
    <aside className="dashboard-card flex h-full flex-col gap-4 p-4">
      {/* Top status row */}
      <div className="flex items-center justify-between text-[10px] text-zinc-400">
        {/* Desktop: small Ujjawal. logo */}
        <span className="hidden items-baseline text-[13px] font-bold tracking-tight text-white md:inline-flex">
          <span>Ujjawal</span>
          <span
            aria-hidden="true"
            className="ml-0.5 inline-block h-1.5 w-1.5 rounded-full bg-[#22c55e]"
          />
        </span>

        {/* Phone: plain Public Profile text (no green dot) */}
        <span className="text-[10px] text-zinc-400 md:hidden">Public Profile</span>

        {onRefreshSync && (
          <SimpleTooltip content="Refresh live data" className="inline-flex md:hidden">
            <button
              type="button"
              onClick={onRefreshSync}
              disabled={isSyncing}
              aria-label="Refresh public profile data"
              className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-white/10 bg-[#181818] text-zinc-400 transition-colors hover:border-white/25 hover:text-white disabled:opacity-50"
            >
              <RefreshCw className={`h-3.5 w-3.5 ${isSyncing ? 'animate-spin' : ''}`} />
            </button>
          </SimpleTooltip>
        )}
      </div>

      {/* Compact circular portrait */}
      <div className="flex flex-col items-center text-center">
        <div className="mb-2.5 h-22 w-22 overflow-hidden rounded-full bg-[#d4d4d8]/90">
          <img
            src={profile.portraitSrc}
            alt={profile.fullName}
            className="h-full w-full origin-top scale-[1.22] object-cover object-[50%_14%] grayscale contrast-[1.06]"
            draggable={false}
          />
        </div>

        <h3 className="text-base font-bold tracking-tight text-white">
          {profile.fullName}
        </h3>
        <div className="mt-0.5 inline-flex items-center gap-1">
          <span className="font-mono-num text-[11px] font-medium text-[#3b82f6]">
            {profile.handle}
          </span>
          <VerifiedTick verified={profile.verified} />
        </div>

        {/* Social icons */}
        <div className="mt-3 flex items-center justify-center gap-3 text-zinc-400">
          <GmailActionLink
            email={contact.email}
            iconClassName="h-3.5 w-3.5"
            className="inline-flex items-center text-zinc-400 transition-colors hover:text-white"
          />
          <SimpleTooltip content="Message on LinkedIn">
            <a href={getSafeHref(contact.linkedinUrl)} target="_blank" rel="noopener noreferrer" aria-label="LinkedIn" className="hover:text-white">
              <Linkedin className="h-3.5 w-3.5" />
            </a>
          </SimpleTooltip>
          {contact.xUrl && (
            <SimpleTooltip content="Message on X (@UjjawalPat68300)">
              <a href={getSafeHref(contact.xUrl)} target="_blank" rel="noopener noreferrer" aria-label="X" className="hover:text-white">
                <XMark className="h-3 w-3" />
              </a>
            </SimpleTooltip>
          )}
          <SimpleTooltip content="GitHub">
            <a href={getSafeHref(contact.githubUrl)} target="_blank" rel="noopener noreferrer" aria-label="GitHub" className="hover:text-white">
              <Github className="h-3.5 w-3.5" />
            </a>
          </SimpleTooltip>
          <SimpleTooltip content="Resume">
            <a
              href={getSafeHref('https://drive.google.com/file/d/1ap6kQhug8IfD57ZGls3R6TZpB_btqxMF/view?usp=sharing')}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="Open Resume"
              className="hover:text-white"
            >
              <FileText className="h-3.5 w-3.5" />
            </a>
          </SimpleTooltip>
        </div>
      </div>

      {/* Location & Education */}
      <div className="space-y-1.5 border-y border-white/8 py-2.5 text-[11px] text-zinc-300">
        {profile.location && (
          <div className="flex items-center gap-2">
            <MapPin className="h-3 w-3 shrink-0 text-zinc-500" />
            <span>{profile.location}</span>
          </div>
        )}
        {profile.education && (
          <div className="flex items-start gap-2">
            <GraduationCap className="mt-0.5 h-3 w-3 shrink-0 text-zinc-500" />
            <a
              href={getSafeHref('https://ggits.org/')}
              target="_blank"
              rel="noopener noreferrer"
              className="leading-snug text-zinc-300 transition-colors hover:text-[#3b82f6] hover:underline"
            >
              {profile.education}
            </a>
          </div>
        )}
      </div>

      {/* About */}
      <div>
        <h4 className="mb-1 text-[11px] font-semibold text-zinc-200">About</h4>
        <p className="text-[11px] leading-relaxed text-zinc-400">{profile.about}</p>
      </div>

      {/* Problem Solving Stats — collapsible */}
      <div className="space-y-1">
        <button
          type="button"
          onClick={() => setPsOpen((prev) => !prev)}
          aria-expanded={psOpen}
          className="flex w-full cursor-pointer items-center justify-between rounded-md bg-[#252525] px-2.5 py-1.5 text-[11px] font-semibold text-zinc-100 transition-colors hover:bg-[#2c2c2c]"
        >
          <span>Problem Solving Stats</span>
          {psOpen ? (
            <ChevronUp className="h-3 w-3 text-zinc-400" />
          ) : (
            <ChevronDown className="h-3 w-3 text-zinc-400" />
          )}
        </button>
        <div className={`${psOpen ? 'block' : 'hidden'} ml-3 divide-y divide-white/6 pl-1 pr-1`}>
          {problemSolving.map((p) => (
            <div key={p.id} className="flex items-center justify-between gap-2 py-2 text-[11px]">
              <div className="flex min-w-0 items-center gap-2.5">
                <PlatformLogo platform={p.id} className="h-5 w-5 shrink-0" />
                <span className="truncate font-medium text-zinc-200">{p.name}</span>
              </div>
              <div className="flex shrink-0 items-center gap-1.5">
                <VerifiedTick verified={p.verified} label={`${p.name} verified`} />
                <a
                  href={getSafeHref(p.profileUrl)}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={`Open ${p.name} profile`}
                  className="text-zinc-500 hover:text-white"
                >
                  <ExternalLink className="h-3 w-3" />
                </a>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Development Stats — collapsible */}
      <div className="space-y-1">
        <button
          type="button"
          onClick={() => setDevOpen((prev) => !prev)}
          aria-expanded={devOpen}
          className="flex w-full cursor-pointer items-center justify-between rounded-md bg-[#252525] px-2.5 py-1.5 text-[11px] font-semibold text-zinc-100 transition-colors hover:bg-[#2c2c2c]"
        >
          <span>Development Stats</span>
          {devOpen ? (
            <ChevronUp className="h-3 w-3 text-zinc-400" />
          ) : (
            <ChevronDown className="h-3 w-3 text-zinc-400" />
          )}
        </button>
        <div className={`${devOpen ? 'block' : 'hidden'} ml-3 divide-y divide-white/6 pl-1 pr-1`}>
          {development.map((p) => (
            <div key={p.id} className="flex items-center justify-between gap-2 py-2 text-[11px]">
              <div className="flex min-w-0 items-center gap-2.5">
                <PlatformLogo platform={p.id} className="h-5 w-5 shrink-0 text-zinc-200" />
                <span className="truncate font-medium text-zinc-200">{p.name}</span>
              </div>
              <div className="flex shrink-0 items-center gap-1.5">
                <VerifiedTick verified={p.verified} label={`${p.name} verified`} />
                <a
                  href={getSafeHref(p.profileUrl)}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={`Open ${p.name} profile`}
                  className="text-zinc-500 hover:text-white"
                >
                  <ExternalLink className="h-3 w-3" />
                </a>
              </div>
            </div>
          ))}
        </div>
      </div>
    </aside>
  );
}

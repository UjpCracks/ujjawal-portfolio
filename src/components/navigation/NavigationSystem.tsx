import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  Award,
  BadgeCheck,
  BarChart3,
  ChevronRight,
  FileText,
  Flame,
  FolderGit2,
  Github,
  HelpCircle,
  LayoutDashboard,
  Linkedin,
  Mail,
  Menu,
  Trophy,
  X,
} from 'lucide-react';
import { getSafeHref } from '../../core/utils/security';
import { GmailActionLink } from '../ui/GmailActionLink';
import { BrandMark } from '../ui/PlatformLogos';
import { StreakHistoryPopover } from '../streak-history/StreakHistoryPopover';
import type { ContactInfo, StreakEngineResult } from '../../core/types';

function XMark({ className = 'h-4 w-4' }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden="true">
      <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
    </svg>
  );
}

export type SidebarSectionId =
  | 'portfolio'
  | 'resume'
  | 'certifications'
  | 'credly'
  | 'projects'
  | 'topics'
  | 'achievements'
  | 'contact'
  | 'help';

export const TOP_NAV_ITEMS: Array<{
  id: string;
  label: string;
  target: SidebarSectionId;
  scrollTo?: string;
}> = [
  { id: 'home', label: 'Home', target: 'portfolio', scrollTo: '#hero' },
  { id: 'about', label: 'About', target: 'portfolio', scrollTo: '#portfolio' },
  { id: 'projects', label: 'Projects', target: 'projects' },
  { id: 'platforms', label: 'Coding Platforms', target: 'portfolio', scrollTo: '#portfolio' },
  { id: 'contact', label: 'Contact', target: 'contact', scrollTo: '#contact' },
];

export const SIDEBAR_ITEMS: Array<{
  id: SidebarSectionId;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
}> = [
  { id: 'portfolio', label: 'Portfolio', icon: LayoutDashboard },
  { id: 'topics', label: 'Statistics', icon: BarChart3 },
  { id: 'resume', label: 'Resume', icon: FileText },
  { id: 'certifications', label: 'Certifications', icon: Award },
  { id: 'credly', label: 'Credly', icon: BadgeCheck },
  { id: 'projects', label: 'Projects', icon: FolderGit2 },
  { id: 'achievements', label: 'Achievements', icon: Trophy },
  { id: 'contact', label: 'Contact', icon: Mail },
  { id: 'help', label: 'Help', icon: HelpCircle },
];

interface TopNavBarProps {
  /** True when Hero is in view on the Portfolio page; false triggers diffuse fade-out */
  visible: boolean;
  activeTopId: string;
  streakCount: number;
  streak: StreakEngineResult;
  leetcodeSolved?: number;
  mobileStreakOpen: boolean;
  onToggleMobileStreak: () => void;
  onCloseMobileStreak: () => void;
  onActiveTopChange: (id: string) => void;
  onOpenStreak: () => void;
  onSelect: (target: SidebarSectionId, scrollTo?: string) => void;
  onOpenMobileMenu: () => void;
}

export function TopNavBar({
  visible,
  activeTopId,
  streakCount,
  streak,
  leetcodeSolved,
  mobileStreakOpen,
  onToggleMobileStreak,
  onCloseMobileStreak,
  onActiveTopChange,
  onOpenStreak,
  onSelect,
  onOpenMobileMenu,
}: TopNavBarProps) {
  const mobileStreakTriggerRef = useRef<HTMLButtonElement | null>(null);

  return (
    <header
      className={`fixed inset-x-0 top-0 z-40 border-b border-white/10 bg-[#101010]/55 shadow-[0_8px_24px_rgba(0,0,0,0.28)] backdrop-blur-xl backdrop-saturate-150 transition-[transform,opacity] duration-500 ease-out will-change-transform md:absolute md:border-b-0 md:bg-transparent md:shadow-none md:backdrop-blur-none md:backdrop-saturate-100 ${
        visible
          ? 'translate-y-0 opacity-100 pointer-events-auto'
          : 'translate-y-0 opacity-100 pointer-events-auto md:-translate-y-full md:opacity-0 md:pointer-events-none'
      }`}
    >
      <div className="mx-auto flex h-14 max-w-[1440px] items-center justify-between px-5 sm:px-8 md:mt-4 md:h-12 lg:px-12">
        <motion.button
          type="button"
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.95 }}
          onClick={() => {
            onActiveTopChange('home');
            onSelect('portfolio', '#hero');
          }}
          className="inline-flex items-baseline text-[17px] font-bold tracking-tight text-white"
        >
          <span>Ujjawal</span>
          <span
            aria-hidden="true"
            className="ml-0.5 inline-block h-1.5 w-1.5 rounded-full bg-[#22c55e]"
          />
        </motion.button>

        <nav
          aria-label="Primary navigation"
          className="hidden items-center gap-6 rounded-2xl border border-white/[0.08] bg-white/[0.025] px-7 py-2 shadow-[0_8px_32px_rgba(0,0,0,0.28),inset_0_1px_0_rgba(255,255,255,0.08)] backdrop-blur-md backdrop-saturate-150 md:flex lg:gap-7"
        >
          {TOP_NAV_ITEMS.map((item) => {
            const isActive = activeTopId === item.id;
            return (
              <motion.button
                key={item.id}
                type="button"
                whileHover={{ y: -1 }}
                whileTap={{ scale: 0.94 }}
                onClick={() => {
                  onActiveTopChange(item.id);
                  onSelect(item.target, item.scrollTo);
                }}
                className={`relative py-1 text-sm transition-colors duration-200 ${
                  isActive
                    ? 'font-medium text-[#22c55e]'
                    : 'text-zinc-300 hover:text-white'
                }`}
              >
                {item.label}
                {isActive && (
                  <span
                    className={`absolute inset-x-0 -bottom-0.5 h-[2px] rounded-full bg-[#22c55e] transition-opacity duration-200 ${
                      visible ? 'opacity-100' : 'opacity-0'
                    }`}
                  />
                )}
              </motion.button>
            );
          })}
        </nav>

        <div className="relative flex items-center gap-2 md:hidden">
          <motion.button
            ref={mobileStreakTriggerRef}
            type="button"
            whileTap={{ scale: 0.93 }}
            onClick={onToggleMobileStreak}
            aria-expanded={mobileStreakOpen}
            aria-haspopup="dialog"
            aria-label={`Current streak ${streakCount} days. Click to view streak history.`}
            title="View streak history"
            className="inline-flex h-9 items-center gap-1.5 px-1.5 font-mono-num text-sm font-medium text-zinc-200 transition-colors hover:text-white"
          >
            <Flame
              className="h-4 w-4 text-zinc-300"
              strokeWidth={1.65}
              fill="none"
              aria-hidden="true"
            />
            <span>{streakCount}</span>
          </motion.button>

          <StreakHistoryPopover
            open={mobileStreakOpen}
            onClose={onCloseMobileStreak}
            streak={streak}
            leetcodeSolved={leetcodeSolved}
            anchorRef={mobileStreakTriggerRef}
          />

          <motion.button
            type="button"
            whileTap={{ scale: 0.92 }}
            onClick={onOpenMobileMenu}
            aria-label="Open navigation menu"
            className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-white/10 bg-[#181818]/90 text-zinc-200 hover:border-white/20 hover:text-white"
          >
            <Menu className="h-4 w-4" />
          </motion.button>
        </div>

        <div className="hidden w-[72px] justify-end md:flex">
          <motion.button
            type="button"
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.93 }}
            onClick={onOpenStreak}
            aria-label={`Current streak ${streakCount} days. Click to view streak history.`}
            title="View streak history"
            className="inline-flex items-center gap-1.5 px-1.5 py-1 font-mono-num text-sm font-medium text-zinc-200 transition-colors hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#22c55e]"
          >
            <Flame
              className="h-4 w-4 text-zinc-300"
              strokeWidth={1.65}
              fill="none"
              aria-hidden="true"
            />
            <span>{streakCount}</span>
          </motion.button>
        </div>
      </div>
    </header>
  );
}

interface CollapsibleSidebarProps {
  /** Diffuses in ONLY after scrolling past the hero (or when viewing a sidebar page) */
  visible: boolean;
  expanded: boolean;
  onToggleExpand: () => void;
  activeSection: SidebarSectionId;
  onLogoClick: () => void;
  onSelect: (section: SidebarSectionId) => void;
}

/**
 * Reference 4 floating dark rounded vertical icon dock.
 * Diffuses smoothly in once past the Hero section.
 */
export function CollapsibleSidebar({
  visible,
  expanded,
  onToggleExpand,
  activeSection,
  onLogoClick,
  onSelect,
}: CollapsibleSidebarProps) {
  const [hoveredId, setHoveredId] = useState<SidebarSectionId | null>(null);

  return (
    <motion.aside
      aria-label="Dashboard sidebar navigation"
      aria-hidden={!visible}
      initial={false}
      animate={{
        x: visible ? 0 : -72,
        y: '-50%',
        opacity: visible ? 1 : 0,
      }}
      transition={{
        duration: 0.65,
        ease: [0.22, 1, 0.36, 1],
      }}
      style={{ pointerEvents: visible ? 'auto' : 'none' }}
      className="fixed left-4 top-1/2 z-40 hidden md:flex"
    >
      <motion.div
        initial={false}
        animate={{ width: expanded ? 192 : 54 }}
        transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
        className="relative flex flex-col gap-1.5 rounded-2xl border border-white/10 bg-[#181818]/95 p-2 shadow-2xl shadow-black/60"
      >
        <button
          type="button"
          onClick={onLogoClick}
          title="Back to Home"
          aria-label="Back to Home"
          className={`mb-1 flex h-9 items-center rounded-xl text-zinc-200 transition-colors hover:bg-white/5 ${
            expanded ? 'gap-2.5 px-2.5' : 'justify-center'
          }`}
        >
          <BrandMark className="h-4 w-4 shrink-0" />
          {expanded && (
            <span className="truncate text-xs font-semibold tracking-wide text-white">
              Ujjawal
            </span>
          )}
        </button>

        <div className="mx-1.5 h-px bg-white/8" />

        <nav className="flex flex-col gap-1 py-1">
          {SIDEBAR_ITEMS.map((item) => {
            const Icon = item.icon;
            const isActive = activeSection === item.id;
            return (
              <div
                key={item.id}
                className="relative"
                onMouseEnter={() => setHoveredId(item.id)}
                onMouseLeave={() => setHoveredId(null)}
              >
                <motion.button
                  type="button"
                  whileHover={expanded ? { x: 2 } : { scale: 1.07 }}
                  whileTap={{ scale: 0.92 }}
                  transition={{ type: 'spring', stiffness: 450, damping: 28 }}
                  onClick={() => onSelect(item.id)}
                  onFocus={() => setHoveredId(item.id)}
                  onBlur={() => setHoveredId(null)}
                  aria-current={isActive ? 'page' : undefined}
                  aria-label={item.label}
                  className={`relative flex h-9 w-full items-center rounded-xl text-xs font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#22c55e] ${
                    expanded ? 'gap-2.5 px-2.5' : 'justify-center'
                  } ${
                    isActive
                      ? 'text-white'
                      : 'text-zinc-400 hover:bg-white/5 hover:text-zinc-100'
                  }`}
                >
                  {isActive && (
                    <motion.span
                      layoutId="sidebar-active-pill"
                      transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                      className="absolute inset-0 rounded-xl bg-white/10 ring-1 ring-white/10"
                    />
                  )}
                  <Icon
                    className={`relative z-10 h-4 w-4 shrink-0 transition-colors duration-200 ${
                      isActive ? 'text-[#22c55e]' : ''
                    }`}
                  />
                  {expanded && (
                    <span className="relative z-10 truncate">{item.label}</span>
                  )}
                </motion.button>

                <AnimatePresence>
                  {!expanded && hoveredId === item.id && (
                    <motion.span
                      role="tooltip"
                      initial={{ opacity: 0, x: -4 }}
                      animate={{ opacity: 1, x: 0 }}
                      exit={{ opacity: 0, x: -4 }}
                      transition={{ duration: 0.14 }}
                      className="pointer-events-none absolute left-full top-1/2 z-50 ml-3 -translate-y-1/2 whitespace-nowrap rounded-full border border-white/10 bg-[#222222] px-3 py-1 text-xs font-medium text-zinc-100 shadow-lg"
                    >
                      {item.label}
                    </motion.span>
                  )}
                </AnimatePresence>
              </div>
            );
          })}
        </nav>

        <div className="mx-1.5 h-px bg-white/8" />

        <button
          type="button"
          onClick={onToggleExpand}
          aria-expanded={expanded}
          aria-label={expanded ? 'Collapse sidebar' : 'Expand sidebar'}
          title={expanded ? 'Collapse sidebar' : 'Expand sidebar'}
          className={`flex h-9 items-center rounded-xl text-zinc-400 transition-colors hover:bg-white/5 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#22c55e] ${
            expanded ? 'justify-between px-2.5' : 'justify-center'
          }`}
        >
          {expanded && <span className="text-[11px] font-medium">Collapse</span>}
          <ChevronRight
            className={`h-4 w-4 shrink-0 transition-transform duration-200 ${
              expanded ? 'rotate-180' : ''
            }`}
          />
        </button>
      </motion.div>
    </motion.aside>
  );
}

interface MobileNavDrawerProps {
  open: boolean;
  onClose: () => void;
  activeSection: SidebarSectionId;
  onSelect: (section: SidebarSectionId) => void;
  contact: ContactInfo;
}

export function MobileNavDrawer({
  open,
  onClose,
  activeSection,
  onSelect,
  contact,
}: MobileNavDrawerProps) {
  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, onClose]);

  return (
    <AnimatePresence>
      {open && (
        <>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 z-50 bg-black/60 backdrop-blur-md md:hidden"
          />
          <motion.nav
            role="dialog"
            aria-modal="true"
            aria-label="Mobile navigation"
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ type: 'spring', stiffness: 360, damping: 34 }}
            className="fixed inset-y-0 right-0 z-50 flex w-56 flex-col border-l border-white/10 bg-[#141414] p-4 md:hidden"
          >
            <div className="mb-6 flex items-center justify-between">
              <span className="inline-flex items-baseline text-[17px] font-bold tracking-tight text-white">
                <span>Ujjawal</span>
                <span
                  aria-hidden="true"
                  className="ml-0.5 inline-block h-1.5 w-1.5 rounded-full bg-[#22c55e]"
                />
              </span>
              <button
                type="button"
                onClick={onClose}
                aria-label="Close navigation menu"
                className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-white/10 text-zinc-300 hover:text-white"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="flex flex-1 flex-col gap-1">
              {SIDEBAR_ITEMS.map((item) => {
                const Icon = item.icon;
                const isActive = activeSection === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => {
                      onSelect(item.id);
                      onClose();
                    }}
                    className={`flex items-center gap-3 rounded-xl px-3 py-2.5 text-left text-sm font-medium transition-colors ${
                      isActive
                        ? 'bg-white/10 text-white'
                        : 'text-zinc-400 hover:bg-white/5 hover:text-white'
                    }`}
                  >
                    <Icon className={`h-4 w-4 ${isActive ? 'text-[#22c55e]' : ''}`} />
                    {item.label}
                  </button>
                );
              })}
            </div>

            {/* Social links inside mobile sidebar: GitHub, LinkedIn, Mail, X */}
            <div className="mt-4 flex items-center justify-center gap-5 border-t border-white/8 pt-4">
              <a
                href={getSafeHref(contact.githubUrl)}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="GitHub"
                className="inline-flex items-center text-zinc-400 transition-colors hover:text-white"
              >
                <Github className="h-5 w-5" />
              </a>
              <a
                href={getSafeHref(contact.linkedinUrl)}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="LinkedIn"
                className="inline-flex items-center text-zinc-400 transition-colors hover:text-white"
              >
                <Linkedin className="h-5 w-5" />
              </a>
              <GmailActionLink
                email={contact.email}
                iconClassName="h-5 w-5"
                className="inline-flex items-center text-zinc-400 transition-colors hover:text-white"
              />
              {contact.xUrl && (
                <a
                  href={getSafeHref(contact.xUrl)}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="X"
                  className="inline-flex items-center text-zinc-400 transition-colors hover:text-white"
                >
                  <XMark className="h-[18px] w-[18px]" />
                </a>
              )}
            </div>
          </motion.nav>
        </>
      )}
    </AnimatePresence>
  );
}

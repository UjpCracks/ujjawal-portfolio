import { Github, HelpCircle, Linkedin } from 'lucide-react';
import { getSafeHref } from '../../core/utils/security';
import { GmailActionLink } from '../ui/GmailActionLink';
import { SectionCard } from '../ui/Primitives';
import { SimpleTooltip } from '../ui/SimpleTooltip';
import type { ContactInfo } from '../../core/types';

function XMark({ className = 'h-4 w-4' }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden="true">
      <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
    </svg>
  );
}

export function ContactSection({ contact }: { contact: ContactInfo }) {
  return (
    <section id="contact" className="scroll-mt-20">
      <SectionCard className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h3 className="text-base font-semibold text-white">Contact</h3>
          <p className="mt-1 text-xs text-zinc-400">
            Connect via Gmail, GitHub, LinkedIn, or X.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-5">
          <GmailActionLink
            email={contact.email}
            className="contact-icon-link"
            iconClassName="h-[18px] w-[18px]"
          />
          <SimpleTooltip content="GitHub">
            <a
              href={getSafeHref(contact.githubUrl)}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="GitHub"
              className="contact-icon-link"
            >
              <Github className="h-[18px] w-[18px]" />
            </a>
          </SimpleTooltip>
          <SimpleTooltip content="Message on LinkedIn">
            <a
              href={getSafeHref(contact.linkedinUrl)}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="Message on LinkedIn"
              className="contact-icon-link"
            >
              <Linkedin className="h-[18px] w-[18px]" />
            </a>
          </SimpleTooltip>
          {contact.xUrl && (
            <SimpleTooltip content="Message on X (@UjjawalPat68300)">
              <a
                href={getSafeHref(contact.xUrl)}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Message on X"
                className="contact-icon-link"
              >
                <XMark className="h-4 w-4" />
              </a>
            </SimpleTooltip>
          )}
        </div>
      </SectionCard>
    </section>
  );
}

const HELP_ITEMS = [
  {
    q: 'Combined Questions Solved Formula',
    a: 'Overall Questions Solved strictly equals LeetCode Solved + GeeksforGeeks Solved. HackerRank, CodeChef, Codeforces, and GitHub are displayed independently and never added.',
  },
  {
    q: 'Current Streak & Timezone Rules',
    a: 'Evaluated strictly in Asia/Kolkata (IST). Multiple solves or activity on both LeetCode and GFG on the same date count as 1 active day. Missing a completed calendar day resets the streak with zero grace days.',
  },
  {
    q: 'Hidden Streak History & Maximum Streak',
    a: 'Click the minimal outline fire icon in the top-right dashboard header (or "Activity details" above the heatmap) to inspect current streak dates, previous completed streaks, and the permanently preserved all-time longest streak.',
  },
  {
    q: 'Contribution Heatmap Eligibility',
    a: 'Only LeetCode and GeeksforGeeks can turn heatmap boxes green. Activity on excluded platforms (HackerRank, CodeChef, Codeforces, GitHub) is ignored for heatmap colors.',
  },
  {
    q: 'Platform Badges vs. Credly Credentials',
    a: 'Coding-platform badges (LeetCode, GFG, HackerRank, CodeChef, Codeforces) are kept separate from professional Credly certifications.',
  },
  {
    q: 'Read-Only Portfolio & Demo Data',
    a: 'This portfolio is strictly read-only for visitors. In this UI-first phase, statistics, badges, credentials, and projects are clearly labelled DEMO DATA until verified platform adapters are connected in Phase 14.',
  },
];

export function HelpSection() {
  return (
    <section id="help" className="scroll-mt-20 space-y-4">
      <div>
        <h3 className="flex items-center gap-2 text-base font-semibold text-white">
          <HelpCircle className="h-4 w-4 text-[#22c55e]" />
          Help & Methodology
        </h3>
        <p className="text-xs text-zinc-500">
          How navigation, statistics, streaks, heatmap rules, and credentials work.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        {HELP_ITEMS.map((item) => (
          <div key={item.q} className="dashboard-card p-4">
            <h4 className="text-xs font-semibold text-zinc-100">{item.q}</h4>
            <p className="mt-1.5 text-xs leading-relaxed text-zinc-400">{item.a}</p>
          </div>
        ))}
      </div>
    </section>
  );
}

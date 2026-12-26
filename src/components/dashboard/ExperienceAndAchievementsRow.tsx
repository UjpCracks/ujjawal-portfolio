import { Award, Briefcase, ExternalLink, GraduationCap, Rocket, Trophy } from 'lucide-react';
import { getSafeHref } from '../../core/utils/security';
import { SectionCard } from '../ui/Primitives';
import { SimpleTooltip } from '../ui/SimpleTooltip';

interface ExperienceItem {
  id: string;
  role: string;
  org: string;
  period: string;
  detail: string;
  logoSrc?: string;
  logoAlt?: string;
  fallbackIcon: 'briefcase' | 'rocket' | 'cap';
  certificateUrl?: string;
}

interface AchievementItem {
  id: string;
  title: string;
  org: string;
  highlight: string;
  icon: 'trophy' | 'rocket' | 'award';
  certificateUrl?: string;
}

const INTERNSHIPS: ExperienceItem[] = [
  {
    id: 'cisco-intern',
    role: 'AI & Data Analytics Virtual Intern',
    org: 'Cisco Networking Academy Program',
    period: '2024 – 2026 • Virtual',
    detail:
      'Completed Cisco AI modules covering customer review analysis, data analytics essentials, and modern AI concepts.',
    logoSrc: '/images/orgs/cisco.svg',
    logoAlt: 'Cisco logo',
    fallbackIcon: 'briefcase',
  },
  {
    id: 'nasa-space-apps',
    role: 'Organizing Team Member',
    org: 'NASA Space Apps Challenge 2024',
    period: 'Nov 2024 – Dec 2024',
    detail:
      'Supported graphic design, media management, website development, event coordination, and session moderation.',
    logoSrc: '/images/orgs/nasa.svg',
    logoAlt: 'NASA logo',
    fallbackIcon: 'rocket',
    certificateUrl:
      'https://drive.google.com/file/d/1NaSTD9uTDqrrAl4C74pN49CYNWnwV91y/view?usp=sharing',
  },
];

const ACHIEVEMENTS: AchievementItem[] = [
  {
    id: 'nptel-genai',
    title: 'Fundamentals of Generative AI & LLMs',
    org: 'NPTEL • IISc Bangalore',
    highlight: '81% • Elite + Silver',
    icon: 'award',
    certificateUrl:
      'https://drive.google.com/file/d/1SLV3qsxbB52_059g7NBXPuJbGtNRYe_g/view?usp=sharing',
  },
  {
    id: 'neurologic-datathon',
    title: 'Neurologic Datathon 1.0',
    org: 'Competition',
    highlight: 'NLP Fake News Detection',
    icon: 'trophy',
    certificateUrl:
      'https://drive.google.com/file/d/1qLclOqica1s9WNUYR8p_7329yjGnPxf9/view?usp=sharing',
  },
];

function FallbackLogo({ type }: { type: ExperienceItem['fallbackIcon'] }) {
  if (type === 'rocket') return <Rocket className="h-4 w-4 text-zinc-300" />;
  if (type === 'cap') return <GraduationCap className="h-4 w-4 text-zinc-300" />;
  return <Briefcase className="h-4 w-4 text-zinc-300" />;
}

function AchievementIcon({ type }: { type: AchievementItem['icon'] }) {
  if (type === 'award') return <Award className="h-4 w-4 text-[#22c55e]" />;
  if (type === 'rocket') return <Rocket className="h-4 w-4 text-zinc-300" />;
  return <Trophy className="h-4 w-4 text-zinc-300" />;
}

/**
 * Full-width stacked Internships & Achievements section below the Public Profile row.
 * Populated directly from Ujjawal Patel's resume with verified certificate links.
 */
export function ExperienceAndAchievementsRow() {
  return (
    <div id="achievements" className="mt-4 flex scroll-mt-10 flex-col gap-4">
      {/* Internships & Leadership */}
      <SectionCard className="flex flex-col gap-3">
        <div className="flex items-center gap-2">
          <Briefcase className="h-4 w-4 text-[#22c55e]" />
          <h3 className="text-xs font-semibold tracking-tight text-zinc-100">
            Internships & Experience
          </h3>
        </div>

        <ul className="space-y-2 md:space-y-2.5">
          {INTERNSHIPS.map((item) => (
            <li
              key={item.id}
              className="flex items-center justify-between gap-3 rounded-lg bg-[#161616] p-2.5 md:items-start md:p-3"
            >
              <div className="flex min-w-0 items-center gap-2.5 md:items-start md:gap-3">
                <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[#1c1c1c] p-1.5 md:h-9 md:w-9">
                  {item.logoSrc ? (
                    <img
                      src={item.logoSrc}
                      alt={item.logoAlt || item.org}
                      className="h-full w-full object-contain"
                      draggable={false}
                    />
                  ) : (
                    <FallbackLogo type={item.fallbackIcon} />
                  )}
                </div>

                <div className="min-w-0 flex-1">
                  <p className="text-xs font-semibold text-zinc-100">{item.role}</p>
                  <p className="mt-0.5 text-[10px] text-zinc-400 md:text-[11px]">
                    {item.org} • <span className="text-zinc-500">{item.period}</span>
                  </p>
                  <p className="mt-1 line-clamp-2 text-[10px] leading-relaxed text-zinc-500 md:line-clamp-none">
                    {item.detail}
                  </p>
                </div>
              </div>

              {item.certificateUrl && (
                <SimpleTooltip content="View certificate">
                  <a
                    href={getSafeHref(item.certificateUrl)}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={`View ${item.org} certificate`}
                    className="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-lg text-zinc-400 transition-colors hover:bg-white/5 hover:text-white"
                  >
                    <ExternalLink className="h-3.5 w-3.5" />
                  </a>
                </SimpleTooltip>
              )}
            </li>
          ))}
        </ul>
      </SectionCard>

      {/* Achievements & Hackathons */}
      <SectionCard className="flex flex-col gap-3">
        <div className="flex items-center gap-2">
          <Trophy className="h-4 w-4 text-[#22c55e]" />
          <h3 className="text-xs font-semibold tracking-tight text-zinc-100">
            Achievements & Hackathons
          </h3>
        </div>

        <ul className="space-y-2 md:space-y-2.5">
          {ACHIEVEMENTS.map((item) => (
            <li
              key={item.id}
              className="flex items-center justify-between gap-3 rounded-lg bg-[#161616] p-2.5 md:items-start md:p-3"
            >
              <div className="flex min-w-0 items-center gap-2.5 md:items-start md:gap-3">
                <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[#1c1c1c] md:h-9 md:w-9">
                  <AchievementIcon type={item.icon} />
                </div>

                <div className="min-w-0 flex-1">
                  <p className="text-xs font-semibold text-zinc-100">{item.title}</p>
                  <p className="mt-0.5 text-[10px] text-zinc-400 md:text-[11px]">
                    {item.org}
                    <span className="text-zinc-300 md:hidden"> • {item.highlight}</span>
                  </p>
                  <p className="mt-1 hidden text-[10px] font-medium text-zinc-300 md:block">
                    {item.highlight}
                  </p>
                </div>
              </div>

              {item.certificateUrl && (
                <SimpleTooltip content="View certificate">
                  <a
                    href={getSafeHref(item.certificateUrl)}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={`View ${item.title} certificate`}
                    className="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-lg text-zinc-400 transition-colors hover:bg-white/5 hover:text-white"
                  >
                    <ExternalLink className="h-3.5 w-3.5" />
                  </a>
                </SimpleTooltip>
              )}
            </li>
          ))}
        </ul>
      </SectionCard>
    </div>
  );
}

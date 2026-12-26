import { useEffect, useState } from 'react';
import { Award, ChevronRight, ExternalLink, FolderGit2, Github, Image } from 'lucide-react';
import { getSafeHref } from '../../core/utils/security';
import { SectionCard } from '../ui/Primitives';
import type { CredlyCredential, ProjectItem } from '../../core/types';

interface FeaturedRowProps {
  certificates: CredlyCredential[];
  projects: ProjectItem[];
  featuredCertId?: string | null;
  featuredProjectId?: string | null;
  onViewAllCertificates: () => void;
  onViewAllProjects: () => void;
}

/**
 * Compact side-by-side preview row inside the main dashboard:
 * - Left: Single Featured Certificate with image preview slot
 * - Right: Single Featured GitHub Project with screenshot preview slot
 */
export function FeaturedRow({
  certificates,
  projects,
  featuredCertId,
  featuredProjectId,
  onViewAllCertificates,
  onViewAllProjects,
}: FeaturedRowProps) {
  const featuredCert =
    (featuredCertId ? certificates.find((c) => c.id === featuredCertId) : null) ??
    certificates[0] ??
    null;
  const featuredProject =
    (featuredProjectId ? projects.find((p) => p.id === featuredProjectId) : null) ??
    projects.find((p) => p.previewImageUrl) ??
    projects[0] ??
    null;
  const [projectImgFailed, setProjectImgFailed] = useState(false);

  useEffect(() => {
    setProjectImgFailed(false);
  }, [featuredProject?.previewImageUrl]);

  const featuredProjectImgUrl =
    featuredProject?.previewImageUrl && !projectImgFailed
      ? getSafeHref(featuredProject.previewImageUrl)
      : '';
  const hasFeaturedProjectImg = featuredProjectImgUrl && featuredProjectImgUrl !== '#';

  return (
    <div className="grid grid-cols-2 items-stretch gap-2.5 md:grid-cols-1 md:gap-4 lg:grid-cols-2">
      {/* Featured Certificate (single card with image) */}
      <SectionCard className="flex h-full min-w-0 flex-col justify-between gap-2 overflow-hidden !p-2.5 md:gap-3 md:!p-4">
        <div className="flex items-center justify-between gap-1 md:gap-2">
          <div className="flex min-w-0 items-center gap-1.5 md:gap-2">
            <Award className="h-3.5 w-3.5 shrink-0 text-[#22c55e] md:h-4 md:w-4" />
            <h3 className="truncate text-[10px] font-semibold tracking-tight text-zinc-100 md:text-xs">
              Featured Certificate
            </h3>
          </div>
          <button
            type="button"
            onClick={onViewAllCertificates}
            className="inline-flex shrink-0 items-center gap-0.5 text-[10px] font-medium text-zinc-400 transition-colors hover:text-white md:text-[11px]"
          >
            <span className="hidden md:inline">View all</span>
            <ChevronRight className="h-3.5 w-3.5" />
          </button>
        </div>

        {featuredCert ? (
          <div className="flex flex-1 flex-col gap-2 md:gap-3">
            {/* Real Credly certificate image (falls back to clean placeholder slot) */}
            <div className="flex h-24 w-full flex-col items-center justify-center gap-2 overflow-hidden rounded-lg border border-white/8 bg-[#151515] p-2 text-zinc-500 md:h-40 md:p-3">
              {featuredCert.imageUrl ? (
                <img
                  src={featuredCert.imageUrl}
                  alt={featuredCert.title}
                  className="h-full w-auto max-w-full object-contain"
                  loading="lazy"
                />
              ) : (
                <>
                  <Image className="h-6 w-6 stroke-[1.5] md:h-7 md:w-7" aria-hidden="true" />
                  <span className="font-mono-num text-[9px] tracking-wider uppercase md:text-[10px]">
                    Certificate Image
                  </span>
                </>
              )}
            </div>

            <div className="flex items-start justify-between gap-2 md:gap-3">
              <div className="min-w-0">
                <p className="truncate text-xs font-semibold text-zinc-100 md:text-sm">
                  {featuredCert.title}
                </p>
                <p className="mt-0.5 truncate text-[10px] text-zinc-500 md:text-[11px]">
                  {featuredCert.issuer} • {featuredCert.issueDate}
                </p>
              </div>
              <a
                href={getSafeHref(featuredCert.verificationUrl)}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={`Verify ${featuredCert.title}`}
                className="inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-lg border border-white/10 bg-[#181818] text-zinc-400 transition-colors hover:border-white/20 hover:text-white md:h-8 md:w-8"
              >
                <ExternalLink className="h-3 w-3 md:h-3.5 md:w-3.5" />
              </a>
            </div>
          </div>
        ) : (
          <p className="text-xs text-zinc-500">No featured certificate added yet.</p>
        )}
      </SectionCard>

      {/* Featured GitHub Project (single card with image) */}
      <SectionCard className="flex h-full min-w-0 flex-col justify-between gap-2 overflow-hidden !p-2.5 md:gap-3 md:!p-4">
        <div className="flex items-center justify-between gap-1 md:gap-2">
          <div className="flex min-w-0 items-center gap-1.5 md:gap-2">
            <FolderGit2 className="h-3.5 w-3.5 shrink-0 text-[#22c55e] md:h-4 md:w-4" />
            <h3 className="truncate text-[10px] font-semibold tracking-tight text-zinc-100 md:text-xs">
              Featured Project
            </h3>
          </div>
          <button
            type="button"
            onClick={onViewAllProjects}
            className="inline-flex shrink-0 items-center gap-0.5 text-[10px] font-medium text-zinc-400 transition-colors hover:text-white md:text-[11px]"
          >
            <span className="hidden md:inline">View all</span>
            <ChevronRight className="h-3.5 w-3.5" />
          </button>
        </div>

        {featuredProject ? (
          <div className="flex flex-1 flex-col gap-2 md:gap-3">
            {/* Project screenshot preview slot (uses dashboards_clips image when available) */}
            <div className="flex h-24 w-full flex-col items-center justify-center gap-2 overflow-hidden rounded-lg border border-white/8 bg-[#151515] p-1.5 text-zinc-500 md:h-40 md:p-2">
              {hasFeaturedProjectImg ? (
                <div className="flex h-full w-full items-center justify-center overflow-hidden rounded-md bg-[#101010]">
                  <img
                    src={featuredProjectImgUrl}
                    alt={`${featuredProject.name} preview`}
                    className="h-full w-full object-contain"
                    loading="lazy"
                    onError={() => setProjectImgFailed(true)}
                  />
                </div>
              ) : (
                <>
                  <Image className="h-6 w-6 stroke-[1.5] md:h-7 md:w-7" aria-hidden="true" />
                  <span className="truncate px-2 font-mono-num text-[9px] tracking-wider uppercase md:text-[10px]">
                    {featuredProject.screenshotLabel}
                  </span>
                </>
              )}
            </div>

            <div className="flex items-start justify-between gap-2 md:gap-3">
              <div className="min-w-0">
                <div className="flex items-center gap-2">
                  <p className="truncate text-xs font-semibold text-zinc-100 md:text-sm">
                    {featuredProject.name}
                  </p>
                  <span className="hidden shrink-0 rounded-full border border-white/10 px-1.5 py-0.5 text-[9px] text-zinc-400 md:inline-block">
                    {featuredProject.status}
                  </span>
                </div>
                <p className="mt-0.5 truncate text-[10px] text-zinc-500 md:text-[11px]">
                  {featuredProject.technologies.slice(0, 3).join(' • ')}
                </p>
              </div>
              <a
                href={getSafeHref(featuredProject.repoUrl)}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={`Open ${featuredProject.name} on GitHub`}
                className="inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-lg border border-white/10 bg-[#181818] text-zinc-400 transition-colors hover:border-white/20 hover:text-white md:h-8 md:w-8"
              >
                <Github className="h-3 w-3 md:h-3.5 md:w-3.5" />
              </a>
            </div>
          </div>
        ) : (
          <p className="text-xs text-zinc-500">No featured project added yet.</p>
        )}
      </SectionCard>
    </div>
  );
}

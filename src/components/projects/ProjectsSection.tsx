import { useState } from 'react';
import { ExternalLink, Eye, EyeOff, FolderGit2, Github, Star } from 'lucide-react';
import { getSafeHref } from '../../core/utils/security';
import { DemoDataPill } from '../ui/Primitives';
import type { ProjectItem } from '../../core/types';

function ProjectCardPreview({ project }: { project: ProjectItem }) {
  const [imageFailed, setImageFailed] = useState(false);
  const previewUrl =
    project.previewImageUrl && !imageFailed ? getSafeHref(project.previewImageUrl) : '';
  const hasPreviewImage = previewUrl && previewUrl !== '#';

  return hasPreviewImage ? (
    <div className="aspect-[16/10] w-full overflow-hidden px-2 pt-2 pb-0">
      <div className="h-full w-full overflow-hidden rounded-lg">
        <img
          src={previewUrl}
          alt={`${project.name} preview`}
          className="h-full w-full object-cover object-center"
          loading="lazy"
          onError={() => setImageFailed(true)}
        />
      </div>
    </div>
  ) : (
    <div className="flex aspect-[16/10] w-full items-center justify-center overflow-hidden border-b border-white/6 bg-[#151515] font-mono-num text-[11px] tracking-widest text-zinc-600">
      {project.screenshotLabel}
    </div>
  );
}

export function ProjectsSection({
  projects,
  featuredProjectId,
  onFeatureProject,
  hiddenProjectIds = new Set(),
  onToggleHideProject,
  isOwner = false,
}: {
  projects: ProjectItem[];
  featuredProjectId: string | null;
  onFeatureProject: (id: string) => void;
  hiddenProjectIds?: Set<string>;
  onToggleHideProject?: (id: string) => void;
  isOwner?: boolean;
}) {
  return (
    <section id="projects" className="scroll-mt-20 space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h3 className="flex items-center gap-2 text-base font-semibold text-white">
            <FolderGit2 className="h-4 w-4 text-[#22c55e]" />
            Projects
          </h3>
          <p className="text-xs text-zinc-500">
            Structured placeholders ready for your actual project repositories and screenshots.
          </p>
        </div>
        <DemoDataPill text="PLACEHOLDER PROJECTS" />
      </div>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
        {projects.map((project) => {
          const isHidden = hiddenProjectIds.has(project.id);
          return (
          <article
            key={project.id}
            className={`dashboard-card flex flex-col justify-between overflow-hidden transition-opacity ${
              isOwner && isHidden ? 'opacity-50' : ''
            }`}
          >
            <div>
              {/* Repo dashboards_clips preview image, or monochromatic fallback label */}
              <ProjectCardPreview project={project} />
              <div className="px-2 pt-3 pb-3">
                <div className="mb-2 flex items-start justify-between gap-2">
                  <h4 className="text-sm font-semibold text-zinc-100">
                    {project.name}
                  </h4>
                  <span className="shrink-0 rounded-full border border-white/10 bg-[#161616] px-2 py-0.5 text-[9px] font-medium text-zinc-400">
                    {project.status}
                  </span>
                </div>
                <p className="text-xs leading-relaxed text-zinc-400">
                  {project.description}
                </p>
                <div className="mt-3 flex flex-wrap gap-1.5">
                  {project.technologies.map((tech) => (
                    <span
                      key={tech}
                      className="rounded border border-white/8 bg-[#161616] px-2 py-0.5 text-[10px] text-zinc-300"
                    >
                      {tech}
                    </span>
                  ))}
                </div>
              </div>
            </div>

            <div className="flex items-center justify-between gap-4 border-t border-white/6 px-2 py-2.5 text-xs">
              <div className="flex items-center gap-4">
                <a
                  href={getSafeHref(project.repoUrl)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 text-zinc-300 transition-colors hover:text-white"
                >
                  <Github className="h-3.5 w-3.5" />
                  Repository
                </a>
                {project.liveUrl && (
                  <a
                    href={getSafeHref(project.liveUrl)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 text-[#3b82f6] hover:underline"
                  >
                    Live
                    <ExternalLink className="h-3 w-3" />
                  </a>
                )}
              </div>
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  disabled={!isOwner}
                  onClick={() => {
                    if (isOwner) onFeatureProject(project.id);
                  }}
                  aria-label={
                    featuredProjectId === project.id
                      ? `Featured project: ${project.name}`
                      : isOwner
                        ? `Feature ${project.name} on dashboard`
                        : `${project.name}`
                  }
                  aria-pressed={featuredProjectId === project.id}
                  title={
                    isOwner
                      ? featuredProjectId === project.id
                        ? 'Featured on dashboard'
                        : 'Show in Featured Project'
                      : undefined
                  }
                  className={`inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-full transition-colors ${
                    isOwner ? 'cursor-pointer hover:bg-white/5' : 'cursor-default'
                  }`}
                >
                  <Star
                    className={`h-3.5 w-3.5 transition-all duration-200 ${
                      featuredProjectId === project.id
                        ? 'fill-white text-white'
                        : isOwner
                          ? 'text-white/25 hover:text-white/70'
                          : 'text-white/20'
                    }`}
                  />
                </button>
                {isOwner && onToggleHideProject && (
                  <button
                    type="button"
                    onClick={() => onToggleHideProject(project.id)}
                    aria-label={
                      isHidden
                        ? `Show ${project.name} to visitors`
                        : `Hide ${project.name} from visitors`
                    }
                    aria-pressed={isHidden}
                    title={isHidden ? 'Hidden from visitors (click to show)' : 'Hide from visitors'}
                    className="inline-flex h-5 w-5 shrink-0 cursor-pointer items-center justify-center rounded-full transition-colors hover:bg-white/5"
                  >
                    {isHidden ? (
                      <EyeOff className="h-3.5 w-3.5 text-zinc-400 hover:text-white" />
                    ) : (
                      <Eye className="h-3.5 w-3.5 text-white/35 hover:text-white" />
                    )}
                  </button>
                )}
              </div>
            </div>
          </article>
          );
        })}
      </div>
    </section>
  );
}

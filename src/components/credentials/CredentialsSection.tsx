import { useState } from 'react';
import { Award, BadgeCheck, ExternalLink } from 'lucide-react';
import { getSafeHref } from '../../core/utils/security';
import { DemoDataPill } from '../ui/Primitives';
import type { CredlyCredential } from '../../core/types';

export function CertificationsPreviewSection({
  credentials,
  onViewAll,
}: {
  credentials: CredlyCredential[];
  onViewAll: () => void;
}) {
  const recent = credentials.filter((c) => c.isRecent).slice(0, 2);

  return (
    <section id="certifications" className="scroll-mt-20 space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h3 className="flex items-center gap-2 text-base font-semibold text-white">
            <Award className="h-4 w-4 text-[#22c55e]" />
            Recent Certifications
          </h3>
          <p className="text-xs text-zinc-500">
            Professional credentials preview — separate from coding-platform badges.
          </p>
        </div>
        <div className="flex items-center gap-2.5">
          <DemoDataPill text="PLACEHOLDER" />
          <button
            type="button"
            onClick={onViewAll}
            className="rounded-lg border border-white/12 bg-[#181818] px-3 py-1.5 text-xs font-medium text-zinc-200 transition-colors hover:border-white/25 hover:text-white"
          >
            View All ({credentials.length})
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        {recent.map((cred) => (
          <CredentialCard key={cred.id} credential={cred} />
        ))}
      </div>
    </section>
  );
}

export function CredlySection({ credentials }: { credentials: CredlyCredential[] }) {
  const [showAll, setShowAll] = useState(true);
  const displayed = showAll ? credentials : credentials.slice(0, 2);

  return (
    <section id="credly" className="scroll-mt-20 space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h3 className="flex items-center gap-2 text-base font-semibold text-white">
            <BadgeCheck className="h-4 w-4 text-[#22c55e]" />
            Credly Credentials
          </h3>
          <p className="text-xs text-zinc-500">
            Primary source for verified professional credentials once your public Credly URL is connected.
          </p>
        </div>
        <button
          type="button"
          onClick={() => setShowAll((prev) => !prev)}
          className="rounded-lg border border-white/12 bg-[#181818] px-3 py-1.5 text-xs font-medium text-zinc-200 transition-colors hover:border-white/25 hover:text-white"
        >
          {showAll ? 'Show Compact' : `View All (${credentials.length})`}
        </button>
      </div>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
        {displayed.map((cred) => (
          <CredentialCard key={cred.id} credential={cred} />
        ))}
      </div>
    </section>
  );
}

function CredentialCard({ credential }: { credential: CredlyCredential }) {
  return (
    <article className="dashboard-card flex flex-col justify-between p-4">
      <div>
      <div className="mb-3 flex items-center justify-between gap-2">
        {credential.imageUrl ? (
          <img
            src={credential.imageUrl}
            alt={credential.title}
            className="h-12 w-12 rounded-lg bg-[#161616] object-contain p-1"
            loading="lazy"
          />
        ) : (
          <span className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-white/12 bg-[#161616] font-mono-num text-xs font-bold text-[#22c55e]">
            {credential.badgeCode}
          </span>
        )}
        <span className="font-mono-num text-[10px] text-zinc-500">
          {credential.issueDate}
        </span>
      </div>
        <h4 className="text-sm font-semibold text-zinc-100">{credential.title}</h4>
        <p className="mt-1 text-xs text-zinc-400">{credential.issuer}</p>
        {credential.credentialId && (
          <p className="mt-2 font-mono-num text-[10px] text-zinc-500">
            ID: {credential.credentialId}
          </p>
        )}
        {credential.expirationDate && (
          <p className="mt-0.5 text-[10px] text-zinc-500">
            Expires: {credential.expirationDate}
          </p>
        )}
      </div>

      <div className="mt-4 flex items-center gap-3 border-t border-white/6 pt-3 text-[11px]">
        <a
          href={getSafeHref(credential.verificationUrl)}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-1 font-medium text-[#3b82f6] hover:underline"
        >
          Verify
          <ExternalLink className="h-3 w-3" />
        </a>
        <a
          href={getSafeHref(credential.credlyUrl)}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-1 text-zinc-400 hover:text-white"
        >
          Credly Link
          <ExternalLink className="h-3 w-3" />
        </a>
      </div>
    </article>
  );
}

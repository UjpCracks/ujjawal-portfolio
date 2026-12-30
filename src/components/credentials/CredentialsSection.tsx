import { useState } from 'react';
import { Award, BadgeCheck, Check, ExternalLink, Star } from 'lucide-react';
import { getSafeHref } from '../../core/utils/security';
import { DemoDataPill } from '../ui/Primitives';
import type { CredlyCredential } from '../../core/types';

export function CertificationsPreviewSection({
  credentials,
  totalCredlyCount,
  featuredCertId,
  onFeatureCert,
  onViewAll,
  isOwner = false,
}: {
  credentials: CredlyCredential[];
  totalCredlyCount: number;
  featuredCertId: string | null;
  onFeatureCert: (id: string) => void;
  onViewAll: () => void;
  isOwner?: boolean;
}) {
  return (
    <section id="certifications" className="scroll-mt-20 space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h3 className="flex items-center gap-2 text-base font-semibold text-white">
            <Award className="h-4 w-4 text-[#22c55e]" />
            Recent Certifications
          </h3>
          <p className="text-xs text-zinc-500">
            Showing certificates selected from Credly Credentials. Click a star to feature it on the dashboard.
          </p>
        </div>
        <div className="flex items-center gap-2.5">
          <DemoDataPill text="SELECTED" />
          <button
            type="button"
            onClick={onViewAll}
            className="rounded-lg border border-white/12 bg-[#181818] px-3 py-1.5 text-xs font-medium text-zinc-200 transition-colors hover:border-white/25 hover:text-white"
          >
            View All ({totalCredlyCount})
          </button>
        </div>
      </div>

      {credentials.length > 0 ? (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          {credentials.map((cred) => (
            <CredentialCard
              key={cred.id}
              credential={cred}
              action={
                <button
                  type="button"
                  disabled={!isOwner}
                  onClick={() => {
                    if (isOwner) onFeatureCert(cred.id);
                  }}
                  aria-label={
                    featuredCertId === cred.id
                      ? `Featured certificate: ${cred.title}`
                      : isOwner
                        ? `Feature ${cred.title} on dashboard`
                        : `${cred.title}`
                  }
                  aria-pressed={featuredCertId === cred.id}
                  title={
                    isOwner
                      ? featuredCertId === cred.id
                        ? 'Featured on dashboard'
                        : 'Show in Featured Certificate'
                      : undefined
                  }
                  className={`inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-full transition-colors ${
                    isOwner ? 'cursor-pointer hover:bg-white/5' : 'cursor-default'
                  }`}
                >
                  <Star
                    className={`h-3.5 w-3.5 transition-all duration-200 ${
                      featuredCertId === cred.id
                        ? 'fill-white text-white'
                        : isOwner
                          ? 'text-white/25 hover:text-white/70'
                          : 'text-white/20'
                    }`}
                  />
                </button>
              }
            />
          ))}
        </div>
      ) : (
        <div className="dashboard-card flex flex-col items-center justify-center gap-2 p-8 text-center">
          <p className="text-sm font-medium text-zinc-300">No certificates selected yet</p>
          <p className="text-xs text-zinc-500">
            Open Credly Credentials and click the circle on any card to display it here.
          </p>
          <button
            type="button"
            onClick={onViewAll}
            className="mt-2 rounded-lg border border-white/12 bg-[#181818] px-3 py-1.5 text-xs font-medium text-zinc-200 transition-colors hover:border-white/25 hover:text-white"
          >
            Go to Credly Credentials
          </button>
        </div>
      )}
    </section>
  );
}

export function CredlySection({
  credentials,
  selectedCertIds,
  onToggleSelectCert,
  isOwner = false,
}: {
  credentials: CredlyCredential[];
  selectedCertIds: Set<string>;
  onToggleSelectCert: (id: string) => void;
  isOwner?: boolean;
}) {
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
            Click the circle on a card to show it in the Certifications section.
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
        {displayed.map((cred) => {
          const isSelected = selectedCertIds.has(cred.id);
          return (
            <CredentialCard
              key={cred.id}
              credential={cred}
              action={
                <button
                  type="button"
                  disabled={!isOwner}
                  onClick={() => {
                    if (isOwner) onToggleSelectCert(cred.id);
                  }}
                  aria-label={
                    isSelected
                      ? isOwner
                        ? `Remove ${cred.title} from Certifications`
                        : `${cred.title} shown in Certifications`
                      : isOwner
                        ? `Show ${cred.title} in Certifications`
                        : `${cred.title}`
                  }
                  aria-pressed={isSelected}
                  title={
                    isOwner
                      ? isSelected
                        ? 'Shown in Certifications'
                        : 'Add to Certifications'
                      : undefined
                  }
                  className={`inline-flex h-5 w-5 shrink-0 items-center justify-center transition-all duration-200 ${
                    isOwner ? 'cursor-pointer' : 'cursor-default'
                  }`}
                >
                  {isSelected ? (
                    <Check className="h-3.5 w-3.5 stroke-[2.5] text-[#22c55e]" />
                  ) : (
                    <span
                      className={`h-3.5 w-3.5 rounded-full border border-white/25 transition-colors ${
                        isOwner ? 'hover:border-white/60' : ''
                      }`}
                    />
                  )}
                </button>
              }
            />
          );
        })}
      </div>
    </section>
  );
}

function CredentialCard({
  credential,
  action,
}: {
  credential: CredlyCredential;
  action?: React.ReactNode;
}) {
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

      <div className="mt-4 flex items-center justify-between gap-3 border-t border-white/6 pt-3 text-[11px]">
        <div className="flex items-center gap-3">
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
        {action}
      </div>
    </article>
  );
}

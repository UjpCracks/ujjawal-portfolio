/**
 * Validates external URLs against an explicit safe-scheme allowlist.
 * Prevents javascript:, data:, vbscript: and other unsafe URL injection.
 */
export function isSafeUrl(rawUrl: string | undefined | null): boolean {
  if (!rawUrl || typeof rawUrl !== 'string') return false;
  const trimmed = rawUrl.trim();
  if (!trimmed) return false;
  if (trimmed.startsWith('#') || trimmed.startsWith('/')) return true;

  try {
    const parsed = new URL(trimmed);
    return (
      parsed.protocol === 'https:' ||
      parsed.protocol === 'http:' ||
      parsed.protocol === 'mailto:'
    );
  } catch {
    return false;
  }
}

export function getSafeHref(rawUrl: string | undefined | null): string {
  return isSafeUrl(rawUrl) ? rawUrl!.trim() : '#';
}

import { Mail } from 'lucide-react';
import { getSafeHref } from '../../core/utils/security';
import { SimpleTooltip } from './SimpleTooltip';

interface GmailActionLinkProps {
  email: string;
  iconClassName?: string;
  className?: string;
}

export function GmailActionLink({
  email,
  iconClassName = 'h-[18px] w-[18px]',
  className = 'inline-flex items-center text-zinc-500 transition-colors hover:text-white',
}: GmailActionLinkProps) {
  return (
    <SimpleTooltip content={email}>
      <a
        href={getSafeHref(`mailto:${email}`)}
        aria-label={`Email ${email}`}
        className={className}
      >
        <Mail className={iconClassName} />
      </a>
    </SimpleTooltip>
  );
}

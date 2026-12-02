import { clsx } from 'clsx';
import type { ComponentProps, PropsWithChildren } from 'react';
import type { EventContext } from '@/schema/event';
import { allGameStatsForPlayerUrl, playerUrl } from '@/libs/urls';
import { Link } from '@/components/navigation/Link';

export type PlayerLinkTarget = 'profile' | 'games';

type PlayerLinkProps = Omit<ComponentProps<typeof Link>, 'href'> &
  PropsWithChildren<{
    event: EventContext;
    playerId?: string;
    locale: string;
    linkTo?: PlayerLinkTarget;
  }>;

export function PlayerLink({
  event,
  playerId,
  locale,
  linkTo = 'profile',
  children,
  className,
  ...props
}: PlayerLinkProps) {
  if (!playerId) {
    return <span className={className}>{children}</span>;
  }

  const href =
    linkTo === 'games' ? allGameStatsForPlayerUrl(event, locale, playerId) : playerUrl(event, locale, playerId);

  return (
    <Link
      href={href}
      className={clsx('underline underline-offset-2 hover:text-archive-link-hover', className)}
      {...props}
    >
      {children}
    </Link>
  );
}

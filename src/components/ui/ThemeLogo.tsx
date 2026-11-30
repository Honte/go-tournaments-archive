import type { EventContext } from '@/schema/event';
import { logoBlackUrl, logoWhiteUrl } from '@/libs/urls';

type ThemeLogoProps = {
  event: EventContext;
  className?: string;
  loading?: 'eager' | 'lazy';
};

export function ThemeLogo({ event, className, loading }: ThemeLogoProps) {
  return (
    <>
      <img src={logoBlackUrl(event)} alt="" className={className} loading={loading} data-theme-image="light" />
      <img src={logoWhiteUrl(event)} alt="" className={className} loading={loading} data-theme-image="dark" />
    </>
  );
}

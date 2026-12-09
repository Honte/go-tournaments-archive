import { readFile } from 'node:fs/promises';
import type { LogoProps } from '@/schema/event';

export async function Logo({ mode: _mode, ...props }: LogoProps) {
  const logo = await readFile('./events/baron/logo.png', 'base64');

  return (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 401 402" {...props}>
      <image href={`data:image/png;base64,${logo}`} />
    </svg>
  );
}

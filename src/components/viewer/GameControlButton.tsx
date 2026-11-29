import { clsx } from 'clsx';
import type { ReactNode } from 'react';

type GameControlButtonProps = {
  label: string;
  icon: ReactNode;
  active?: boolean;
  onClick?: () => void;
};

export function GameControlButton({ label, icon, active, onClick }: GameControlButtonProps) {
  return (
    <button
      type="button"
      className={clsx(
        'inline-flex p-2 cursor-default items-center justify-center rounded-sm outline-none',
        active
          ? 'bg-archive-control-selected text-archive-control-selected-text'
          : 'bg-archive-control text-archive-text',
        onClick && 'cursor-pointer',
        onClick && !active && 'hover:bg-archive-control-hover'
      )}
      onClick={onClick}
      aria-label={label}
      title={label}
    >
      {icon}
    </button>
  );
}

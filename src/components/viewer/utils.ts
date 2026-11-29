import type { Translator } from '@/i18n/consts';

export type GameViewerTitleParts = {
  year?: number;
  stage?: string;
  round?: number;
  game?: number;
};

export function getGameViewerSearch(search: URLSearchParams, sgfPath: string | null) {
  const next = new URLSearchParams(search);

  if (sgfPath) {
    next.set('sgf', sgfPath);
  } else {
    next.delete('sgf');
  }

  return next;
}

// Short viewer title: optional "ACRONYM year", stage (only for multi-stage editions), round and game number.
export function getGameViewerTitle(t: Translator, { year, stage, round, game }: GameViewerTitleParts) {
  const parts: string[] = [];

  if (year !== undefined) {
    parts.push(`${t('site.acronym')} ${year}`);
  }

  if (stage) {
    parts.push(stage);
  }

  if (round !== undefined) {
    parts.push(t('table.round', String(round)));
  }

  if (game !== undefined) {
    parts.push(t('table.game', String(game)));
  }

  return parts.join(' - ');
}

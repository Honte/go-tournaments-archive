'use client';

import dynamic from 'next/dynamic';
import type { EventContext } from '@/schema/event';
import type { Translations } from '@/i18n/consts';
import { canNavigateBackTo, navigateBack, updateNavigationUrl } from '@/libs/navigation';
import { useGameViewerPlaylist } from '@/components/viewer/playlist';
import { getGameViewerSearch } from '@/components/viewer/utils';
import { useNavigationSearchParams } from '@/hooks/useNavigation';

const GameViewerDialog = dynamic(
  () => import('@/components/viewer/GameViewerModal').then((mod) => mod.GameViewerModal),
  {
    ssr: false,
  }
);

type GameViewerProps = {
  event: EventContext;
  translations: Translations;
};

export function GameViewer({ event, translations }: GameViewerProps) {
  const search = useNavigationSearchParams();
  const sgfPath = search.get('sgf');
  const entries = useGameViewerPlaylist((state) => state.entries);

  if (!sgfPath) {
    return null;
  }

  const close = () => {
    const closedSearch = getGameViewerSearch(search, null);

    if (canNavigateBackTo(closedSearch)) {
      navigateBack();
    } else {
      updateNavigationUrl(closedSearch, 'push');
    }
  };

  const index = entries.findIndex((entry) => entry.sgf === sgfPath);
  const open = (path: string | undefined) => path && updateNavigationUrl(getGameViewerSearch(search, path), 'replace');
  const onPrevious = index > 0 ? () => open(entries[index - 1].sgf) : undefined;
  const onNext = index >= 0 && index < entries.length - 1 ? () => open(entries[index + 1].sgf) : undefined;

  return (
    <GameViewerDialog
      event={event}
      sgfPath={sgfPath}
      title={entries[index]?.title}
      translations={translations}
      onClose={close}
      onPrevious={onPrevious}
      onNext={onNext}
    />
  );
}

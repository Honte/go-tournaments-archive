'use client';

import { useMemo } from 'react';
import { useStore } from 'zustand';
import type { ApiGameInfo } from '@/schema/api';
import type { EventContext } from '@/schema/event';
import type { Locale, Translations, Translator } from '@/i18n/consts';
import { getTranslator } from '@/i18n/translator';
import type { GameRecordsOptions } from '@/libs/gameRecords';
import { getStageName } from '@/libs/stage';
import { GameFiltersPanel } from '@/components/gameRecords/GameFiltersPanel';
import { useGameRecordsStore } from '@/components/gameRecords/useGameRecordsStore';
import { type GameRecordGroup, VirtualGameRecordGrid } from '@/components/gameRecords/VirtualGameRecordGrid';
import { Button } from '@/components/ui/Button';
import { H1 } from '@/components/ui/H1';
import { Loader } from '@/components/ui/Loader';
import { GameViewerPlaylist } from '@/components/viewer/GameViewerPlaylist';
import { GameViewerPlaylistEntry } from '@/components/viewer/playlist';
import { getGameViewerTitle } from '@/components/viewer/utils';
import { useGamesData } from '@/hooks/useGamesData';
import { useTranslationsData } from '@/hooks/useTranslationsData';

type AllGamesProps = {
  event: EventContext;
  locale: Locale;
};

type AllGamesContentProps = {
  event: EventContext;
  games: ApiGameInfo[];
  translations: Translations;
};

export function AllGames({ event, locale }: AllGamesProps) {
  const translationsData = useTranslationsData(event, locale);
  const gamesData = useGamesData(event);

  if (translationsData.isPending || gamesData.isPending) {
    return <Loader />;
  }

  if (!translationsData.data || !gamesData.data) {
    return <p>No data</p>;
  }

  return <AllGamesContent event={event} games={gamesData.data} translations={translationsData.data} />;
}

function AllGamesContent({ event, games, translations }: AllGamesContentProps) {
  const t = getTranslator(translations);

  const modelOptions = useMemo<GameRecordsOptions>(
    () => ({
      pairs: Boolean(event.pairs),
      countriesEnabled: event.showCountry,
      categoriesEnabled: Boolean(event.categories?.length),
      countryLabel: (country) => t(`country.${country}`),
      categoryLabel: (category) => t(`categories.short.${category}`),
      unknownKomiLabel: t('gamesFilter.unknown'),
      unknownCountryLabel: t('gamesFilter.unknown'),
      roundLabel: t('game.round'),
      restLabel: t('gamesFilter.groupRest'),
      stageLabel: (game) =>
        game.stageType
          ? getStageName({ name: game.stageName, type: game.stageType }, translations)
          : `${t('table.stage')} ${game.stage + 1}`,
    }),
    [event.categories, event.showCountry, event.pairs, t, translations]
  );

  const store = useGameRecordsStore(games, modelOptions);
  const model = useStore(store, (state) => state.model);
  const clearAll = useStore(store, (state) => state.clearFilters);

  const titleCount =
    model.filteredCount === model.totalCount
      ? String(model.totalCount)
      : t('gamesFilter.count', { filtered: model.filteredCount, total: model.totalCount });

  const groups = useMemo<GameRecordGroup[]>(
    () =>
      model.groups.map((group) => ({
        ...group,
        label: group.label ? `${group.label} (${group.games.length})` : undefined,
      })),
    [model.groups]
  );

  const playlist = useMemo(
    () => getPlaylist(model.groups, (game) => getGameTitle(game, t, translations)),
    [model.groups, t, translations]
  );

  return (
    <>
      <GameViewerPlaylist entries={playlist} />
      <H1>
        {t('site.gamesListTitle')} ({titleCount})
      </H1>

      <GameFiltersPanel store={store} t={t} />

      {model.filteredCount > 0 ? (
        <VirtualGameRecordGrid key={model.state.group} event={event} groups={groups} translations={translations} />
      ) : (
        <div className="flex flex-1 flex-col items-center justify-center gap-3 py-12 text-center">
          <p>{t('gamesFilter.noMatches')}</p>
          <Button type="button" onClick={clearAll}>
            {t('gamesFilter.clearAll')}
          </Button>
        </div>
      )}
    </>
  );
}

function getPlaylist(groups: readonly { games: readonly ApiGameInfo[] }[], getTitle: (game: ApiGameInfo) => string) {
  const playlist: GameViewerPlaylistEntry[] = [];

  for (const group of groups) {
    for (const game of group.games) {
      playlist.push({ sgf: game.sgf, title: getTitle(game) });
    }
  }

  return playlist;
}

// stageType is set only for editions with more than one stage.
function getGameTitle(game: ApiGameInfo, t: Translator, translations: Translations) {
  return getGameViewerTitle(t, {
    year: game.tournament,
    stage: game.stageType ? getStageName({ name: game.stageName, type: game.stageType }, translations) : undefined,
    round: game.round,
    game: game.index,
  });
}

import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import type { ApiGameInfo } from '@/schema/api';
import type { EventContext } from '@/schema/event';
import en from '@/i18n/en.json';
import { GameRecordCard } from '@/components/gameRecords/GameRecordCard';

const event: EventContext = { id: 'egc', prefix: 'egc', locales: ['en'], generateSgfs: true };
const translations = { ...en, locale: 'en' as const };

function renderCard(game: ApiGameInfo, context = event) {
  return renderToStaticMarkup(createElement(GameRecordCard, { event: context, game, translations }));
}

describe('GameRecordCard', () => {
  it('falls back to filtered game records for players without a stats profile', () => {
    const game: ApiGameInfo = {
      sgf: '2014/open/2-YulinTong-ArtemKachanovskyi.sgf',
      tournament: 2014,
      stage: 1,
      stageName: 'EGC Open',
      stageType: 'tournament',
      black: { id: 'ytong', name: 'Yulin Tong', rank: '7d', country: 'CN', hasStats: false, hasSgfs: true },
      white: {
        id: 'akachanovskyi',
        name: 'Artem Kachanovskyi',
        rank: '7d',
        country: 'UA',
        hasStats: true,
        hasSgfs: true,
      },
      result: 'B+R',
      winner: 'black',
      moves: 210,
      komi: 6.5,
    };

    const html = renderCard(game);

    assert.match(html, /href="\/egc\/en\/stats\/games\?player=ytong"/);
    assert.match(html, /href="\/egc\/en\/stats\/akachanovskyi"/);
  });

  it('renders plain text for players without a profile when SGF generation is disabled', () => {
    const game: ApiGameInfo = {
      sgf: '2014/open/3-YulinTong-YoungSamKim.sgf',
      tournament: 2014,
      stage: 1,
      black: { id: 'ytong', name: 'Yulin Tong', hasStats: false, hasSgfs: true },
      white: { id: 'ykim', name: 'YoungSam Kim', hasStats: false, hasSgfs: true },
      result: 'B+R',
      winner: 'black',
      moves: 180,
    };

    const html = renderCard(game, { ...event, generateSgfs: false });

    assert.doesNotMatch(html, /href="[^"]*ytong"/);
    assert.doesNotMatch(html, /href="[^"]*ykim"/);
    assert.match(html, />Yulin Tong</);
    assert.match(html, />YoungSam Kim</);
  });
});

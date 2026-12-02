import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import type { Game as GameData, Participant } from '@/schema/data';
import type { EventContext } from '@/schema/event';
import en from '@/i18n/en.json';
import { Game } from '@/components/Game';

const event: EventContext = { id: 'egc', prefix: 'egc', locales: ['en'], generateSgfs: true };
const translations = { ...en, locale: 'en' as const };

function renderGame(game: GameData, players: Record<string, Participant>, context = event) {
  return renderToStaticMarkup(
    createElement(Game, {
      event: context,
      game,
      players,
      translations,
      title: 'EGC 2014 - Round 1 - Game 1',
      wide: true,
    })
  );
}

describe('Game', () => {
  it('links profile-backed players to profiles and excluded-only players with SGFs to game records', () => {
    const players: Record<string, Participant> = {
      yt: { id: 'ytong', name: 'Yulin Tong', hasStats: false, hasSgfs: true },
      ak: { id: 'akachanovskyi', name: 'Artem Kachanovskyi', hasStats: true, hasSgfs: true },
    };
    const game: GameData = {
      id: 'g1',
      stage: 1,
      players: [
        { id: 'yt', won: true, color: 'black', score: 'R' },
        { id: 'ak', won: false, color: 'white' },
      ],
      result: 'B+R',
      props: { sgf: '2014/open/2-YulinTong-ArtemKachanovskyi.sgf' },
    };

    const html = renderGame(game, players);

    assert.match(html, /href="\/egc\/en\/stats\/games\?player=ytong"/);
    assert.match(html, /href="\/egc\/en\/stats\/akachanovskyi"/);
    assert.doesNotMatch(html, /href="\/egc\/en\/stats\/yt"/);
  });

  it('renders plain text for excluded-only players without SGFs or when SGF generation is disabled', () => {
    const players: Record<string, Participant> = {
      guest: { id: 'guest', name: 'Guest One', hasStats: false, hasSgfs: false },
      ytong: { id: 'ytong', name: 'Yulin Tong', hasStats: false, hasSgfs: true },
    };
    const game: GameData = {
      id: 'g2',
      stage: 1,
      players: [
        { id: 'guest', won: true, color: 'black', score: 'R' },
        { id: 'ytong', won: false, color: 'white' },
      ],
      result: 'B+R',
      props: {},
    };

    const html = renderGame(game, players);
    assert.doesNotMatch(html, /href="[^"]*guest"/);
    assert.match(html, />Guest One</);
    assert.match(html, /href="\/egc\/en\/stats\/games\?player=ytong"/);

    const disabledHtml = renderGame(game, players, { ...event, generateSgfs: false });
    assert.doesNotMatch(disabledHtml, /<a\b/);
  });

  it('renders BYE without a link', () => {
    const players: Record<string, Participant> = {
      ytong: { id: 'ytong', name: 'Yulin Tong', hasStats: false, hasSgfs: true },
    };
    const game: GameData = {
      id: 'g3',
      stage: 1,
      players: [
        { id: 'ytong', won: true },
        { id: 'BYE', won: false },
      ],
      result: 'B+',
      props: {},
    };

    const html = renderGame(game, players);
    assert.match(html, /href="\/egc\/en\/stats\/games\?player=ytong"/);
    assert.match(html, /BYE/);
    assert.doesNotMatch(html, /href="[^"]*BYE"/);
  });
});

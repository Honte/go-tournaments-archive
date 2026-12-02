import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import type { EventContext } from '@/schema/event';
import { PlayerCell, type PlayerCellProps } from '@/components/ui/PlayerCell';

const event: EventContext = { id: 'test', prefix: 'test', locales: ['en'], generateSgfs: true, showCountry: false };

function render(props: Partial<PlayerCellProps> & Pick<PlayerCellProps, 'player'>) {
  return renderToStaticMarkup(createElement(PlayerCell, { event, locale: 'en', ...props }));
}

describe('PlayerCell', () => {
  it('links players with stats to their profile page', () => {
    const html = render({
      player: { id: 'alice', name: 'Alice', hasStats: true, hasSgfs: true },
      fallbackToGames: true,
    });

    assert.match(html, /href="\/test\/en\/stats\/alice"/);
    assert.match(html, />Alice</);
  });

  it('links players without stats to their game records when fallbackToGames is enabled', () => {
    const html = render({
      player: { id: 'yulin-tong', name: 'Yulin Tong', hasStats: false, hasSgfs: true },
      fallbackToGames: true,
    });

    assert.match(html, /href="\/test\/en\/stats\/games\?player=yulin-tong"/);
    assert.match(html, />Yulin Tong</);
  });

  it('renders plain text when a player without stats has no SGFs or SGF generation is disabled', () => {
    const noSgfs = render({
      player: { id: 'guest', name: 'Guest Player', hasStats: false, hasSgfs: false },
      fallbackToGames: true,
    });
    const disabledSgfs = render({
      event: { ...event, generateSgfs: false },
      player: { id: 'guest', name: 'Guest Player', hasStats: false, hasSgfs: true },
      fallbackToGames: true,
    });
    const noFallback = render({
      player: { id: 'guest', name: 'Guest Player', hasStats: false, hasSgfs: true },
      fallbackToGames: false,
    });

    assert.doesNotMatch(noSgfs, /<a\b/);
    assert.match(noSgfs, />Guest Player</);
    assert.doesNotMatch(disabledSgfs, /<a\b/);
    assert.doesNotMatch(noFallback, /<a\b/);
  });

  it('resolves pair member links independently and forwards showLink and fallbackToGames', () => {
    const pair = {
      id: 'alice+bob',
      members: [
        { id: 'alice', name: 'Alice', hasStats: true, hasSgfs: true },
        { id: 'bob', name: 'Bob', hasStats: false, hasSgfs: true },
      ],
    };

    const withFallback = render({ player: pair, fallbackToGames: true });
    assert.match(withFallback, /href="\/test\/en\/stats\/alice"/);
    assert.match(withFallback, /href="\/test\/en\/stats\/games\?player=bob"/);

    const withoutFallback = render({ player: pair, fallbackToGames: false });
    assert.match(withoutFallback, /href="\/test\/en\/stats\/alice"/);
    assert.doesNotMatch(withoutFallback, /href="[^"]*bob"/);

    const unlinked = render({ player: pair, showLink: false, fallbackToGames: true });
    assert.doesNotMatch(unlinked, /<a\b/);
  });
});

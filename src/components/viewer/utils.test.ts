import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { getTranslator } from '@/i18n/translator';
import { getGameViewerSearch, getGameViewerTitle } from './utils';

describe('SGF viewer search helpers', () => {
  it('sets the SGF search param and preserves unrelated params', () => {
    const search = getGameViewerSearch(new URLSearchParams('foo=bar'), '/sgf/2008/game.sgf');

    assert.equal(search.toString(), 'foo=bar&sgf=%2Fsgf%2F2008%2Fgame.sgf');
  });

  it('replaces only the SGF search param when opening another game', () => {
    const search = getGameViewerSearch(new URLSearchParams('foo=bar&sgf=%2Fsgf%2F2007%2Fold.sgf'), '2008/game.sgf');

    assert.equal(search.toString(), 'foo=bar&sgf=2008%2Fgame.sgf');
  });

  it('removes only the SGF search param when closing', () => {
    const search = getGameViewerSearch(new URLSearchParams('foo=bar&sgf=%2Fsgf%2F2008%2Fgame.sgf&baz=qux'), null);

    assert.equal(search.toString(), 'foo=bar&baz=qux');
  });
});

describe('SGF viewer title', () => {
  const t = getTranslator({
    locale: 'en',
    site: { acronym: 'EGC' },
    table: { round: 'Round {round}', game: 'Game {game}' },
  } as never);

  it('joins all available parts with dashes', () => {
    assert.equal(
      getGameViewerTitle(t, { year: 2019, stage: 'Final', round: 2, game: 3 }),
      'EGC 2019 - Final - Round 2 - Game 3'
    );
  });

  it('skips missing parts', () => {
    assert.equal(getGameViewerTitle(t, { round: 1, game: 4 }), 'Round 1 - Game 4');
    assert.equal(getGameViewerTitle(t, { year: 2020, game: 1 }), 'EGC 2020 - Game 1');
  });
});

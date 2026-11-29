import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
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
  const t = (path: string, ...params: string[]) => [path, ...params].join(':');

  it('joins all available parts with dashes', () => {
    assert.equal(
      getGameViewerTitle(t, { year: 2019, stage: 'Final', round: 2, game: 3 }),
      'site.acronym 2019 - Final - table.round:2 - table.game:3'
    );
  });

  it('skips missing parts', () => {
    assert.equal(getGameViewerTitle(t, { round: 1, game: 4 }), 'table.round:1 - table.game:4');
    assert.equal(getGameViewerTitle(t, { year: 2020, game: 1 }), 'site.acronym 2020 - table.game:1');
  });
});

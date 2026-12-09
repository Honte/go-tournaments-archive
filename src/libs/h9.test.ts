import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { loadH9, parseH9, parsePairCountry } from './h9';

it('normalizes and splits pair countries, using XX only for different countries', () => {
  for (const [value, countires] of [
    ['pl', ['PL', 'PL', 'PL']],
    ['plDE', ['PL', 'DE', 'XX']],
    ['PLPL', ['PL', 'PL', 'PL']],
    ['plPL', ['PL', 'PL', 'PL']],
  ] as const) {
    assert.deepEqual(parsePairCountry(value), countires);
  }

  for (const value of ['', 'P', 'POL', 'PLDEGB', 'PL12', ' PL', 'PL DE']) {
    assert.equal(parsePairCountry(value), undefined);
  }
});

it('keeps source line numbers with rows after skipping headers, comments and blank lines', () => {
  const loaded = loadH9('; EV[Test]\n\n# comment\n1 Alpha Alice\n; note\n2 Beta Bob');

  assert.deepEqual(loaded.rows, [
    { columns: ['1', 'Alpha', 'Alice'], line: 4 },
    { columns: ['2', 'Beta', 'Bob'], line: 6 },
  ]);
});

describe('parseH9 jigo', () => {
  it('parses a draw without materializing a missing reciprocal entry', () => {
    const tournament = parseH9(table(['1 Alpha Alice 1d PL Club 0.5 2=', '2 Beta Bob 1d DE Club 0.5 0=']));

    assert.equal(tournament.results[0].games[0]?.result, '=');
    assert.equal(tournament.results[1].games[0], null);
  });

  it('treats zero-opponent variants as empty round cells', () => {
    const tournament = parseH9(table(['1 Alpha Alice 1d PL Club 0 0= 0=/', '2 Beta Bob 1d DE Club 0 0= 0=/']));

    assert.deepEqual(tournament.results[0].games, [null, null]);
  });

  it('keeps half-point score columns separate from game columns', () => {
    const tournament = parseH9(table(['1 Alpha Alice 1d PL Club 1= 2+', '2 Beta Bob 1d DE Club 0 1-']));

    assert.deepEqual(tournament.results[0].scores, ['1=']);
    assert.equal(tournament.results[0].games[0]?.result, '+');
  });

  it('parses score columns without any game rounds', () => {
    const tournament = parseH9(table(['1 Alpha Alice 1d PL Club 1 1 |123456', '2 Beta Bob 1d DE Club 2 2 |234567']));

    assert.deepEqual(
      tournament.results.map(({ games, scores, egd }) => ({ games, scores, egd })),
      [
        { games: [], scores: ['1', '1'], egd: 123456 },
        { games: [], scores: ['2', '2'], egd: 234567 },
      ]
    );
  });

  it('recognizes a round containing only draws', () => {
    const tournament = parseH9(table(['1 Alpha Alice 1d PL Club 0.5 2=', '2 Beta Bob 1d DE Club 0.5 1=']));

    assert.equal(tournament.results[0].games[0]?.result, '=');
    assert.equal(tournament.results[1].games[0]?.result, '=');
  });

  it('parses conflicting results without validating them', () => {
    const tournament = parseH9(table(['1 Alpha Alice 1d PL Club 1 2+', '2 Beta Bob 1d DE Club 0.5 1=']));

    assert.equal(tournament.results[0].games[0]?.result, '+');
    assert.equal(tournament.results[1].games[0]?.result, '=');
  });
});

function table(rows: string[]) {
  return ['; EV[Test]', ...rows].join('\n');
}

describe('parseH9 unresolved pairings', () => {
  it('recognizes pending-only rounds, optional colors, and empty cells', () => {
    const tournament = parseH9(
      table(['1 Alpha Alice 1d PL Club 0 2? 2?/w ? - 0=', '2 Beta Bob 1d DE Club 0 1? 1?/b ? - 0='])
    );
    assert.deepEqual(
      tournament.results.map((player) => player.scores),
      [['0'], ['0']]
    );
    for (const player of tournament.results) {
      assert.equal(player.games.length, 5);
      assert.equal(player.games[0]?.result, '?');
      assert.equal(player.games[1]?.round, 2);
      assert.deepEqual(player.games.slice(2), [null, null, null]);
    }
    assert.equal(tournament.results[0].games[1]?.color, 'white');
    assert.equal(tournament.results[1].games[1]?.color, 'black');
  });
});

describe('parseH9 time', () => {
  it('parses integer, fractional, and hour-based TM values into minutes', () => {
    for (const [raw, expected] of [
      ['90', 90],
      ['0', 0],
      ['82.5', 82.5],
      ['112.5', 112.5],
      ['2h', 120],
      ['3h', 180],
      ['1h45', 105],
      ['2h15', 135],
      ['2h30', 150],
      ['3h15', 195],
      [' 2H05 ', 125],
      ['1.5h', 90],
    ] as const) {
      assert.equal(parseH9(`; EV[Test]\n; TM[${raw}]`).time, expected);
    }
  });

  it('returns NaN for missing or empty TM values', () => {
    assert.ok(Number.isNaN(parseH9('; EV[Test]').time));
    assert.ok(Number.isNaN(parseH9('; EV[Test]\n; TM[]').time));
  });
});

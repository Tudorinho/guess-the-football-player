import { expect, test } from 'vitest';
import { addGuess, createGame } from './game';
import { shareText } from './share';
import { ENGLAND, FRANCE, makePlayer } from './testing';

const answer = makePlayer({ id: 'A', nation: ENGLAND, birthDate: '2000-01-01' });
const wrong = ['B', 'C', 'D', 'E', 'F', 'G'].map((id) =>
    makePlayer({ id, nation: FRANCE, league: 'Ligue 1', club: 'Lyon', birthDate: '2001-01-01' }),
);
const pool = [answer, ...wrong];
const url = 'https://example.test/';

test('shares the result as squares, without naming anyone', () => {
    const game = ['B', 'A'].reduce(addGuess, createGame({ mode: 'daily', date: '2027-01-04', answerId: 'A', pool }));

    expect(shareText(game, url)).toBe(
        'Guess the Football Player 2027-01-04 2/6\n🟨⬛⬛🟩🟨\n🟩🟩🟩🟩🟩\nhttps://example.test/',
    );
});

test('a loss shows X, and a practice game shows no date', () => {
    const game = ['B', 'C', 'D', 'E', 'F', 'G'].reduce(
        addGuess,
        createGame({ mode: 'practice', date: '2027-01-04', answerId: 'A', pool }),
    );

    expect(shareText(game, url).split('\n')[0]).toBe('Guess the Football Player Practice X/6');
});

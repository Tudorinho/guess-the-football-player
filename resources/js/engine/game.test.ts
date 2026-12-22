import { describe, expect, test } from 'vitest';
import { addGuess, createGame, gameStatus, MAX_GUESSES, pickPracticeAnswer, type Game } from './game';
import { makePlayer, seededRandom } from './testing';

const pool = ['A', 'B', 'C', 'D', 'E', 'F', 'G', 'H'].map((id) => makePlayer({ id }));
const start = (): Game => createGame({ mode: 'daily', date: '2027-01-04', answerId: 'A', pool });
const play = (ids: string[]): Game => ids.reduce(addGuess, start());

test('a game allows six guesses', () => {
    expect(MAX_GUESSES).toBe(6);
});

test('a new game has no guesses and only offers active players', () => {
    const retired = makePlayer({ id: 'R', active: false });
    const game = createGame({ mode: 'daily', date: '2027-01-04', answerId: 'A', pool: [...pool, retired] });

    expect(game.guessIds).toEqual([]);
    expect(game.pool).toEqual(pool);
    expect(gameStatus(game)).toBe('playing');
});

describe('gameStatus', () => {
    test('is won as soon as the answer is guessed, even with the last guess', () => {
        expect(gameStatus(play(['B', 'A']))).toBe('won');
        expect(gameStatus(play(['B', 'C', 'D', 'E', 'F', 'A']))).toBe('won');
    });

    test('is lost only after six wrong guesses', () => {
        expect(gameStatus(play(['B', 'C', 'D', 'E', 'F']))).toBe('playing');
        expect(gameStatus(play(['B', 'C', 'D', 'E', 'F', 'G']))).toBe('lost');
    });
});

describe('addGuess', () => {
    test('returns a new game and leaves the old one alone', () => {
        const before = start();
        const after = addGuess(before, 'B');

        expect(after.guessIds).toEqual(['B']);
        expect(before.guessIds).toEqual([]);
    });

    test('refuses repeated and unknown players', () => {
        expect(() => play(['B', 'B'])).toThrow('already guessed');
        expect(() => play(['nobody'])).toThrow('not in this game');
    });

    test('refuses guesses after the game has ended', () => {
        expect(() => play(['A', 'B'])).toThrow('over');
        expect(() => play(['B', 'C', 'D', 'E', 'F', 'G', 'H'])).toThrow('over');
    });
});

test('a practice answer is any active player except the daily answer', () => {
    const random = seededRandom(3);
    const players = [...pool.slice(0, 3), makePlayer({ id: 'R', active: false })];
    const answers = new Set(Array.from({ length: 200 }, () => pickPracticeAnswer(players, 'A', random)));

    expect([...answers].sort()).toEqual(['B', 'C']);
});

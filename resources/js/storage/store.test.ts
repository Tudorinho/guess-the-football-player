import { beforeEach, describe, expect, test } from 'vitest';
import { addGuess, createGame, type Game } from '../engine/game';
import { emptyStats, recordResult } from '../engine/stats';
import { makePlayer } from '../engine/testing';
import { createStore, type Store } from './store';

const KEY = 'guess-the-football-player:v1';
const today = '2027-01-04';
const pool = [makePlayer({ id: 'A' }), makePlayer({ id: 'B' })];
const game: Game = addGuess(createGame({ mode: 'daily', date: today, answerId: 'A', pool }), 'B');

let store: Store;

beforeEach(() => {
    localStorage.clear();
    store = createStore(() => localStorage);
});

describe('what was saved comes back', () => {
    test('the daily game', () => {
        store.saveDailyGame(game);
        expect(store.loadDailyGame(today)).toEqual(game);
    });

    test('the statistics', () => {
        const stats = recordResult(emptyStats(), { date: today, won: true, guesses: 2 }, today);
        store.saveStats(stats);
        expect(store.loadStats()).toEqual(stats);
    });

    test('the theme, as plain text under the key the page reads before painting', () => {
        store.saveTheme('dark');
        expect(store.loadTheme()).toBe('dark');
        expect(localStorage.getItem(`${KEY}:theme`)).toBe('dark');
    });
});

test('a first visit starts empty', () => {
    expect(store.loadDailyGame(today)).toBeNull();
    expect(store.loadStats()).toEqual(emptyStats());
    expect(store.loadTheme()).toBe('system');
});

test("yesterday's game is not today's", () => {
    store.saveDailyGame(game);
    expect(store.loadDailyGame('2027-01-05')).toBeNull();
});

describe('damaged data counts as no data', () => {
    const player = pool[0];

    test.each([
        ['broken JSON', '{"mode":'],
        ['another type', '42'],
        ['null', 'null'],
        ['a missing field', JSON.stringify({ ...game, guessIds: undefined })],
        ['a practice game', JSON.stringify({ ...game, mode: 'practice' })],
        ['an answer who is not in the game', JSON.stringify({ ...game, answerId: 'Z' })],
        ['a guess who is not in the game', JSON.stringify({ ...game, guessIds: ['Z'] })],
        ['a repeated guess', JSON.stringify({ ...game, guessIds: ['B', 'B'] })],
        ['a player without a nation', JSON.stringify({ ...game, pool: [{ ...player, nation: null }, pool[1]] })],
        ['a player without a birth date', JSON.stringify({ ...game, pool: [{ ...player, birthDate: 5 }, pool[1]] })],
    ])('in the game: %s', (_, saved) => {
        localStorage.setItem(`${KEY}:daily`, saved);
        expect(store.loadDailyGame(today)).toBeNull();
    });

    test.each([
        ['broken JSON', '{'],
        ['a missing field', JSON.stringify({ ...emptyStats(), won: undefined })],
        ['text instead of a number', JSON.stringify({ ...emptyStats(), played: '3' })],
        ['a short distribution', JSON.stringify({ ...emptyStats(), distribution: [1, 2] })],
        ['a wrong date', JSON.stringify({ ...emptyStats(), lastPlayedDate: 7 })],
    ])('in the statistics: %s', (_, saved) => {
        localStorage.setItem(`${KEY}:stats`, saved);
        expect(store.loadStats()).toEqual(emptyStats());
    });

    test('in the theme', () => {
        localStorage.setItem(`${KEY}:theme`, 'purple');
        expect(store.loadTheme()).toBe('system');
    });
});

describe('without working storage the game still runs', () => {
    const useEverything = (broken: Store): void => {
        broken.saveDailyGame(game);
        broken.saveStats(emptyStats());
        broken.saveTheme('dark');
    };

    test('when the browser blocks it', () => {
        const blocked = createStore(() => {
            throw new DOMException('Denied', 'SecurityError');
        });

        expect(() => useEverything(blocked)).not.toThrow();
        expect(blocked.loadDailyGame(today)).toBeNull();
        expect(blocked.loadStats()).toEqual(emptyStats());
        expect(blocked.loadTheme()).toBe('system');
    });

    test('when it is full', () => {
        const full = createStore(
            () =>
                ({
                    getItem: () => null,
                    setItem: () => {
                        throw new DOMException('Full', 'QuotaExceededError');
                    },
                }) as unknown as Storage,
        );

        expect(() => useEverything(full)).not.toThrow();
    });
});

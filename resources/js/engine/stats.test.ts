import { describe, expect, test } from 'vitest';
import { emptyStats, recordResult, visibleStreak, type Stats } from './stats';

const win = (stats: Stats, date: string, guesses = 3): Stats => recordResult(stats, { date, won: true, guesses }, date);
const lose = (stats: Stats, date: string): Stats => recordResult(stats, { date, won: false, guesses: 6 }, date);

test('a win is counted under its number of guesses', () => {
    expect(win(emptyStats(), '2027-01-04', 3)).toEqual({
        played: 1,
        won: 1,
        currentStreak: 1,
        bestStreak: 1,
        distribution: [0, 0, 1, 0, 0, 0],
        lastPlayedDate: '2027-01-04',
    });
});

test('a loss is counted as played and ends the streak, but keeps the best one', () => {
    const stats = lose(win(win(emptyStats(), '2027-01-04'), '2027-01-05'), '2027-01-06');

    expect(stats).toMatchObject({ played: 3, won: 2, currentStreak: 0, bestStreak: 2 });
    expect(stats.distribution).toEqual([0, 0, 2, 0, 0, 0]);
});

test('the streak grows on consecutive dates and restarts after a missed one', () => {
    const two = win(win(emptyStats(), '2027-01-04'), '2027-01-05');

    expect(two.currentStreak).toBe(2);
    expect(win(two, '2027-01-07')).toMatchObject({ currentStreak: 1, bestStreak: 2 });
});

test('a date that was already counted, or an earlier one, changes nothing', () => {
    const stats = win(emptyStats(), '2027-01-05');

    expect(win(stats, '2027-01-05')).toEqual(stats);
    expect(lose(stats, '2027-01-04')).toEqual(stats);
});

test('a game played with the clock set ahead does not block the days that follow', () => {
    const ahead = win(emptyStats(), '2027-06-01');

    expect(win(ahead, '2027-01-05')).toMatchObject({ played: 2, currentStreak: 1, lastPlayedDate: '2027-01-05' });
});

test('flying west does not count a date twice', () => {
    const stats = win(win(emptyStats(), '2027-01-04'), '2027-01-05');

    expect(win(stats, '2027-01-04')).toEqual(stats);
});

describe('visibleStreak', () => {
    const stats = win(win(emptyStats(), '2027-01-04'), '2027-01-05');

    test('stays until today can no longer continue it', () => {
        expect(visibleStreak(stats, '2027-01-05')).toBe(2);
        expect(visibleStreak(stats, '2027-01-06')).toBe(2);
        expect(visibleStreak(stats, '2027-01-07')).toBe(0);
    });

    test('is zero before the first game', () => {
        expect(visibleStreak(emptyStats(), '2027-01-07')).toBe(0);
    });
});

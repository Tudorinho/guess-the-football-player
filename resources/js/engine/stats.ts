import { addDays } from './dates';
import { MAX_GUESSES } from './game';
import type { DateKey } from './types';

export interface Stats {
    played: number;
    won: number;
    currentStreak: number;
    bestStreak: number;
    /** Wins by number of guesses; the first entry counts wins in one. */
    distribution: number[];
    lastPlayedDate: DateKey | null;
}

export interface DailyResult {
    date: DateKey;
    won: boolean;
    guesses: number;
}

export function emptyStats(): Stats {
    return {
        played: 0,
        won: 0,
        currentStreak: 0,
        bestStreak: 0,
        distribution: Array.from({ length: MAX_GUESSES }, () => 0),
        lastPlayedDate: null,
    };
}

/** Counts each date once, so a reload or a second tab cannot record the same game again. */
export function recordResult(stats: Stats, { date, won, guesses }: DailyResult, today: DateKey): Stats {
    // A last date in the future comes from a device whose clock was wrong. One day ahead is real,
    // though: it happens to people who travel west.
    const { lastPlayedDate } = stats;

    if (lastPlayedDate !== null && lastPlayedDate <= addDays(today, 1) && date <= lastPlayedDate) {
        return stats;
    }

    const continues = stats.lastPlayedDate === addDays(date, -1);
    const currentStreak = won ? (continues ? stats.currentStreak : 0) + 1 : 0;

    return {
        played: stats.played + 1,
        won: stats.won + (won ? 1 : 0),
        currentStreak,
        bestStreak: Math.max(stats.bestStreak, currentStreak),
        distribution: stats.distribution.map((count, index) => (won && index === guesses - 1 ? count + 1 : count)),
        lastPlayedDate: date,
    };
}

/** The stored streak only changes when a game ends, so a missed day has to be noticed here. */
export function visibleStreak(stats: Stats, today: DateKey): number {
    const isAlive = stats.lastPlayedDate !== null && stats.lastPlayedDate >= addDays(today, -1);

    return isAlive ? stats.currentStreak : 0;
}

import { MAX_GUESSES, type Game } from '../engine/game';
import { emptyStats, type Stats } from '../engine/stats';
import type { DateKey, Player } from '../engine/types';

export type Theme = 'system' | 'light' | 'dark';

export interface Store {
    loadDailyGame(today: DateKey): Game | null;
    saveDailyGame(game: Game): void;
    loadStats(): Stats;
    saveStats(stats: Stats): void;
    loadTheme(): Theme;
    saveTheme(theme: Theme): void;
}

/**
 * All GitHub Pages projects of one account share the same storage, hence the prefix. The version
 * changes with the shape of the data, so that old data is left behind instead of misread.
 */
const PREFIX = 'guess-the-football-player:v1';

/** Takes a function, because in some browsers merely touching blocked storage throws. */
export function createStore(getStorage: () => Storage): Store {
    const read = (key: string): string | null => {
        try {
            return getStorage().getItem(`${PREFIX}:${key}`);
        } catch {
            return null;
        }
    };

    const write = (key: string, value: string): void => {
        try {
            getStorage().setItem(`${PREFIX}:${key}`, value);
        } catch {
            // Blocked or full storage: play on without saving.
        }
    };

    return {
        loadDailyGame(today) {
            const game = parse(read('daily'));
            return isDailyGame(game) && game.date === today ? game : null;
        },
        saveDailyGame: (game) => write('daily', JSON.stringify(game)),
        loadStats() {
            const stats = parse(read('stats'));
            return isStats(stats) ? stats : emptyStats();
        },
        saveStats: (stats) => write('stats', JSON.stringify(stats)),
        loadTheme() {
            const theme = read('theme');
            return theme === 'light' || theme === 'dark' ? theme : 'system';
        },
        saveTheme: (theme) => write('theme', theme),
    };
}

function parse(json: string | null): unknown {
    try {
        return json === null ? null : JSON.parse(json);
    } catch {
        return null;
    }
}

function isRecord(value: unknown): value is Record<string, unknown> {
    return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function hasStrings(value: unknown, keys: string[]): value is Record<string, unknown> {
    return isRecord(value) && keys.every((key) => typeof value[key] === 'string');
}

function isPlayer(value: unknown): value is Player {
    return (
        hasStrings(value, ['id', 'name', 'birthDate', 'club', 'league', 'position']) &&
        hasStrings(value.nation, ['code', 'name', 'confederation'])
    );
}

function isDailyGame(value: unknown): value is Game {
    if (!hasStrings(value, ['date', 'answerId']) || value.mode !== 'daily') {
        return false;
    }

    const { pool, guessIds, answerId } = value;

    if (!Array.isArray(pool) || !pool.every(isPlayer) || !Array.isArray(guessIds)) {
        return false;
    }

    const ids = new Set(pool.map((player) => player.id));

    return (
        ids.has(answerId as string) &&
        guessIds.every((id) => ids.has(id as string)) &&
        new Set(guessIds).size === guessIds.length &&
        guessIds.length <= MAX_GUESSES
    );
}

function isStats(value: unknown): value is Stats {
    return (
        isRecord(value) &&
        [value.played, value.won, value.currentStreak, value.bestStreak].every(Number.isInteger) &&
        Array.isArray(value.distribution) &&
        value.distribution.length === MAX_GUESSES &&
        value.distribution.every(Number.isInteger) &&
        (value.lastPlayedDate === null || typeof value.lastPlayedDate === 'string')
    );
}

import type { Nation, Player } from './types';

export const ENGLAND: Nation = { code: 'ENG', name: 'England', confederation: 'UEFA' };
export const FRANCE: Nation = { code: 'FRA', name: 'France', confederation: 'UEFA' };
export const BRAZIL: Nation = { code: 'BRA', name: 'Brazil', confederation: 'CONMEBOL' };

/** Builds a player for tests; only the fields that matter to the test need to be given. */
export function makePlayer(overrides: Partial<Player> = {}): Player {
    return {
        id: 'P1',
        name: 'Test Player',
        birthDate: '2000-01-01',
        nation: ENGLAND,
        club: 'Arsenal',
        league: 'Premier League',
        position: 'FW',
        active: true,
        ...overrides,
    };
}

/** A repeatable source of randomness (mulberry32). */
export function seededRandom(seed: number): () => number {
    let state = seed;

    return () => {
        state = (state + 0x6d2b79f5) | 0;
        let mixed = Math.imul(state ^ (state >>> 15), 1 | state);
        mixed = (mixed + Math.imul(mixed ^ (mixed >>> 7), 61 | mixed)) ^ mixed;
        return ((mixed ^ (mixed >>> 14)) >>> 0) / 2 ** 32;
    };
}

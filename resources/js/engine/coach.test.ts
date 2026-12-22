import { describe, expect, test } from 'vitest';
import { bestGuess, coachReport, expectedRemaining, remainingCandidates } from './coach';
import { compare } from './compare';
import { BRAZIL, ENGLAND, FRANCE, makePlayer, seededRandom } from './testing';

const date = '2027-01-04';

// Identical except for the club: two at X, two at Y, one at Z.
const A = makePlayer({ id: 'A', club: 'X' });
const B = makePlayer({ id: 'B', club: 'X' });
const C = makePlayer({ id: 'C', club: 'Y' });
const D = makePlayer({ id: 'D', club: 'Y' });
const E = makePlayer({ id: 'E', club: 'Z' });

test('remainingCandidates keeps the players who would have given the same feedback', () => {
    expect(remainingCandidates([A, B, C, D], C, compare(C, B, date), date)).toEqual([A, B]);
    expect(remainingCandidates([A, B, C, D], C, compare(C, C, date), date)).toEqual([C]);
});

describe('expectedRemaining', () => {
    test('averages the group sizes by how likely each group is', () => {
        // Guessing A splits the four into {A}, {B} and {C, D}: (1 + 1 + 4) / 4.
        expect(expectedRemaining(A, [A, B, C, D], date)).toBe(1.5);
    });

    test('a guess that tells nothing leaves everyone', () => {
        expect(expectedRemaining(E, [A, B, C, D], date)).toBe(4);
    });
});

describe('bestGuess', () => {
    test('leaves the fewest players on average, then takes the lowest id', () => {
        expect(bestGuess([E, D, C, B, A], [A, B, C, D], date)).toEqual({ playerId: 'A', expected: 1.5 });
    });

    test('prefers a player who can still be the answer when the numbers are equal', () => {
        expect(bestGuess([A, B, C], [B, C], date)).toEqual({ playerId: 'B', expected: 1 });
    });

    test('is the answer itself once only one player is left', () => {
        expect(bestGuess([A, B, C], [C], date)).toEqual({ playerId: 'C', expected: 1 });
    });
});

test('coachReport follows the game guess by guess', () => {
    expect(coachReport([A, B, C, D], ['C', 'B'], 'B', date)).toEqual([
        { guessId: 'C', before: 4, after: 2, expected: 1.5, best: { playerId: 'A', expected: 1.5 } },
        { guessId: 'B', before: 2, after: 1, expected: 1, best: { playerId: 'A', expected: 1 } },
    ]);
});

test('the answer always stays among the remaining candidates', () => {
    const random = seededRandom(7);
    const pick = <T>(items: readonly T[]): T => items[Math.floor(random() * items.length)] as T;
    const pool = Array.from({ length: 40 }, (_, index) =>
        makePlayer({
            id: `P${index}`,
            nation: pick([ENGLAND, FRANCE, BRAZIL]),
            club: pick(['X', 'Y', 'Z']),
            league: pick(['L1', 'L2']),
            position: pick(['GK', 'DF', 'MF', 'FW']),
            birthDate: `${1988 + Math.floor(random() * 18)}-06-15`,
        }),
    );

    for (let game = 0; game < 100; game++) {
        const answer = pick(pool);
        let candidates = pool;

        for (let turn = 0; turn < 6; turn++) {
            const guess = pick(pool);
            candidates = remainingCandidates(candidates, guess, compare(guess, answer, date), date);
            expect(candidates).toContain(answer);
        }
    }
});

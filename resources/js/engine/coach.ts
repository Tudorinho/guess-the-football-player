import { compare, feedbackKey, type Feedback } from './compare';
import type { DateKey, Player } from './types';

export interface RatedGuess {
    playerId: string;
    /** How many players this guess leaves on average. */
    expected: number;
}

export interface CoachTurn {
    guessId: string;
    before: number;
    after: number;
    expected: number;
    best: RatedGuess;
}

/** The players who would have produced exactly this feedback, had they been the answer. */
export function remainingCandidates(
    candidates: Player[],
    guess: Player,
    feedback: Feedback,
    date: DateKey,
): Player[] {
    const key = feedbackKey(feedback);

    return candidates.filter((candidate) => feedbackKey(compare(guess, candidate, date)) === key);
}

export function expectedRemaining(guess: Player, candidates: Player[], date: DateKey): number {
    return sumOfSquares(guess, candidates, date) / candidates.length;
}

/** Expects at least one candidate, all of them in the pool. */
export function bestGuess(pool: Player[], candidates: Player[], date: DateKey): RatedGuess {
    const possible = new Set(candidates.map((candidate) => candidate.id));
    let best: { id: string; score: number } | null = null;

    for (const guess of pool) {
        // Whole numbers, so that equal guesses are exactly equal.
        const score = sumOfSquares(guess, candidates, date);
        const isBetter =
            best === null ||
            score < best.score ||
            (score === best.score && winsTie(guess.id, best.id, possible));

        if (isBetter) {
            best = { id: guess.id, score };
        }
    }

    if (best === null) {
        throw new Error('Cannot pick a guess from an empty pool.');
    }

    return { playerId: best.id, expected: best.score / candidates.length };
}

export function coachReport(pool: Player[], guessIds: string[], answerId: string, date: DateKey): CoachTurn[] {
    const players = new Map(pool.map((player) => [player.id, player]));
    const find = (id: string): Player => {
        const player = players.get(id);
        if (!player) throw new Error(`Player ${id} is not in the pool.`);
        return player;
    };

    const answer = find(answerId);
    let candidates = pool;

    return guessIds.map((guessId) => {
        const guess = find(guessId);
        const before = candidates;
        candidates = remainingCandidates(before, guess, compare(guess, answer, date), date);

        return {
            guessId,
            before: before.length,
            after: candidates.length,
            expected: expectedRemaining(guess, before, date),
            best: bestGuess(pool, before, date),
        };
    });
}

/**
 * Each possible feedback puts some candidates in one group. A candidate is the answer with equal
 * chance, so a group of size g comes up g times in n and leaves g players: Σ g² / n on average.
 */
function sumOfSquares(guess: Player, candidates: Player[], date: DateKey): number {
    const groups = new Map<string, number>();

    for (const candidate of candidates) {
        const key = feedbackKey(compare(guess, candidate, date));
        groups.set(key, (groups.get(key) ?? 0) + 1);
    }

    return [...groups.values()].reduce((sum, size) => sum + size * size, 0);
}

function winsTie(id: string, bestId: string, possible: ReadonlySet<string>): boolean {
    if (possible.has(id) !== possible.has(bestId)) {
        return possible.has(id);
    }

    return id < bestId;
}

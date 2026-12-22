import { readFileSync } from 'node:fs';
import { bestGuess, remainingCandidates } from '../resources/js/engine/coach';
import { compare, feedbackKey } from '../resources/js/engine/compare';
import { MAX_GUESSES } from '../resources/js/engine/game';
import type { DateKey, Player } from '../resources/js/engine/types';

// Plays every active player as the answer, always taking the coach's best guess, to check that the
// game can be won. Answers that give the same feedback share a branch, so each position is solved once.

const read = <T>(file: string): T =>
    JSON.parse(readFileSync(new URL(`../resources/data/${file}`, import.meta.url), 'utf8')) as T;

const pool = read<Player[]>('players.json').filter((player) => player.active);
const { refreshedOn: date } = read<{ refreshedOn: DateKey }>('meta.json');
const guessesNeeded: { player: Player; guesses: number }[] = [];

function solve(candidates: Player[], turn: number): void {
    const { playerId } = bestGuess(pool, candidates, date);
    const guess = pool.find((player) => player.id === playerId) as Player;
    const seen = new Set<string>();

    for (const answer of candidates) {
        const feedback = compare(guess, answer, date);

        if (feedback.correct) {
            guessesNeeded.push({ player: answer, guesses: turn });
        } else if (!seen.has(feedbackKey(feedback))) {
            seen.add(feedbackKey(feedback));
            solve(remainingCandidates(candidates, guess, feedback, date), turn + 1);
        }
    }
}

solve(pool, 1);

const first = bestGuess(pool, pool, date);
const total = guessesNeeded.reduce((sum, { guesses }) => sum + guesses, 0);
const failed = guessesNeeded.filter(({ guesses }) => guesses > MAX_GUESSES);
const longest = Math.max(...guessesNeeded.map(({ guesses }) => guesses));

console.log(`Players: ${pool.length}`);
console.log(
    `Best first guess: ${pool.find(({ id }) => id === first.playerId)?.name}, leaving ${first.expected.toFixed(1)} on average`,
);
console.log(`Average guesses: ${(total / pool.length).toFixed(2)}`);

for (let guesses = 1; guesses <= longest; guesses++) {
    console.log(`  ${guesses}: ${guessesNeeded.filter((result) => result.guesses === guesses).length}`);
}

console.log(`Not found within ${MAX_GUESSES} guesses: ${((failed.length / pool.length) * 100).toFixed(1)}%`);

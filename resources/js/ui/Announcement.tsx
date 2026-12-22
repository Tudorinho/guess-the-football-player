import type { JSX } from 'react';
import { compare } from '../engine/compare';
import { gameStatus, MAX_GUESSES, type Game } from '../engine/game';
import { describeDetails } from './describe';

/**
 * Reads the latest guess out to people who cannot see the grid. It always stays on the page, because
 * screen readers only notice changes inside an element they already know. The end of the game is
 * read out by moving the focus to the result instead.
 */
export function Announcement({ game }: { game: Game }): JSX.Element {
    return (
        <p role="status" className="sr-only">
            {gameStatus(game) === 'playing' ? describeLatestGuess(game) : ''}
        </p>
    );
}

function describeLatestGuess({ pool, guessIds, answerId, date }: Game): string {
    const guess = pool.find((player) => player.id === guessIds.at(-1));
    const answer = pool.find((player) => player.id === answerId);

    if (!guess || !answer) {
        return '';
    }

    const left = MAX_GUESSES - guessIds.length;
    const details = describeDetails(guess, compare(guess, answer, date), date).map(({ label }) => label);

    return [`${guess.name}: wrong player`, ...details, `${left} ${left === 1 ? 'guess' : 'guesses'} left`, '']
        .join('. ')
        .trim();
}

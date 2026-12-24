import { useMemo, type JSX } from 'react';
import { coachReport, type CoachTurn } from '../engine/coach';
import type { Game } from '../engine/game';

const number = new Intl.NumberFormat('en', { maximumFractionDigits: 1 });

/** Rates every guess of a finished game. */
export function CoachReport({ game }: { game: Game }): JSX.Element {
    const { pool, guessIds, answerId, date } = game;
    const turns = useMemo(() => coachReport(pool, guessIds, answerId, date), [pool, guessIds, answerId, date]);
    const names = new Map(pool.map((player) => [player.id, player.name]));

    return (
        <section aria-labelledby="coach-heading" className="mx-auto max-w-5xl px-4 pb-10">
            <h2 id="coach-heading" className="font-display text-xl md:text-2xl">
                How good were your guesses?
            </h2>
            <p className="mt-2 max-w-[60ch] text-soft">
                After a good guess, only a few players can still be the answer. The average is how many a guess usually
                leaves. If yours left fewer, you were lucky.
            </p>
            <ol className="mt-5 space-y-1.5">
                {turns.map((turn) => (
                    <li key={turn.guessId} className="flex items-center gap-4 rounded-md bg-paper px-4 py-3">
                        <span
                            aria-hidden="true"
                            className="w-14 shrink-0 text-center font-display text-2xl leading-none"
                        >
                            {turn.after}
                            <span className="mt-1 block font-sans text-xs font-medium text-soft">left</span>
                        </span>
                        <p className="max-w-[65ch]">
                            {describeTurn(
                                turn,
                                { guess: names.get(turn.guessId) ?? '', best: names.get(turn.best.playerId) ?? '' },
                                turn.guessId === answerId,
                            )}
                        </p>
                    </li>
                ))}
            </ol>
        </section>
    );
}

export function describeTurn(
    { before, after, expected, best }: CoachTurn,
    names: { guess: string; best: string },
    isAnswer: boolean,
): string {
    if (before === 1) {
        return isAnswer
            ? 'Correct! He was the only player still possible.'
            : `${names.guess} couldn't be the answer: only ${names.best} was still possible.`;
    }

    // Compared as shown, so the coach never prefers a guess that looks equally good.
    const isBest = number.format(expected) === number.format(best.expected);

    return [
        isAnswer
            ? `Correct! There were still ${before} possible players.`
            : before === after
              ? `After ${names.guess}, all ${before} players could still be the answer.`
              : `After ${names.guess}, ${after === 1 ? 'only 1' : after} of ${before} players could still be the answer.`,
        `The average for this guess is ${number.format(expected)}.`,
        isBest
            ? 'There was no better guess.'
            : `The best guess was ${names.best}, with an average of ${number.format(best.expected)}.`,
    ].join(' ');
}

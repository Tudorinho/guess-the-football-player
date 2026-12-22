import type { JSX } from 'react';
import { MAX_GUESSES, type Mode } from '../engine/game';
import type { Player } from '../engine/types';
import { GuessGrid } from './GuessGrid';
import { MysterySticker } from './MysterySticker';
import { PlayerSearch } from './PlayerSearch';
import { useGame, type GameDeps } from './useGame';

const MODES: { mode: Mode; label: string }[] = [
    { mode: 'daily', label: 'Daily' },
    { mode: 'practice', label: 'Practice' },
];

const BUTTON = 'rounded-md bg-close px-4 py-2.5 font-semibold text-close-ink hover:brightness-105';

export function App({ deps }: { deps: GameDeps }): JSX.Element {
    const { mode, setMode, game, status, guess, newPractice, canStartToday, startToday } = useGame(deps);
    const answer = game.pool.find((player) => player.id === game.answerId) as Player;
    const isOver = status !== 'playing';

    return (
        <>
            <header className="bg-cover text-white">
                <div className="mx-auto flex max-w-5xl flex-wrap items-center justify-between gap-x-6 gap-y-3 px-4 py-4">
                    <h1 className="font-display text-2xl md:text-3xl">Guess the Player</h1>
                    <div className="flex rounded-md bg-black/25 p-1">
                        {MODES.map(({ mode: option, label }) => (
                            <button
                                key={option}
                                type="button"
                                aria-pressed={mode === option}
                                onClick={() => setMode(option)}
                                className="rounded px-3 py-1.5 font-semibold aria-pressed:bg-white aria-pressed:text-[#14204d]"
                            >
                                {label}
                            </button>
                        ))}
                    </div>
                </div>
                <div aria-hidden="true" className="*:h-1.5">
                    <div className="bg-stripe-1" />
                    <div className="bg-stripe-2" />
                    <div className="bg-stripe-3" />
                </div>
            </header>

            <main>
                {/* The sticker lies across the edge of the cover. */}
                <div className="bg-linear-to-b from-cover from-72% to-transparent to-72%">
                    <section className="mx-auto grid max-w-5xl grid-cols-[6.5rem_1fr] gap-x-5 px-4 pt-6 md:grid-cols-[12rem_1fr] md:gap-x-10">
                        <MysterySticker player={isOver ? answer : null} date={game.date} />
                        <div className="min-w-0 text-white md:pt-4">
                            {isOver ? (
                                <div aria-live="polite">
                                    <h2 className="font-display text-lg text-balance md:text-3xl">
                                        {status === 'won'
                                            ? `You found him in ${game.guessIds.length}`
                                            : `It was ${answer.name}`}
                                    </h2>
                                    <div className="mt-4 flex flex-wrap gap-3">
                                        {canStartToday && (
                                            <button type="button" className={BUTTON} onClick={startToday}>
                                                Play today&apos;s puzzle
                                            </button>
                                        )}
                                        {mode === 'practice' && (
                                            <button type="button" className={BUTTON} onClick={newPractice}>
                                                Practise with another player
                                            </button>
                                        )}
                                    </div>
                                </div>
                            ) : (
                                <>
                                    <p className="mb-3 text-lg md:text-xl">
                                        Guess {game.guessIds.length + 1} of {MAX_GUESSES}
                                    </p>
                                    <PlayerSearch
                                        key={`${mode}-${game.date}-${game.answerId}`}
                                        pool={game.pool}
                                        guessedIds={game.guessIds}
                                        onGuess={guess}
                                    />
                                </>
                            )}
                        </div>
                    </section>
                </div>

                <div className="mx-auto max-w-5xl px-4 py-8">
                    <GuessGrid game={game} />
                </div>
            </main>
        </>
    );
}

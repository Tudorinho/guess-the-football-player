import { useEffect, useRef, useState, type JSX } from 'react';
import { MAX_GUESSES, type Mode } from '../engine/game';
import type { Player } from '../engine/types';
import { Announcement } from './Announcement';
import { CoachReport } from './CoachReport';
import { Footer } from './Footer';
import { GuessGrid } from './GuessGrid';
import { HelpDialog } from './HelpDialog';
import { Icon } from './Icons';
import { MysterySticker } from './MysterySticker';
import { PlayerSearch } from './PlayerSearch';
import { ShareButton } from './ShareButton';
import { StatsDialog } from './StatsDialog';
import { useGame, type GameDeps } from './useGame';
import { useTheme } from './useTheme';

const MODES: { mode: Mode; label: string }[] = [
    { mode: 'daily', label: 'Daily' },
    { mode: 'practice', label: 'Practice' },
];

const ICON_BUTTON = 'grid size-10 place-items-center rounded-md hover:bg-black/25';

const BUTTON = 'rounded-md bg-close px-4 py-2.5 font-semibold text-close-ink hover:brightness-105';

export function App({ deps }: { deps: GameDeps }): JSX.Element {
    const { mode, setMode, game, status, guess, newPractice, stats, today, canStartToday, startToday } = useGame(deps);
    const { theme, nextTheme } = useTheme(deps.store);
    const [dialog, setDialog] = useState<'help' | 'stats' | null>(null);
    const closeDialog = (): void => setDialog(null);
    const answer = game.pool.find((player) => player.id === game.answerId) as Player;
    const isOver = status !== 'playing';
    const gameKey = `${game.mode}-${game.date}-${game.answerId}`;

    // The search disappears when a game ends, and the focus with it; move it to the result.
    const resultHeading = useRef<HTMLHeadingElement>(null);
    const lastPlaying = useRef<string | null>(null);
    useEffect(() => {
        if (isOver && lastPlaying.current === gameKey) resultHeading.current?.focus();
        lastPlaying.current = isOver ? null : gameKey;
    }, [gameKey, isOver]);

    // The button that starts a new game disappears too; continue in its search.
    const [focusSearch, setFocusSearch] = useState(false);
    const startWith = (start: () => void) => () => {
        setFocusSearch(true);
        start();
    };

    return (
        <>
            <header className="bg-cover text-white">
                <div className="mx-auto flex max-w-5xl flex-wrap items-center justify-between gap-x-6 gap-y-3 px-4 py-4">
                    <h1 className="font-display text-2xl md:text-3xl">Guess the Football Player</h1>
                    <div className="flex items-center gap-1">
                        <div className="mr-2 flex rounded-md bg-black/25 p-1">
                            {MODES.map(({ mode: option, label }) => (
                                <button
                                    key={option}
                                    type="button"
                                    aria-pressed={mode === option}
                                    onClick={() => {
                                        setFocusSearch(false);
                                        setMode(option);
                                    }}
                                    className="rounded px-3 py-1.5 font-semibold aria-pressed:bg-white aria-pressed:text-[#14204d]"
                                >
                                    {label}
                                </button>
                            ))}
                        </div>
                        <button
                            type="button"
                            aria-label="How to play"
                            className={ICON_BUTTON}
                            onClick={() => setDialog('help')}
                        >
                            <Icon name="help" className="size-5" />
                        </button>
                        <button
                            type="button"
                            aria-label="Statistics"
                            className={ICON_BUTTON}
                            onClick={() => setDialog('stats')}
                        >
                            <Icon name="stats" className="size-5" />
                        </button>
                        <button
                            type="button"
                            aria-label={`Theme: ${theme}`}
                            title={`Theme: ${theme}`}
                            className={ICON_BUTTON}
                            onClick={nextTheme}
                        >
                            <Icon name={theme} className="size-5" />
                        </button>
                    </div>
                </div>
                <div aria-hidden="true" className="*:h-1.5">
                    <div className="bg-stripe-1" />
                    <div className="bg-stripe-2" />
                    <div className="bg-stripe-3" />
                </div>
            </header>

            <main>
                <Announcement game={game} />
                {/* The cover ends 3.5rem early, so the sticker lies across its edge but the white text never does. */}
                <div className="bg-linear-to-b from-cover from-[calc(100%-3.5rem)] to-transparent to-[calc(100%-3.5rem)]">
                    <section className="mx-auto grid max-w-5xl grid-cols-[6.5rem_1fr] gap-x-5 px-4 pt-6 md:grid-cols-[12rem_1fr] md:gap-x-10">
                        <MysterySticker player={isOver ? answer : null} date={game.date} />
                        <div className="min-w-0 pb-18 text-white md:pt-4">
                            {isOver ? (
                                <div>
                                    <h2
                                        ref={resultHeading}
                                        tabIndex={-1}
                                        className="font-display text-lg text-balance outline-none md:text-3xl"
                                    >
                                        {status === 'won'
                                            ? `You found him in ${game.guessIds.length} ${game.guessIds.length === 1 ? 'guess' : 'guesses'}`
                                            : `It was ${answer.name}`}
                                    </h2>
                                    {mode === 'daily' && !canStartToday && (
                                        <p className="mt-2">Come back tomorrow for a new player.</p>
                                    )}
                                    <div className="mt-4 flex flex-wrap items-start gap-3">
                                        <ShareButton key={gameKey} game={game} className={BUTTON} />
                                        {canStartToday && (
                                            <button type="button" className={BUTTON} onClick={startWith(startToday)}>
                                                Play today&apos;s game
                                            </button>
                                        )}
                                        {mode === 'practice' && (
                                            <button type="button" className={BUTTON} onClick={startWith(newPractice)}>
                                                Guess another player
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
                                        key={gameKey}
                                        autoFocus={focusSearch}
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
                {isOver && <CoachReport game={game} />}
            </main>
            <Footer refreshedOn={deps.refreshedOn} />
            {dialog === 'help' && <HelpDialog onClose={closeDialog} />}
            {dialog === 'stats' && <StatsDialog stats={stats} today={today} onClose={closeDialog} />}
        </>
    );
}

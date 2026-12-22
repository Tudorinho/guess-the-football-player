import { useCallback, useEffect, useMemo, useState } from 'react';
import { dailyAnswerId } from '../engine/daily';
import { toDateKey } from '../engine/dates';
import {
    addGuess,
    createGame,
    gameStatus,
    pickPracticeAnswer,
    type Game,
    type GameStatus,
    type Mode,
} from '../engine/game';
import { recordResult, type Stats } from '../engine/stats';
import type { DateKey, Player, Schedule } from '../engine/types';
import type { Store } from '../storage/store';

export interface GameDeps {
    players: Player[];
    schedule: Schedule;
    refreshedOn: DateKey;
    store: Store;
    now: () => Date;
    random: () => number;
}

export interface GameState {
    mode: Mode;
    setMode(mode: Mode): void;
    game: Game;
    status: GameStatus;
    guess(playerId: string): void;
    newPractice(): void;
    stats: Stats;
    today: DateKey;
    /** The game on screen is from an earlier day and over, while today's puzzle is waiting. */
    canStartToday: boolean;
    startToday(): void;
}

export function useGame({ players, schedule, store, now, random }: GameDeps): GameState {
    const activeIds = useMemo(
        () => new Set(players.filter((player) => player.active).map((player) => player.id)),
        [players],
    );

    const openDaily = useCallback(
        (date: DateKey): Game =>
            store.loadDailyGame(date) ??
            createGame({ mode: 'daily', date, answerId: dailyAnswerId(schedule, date, activeIds), pool: players }),
        [activeIds, players, schedule, store],
    );

    const [mode, setMode] = useState<Mode>('daily');
    const [today, setToday] = useState(() => toDateKey(now()));
    const [daily, setDaily] = useState(() => openDaily(today));
    const [practice, setPractice] = useState<Game | null>(null);
    const [stats, setStats] = useState(() => store.loadStats());

    // The page may stay open past midnight; look at the clock again whenever someone returns to it.
    useEffect(() => {
        const checkDate = (): void => {
            const date = toDateKey(now());
            setToday(date);
            setDaily((current) => (current.date !== date && current.guessIds.length === 0 ? openDaily(date) : current));
        };

        window.addEventListener('focus', checkDate);
        document.addEventListener('visibilitychange', checkDate);

        return () => {
            window.removeEventListener('focus', checkDate);
            document.removeEventListener('visibilitychange', checkDate);
        };
    }, [now, openDaily]);

    const newPractice = (): void => {
        const answerId = pickPracticeAnswer(players, dailyAnswerId(schedule, today, activeIds), random);
        setPractice(createGame({ mode: 'practice', date: today, answerId, pool: players }));
    };

    const guessDaily = (playerId: string): void => {
        const next = addGuess(daily, playerId);
        const date = toDateKey(now());
        setDaily(next);
        setToday(date);

        // A game from an earlier day is not saved: another tab may already have today's.
        if (next.date === date) {
            store.saveDailyGame(next);
        }

        const status = gameStatus(next);

        if (status !== 'playing') {
            // Read the statistics again, because another tab may have changed them.
            const result = { date: next.date, won: status === 'won', guesses: next.guessIds.length };
            const updated = recordResult(store.loadStats(), result);
            store.saveStats(updated);
            setStats(updated);
        }
    };

    const game = mode === 'practice' && practice ? practice : daily;
    const status = gameStatus(game);

    return {
        mode,
        setMode(next) {
            if (next === 'practice' && !practice) {
                newPractice();
            }
            setMode(next);
        },
        game,
        status,
        guess(playerId) {
            if (mode === 'practice' && practice) {
                setPractice(addGuess(practice, playerId));
            } else {
                guessDaily(playerId);
            }
        },
        newPractice,
        stats,
        today,
        canStartToday: game.mode === 'daily' && game.date !== today && status !== 'playing',
        startToday: () => setDaily(openDaily(today)),
    };
}

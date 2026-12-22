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

    // The page may stay open past midnight, or next to a second tab with the same game.
    useEffect(() => {
        const catchUp = (): void => {
            const date = toDateKey(now());
            setToday(date);
            setDaily((current) =>
                current.date !== date && current.guessIds.length === 0
                    ? openDaily(date)
                    : (store.loadDailyGame(current.date) ?? current),
            );
            setStats((current) => latestStats(store, current));
        };

        window.addEventListener('focus', catchUp);
        window.addEventListener('storage', catchUp);
        document.addEventListener('visibilitychange', catchUp);

        return () => {
            window.removeEventListener('focus', catchUp);
            window.removeEventListener('storage', catchUp);
            document.removeEventListener('visibilitychange', catchUp);
        };
    }, [now, openDaily, store]);

    const newPractice = (): void => {
        const answerId = pickPracticeAnswer(players, dailyAnswerId(schedule, today, activeIds), random);
        setPractice(createGame({ mode: 'practice', date: today, answerId, pool: players }));
    };

    const guessDaily = (playerId: string): void => {
        const date = toDateKey(now());
        const current = store.loadDailyGame(daily.date) ?? daily;
        setToday(date);

        // Another tab may have finished this game, or guessed this player, in the meantime.
        if (gameStatus(current) !== 'playing' || current.guessIds.includes(playerId)) {
            setDaily(current);
            setStats(latestStats(store, stats));
            return;
        }

        const next = addGuess(current, playerId);
        setDaily(next);

        // A game from an earlier day is not saved: another tab may already have today's.
        if (next.date === date) {
            store.saveDailyGame(next);
        }

        const status = gameStatus(next);

        if (status !== 'playing') {
            const result = { date: next.date, won: status === 'won', guesses: next.guessIds.length };
            const updated = recordResult(latestStats(store, stats), result, date);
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

/** What another tab may have saved; without working storage, what this page remembers. */
function latestStats(store: Store, current: Stats): Stats {
    const saved = store.loadStats();

    return saved.lastPlayedDate === null ? current : saved;
}

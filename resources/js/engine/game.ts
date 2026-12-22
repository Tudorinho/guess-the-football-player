import type { DateKey, Player } from './types';

export const MAX_GUESSES = 6;

export type Mode = 'daily' | 'practice';

export type GameStatus = 'playing' | 'won' | 'lost';

export interface Game {
    mode: Mode;
    /** The puzzle date. Ages are worked out for this day, whenever the game is viewed. */
    date: DateKey;
    answerId: string;
    guessIds: string[];
    /** The players as they were when the game started, so new data cannot change its feedback. */
    pool: Player[];
}

export function createGame(input: Omit<Game, 'guessIds'>): Game {
    return { ...input, pool: input.pool.filter((player) => player.active), guessIds: [] };
}

export function gameStatus({ guessIds, answerId }: Game): GameStatus {
    if (guessIds.includes(answerId)) {
        return 'won';
    }

    return guessIds.length >= MAX_GUESSES ? 'lost' : 'playing';
}

export function addGuess(game: Game, playerId: string): Game {
    if (gameStatus(game) !== 'playing') {
        throw new Error('This game is over.');
    }

    if (game.guessIds.includes(playerId)) {
        throw new Error('This player was already guessed.');
    }

    if (!game.pool.some((player) => player.id === playerId)) {
        throw new Error('This player is not in this game.');
    }

    return { ...game, guessIds: [...game.guessIds, playerId] };
}

export function pickPracticeAnswer(pool: Player[], dailyAnswerId: string, random: () => number): string {
    const options = pool.filter((player) => player.active && player.id !== dailyAnswerId);
    const answer = options[Math.floor(random() * options.length)];

    if (!answer) {
        throw new Error('There is no player left to practise with.');
    }

    return answer.id;
}

import { compare, type Mark } from './compare';
import { gameStatus, MAX_GUESSES, type Game } from './game';

const SQUARES: Record<Mark, string> = { match: '🟩', close: '🟨', miss: '⬛' };

export function shareText(game: Game, url: string): string {
    const players = new Map(game.pool.map((player) => [player.id, player]));
    const answer = players.get(game.answerId);

    const rows = game.guessIds.map((id) => {
        const guess = players.get(id);
        if (!guess || !answer) throw new Error('The game refers to a player it does not have.');

        const { nation, league, club, position, age } = compare(guess, answer, game.date);
        return [nation, league, club, position, age].map((mark) => SQUARES[mark]).join('');
    });

    const title = game.mode === 'daily' ? game.date : 'Practice';
    const score = gameStatus(game) === 'won' ? game.guessIds.length : 'X';

    return [`Guess the Football Player ${title} ${score}/${MAX_GUESSES}`, ...rows, url].join('\n');
}

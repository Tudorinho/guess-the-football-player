import { ageOn } from './dates';
import type { DateKey, Player } from './types';

export type Mark = 'match' | 'close' | 'miss';

export interface Feedback {
    correct: boolean;
    nation: Mark;
    league: Mark;
    club: Mark;
    position: Mark;
    age: Mark;
    /** Where the answer stands relative to the guess. */
    ageDirection: 'older' | 'younger' | null;
}

const CLOSE_AGE = 2;

export function compare(guess: Player, answer: Player, date: DateKey): Feedback {
    const ageGap = ageOn(answer.birthDate, date) - ageOn(guess.birthDate, date);

    return {
        correct: guess.id === answer.id,
        nation: compareNations(guess, answer),
        league: guess.league === answer.league ? 'match' : 'miss',
        club: guess.club === answer.club ? 'match' : 'miss',
        position: guess.position === answer.position ? 'match' : 'miss',
        age: ageGap === 0 ? 'match' : Math.abs(ageGap) <= CLOSE_AGE ? 'close' : 'miss',
        ageDirection: ageGap === 0 ? null : ageGap > 0 ? 'older' : 'younger',
    };
}

/** Two feedbacks have the same key exactly when they tell the player the same thing. */
export function feedbackKey(feedback: Feedback): string {
    const { correct, nation, league, club, position, age, ageDirection } = feedback;

    return [correct, nation, league, club, position, age, ageDirection].join('|');
}

function compareNations(guess: Player, answer: Player): Mark {
    if (guess.nation.code === answer.nation.code) {
        return 'match';
    }

    return guess.nation.confederation === answer.nation.confederation ? 'close' : 'miss';
}

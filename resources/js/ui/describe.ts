import type { Feedback, Mark } from '../engine/compare';
import { ageOn } from '../engine/dates';
import type { DateKey, Player, Position } from '../engine/types';

export const POSITION_NAMES: Record<Position, string> = {
    GK: 'Goalkeeper',
    DF: 'Defender',
    MF: 'Midfielder',
    FW: 'Forward',
};

const MARK_NAMES: Record<Mark, string> = { match: 'match', close: 'close', miss: 'no match' };

/** 'Bukayo Saka' becomes 'BS'; a single name keeps its first letter. */
export function initials(name: string): string {
    const words = name.split(/[\s-]+/).filter(Boolean);
    const first = words[0]?.[0] ?? '';
    const last = words.length > 1 ? (words.at(-1)?.[0] ?? '') : '';

    return (first + last).toUpperCase();
}

export interface Detail {
    name: 'Country' | 'League' | 'Club' | 'Position' | 'Age';
    /** Short, for a narrow cell. */
    text: string;
    /** Complete, for a screen reader: 'Age: 26, close, the mystery player is older'. */
    label: string;
    mark: Mark;
    direction: Feedback['ageDirection'];
}

/** The five compared details of a guess, in the order of the columns. */
export function describeDetails(guess: Player, feedback: Feedback, date: DateKey): Detail[] {
    const age = String(ageOn(guess.birthDate, date));

    const detail = (name: Detail['name'], text: string, mark: Mark, spoken = text): Detail => {
        const direction = name === 'Age' ? feedback.ageDirection : null;
        const parts = [`${name}: ${spoken}`, MARK_NAMES[mark]];
        if (direction) parts.push(`the mystery player is ${direction}`);

        return { name, text, label: parts.join(', '), mark, direction };
    };

    return [
        detail('Country', guess.nation.code, feedback.nation, guess.nation.name),
        detail('League', guess.league, feedback.league),
        detail('Club', guess.club, feedback.club),
        detail('Position', guess.position, feedback.position, POSITION_NAMES[guess.position]),
        detail('Age', age, feedback.age),
    ];
}

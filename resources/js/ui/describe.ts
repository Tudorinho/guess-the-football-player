import type { Mark } from '../engine/compare';
import type { Position } from '../engine/types';

export const POSITION_NAMES: Record<Position, string> = {
    GK: 'Goalkeeper',
    DF: 'Defender',
    MF: 'Midfielder',
    FW: 'Forward',
};

export const MARK_NAMES: Record<Mark, string> = { match: 'match', close: 'close', miss: 'no match' };

/** 'Bukayo Saka' becomes 'BS'; a single name keeps its first letter. */
export function initials(name: string): string {
    const words = name.split(/[\s-]+/).filter(Boolean);
    const first = words[0]?.[0] ?? '';
    const last = words.length > 1 ? (words.at(-1)?.[0] ?? '') : '';

    return (first + last).toUpperCase();
}

import type { DateKey } from './types';

const DAY = 24 * 60 * 60 * 1000;

/** Midnight UTC, so that clock changes never add or remove a day. */
function toTime(date: DateKey): number {
    return Date.parse(`${date}T00:00:00Z`);
}

export function addDays(date: DateKey, days: number): DateKey {
    return new Date(toTime(date) + days * DAY).toISOString().slice(0, 10);
}

export function daysBetween(from: DateKey, to: DateKey): number {
    return (toTime(to) - toTime(from)) / DAY;
}

export function ageOn(birthDate: DateKey, date: DateKey): number {
    const years = Number(date.slice(0, 4)) - Number(birthDate.slice(0, 4));
    const hadBirthday = date.slice(5) >= birthDate.slice(5);

    return hadBirthday ? years : years - 1;
}

/** The calendar date on the player's own clock. */
export function toDateKey(date: Date): DateKey {
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');

    return `${date.getFullYear()}-${month}-${day}`;
}

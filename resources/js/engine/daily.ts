import { daysBetween } from './dates';
import type { DateKey, Schedule } from './types';

/**
 * The answer for a date. Dates outside the schedule wrap around, so a wrong device clock or an
 * outdated site still gets a puzzle; a player who has left the pool gives way to the next one.
 */
export function dailyAnswerId(schedule: Schedule, date: DateKey, activeIds: ReadonlySet<string>): string {
    const { launchDate, playerIds } = schedule;
    const day = daysBetween(launchDate, date) % playerIds.length;
    const start = (day + playerIds.length) % playerIds.length;
    const answer = [...playerIds.slice(start), ...playerIds.slice(0, start)].find((id) => activeIds.has(id));

    if (answer === undefined) {
        throw new Error('The schedule has no active player.');
    }

    return answer;
}

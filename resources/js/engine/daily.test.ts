import { describe, expect, test } from 'vitest';
import { dailyAnswerId } from './daily';

const schedule = { launchDate: '2027-01-04', playerIds: ['A', 'B', 'C'] };
const everyone = new Set(['A', 'B', 'C']);

describe('dailyAnswerId', () => {
    test.each([
        ['on the launch date', '2027-01-04', 'A'],
        ['the day after', '2027-01-05', 'B'],
        ['on the last scheduled day', '2027-01-06', 'C'],
        ['once the schedule has run out, from the start again', '2027-01-07', 'A'],
        ['long after the end', '2027-02-03', 'A'],
        ['on a clock set before the launch', '2027-01-03', 'C'],
        ['on a clock set years before the launch', '2020-01-01', 'C'],
    ])('picks a player %s', (_, date, expected) => {
        expect(dailyAnswerId(schedule, date, everyone)).toBe(expected);
    });

    test('moves on to the next player who is still active', () => {
        expect(dailyAnswerId(schedule, '2027-01-05', new Set(['A', 'C']))).toBe('C');
        expect(dailyAnswerId(schedule, '2027-01-06', new Set(['A', 'B']))).toBe('A');
    });

    test('fails clearly when nobody in the schedule is active', () => {
        expect(() => dailyAnswerId(schedule, '2027-01-04', new Set())).toThrow('active');
    });
});

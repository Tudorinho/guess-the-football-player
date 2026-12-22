import { describe, expect, test } from 'vitest';
import { addDays, ageOn, daysBetween, toDateKey } from './dates';

describe('ageOn', () => {
    test.each([
        ['2001-09-05', '2026-09-04', 24],
        ['2001-09-05', '2026-09-05', 25],
        ['2001-09-05', '2026-12-01', 25],
        ['2000-02-29', '2026-02-28', 25],
        ['2000-02-29', '2026-03-01', 26],
    ])('born %s is, on %s, %i', (birthDate, date, age) => {
        expect(ageOn(birthDate, date)).toBe(age);
    });
});

test('addDays crosses the end of a year, in both directions', () => {
    expect(addDays('2026-12-31', 1)).toBe('2027-01-01');
    expect(addDays('2027-01-01', -1)).toBe('2026-12-31');
});

test('daysBetween counts whole days across a clock change', () => {
    expect(daysBetween('2027-03-27', '2027-03-29')).toBe(2);
    expect(daysBetween('2027-03-29', '2027-03-27')).toBe(-2);
});

test('toDateKey uses the local calendar date', () => {
    expect(toDateKey(new Date(2027, 0, 4, 0, 5))).toBe('2027-01-04');
    expect(toDateKey(new Date(2027, 0, 4, 23, 55))).toBe('2027-01-04');
});

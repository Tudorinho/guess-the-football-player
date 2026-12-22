import { describe, expect, test } from 'vitest';
import { compare, feedbackKey } from './compare';
import { BRAZIL, ENGLAND, FRANCE, makePlayer } from './testing';

const date = '2027-01-04';
const answer = makePlayer({ id: 'answer', nation: ENGLAND, birthDate: '2000-01-01' });

describe('nation', () => {
    test.each([
        ['match', ENGLAND],
        ['close', FRANCE],
        ['miss', BRAZIL],
    ] as const)('is a %s for the guessed nation %o', (mark, nation) => {
        expect(compare(makePlayer({ nation }), answer, date).nation).toBe(mark);
    });
});

test.each([
    ['league', 'La Liga'],
    ['club', 'Chelsea'],
    ['position', 'GK'],
] as const)('%s either matches or misses', (attribute, other) => {
    expect(compare(makePlayer(), answer, date)[attribute]).toBe('match');
    expect(compare(makePlayer({ [attribute]: other }), answer, date)[attribute]).toBe('miss');
});

describe('age', () => {
    test.each([
        ['2000-01-01', 'match', null],
        ['2002-01-01', 'close', 'older'],
        ['1998-01-01', 'close', 'younger'],
        ['2003-01-01', 'miss', 'older'],
        ['1997-01-01', 'miss', 'younger'],
    ] as const)('guessing someone born %s is a %s, and the answer is %s', (birthDate, age, ageDirection) => {
        expect(compare(makePlayer({ birthDate }), answer, date)).toMatchObject({ age, ageDirection });
    });

    test('compares ages in years, not birthdays', () => {
        expect(compare(makePlayer({ birthDate: '2000-01-03' }), answer, date)).toMatchObject({
            age: 'match',
            ageDirection: null,
        });
    });
});

test('only the answer itself is correct, even when another player shares every attribute', () => {
    const twin = makePlayer({ id: 'twin' });

    expect(compare(answer, answer, date).correct).toBe(true);
    expect(compare(twin, answer, date)).toEqual({ ...compare(answer, answer, date), correct: false });
    expect(feedbackKey(compare(twin, answer, date))).not.toBe(feedbackKey(compare(answer, answer, date)));
});

test('feedbackKey is the same for equal feedback and tells age directions apart', () => {
    const older = compare(makePlayer({ birthDate: '2002-01-01' }), answer, date);
    const younger = compare(makePlayer({ birthDate: '1998-01-01' }), answer, date);

    expect(feedbackKey(older)).toBe(feedbackKey({ ...older }));
    expect(feedbackKey(older)).not.toBe(feedbackKey(younger));
});

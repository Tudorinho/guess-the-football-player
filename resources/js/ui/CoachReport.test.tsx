import { screen } from '@testing-library/react';
import { beforeEach, describe, expect, test } from 'vitest';
import { describeTurn } from './CoachReport';
import { openGame } from './testing';

const turn = { guessId: 'saka', before: 180, after: 24, expected: 31, best: { playerId: 'salah', expected: 19 } };
const names = { guess: 'Bukayo Saka', best: 'Mohamed Salah' };

describe('describeTurn', () => {
    test('compares what a guess left with what it, and the best one, would leave on average', () => {
        expect(describeTurn(turn, names, false)).toBe(
            'After Bukayo Saka, 24 of 180 players could still be the answer. The average for this guess is 31. The best guess was Mohamed Salah, with an average of 19.',
        );
    });

    test('shows at most one decimal', () => {
        const text = describeTurn(
            { ...turn, expected: 31.26, best: { playerId: 'salah', expected: 9.04 } },
            names,
            false,
        );

        expect(text).toContain('The average for this guess is 31.3.');
        expect(text).toContain('with an average of 9.');
    });

    test('says when no guess was better, also when the difference is too small to show', () => {
        const text = describeTurn({ ...turn, best: { playerId: 'salah', expected: 30.99 } }, names, false);

        expect(text).toBe(
            'After Bukayo Saka, 24 of 180 players could still be the answer. The average for this guess is 31. There was no better guess.',
        );
    });

    test('says "only 1" when a single player was left', () => {
        expect(describeTurn({ ...turn, before: 9, after: 1 }, names, false)).toMatch(
            /^After Bukayo Saka, only 1 of 9 players could still be the answer\./,
        );
    });

    test('says when a guess ruled nobody out', () => {
        expect(describeTurn({ ...turn, before: 24 }, names, false)).toMatch(
            /^After Bukayo Saka, all 24 players could still be the answer\./,
        );
        expect(
            describeTurn(
                { ...turn, before: 1, after: 1, expected: 1, best: { playerId: 'salah', expected: 1 } },
                names,
                false,
            ),
        ).toBe("Bukayo Saka couldn't be the answer: only Mohamed Salah was still possible.");
    });

    test('the winning guess starts with "Correct!"', () => {
        expect(
            describeTurn(
                { ...turn, before: 3, after: 1, expected: 1.7, best: { playerId: 'salah', expected: 1 } },
                names,
                true,
            ),
        ).toBe(
            'Correct! There were still 3 possible players. The average for this guess is 1.7. The best guess was Mohamed Salah, with an average of 1.',
        );
        expect(
            describeTurn(
                { ...turn, before: 1, after: 1, expected: 1, best: { playerId: 'saka', expected: 1 } },
                names,
                true,
            ),
        ).toBe('Correct! He was the only player still possible.');
    });
});

describe('in the game', () => {
    const heading = { name: 'How good were your guesses?' };

    beforeEach(() => localStorage.clear());

    test('appears only after a win', async () => {
        const { guess } = openGame();

        await guess('Ben Bold');
        expect(screen.queryByRole('heading', heading)).not.toBeInTheDocument();
        await guess('Ada Answer');

        expect(screen.getByRole('heading', heading)).toBeVisible();
        expect(screen.getByText(/^After Ben Bold, .* of 8 players/)).toBeVisible();
        expect(screen.getByText(/^Correct!/)).toBeVisible();
    });

    test('appears after a loss, and in practice', async () => {
        const { user, guess } = openGame();
        for (const name of ['Ben Bold', 'Caio Cruz', 'Dan Dash', 'Eli Early', 'Finn Fast', 'Gus Gold'])
            await guess(name);
        expect(screen.getByRole('heading', heading)).toBeVisible();

        await user.click(screen.getByRole('button', { name: 'Practice' }));
        expect(screen.queryByRole('heading', heading)).not.toBeInTheDocument();
        await guess('Ben Bold');
        expect(screen.getByRole('heading', heading)).toBeVisible();
    });
});

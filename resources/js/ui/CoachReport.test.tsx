import { screen } from '@testing-library/react';
import { beforeEach, describe, expect, test } from 'vitest';
import { describeTurn } from './CoachReport';
import { openGame } from './testing';

const turn = { guessId: 'saka', before: 180, after: 24, expected: 31, best: { playerId: 'salah', expected: 19 } };
const names = { guess: 'Bukayo Saka', best: 'Mohamed Salah' };

describe('describeTurn', () => {
    test('compares what a guess left with what it, and the best one, would leave on average', () => {
        expect(describeTurn(turn, names, false)).toBe(
            'Bukayo Saka narrowed 180 players to 24. Expected: 31. Best guess was Mohamed Salah, expected: 19.',
        );
    });

    test('shows at most one decimal', () => {
        const text = describeTurn(
            { ...turn, expected: 31.26, best: { playerId: 'salah', expected: 9.04 } },
            names,
            false,
        );

        expect(text).toContain('Expected: 31.3.');
        expect(text).toContain('expected: 9.');
    });

    test('says when no guess was better, also when the difference is too small to show', () => {
        const text = describeTurn({ ...turn, best: { playerId: 'salah', expected: 30.99 } }, names, false);

        expect(text).toBe("Bukayo Saka narrowed 180 players to 24. Expected: 31. You couldn't have guessed better.");
    });

    test('says when a guess ruled nobody out', () => {
        expect(describeTurn({ ...turn, before: 24 }, names, false)).toMatch(
            /^Bukayo Saka ruled nobody out: 24 players were still possible\./,
        );
        expect(
            describeTurn(
                { ...turn, before: 1, after: 1, expected: 1, best: { playerId: 'salah', expected: 1 } },
                names,
                false,
            ),
        ).toBe('Bukayo Saka ruled nobody out: only Mohamed Salah was still possible.');
    });

    test('the winning guess starts with "Correct!"', () => {
        expect(
            describeTurn(
                { ...turn, before: 3, after: 1, expected: 1.7, best: { playerId: 'salah', expected: 1 } },
                names,
                true,
            ),
        ).toBe('Correct! 3 players were still possible. Expected: 1.7. Best guess was Mohamed Salah, expected: 1.');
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
        expect(screen.getByText(/^Ben Bold narrowed 8 players to/)).toBeVisible();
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

import { screen, within } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest';
import { emptyStats } from '../engine/stats';
import { openGame } from './testing';

beforeEach(() => localStorage.clear());
afterEach(() => delete document.documentElement.dataset.theme);

describe('sharing', () => {
    const shared = 'Guess the Football Player 2027-01-04 2/6\n🟨⬛⬛🟩🟨\n🟩🟩🟩🟩🟩\nhttp://localhost:3000/';

    test('copies the result with the address of the page', async () => {
        const { user, guess } = openGame();
        await guess('Ben Bold');
        await guess('Ada Answer');

        await user.click(screen.getByRole('button', { name: 'Share result' }));

        expect(await navigator.clipboard.readText()).toBe(shared);
        expect(screen.getByRole('button', { name: 'Copied' })).toBeVisible();
    });

    test('shows the text to copy by hand when the clipboard is unavailable', async () => {
        const { user, guess } = openGame();
        await guess('Ben Bold');
        await guess('Ada Answer');
        vi.spyOn(navigator.clipboard, 'writeText').mockRejectedValue(new DOMException('Denied', 'NotAllowedError'));

        await user.click(screen.getByRole('button', { name: 'Share result' }));

        expect(await screen.findByRole('textbox', { name: 'Copy your result' })).toHaveValue(shared);
    });
});

describe('statistics', () => {
    const numbers = (): Record<string, string | null> => {
        const dialog = within(screen.getByRole('dialog', { name: 'Statistics' }));
        const terms = dialog.getAllByRole('term').map((term) => term.textContent ?? '');
        const values = dialog.getAllByRole('definition').map((value) => value.textContent);
        return Object.fromEntries(terms.map((term, index) => [term, values[index] ?? null]));
    };

    test('show zeros before the first game', async () => {
        const { user } = openGame();

        await user.click(screen.getByRole('button', { name: 'Statistics' }));

        expect(numbers()).toMatchObject({ Played: '0', 'Win rate': '0%', 'Current streak': '0', 'Best streak': '0' });
    });

    test('count wins, streaks and guesses', async () => {
        const { user, guess, store, reload } = openGame();
        store.saveStats({
            ...emptyStats(),
            played: 2,
            won: 1,
            currentStreak: 1,
            bestStreak: 1,
            distribution: [0, 0, 1, 0, 0, 0],
            lastPlayedDate: '2027-01-03',
        });
        reload();
        await guess('Ada Answer');

        await user.click(screen.getByRole('button', { name: 'Statistics' }));

        expect(numbers()).toMatchObject({ Played: '3', 'Win rate': '67%', 'Current streak': '2', 'Best streak': '2' });
        const wins = within(screen.getByRole('list', { name: 'Wins by number of guesses' })).getAllByRole('listitem');
        expect(wins.map((item) => item.textContent)).toEqual(['11', '20', '31', '40', '50', '60']);
    });

    test('the current streak is gone after a missed day', async () => {
        const { user, store, reload } = openGame();
        store.saveStats({
            ...emptyStats(),
            played: 5,
            won: 5,
            currentStreak: 5,
            bestStreak: 5,
            lastPlayedDate: '2027-01-02',
        });
        reload();

        await user.click(screen.getByRole('button', { name: 'Statistics' }));

        expect(numbers()).toMatchObject({ 'Current streak': '0', 'Best streak': '5' });
    });
});

describe('help', () => {
    test('explains the rules, including two players with the same details', async () => {
        const { user } = openGame();

        await user.click(screen.getByRole('button', { name: 'How to play' }));

        const dialog = within(screen.getByRole('dialog', { name: 'How to play' }));
        expect(dialog.getByText(/six guesses/)).toBeVisible();
        expect(dialog.getByText(/have the same five details/)).toBeVisible();
        await user.click(dialog.getByRole('button', { name: 'Close' }));
        expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    });
});

describe('theme', () => {
    test('goes from the system setting to light, dark and back, and is remembered', async () => {
        const { user, reload } = openGame();
        const root = document.documentElement;

        await user.click(screen.getByRole('button', { name: 'Theme: system' }));
        expect(root.dataset.theme).toBe('light');
        await user.click(screen.getByRole('button', { name: 'Theme: light' }));
        expect(root.dataset.theme).toBe('dark');
        reload();
        await user.click(screen.getByRole('button', { name: 'Theme: dark' }));
        expect(root.dataset.theme).toBeUndefined();
        expect(screen.getByRole('button', { name: 'Theme: system' })).toBeVisible();
    });
});

test('the footer names the data source and its date', () => {
    openGame();

    expect(screen.getByRole('contentinfo')).toHaveTextContent(
        'Player data from Wikidata, last updated on 3 January 2027.',
    );
});

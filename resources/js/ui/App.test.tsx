import { act, screen, within } from '@testing-library/react';
import { beforeEach, describe, expect, test } from 'vitest';
import type { Game } from '../engine/game';
import { guessRows, openGame } from './testing';

const WRONG = ['Ben Bold', 'Caio Cruz', 'Dan Dash', 'Eli Early', 'Finn Fast', 'Gus Gold'];

beforeEach(() => localStorage.clear());

describe('guessing', () => {
    test('works with the keyboard alone and shows all five attributes', async () => {
        const { user } = openGame();

        await user.type(screen.getByRole('combobox', { name: 'Search for a player' }), 'ben{ArrowDown}{Enter}');

        const [row] = guessRows();
        expect(guessRows()).toHaveLength(1);
        expect(within(row as HTMLElement).getByRole('rowheader')).toHaveTextContent('Ben Bold');
        expect(
            within(row as HTMLElement)
                .getAllByRole('cell')
                .map((cell) => cell.getAttribute('aria-label')),
        ).toEqual([
            'Country: France, close',
            'League: Ligue 1, no match',
            'Club: Lyon, no match',
            'Position: Forward, match',
            'Age: 26, close, the mystery player is older',
        ]);
    });

    test('Enter picks the only match, but never one of several', async () => {
        const { user } = openGame();
        const search = screen.getByRole('combobox');

        await user.type(search, 'answer{Enter}');
        expect(guessRows()).toHaveLength(0);

        await user.clear(search);
        await user.type(search, 'ben{Enter}');
        expect(guessRows()).toHaveLength(1);
    });

    test('Enter without a match does nothing, and the search says so', async () => {
        const { user } = openGame();

        await user.type(screen.getByRole('combobox'), 'nobody{Enter}');

        expect(guessRows()).toHaveLength(0);
        expect(screen.getByText('There is no player with that name in this game.')).toBeVisible();
    });

    test('the search forgets the text after a guess and hides players already guessed', async () => {
        const { user, guess } = openGame();

        await guess('Ben Bold');

        expect(screen.getByRole('combobox')).toHaveValue('');
        await user.type(screen.getByRole('combobox'), 'ben');
        expect(screen.queryByRole('option')).not.toBeInTheDocument();
    });

    test('searching for a player already guessed says so', async () => {
        const { user, guess } = openGame();
        await guess('Ben Bold');

        await user.type(screen.getByRole('combobox'), 'ben');

        expect(screen.getByText("You've already guessed him.")).toBeVisible();
        expect(screen.queryByText('There is no player with that name in this game.')).not.toBeInTheDocument();
    });

    test('a different player with the same details is clearly wrong', async () => {
        const { guess } = openGame();

        await guess('Twin Answer');

        const row = within(guessRows()[0] as HTMLElement);
        expect(row.getAllByRole('cell').every((cell) => cell.getAttribute('aria-label')?.endsWith(', match'))).toBe(
            true,
        );
        expect(row.getByRole('rowheader')).toHaveTextContent('Wrong player');
        expect(row.getByText('Same details, different player')).toBeVisible();
        expect(screen.getByRole('combobox')).toBeEnabled();
    });
});

describe('without seeing the screen', () => {
    const announced = (): string =>
        screen
            .getAllByRole('status')
            .map((status) => status.textContent)
            .join('');

    test('every guess is read out, by an element that was there before', async () => {
        const { guess } = openGame();
        const before = screen.getAllByRole('status');
        expect(announced()).toBe('');

        await guess('Ben Bold');

        expect(before.some((status) => status.isConnected && status.textContent !== '')).toBe(true);
        expect(announced()).toBe(
            'Ben Bold: wrong player. Country: France, close. League: Ligue 1, no match. Club: Lyon, no match. ' +
                'Position: Forward, match. Age: 26, close, the mystery player is older. 5 guesses left.',
        );
    });

    test('the focus moves to the result, and then to the search of the next game', async () => {
        const { user, guess } = openGame();
        await user.click(screen.getByRole('button', { name: 'Practice' }));

        await guess('Ben Bold');
        expect(screen.getByRole('heading', { name: 'You found him in 1 guess' })).toHaveFocus();

        await user.click(screen.getByRole('button', { name: 'Guess another player' }));
        expect(screen.getByRole('combobox')).toHaveFocus();
    });

    test('opening the page on a finished game does not move the focus', async () => {
        const { guess, reload } = openGame();
        await guess('Ada Answer');
        reload();

        expect(document.body).toHaveFocus();
    });
});

describe('the end of a game', () => {
    test('a win reveals the player and ends the search', async () => {
        const { guess } = openGame();

        await guess('Ben Bold');
        expect(screen.queryByText(/Ada Answer/)).not.toBeInTheDocument();
        await guess('Ada Answer');

        expect(screen.getByRole('heading', { name: 'You found him in 2 guesses' })).toBeVisible();
        expect(screen.getByRole('img', { name: /Ada Answer/ })).toBeInTheDocument();
        expect(screen.queryByRole('combobox')).not.toBeInTheDocument();
    });

    test('six wrong guesses reveal the player too', async () => {
        const { guess } = openGame();

        for (const name of WRONG) await guess(name);

        expect(screen.getByRole('heading', { name: 'It was Ada Answer' })).toBeVisible();
        expect(screen.queryByRole('combobox')).not.toBeInTheDocument();
    });
});

describe('coming back', () => {
    test('a daily game continues where it stopped', async () => {
        const { guess, reload } = openGame();

        await guess('Ben Bold');
        reload();

        expect(guessRows()).toHaveLength(1);
    });

    test('a finished daily game is counted once', async () => {
        const { guess, reload, store } = openGame();

        await guess('Ada Answer');
        reload();
        reload();

        expect(screen.getByRole('heading', { name: 'You found him in 1 guess' })).toBeVisible();
        expect(store.loadStats()).toMatchObject({ played: 1, won: 1 });
    });

    test('a game finished in a second tab is not counted again', async () => {
        const { guess, store } = openGame();
        store.saveStats({ ...store.loadStats(), played: 1, lastPlayedDate: '2027-01-04' });

        await guess('Ada Answer');

        expect(store.loadStats()).toMatchObject({ played: 1, won: 0 });
    });

    test('a second tab continues the same game instead of replacing it', async () => {
        const { guess, store } = openGame();
        await guess('Ben Bold');
        const elsewhere = store.loadDailyGame('2027-01-04') as Game;
        store.saveDailyGame({ ...elsewhere, guessIds: ['B', 'C'] });

        await guess('Dan Dash');

        expect(guessRows()).toHaveLength(3);
        expect(store.loadDailyGame('2027-01-04')?.guessIds).toEqual(['B', 'C', 'D']);
    });

    test('a guess in an old tab cannot undo a game finished elsewhere', async () => {
        const { guess, store } = openGame();
        await guess('Ben Bold');
        store.saveDailyGame({ ...(store.loadDailyGame('2027-01-04') as Game), guessIds: ['B', 'A'] });

        await guess('Dan Dash');

        expect(store.loadDailyGame('2027-01-04')?.guessIds).toEqual(['B', 'A']);
        expect(screen.getByRole('heading', { name: 'You found him in 2 guesses' })).toBeVisible();
    });

    test('returning to a tab shows what was played in another one', async () => {
        const { guess, store } = openGame();
        await guess('Ben Bold');
        store.saveDailyGame({ ...(store.loadDailyGame('2027-01-04') as Game), guessIds: ['B', 'A'] });

        act(() => void window.dispatchEvent(new Event('focus')));

        expect(screen.getByRole('heading', { name: 'You found him in 2 guesses' })).toBeVisible();
    });

    test('an unfinished game is dropped the next day', async () => {
        const { guess, reload, setDate, store } = openGame();

        await guess('Ben Bold');
        setDate('2027-01-05');
        reload();

        expect(guessRows()).toHaveLength(0);
        expect(store.loadStats().played).toBe(0);
    });
});

describe('a page left open past midnight', () => {
    const lookAgain = (): void => act(() => void window.dispatchEvent(new Event('focus')));

    test("lets the player finish, counts the game for its own date, then offers today's", async () => {
        const { user, guess, setDate, store } = openGame();

        await guess('Caio Cruz');
        setDate('2027-01-05');
        lookAgain();
        expect(screen.queryByRole('button', { name: "Play today's game" })).not.toBeInTheDocument();
        await guess('Ada Answer');

        expect(store.loadStats()).toMatchObject({ played: 1, lastPlayedDate: '2027-01-04' });
        await user.click(screen.getByRole('button', { name: "Play today's game" }));
        expect(guessRows()).toHaveLength(0);
        await guess('Ben Bold');
        expect(screen.getByRole('heading', { name: 'You found him in 1 guess' })).toBeVisible();
        expect(store.loadStats()).toMatchObject({ played: 2, currentStreak: 2 });
    });

    test("does not overwrite today's game from another tab", async () => {
        const { guess, setDate, store } = openGame();

        await guess('Caio Cruz');
        const todaysGame = { ...(store.loadDailyGame('2027-01-04') as Game), date: '2027-01-05' };
        store.saveDailyGame(todaysGame);
        setDate('2027-01-05');
        await guess('Dan Dash');

        expect(store.loadDailyGame('2027-01-05')).toEqual(todaysGame);
    });

    test('goes straight to the new puzzle if nothing was guessed yet', async () => {
        const { guess, setDate } = openGame();

        setDate('2027-01-05');
        lookAgain();
        await guess('Ben Bold');

        expect(screen.getByRole('heading', { name: 'You found him in 1 guess' })).toBeVisible();
    });
});

describe('practice', () => {
    test('keeps the daily game and never touches the statistics', async () => {
        const { user, guess, store } = openGame();

        await guess('Caio Cruz');
        await user.click(screen.getByRole('button', { name: 'Practice' }));
        expect(guessRows()).toHaveLength(0);

        await guess('Ben Bold'); // the first player who is not the daily answer
        expect(screen.getByRole('heading', { name: 'You found him in 1 guess' })).toBeVisible();
        expect(store.loadStats().played).toBe(0);

        await user.click(screen.getByRole('button', { name: 'Daily' }));
        expect(guessRows()).toHaveLength(1);
        expect(screen.getByRole('combobox')).toBeEnabled();
    });

    test('offers another player after each game', async () => {
        const { user, guess } = openGame();
        await user.click(screen.getByRole('button', { name: 'Practice' }));
        await guess('Ben Bold');

        await user.click(screen.getByRole('button', { name: 'Guess another player' }));

        expect(guessRows()).toHaveLength(0);
        expect(screen.getByRole('combobox')).toBeEnabled();
    });
});

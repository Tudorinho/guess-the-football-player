import AxeBuilder from '@axe-core/playwright';
import { expect, test as base, type Page } from '@playwright/test';
import { readFileSync } from 'node:fs';
import { dailyAnswerId } from '../resources/js/engine/daily';
import { addDays } from '../resources/js/engine/dates';
import type { Player, Schedule } from '../resources/js/engine/types';

const read = <T>(file: string): T =>
    JSON.parse(readFileSync(new URL(`../resources/data/${file}`, import.meta.url), 'utf8')) as T;

const players = read<Player[]>('players.json').filter((player) => player.active);
const schedule = read<Schedule>('schedule.json');
const today = addDays(schedule.launchDate, 10);
const answerId = dailyAnswerId(schedule, today, new Set(players.map(({ id }) => id)));
const answer = players.find(({ id }) => id === answerId) as Player;
const wrong = players.filter(({ id }) => id !== answerId).slice(0, 6);

/** Every test also checks that nothing fails to load and nothing is fetched from elsewhere. */
const test = base.extend<{ watched: undefined }>({
    watched: [
        async ({ page, baseURL }, use) => {
            const problems: string[] = [];
            page.on('pageerror', (error) => problems.push(error.message));
            page.on('console', (message) => message.type() === 'error' && problems.push(message.text()));
            page.on(
                'response',
                (response) => response.status() >= 400 && problems.push(`${response.status()} ${response.url()}`),
            );
            page.on('request', (request) => {
                const url = new URL(request.url());
                if (url.protocol.startsWith('http') && url.origin !== new URL(baseURL as string).origin)
                    problems.push(`outside: ${url}`);
            });

            await page.clock.setFixedTime(new Date(`${today}T12:00:00`));
            await page.goto('./');
            await use(undefined);

            expect(problems).toEqual([]);
        },
        { auto: true },
    ],
});

async function guess(page: Page, { name }: Player): Promise<void> {
    await page.getByRole('combobox').fill(name);
    await page.getByRole('option', { name, exact: true }).click();
}

async function expectGoodPage(page: Page): Promise<void> {
    expect(await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth)).toBeLessThanOrEqual(0);

    for (const colorScheme of ['light', 'dark'] as const) {
        await page.emulateMedia({ colorScheme, reducedMotion: 'reduce' });
        const { violations } = await new AxeBuilder({ page }).analyze();
        const serious = violations.filter(({ impact }) => impact === 'serious' || impact === 'critical');
        expect(
            serious.map(({ id, nodes }) => `${colorScheme} ${id}: ${nodes.map((node) => node.html).join('\n')}`),
        ).toEqual([]);
    }
}

test('win a game', async ({ page }) => {
    await guess(page, wrong[0] as Player);
    await expectGoodPage(page);
    await guess(page, answer);

    await expect(page.getByRole('heading', { name: 'You found him in 2 guesses' })).toBeVisible();
    await expect(page.getByRole('img', { name: answer.name })).toBeVisible();
    await expect(page.getByText(/^Correct!/)).toBeVisible();
    await expectGoodPage(page);
});

test('the sticker keeps its shape', async ({ page }) => {
    const box = await page.getByRole('img', { name: 'The mystery player' }).boundingBox();

    expect((box?.height ?? 0) / (box?.width ?? 1)).toBeLessThan(1.5);
});

test('lose a game', async ({ page }) => {
    for (const player of wrong) await guess(page, player);

    await expect(page.getByRole('heading', { name: `It was ${answer.name}` })).toBeVisible();
    await expect(page.getByRole('combobox')).toHaveCount(0);
    await expectGoodPage(page);
});

test('reload in the middle of a game', async ({ page }) => {
    await guess(page, wrong[0] as Player);
    await page.reload();

    await expect(page.getByRole('rowheader', { name: (wrong[0] as Player).name })).toBeVisible();
    await guess(page, answer);
    await expect(page.getByRole('heading', { name: 'You found him in 2 guesses' })).toBeVisible();
});

test('open and close the dialogs, and keep the chosen theme', async ({ page }) => {
    await page.getByRole('button', { name: 'How to play' }).click();
    await expect(page.getByRole('dialog', { name: 'How to play' })).toBeVisible();
    await expectGoodPage(page);
    await page.keyboard.press('Escape');
    await expect(page.getByRole('dialog')).toHaveCount(0);

    await page.getByRole('button', { name: 'Statistics' }).click();
    await expectGoodPage(page);
    await page.getByRole('button', { name: 'Close' }).click();
    await expect(page.getByRole('dialog')).toHaveCount(0);

    await page.getByRole('button', { name: 'Theme: system' }).click();
    await page.getByRole('button', { name: 'Theme: light' }).click();
    await page.reload();
    await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');
});

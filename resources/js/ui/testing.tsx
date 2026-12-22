import { render, screen, within } from '@testing-library/react';
import userEvent, { type UserEvent } from '@testing-library/user-event';
import { BRAZIL, ENGLAND, FRANCE, makePlayer } from '../engine/testing';
import type { Player } from '../engine/types';
import { createStore, type Store } from '../storage/store';
import { App } from './App';

export const LAUNCH = '2027-01-04';

/** Ada is the answer on the launch date, Ben on the day after. Twin shares all of Ada's details. */
export const players: Player[] = [
    makePlayer({ id: 'A', name: 'Ada Answer', nation: ENGLAND, birthDate: '2000-01-01' }),
    makePlayer({ id: 'B', name: 'Ben Bold', nation: FRANCE, club: 'Lyon', league: 'Ligue 1', birthDate: '2001-01-01' }),
    makePlayer({
        id: 'C',
        name: 'Caio Cruz',
        nation: BRAZIL,
        club: 'Santos',
        league: 'Brasileirão',
        position: 'GK',
        birthDate: '1990-01-01',
    }),
    makePlayer({ id: 'D', name: 'Dan Dash', club: 'Chelsea' }),
    makePlayer({ id: 'E', name: 'Eli Early', club: 'Everton' }),
    makePlayer({ id: 'F', name: 'Finn Fast', club: 'Leeds' }),
    makePlayer({ id: 'G', name: 'Gus Gold', club: 'Fulham' }),
    makePlayer({ id: 'T', name: 'Twin Answer', nation: ENGLAND, birthDate: '2000-01-01' }),
];

export const schedule = { launchDate: LAUNCH, playerIds: ['A', 'B', 'C', 'D', 'E', 'F', 'G', 'T'] };

export interface Session {
    user: UserEvent;
    store: Store;
    guess(name: string): Promise<void>;
    /** Closes the page and opens it again, keeping the storage. */
    reload(): void;
    setDate(date: string): void;
}

export function openGame(): Session {
    const user = userEvent.setup();
    const store = createStore(() => localStorage);
    let clock = new Date(`${LAUNCH}T12:00:00`);

    const open = (): (() => void) =>
        render(
            <App deps={{ players, schedule, refreshedOn: '2027-01-03', store, now: () => clock, random: () => 0 }} />,
        ).unmount;

    let close = open();

    return {
        user,
        store,
        async guess(name) {
            await user.type(screen.getByRole('combobox'), name);
            await user.click(screen.getByRole('option', { name }));
        },
        reload() {
            close();
            close = open();
        },
        setDate(date) {
            clock = new Date(`${date}T12:00:00`);
        },
    };
}

/** The guesses made so far, without the header and the empty slots. */
export function guessRows(): HTMLElement[] {
    return within(screen.getByRole('table')).getAllByRole('row').slice(1);
}

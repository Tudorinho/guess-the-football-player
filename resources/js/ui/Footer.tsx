import type { JSX } from 'react';
import type { DateKey } from '../engine/types';

const longDate = new Intl.DateTimeFormat('en-GB', { dateStyle: 'long', timeZone: 'UTC' });

export function Footer({ refreshedOn }: { refreshedOn: DateKey }): JSX.Element {
    return (
        <footer className="mx-auto max-w-5xl px-4 pb-8 text-sm text-soft">
            Player data from{' '}
            <a className="underline" href="https://www.wikidata.org/">
                Wikidata
            </a>
            , last updated on {longDate.format(new Date(refreshedOn))}.{' '}
            <a className="underline" href="https://github.com/Tudorinho/guess-the-football-player">
                Source code on GitHub
            </a>
        </footer>
    );
}

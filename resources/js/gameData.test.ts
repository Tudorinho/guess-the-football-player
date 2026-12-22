import { expect, test } from 'vitest';
import { readGameData } from './gameData';

test('reads the data Laravel embedded in the page', () => {
    const data = { players: [], schedule: { launchDate: '2027-01-04', playerIds: [] }, refreshedOn: '2027-01-03' };
    const page = new DOMParser().parseFromString(
        `<script type="application/json" id="game-data">${JSON.stringify(data)}</script>`,
        'text/html',
    );

    expect(readGameData(page)).toEqual(data);
});

test('explains what is wrong when the page has no data', () => {
    expect(() => readGameData(new DOMParser().parseFromString('', 'text/html'))).toThrow('game data');
});

import type { DateKey, Player, Schedule } from './engine/types';

export interface GameData {
    players: Player[];
    schedule: Schedule;
    refreshedOn: DateKey;
}

/** Reads the JSON that resources/views/game.blade.php embeds in the page. */
export function readGameData(page: Document): GameData {
    const json = page.getElementById('game-data')?.textContent;

    if (!json) {
        throw new Error('The page has no embedded game data.');
    }

    return JSON.parse(json) as GameData;
}

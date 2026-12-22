import type { Player } from './types';

/** Letters that Unicode does not split into a base letter and an accent. */
const PLAIN_LETTERS: Record<string, string> = {
    ø: 'o',
    ł: 'l',
    đ: 'd',
    ð: 'd',
    þ: 'th',
    ß: 'ss',
    æ: 'ae',
    œ: 'oe',
    ı: 'i',
};

/** Finds players by the beginning of any part of their name, in any order, ignoring accents and case. */
export function searchPlayers(pool: Player[], query: string, excludeIds: string[], limit = 8): Player[] {
    const wanted = simplify(query);

    if (wanted === '') {
        return [];
    }

    const words = wanted.split(' ');

    return pool
        .filter((player) => !excludeIds.includes(player.id))
        .map((player) => ({ player, name: simplify(player.name) }))
        .filter(({ name }) => words.every((word) => ` ${name}`.includes(` ${word}`)))
        .map((entry) => ({ ...entry, rank: entry.name.startsWith(wanted) ? 0 : 1 }))
        .sort((a, b) => a.rank - b.rank || a.name.localeCompare(b.name, 'en'))
        .slice(0, limit)
        .map(({ player }) => player);
}

function simplify(text: string): string {
    return text
        .toLowerCase()
        .normalize('NFD')
        .replace(/\p{Mark}/gu, '')
        .replace(/[øłđðþßæœı]/g, (letter) => PLAIN_LETTERS[letter] ?? letter)
        .replace(/['’]/g, '')
        .replace(/[^\p{Letter}\p{Number}]+/gu, ' ')
        .trim();
}

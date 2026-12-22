import { describe, expect, test } from 'vitest';
import { searchPlayers } from './search';
import { makePlayer } from './testing';

const pool = [
    'Martin Ødegaard',
    'Rasmus Højlund',
    'Mesut Özil',
    'Robert Lewandowski',
    'Virgil van Dijk',
    'Son Heung-min',
    "N'Golo Kanté",
    'Bruno Guimarães',
    'Leandro Trossard',
    'Alessandro Bastoni',
    'Sandro Tonali',
].map((name) => makePlayer({ id: name, name }));

const find = (query: string, exclude: string[] = []): string[] =>
    searchPlayers(pool, query, exclude).map((player) => player.name);

describe('searchPlayers', () => {
    test.each([
        ['odegaard', 'Martin Ødegaard'],
        ['Ødegaard', 'Martin Ødegaard'],
        ['hojlund', 'Rasmus Højlund'],
        ['OZIL', 'Mesut Özil'],
        ['lewandowski', 'Robert Lewandowski'],
        ['van dijk', 'Virgil van Dijk'],
        ['heung min', 'Son Heung-min'],
        ['heung-min son', 'Son Heung-min'],
        ['ngolo', "N'Golo Kanté"],
        ['guimaraes', 'Bruno Guimarães'],
        ['  rob  lew ', 'Robert Lewandowski'],
    ])('"%s" finds %s', (query, name) => {
        expect(find(query)).toEqual([name]);
    });

    test('puts names that start with the query first', () => {
        const names = ['Emerson Royal', 'Harry Emery', 'Emile Smith Rowe'].map((name) =>
            makePlayer({ id: name, name }),
        );

        expect(searchPlayers(names, 'em', []).map((player) => player.name)).toEqual([
            'Emerson Royal',
            'Emile Smith Rowe',
            'Harry Emery',
        ]);
    });

    test('leaves out players who were already guessed', () => {
        expect(find('odegaard', ['Martin Ødegaard'])).toEqual([]);
    });

    test.each(['', '   ', '-', 'zzz'])('finds nobody for "%s"', (query) => {
        expect(find(query)).toEqual([]);
    });

    test('returns at most eight players, or the given limit', () => {
        const many = Array.from({ length: 20 }, (_, index) => makePlayer({ id: `${index}`, name: `Luis ${index}` }));

        expect(searchPlayers(many, 'luis', [])).toHaveLength(8);
        expect(searchPlayers(many, 'luis', [], 3)).toHaveLength(3);
    });
});

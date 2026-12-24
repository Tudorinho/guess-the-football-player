import { useId, useMemo, useState, type JSX, type KeyboardEvent } from 'react';
import { searchPlayers } from '../engine/search';
import type { Player } from '../engine/types';

interface Props {
    pool: Player[];
    guessedIds: string[];
    onGuess(playerId: string): void;
    autoFocus: boolean;
}

/** Few enough to stay above the keyboard on most phones. */
const SUGGESTIONS = 6;

export function PlayerSearch({ pool, guessedIds, onGuess, autoFocus }: Props): JSX.Element {
    const id = useId();
    const [query, setQuery] = useState('');
    const [active, setActive] = useState(-1);
    const matches = useMemo(() => searchPlayers(pool, query, guessedIds, SUGGESTIONS), [pool, query, guessedIds]);
    const isOpen = matches.length > 0;

    const message = (): string => {
        if (query.trim() === '' || isOpen) return '';
        return searchPlayers(pool, query, []).length > 0
            ? "You've already guessed him."
            : 'There is no player with that name in this game.';
    };

    const choose = (player: Player): void => {
        setQuery('');
        setActive(-1);
        onGuess(player.id);
    };

    const move = (event: KeyboardEvent, step: 1 | -1): void => {
        event.preventDefault();
        if (isOpen) {
            const start = active === -1 && step === -1 ? 0 : active;
            setActive((start + step + matches.length) % matches.length);
        }
    };

    const onKeyDown = (event: KeyboardEvent): void => {
        if (event.key === 'ArrowDown') {
            move(event, 1);
        } else if (event.key === 'ArrowUp') {
            move(event, -1);
        } else if (event.key === 'Escape') {
            setQuery('');
            setActive(-1);
        } else if (event.key === 'Enter' && !event.nativeEvent.isComposing) {
            // Without a highlighted player, Enter only counts when there is no doubt who is meant.
            const player = matches[active] ?? (matches.length === 1 ? matches[0] : undefined);
            if (player) choose(player);
        }
    };

    return (
        <div>
            <div className="relative">
                <input
                    role="combobox"
                    autoFocus={autoFocus}
                    aria-label="Search for a player"
                    aria-autocomplete="list"
                    aria-expanded={isOpen}
                    aria-controls={`${id}-list`}
                    aria-activedescendant={matches[active] ? `${id}-${matches[active].id}` : undefined}
                    autoComplete="off"
                    autoCorrect="off"
                    spellCheck={false}
                    placeholder="Type a player's name"
                    className="h-14 w-full rounded-md border-2 border-close bg-paper px-4 text-lg text-ink placeholder:text-soft"
                    value={query}
                    onChange={(event) => {
                        setQuery(event.target.value);
                        setActive(-1);
                    }}
                    onKeyDown={onKeyDown}
                />
                <ul
                    id={`${id}-list`}
                    role="listbox"
                    aria-label="Players"
                    hidden={!isOpen}
                    className="absolute inset-x-0 top-full z-20 mt-1 overflow-hidden rounded-md bg-paper text-ink shadow-xl ring-1 ring-line"
                >
                    {matches.map((player, index) => (
                        <li
                            key={player.id}
                            id={`${id}-${player.id}`}
                            role="option"
                            aria-selected={index === active}
                            className="cursor-pointer px-4 py-2.5 hover:bg-miss aria-selected:bg-close aria-selected:text-close-ink"
                            onMouseDown={(event) => event.preventDefault()} // keep the keyboard open on phones
                            onClick={() => choose(player)}
                        >
                            {player.name}
                        </li>
                    ))}
                </ul>
            </div>
            <p role="status" className="mt-2 min-h-6 text-white">
                {message()}
            </p>
        </div>
    );
}

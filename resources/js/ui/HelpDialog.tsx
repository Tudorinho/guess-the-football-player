import type { JSX } from 'react';
import type { Mark } from '../engine/compare';
import { Dialog } from './Dialog';
import { Icon } from './Icons';

const LEGEND: { mark: Mark; style: string; text: string }[] = [
    { mark: 'match', style: 'bg-match text-white', text: 'The same as the mystery player.' },
    {
        mark: 'close',
        style: 'bg-close text-close-ink',
        text: 'Close: a country from the same football region, such as Europe, or an age at most two years apart.',
    },
    { mark: 'miss', style: 'bg-miss text-ink', text: 'Different.' },
];

export function HelpDialog({ onClose }: { onClose(): void }): JSX.Element {
    return (
        <Dialog title="How to play" onClose={onClose}>
            <p>
                You have six guesses to find the mystery player. After each one, you see what your player has in common
                with him:
            </p>
            <ul className="mt-4 space-y-3">
                {LEGEND.map(({ mark, style, text }) => (
                    <li key={mark} className="flex items-center gap-3">
                        <span className={`grid size-9 shrink-0 place-items-center rounded-md ${style}`}>
                            <Icon name={mark} className="size-4" />
                        </span>
                        {text}
                    </li>
                ))}
                <li className="flex items-center gap-3">
                    <span className="flex size-9 shrink-0 items-center justify-center rounded-md bg-miss">
                        <Icon name="up" />
                        <Icon name="down" />
                    </span>
                    An up arrow means the mystery player is older than your guess. A down arrow means he is younger.
                </li>
            </ul>
            <p className="mt-4">Positions: GK is a goalkeeper, DF a defender, MF a midfielder and FW a forward.</p>
            <p className="mt-4">
                Sometimes two players have the same five details. If all five match but you haven&apos;t won, look for
                another player with the same details.
            </p>
            <p className="mt-4">
                Everyone gets the same daily player, and a new one comes at midnight. In Practice, you can play as many
                games as you like. When a game ends, the coach tells you how good each guess was.
            </p>
        </Dialog>
    );
}

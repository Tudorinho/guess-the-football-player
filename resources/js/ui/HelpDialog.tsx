import type { JSX } from 'react';
import type { Mark } from '../engine/compare';
import { Dialog } from './Dialog';
import { Icon } from './Icons';

const LEGEND: { mark: Mark; style: string; text: string }[] = [
    { mark: 'match', style: 'bg-match text-white', text: 'The same as the mystery player.' },
    {
        mark: 'close',
        style: 'bg-close text-close-ink',
        text: 'Close: a nation from the same confederation, such as UEFA, or an age within two years.',
    },
    { mark: 'miss', style: 'bg-miss text-ink', text: 'Different.' },
];

export function HelpDialog({ onClose }: { onClose(): void }): JSX.Element {
    return (
        <Dialog title="How to play" onClose={onClose}>
            <p>Find the mystery footballer in six guesses. After each guess, you see how his details compare:</p>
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
                    Up means the mystery player is older than your guess, down means younger.
                </li>
            </ul>
            <p className="mt-4">
                Two players can share all five details. If everything matches but the game goes on, look for someone
                just like him.
            </p>
            <p className="mt-4">
                There is one daily player for everyone, and a new one at midnight. When the game ends, the coach shows
                how good each guess was.
            </p>
        </Dialog>
    );
}

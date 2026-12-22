import type { JSX } from 'react';
import { ageOn } from '../engine/dates';
import type { DateKey, Player } from '../engine/types';
import { initials, POSITION_NAMES } from './describe';

/** The missing sticker of the album: a question mark until the game ends, then the player. */
export function MysterySticker({ player, date }: { player: Player | null; date: DateKey }): JSX.Element {
    const label = player
        ? `${player.name}, ${player.nation.name}, ${player.club}, ${POSITION_NAMES[player.position].toLowerCase()}, ${ageOn(player.birthDate, date)} years old`
        : 'The mystery player';

    return (
        <div
            key={player?.id ?? 'mystery'}
            role="img"
            aria-label={label}
            className={`@container w-full self-start -rotate-3 rounded-lg bg-white p-[5%] shadow-lg ${player ? 'animate-turn' : ''}`}
        >
            <div className="relative grid aspect-4/5 place-items-center overflow-hidden rounded-sm bg-[#2143b8]">
                <div className="absolute inset-y-0 left-[12%] flex w-[36%] -skew-x-12">
                    <span className="flex-1 bg-stripe-1" />
                    <span className="flex-1 bg-stripe-2" />
                    <span className="flex-1 bg-stripe-3" />
                </div>
                <span
                    className={`relative font-display leading-none text-white [text-shadow:0_0.04em_0_#14204d] ${player ? 'text-[44cqw]' : 'text-[68cqw]'}`}
                >
                    {player ? initials(player.name) : '?'}
                </span>
            </div>
            <p className="flex min-h-[15cqw] items-center justify-center pt-[4%] text-center font-display text-[8.5cqw] leading-tight text-[#14204d]">
                {player?.name ?? 'Who is it?'}
            </p>
        </div>
    );
}

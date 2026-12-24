import type { JSX } from 'react';
import { compare, type Mark } from '../engine/compare';
import { MAX_GUESSES, type Game } from '../engine/game';
import type { DateKey, Player } from '../engine/types';
import { describeDetails } from './describe';
import { Icon } from './Icons';

const COLUMNS = ['Country', 'League', 'Club', 'Position', 'Age'] as const;

const MARK_STYLES: Record<Mark, string> = {
    match: 'bg-match text-white',
    close: 'bg-close text-close-ink',
    miss: 'bg-miss text-ink',
};

// On a phone the name sits above its five details; from the md breakpoint it gets its own column.
const ROW =
    'grid grid-cols-[0.85fr_1.2fr_1.35fr_0.75fr_0.85fr] gap-1 md:grid-cols-[1.5fr_0.7fr_1.1fr_1.2fr_0.7fr_0.8fr] md:gap-1.5';

/** The roles are spelled out because `display: grid` makes some browsers forget that this is a table. */
export function GuessGrid({ game }: { game: Game }): JSX.Element {
    const players = new Map(game.pool.map((player) => [player.id, player]));
    const answer = players.get(game.answerId) as Player;
    const emptySlots = Array.from(
        { length: MAX_GUESSES - game.guessIds.length },
        (_, index) => game.guessIds.length + index + 1,
    );

    return (
        <div>
            <table role="table" aria-label="Your guesses" className="block w-full">
                <thead role="rowgroup" className="block">
                    <tr role="row" className={`${ROW} pb-1.5 text-center text-xs text-soft md:text-sm`}>
                        <th role="columnheader" scope="col" className="hidden text-left font-medium md:block">
                            Player
                        </th>
                        {COLUMNS.map((column) => (
                            <th key={column} role="columnheader" scope="col" className="font-medium">
                                {column}
                            </th>
                        ))}
                    </tr>
                </thead>
                <tbody role="rowgroup" className="block space-y-2 md:space-y-1.5">
                    {game.guessIds.map((id) => (
                        <GuessRow key={id} guess={players.get(id) as Player} answer={answer} date={game.date} />
                    ))}
                </tbody>
            </table>
            {answer && !game.guessIds.includes(answer.id) && (
                <ol aria-hidden="true" className="mt-2 space-y-2 md:mt-1.5 md:space-y-1.5">
                    {emptySlots.map((slot) => (
                        <li
                            key={slot}
                            className="grid h-10 place-items-center rounded-md border-2 border-dashed border-line font-display text-soft md:h-14"
                        >
                            {slot}
                        </li>
                    ))}
                </ol>
            )}
        </div>
    );
}

function GuessRow({ guess, answer, date }: { guess: Player; answer: Player; date: DateKey }): JSX.Element {
    const feedback = compare(guess, answer, date);
    const details = describeDetails(guess, feedback, date);
    const isTwin = !feedback.correct && details.every(({ mark }) => mark === 'match');

    return (
        <tr role="row" className={ROW}>
            <th
                role="rowheader"
                scope="row"
                className="col-span-full flex min-w-0 items-center gap-2 text-left leading-tight font-semibold md:col-span-1 md:rounded-md md:bg-paper md:px-3"
            >
                <span
                    className={`grid size-5 shrink-0 place-items-center rounded-full ${feedback.correct ? MARK_STYLES.match : MARK_STYLES.miss}`}
                >
                    <Icon name={feedback.correct ? 'match' : 'miss'} className="size-3" />
                </span>
                <span className="min-w-0">
                    {guess.name}
                    <span className="sr-only">{feedback.correct ? ', correct' : ', Wrong player'}</span>
                    {isTwin && (
                        <span className="block text-sm font-normal text-soft">Same details, different player</span>
                    )}
                </span>
            </th>
            {details.map(({ name, text, label, mark, direction }, index) => (
                <td
                    key={name}
                    role="cell"
                    aria-label={label}
                    title={name === 'Country' ? guess.nation.name : undefined}
                    style={{ animationDelay: `${index * 90}ms` }}
                    className={`flex min-h-14 min-w-0 animate-stick flex-col items-center justify-center gap-0.5 rounded-md px-0.5 py-1 text-center text-[0.6875rem] leading-tight font-semibold wrap-anywhere md:px-1.5 md:text-sm ${MARK_STYLES[mark]}`}
                >
                    <span>{text}</span>
                    <span className="flex items-center gap-0.5">
                        <Icon name={mark} />
                        {direction && <Icon name={direction === 'older' ? 'up' : 'down'} />}
                    </span>
                </td>
            ))}
        </tr>
    );
}

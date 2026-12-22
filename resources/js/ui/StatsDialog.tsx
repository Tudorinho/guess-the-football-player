import type { JSX } from 'react';
import { visibleStreak, type Stats } from '../engine/stats';
import type { DateKey } from '../engine/types';
import { Dialog } from './Dialog';

export function StatsDialog({ stats, today, onClose }: { stats: Stats; today: DateKey; onClose(): void }): JSX.Element {
    const winRate = stats.played === 0 ? 0 : Math.round((stats.won / stats.played) * 100);
    const most = Math.max(1, ...stats.distribution);

    return (
        <Dialog title="Statistics" onClose={onClose}>
            <dl className="grid grid-cols-4 gap-2 text-center">
                <Figure label="Played" value={String(stats.played)} />
                <Figure label="Win rate" value={`${winRate}%`} />
                <Figure label="Current streak" value={String(visibleStreak(stats, today))} />
                <Figure label="Best streak" value={String(stats.bestStreak)} />
            </dl>
            <h3 id="distribution" className="mt-6 font-semibold">
                Wins by number of guesses
            </h3>
            <ol aria-labelledby="distribution" className="mt-2 space-y-1">
                {stats.distribution.map((count, index) => (
                    <li key={index} className="flex items-center gap-2 tabular-nums">
                        <span className="w-4 font-semibold">{index + 1}</span>
                        <span
                            className={`min-w-7 rounded-sm px-2 py-0.5 text-right font-semibold ${count > 0 ? 'bg-match text-white' : 'bg-miss'}`}
                            style={{ width: `${(count / most) * 100}%` }}
                        >
                            {count}
                        </span>
                    </li>
                ))}
            </ol>
            <p className="mt-5 text-sm text-soft">
                Only daily puzzles count. The statistics are saved in this browser.
            </p>
        </Dialog>
    );
}

function Figure({ label, value }: { label: string; value: string }): JSX.Element {
    return (
        <div className="flex flex-col-reverse justify-end gap-1">
            <dt className="text-sm leading-tight text-soft">{label}</dt>
            <dd className="font-display text-xl">{value}</dd>
        </div>
    );
}

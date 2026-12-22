import { useState, type JSX } from 'react';
import type { Game } from '../engine/game';
import { shareText } from '../engine/share';

export function ShareButton({ game, className }: { game: Game; className: string }): JSX.Element {
    const [outcome, setOutcome] = useState<'copied' | 'failed' | null>(null);
    const text = shareText(game, window.location.origin + window.location.pathname);

    const share = async (): Promise<void> => {
        try {
            // Missing on pages without https, and refused by some browsers.
            await navigator.clipboard.writeText(text);
            setOutcome('copied');
        } catch {
            setOutcome('failed');
        }
    };

    if (outcome === 'failed') {
        return (
            <label className="w-full max-w-sm">
                Copy your result
                <textarea
                    readOnly
                    rows={text.split('\n').length}
                    value={text}
                    onFocus={(event) => event.currentTarget.select()}
                    className="mt-1 block w-full rounded-md bg-paper p-3 text-ink"
                />
            </label>
        );
    }

    return (
        <button type="button" className={className} onClick={() => void share()}>
            <span aria-live="polite">{outcome === 'copied' ? 'Copied' : 'Share result'}</span>
        </button>
    );
}

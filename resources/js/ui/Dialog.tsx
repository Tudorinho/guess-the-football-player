import { useEffect, useId, useRef, type JSX, type ReactNode } from 'react';
import { Icon } from './Icons';

interface Props {
    title: string;
    onClose(): void;
    children: ReactNode;
}

/** Rendered only while open. The browser keeps the focus inside and closes it on Escape. */
export function Dialog({ title, onClose, children }: Props): JSX.Element {
    const id = useId();
    const ref = useRef<HTMLDialogElement>(null);

    useEffect(() => {
        const dialog = ref.current;
        if (dialog && !dialog.open) dialog.showModal();
    }, []);

    return (
        <dialog
            ref={ref}
            aria-labelledby={id}
            onClose={onClose}
            onClick={(event) => {
                if (event.target === event.currentTarget) event.currentTarget.close(); // the backdrop
            }}
            className="m-auto w-[min(32rem,calc(100vw-2rem))] rounded-lg bg-paper text-ink backdrop:bg-[#0f1b45]/70"
        >
            <div className="p-6">
                <div className="flex items-start justify-between gap-4">
                    <h2 id={id} className="font-display text-xl">
                        {title}
                    </h2>
                    <button
                        type="button"
                        aria-label="Close"
                        onClick={() => ref.current?.close()}
                        className="-m-2 grid size-10 place-items-center rounded-md hover:bg-miss"
                    >
                        <Icon name="miss" className="size-4" />
                    </button>
                </div>
                <div className="mt-4">{children}</div>
            </div>
        </dialog>
    );
}

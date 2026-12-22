import type { JSX } from 'react';
import type { Mark } from '../engine/compare';

const PATHS: Record<Mark | 'up' | 'down', string> = {
    match: 'M3 8.5 6.5 12 13 4.5',
    close: 'M2.5 9.5c1.8-3.2 3.7-3.2 5.5-1.5s3.7 1.700 5.500-1.500',
    miss: 'M4 4l8 8M12 4l-8 8',
    up: 'M8 13V3M3.500 7.500 8 3l4.500 4.500',
    down: 'M8 3v10M3.500 8.500 8 13l4.500-4.500',
};

export function Icon({ name, className = 'size-3.5' }: { name: keyof typeof PATHS; className?: string }): JSX.Element {
    return (
        <svg viewBox="0 0 16 16" aria-hidden="true" className={`shrink-0 ${className}`}>
            <path
                d={PATHS[name]}
                fill="none"
                stroke="currentColor"
                strokeWidth="2.4"
                strokeLinecap="round"
                strokeLinejoin="round"
            />
        </svg>
    );
}

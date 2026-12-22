import type { JSX } from 'react';
import type { Mark } from '../engine/compare';

const PATHS: Record<Mark | 'up' | 'down' | 'help' | 'stats' | 'system' | 'light' | 'dark', string> = {
    match: 'M3 8.5 6.5 12 13 4.5',
    close: 'M2.5 9.5c1.8-3.2 3.7-3.2 5.5-1.5s3.7 1.7 5.5-1.5',
    miss: 'M4 4l8 8M12 4l-8 8',
    up: 'M8 13V3M3.5 7.5 8 3l4.5 4.5',
    down: 'M8 3v10M3.5 8.5 8 13l4.5-4.5',
    help: 'M5.2 5.6a2.8 2.8 0 1 1 4.3 2.400C8.4 8.7 8 9.2 8 10M8 13.300v.1',
    stats: 'M3 13V9M8 13V3M13 13V6',
    system: 'M2.5 3h11v7.500h-11zM5.5 13.500h5',
    light: 'M8 5.200a2.8 2.8 0 1 0 0 5.6 2.8 2.8 0 0 0 0-5.600M8 1.300v.5M8 14.200v.5M1.3 8h.5M14.2 8h.5M3.3 3.300l.3.3M12.4 12.400l.3.3M3.3 12.700l.3-.3M12.4 3.600l.3-.3',
    dark: 'M13.2 9.600A5.7 5.7 0 0 1 6.4 2.800a5.7 5.7 0 1 0 6.8 6.800z',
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

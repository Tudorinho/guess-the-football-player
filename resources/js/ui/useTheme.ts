import { useState } from 'react';
import type { Store, Theme } from '../storage/store';

const NEXT: Record<Theme, Theme> = { system: 'light', light: 'dark', dark: 'system' };

/** The saved theme is already on the page by now; see the script in game.blade.php. */
export function useTheme(store: Store): { theme: Theme; nextTheme(): void } {
    const [theme, setTheme] = useState(() => store.loadTheme());

    return {
        theme,
        nextTheme() {
            const next = NEXT[theme];
            setTheme(next);
            store.saveTheme(next);

            if (next === 'system') {
                delete document.documentElement.dataset.theme;
            } else {
                document.documentElement.dataset.theme = next;
            }
        },
    };
}

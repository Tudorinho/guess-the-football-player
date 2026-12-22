import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { readGameData } from './gameData';
import { createStore } from './storage/store';
import { App } from './ui/App';
import type { GameDeps } from './ui/useGame';

const container = document.getElementById('app');

if (container) {
    const deps: GameDeps = {
        ...readGameData(document),
        store: createStore(() => window.localStorage),
        now: () => new Date(),
        random: Math.random,
    };

    createRoot(container).render(
        <StrictMode>
            <App deps={deps} />
        </StrictMode>,
    );
}

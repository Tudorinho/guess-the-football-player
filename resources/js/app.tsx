import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { readGameData } from './gameData';

const container = document.getElementById('app');

if (container) {
    const { players } = readGameData(document);

    createRoot(container).render(
        <StrictMode>
            <p>{players.length} players</p>
        </StrictMode>,
    );
}

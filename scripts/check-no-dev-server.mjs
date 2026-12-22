import { existsSync } from 'node:fs';

// While `npm run dev` runs, Laravel points the page at the development server.
if (existsSync('public/hot')) {
    console.error('Stop `npm run dev` before exporting, or delete public/hot if it is not running.');
    process.exit(1);
}

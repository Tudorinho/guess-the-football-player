import { createReadStream, existsSync, statSync } from 'node:fs';
import { createServer } from 'node:http';
import { extname, join, normalize } from 'node:path';

// Serves the export the way GitHub Pages does: from a folder named after the repository.
const base = '/guess-the-football-player/';
const root = join(import.meta.dirname, '..', 'dist');
const port = Number(process.env.PORT ?? 4173);
const types = {
    '.css': 'text/css',
    '.html': 'text/html; charset=utf-8',
    '.js': 'text/javascript',
    '.json': 'application/json',
    '.svg': 'image/svg+xml',
    '.woff2': 'font/woff2',
};

createServer((request, response) => {
    const { pathname } = new URL(request.url ?? '/', 'http://localhost');
    let file = pathname.startsWith(base) ? join(root, normalize(pathname.slice(base.length))) : '';

    if (file && existsSync(file) && statSync(file).isDirectory()) {
        file = join(file, 'index.html');
    }

    if (!file.startsWith(root) || !existsSync(file)) {
        response.writeHead(404).end('Not found');
        return;
    }

    response.writeHead(200, { 'Content-Type': types[extname(file)] ?? 'application/octet-stream' });
    createReadStream(file).pipe(response);
}).listen(port, () => console.log(`http://localhost:${port}${base}`));

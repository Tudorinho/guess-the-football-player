<!DOCTYPE html>
<html lang="en">
    <head>
        <meta charset="utf-8">
        <meta name="viewport" content="width=device-width, initial-scale=1">
        <title>Guess the Football Player</title>
        <meta name="description" content="Find the mystery footballer in six guesses, then see how good each guess really was.">
        <link rel="icon" href="{{ asset('favicon.svg') }}" type="image/svg+xml">
        <script>
            // Runs before the first paint, so a saved theme never flashes. Same key as storage/store.ts.
            try {
                const theme = localStorage.getItem('guess-the-football-player:v1:theme');
                if (theme === 'light' || theme === 'dark') document.documentElement.dataset.theme = theme;
            } catch {}
        </script>
        @viteReactRefresh
        @vite(['resources/css/app.css', 'resources/js/app.tsx'])
    </head>
    <body>
        <div id="app"></div>
        <noscript>Guess the Football Player runs in your browser. Please turn on JavaScript to play.</noscript>
        <script type="application/json" id="game-data">{!! Illuminate\Support\Js::encode($gameData) !!}</script>
    </body>
</html>

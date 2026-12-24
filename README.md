# Guess the Football Player

A daily football guessing game with a coach that tells you how good each guess really was.

**[Play it](https://tudorinho.github.io/guess-the-football-player/)**

![A finished game: four guesses compared with the mystery player, followed by the coach's report](docs/screenshot.png)

You have six guesses to find a mystery footballer. After each one you see how his country, league, club, position and age compare. Everyone gets the same player each day, and practice mode has no limit.

## The coach

When a game ends, the coach rates every guess. The first guess in the screenshot shows how:

1. All 243 players are still possible. For each of them, work out the feedback "Mikel Merino" would get if that player were the answer.
2. Players who give the same feedback cannot be told apart, so they form a group. If the answer is in a group of size _g_, then _g_ players are left.
3. An answer falls in a group of size _g_ with a chance of _g / n_, so a guess leaves **Σ g² / n** players on average. For Merino, that is 9.1.

The best guess is the one that leaves the fewest players on average. No first guess beats 9.1, so the coach says there was no better guess. Comparing the average with what was really left separates skill from luck.

I first planned to rank guesses by entropy, as many Wordle solvers do. It can disagree with the average number of players left, so the coach could have recommended a guess while showing a worse number for it. Using one measure for both avoids that.

The same code checks that the game is fair. `npm run balance` plays every player as the answer, always taking the best guess: it needs 2.91 guesses on average and never more than 5.

## How it is built

Laravel 13, React, TypeScript, Tailwind CSS and Vite, exported to static files and hosted on GitHub Pages.

| At build time, in Laravel                              | In the browser, in React                 |
| ------------------------------------------------------ | ---------------------------------------- |
| imports players from Wikidata and checks them          | compares guesses and runs the coach      |
| plans the daily puzzles                                | search, statistics and saved progress    |
| renders the page with the game data and exports it     | works without any further network request |

- **`app/Players`** turns contradictory Wikidata facts into one clear answer per field. If a player has two clubs or two nations, the import stops and names him until an override settles it.
- **`resources/js/engine`** holds every rule of the game as pure functions. It never touches React, the DOM, the clock or randomness, and ESLint enforces that.
- **`resources/js/ui`** renders the engine. Every part works with the keyboard, guesses and results are announced to screen readers, and no feedback relies on colour alone.

### Trade-offs

- **Laravel generates this site; it does not serve requests.** That keeps hosting free, with no server to maintain. A leaderboard would need a real backend.
- **The answer can be found in the page source**, because the browser checks the guesses. For a game without prizes, that is fine.
- **There is no database.** 243 players fit in a JSON file, and changes to them can be reviewed like code.
- **Clubs change.** The data is refreshed by hand after each transfer window. Puzzles for today and the next two days never change, and a game in progress keeps the data it started with.

## Run it

You need PHP 8.4, Composer and Node 24 or 26.

```bash
composer install
npm install
npm run dev          # in one terminal
php artisan serve    # in another, then open http://localhost:8000
```

| Command                                   | What it does                                          |
| ----------------------------------------- | ----------------------------------------------------- |
| `composer test`, `npm test`               | PHP and TypeScript tests                              |
| `composer lint`, `npm run lint`           | code style and static analysis                        |
| `npm run typecheck`                       | TypeScript check                                      |
| `npm run balance`                         | checks that the game can be won in six guesses        |
| `php artisan players:refresh`             | updates the players and the coming puzzles            |
| `php artisan players:validate`            | checks the committed data                             |

To run the browser tests against the exported site:

```bash
npx playwright install chromium
ASSET_URL=/guess-the-football-player npm run export
npm run e2e
```

## Data

Player data comes from [Wikidata](https://www.wikidata.org/) (CC0) and was last refreshed on 22 December 2026. The list of players and their positions are chosen by hand. The game uses no crests, league logos or photos.

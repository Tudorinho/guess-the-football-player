<?php

namespace App\Players;

use Carbon\CarbonImmutable;
use Illuminate\Container\Attributes\Config;
use Illuminate\Support\Facades\File;

/**
 * The game's "database": JSON files that are committed with the code.
 *
 * @phpstan-import-type PlayerData from Player
 * @phpstan-import-type Overrides from SeedPlayer
 */
final readonly class PlayerRepository
{
    public function __construct(
        #[Config('game.data_path')] private string $folder,
    ) {}

    /** @return list<SeedPlayer> */
    public function seed(): array
    {
        /** @var list<array{id: string, position: string, overrides?: Overrides}> $seed */
        $seed = $this->read('players.seed.json');

        return array_map(
            fn (array $entry): SeedPlayer => new SeedPlayer($entry['id'], Position::from($entry['position']), $entry['overrides'] ?? []),
            $seed,
        );
    }

    /** @return array<string, Nation> */
    public function nations(): array
    {
        /** @var array<string, array{code: string, name: string, confederation: string}> $nations */
        $nations = $this->read('nations.json');

        return array_map(Nation::fromArray(...), $nations);
    }

    /** @return array<string, string> */
    public function labels(): array
    {
        /** @var array<string, string> */
        return $this->read('labels.json');
    }

    /** @return list<Player> */
    public function players(): array
    {
        /** @var list<PlayerData> $players */
        $players = $this->read('players.json', []);

        return array_map(Player::fromArray(...), $players);
    }

    public function schedule(): ?Schedule
    {
        /** @var array{launchDate: string, playerIds: list<string>}|null $schedule */
        $schedule = $this->read('schedule.json', null);

        return $schedule === null ? null : new Schedule($schedule['launchDate'], $schedule['playerIds']);
    }

    public function refreshedOn(): string
    {
        /** @var array{refreshedOn: string} $meta */
        $meta = $this->read('meta.json');

        return $meta['refreshedOn'];
    }

    /** @param list<Player> $players */
    public function save(array $players, Schedule $schedule, CarbonImmutable $refreshedOn): void
    {
        $this->write('players.json', $players);
        $this->write('schedule.json', $schedule);
        $this->write('meta.json', ['refreshedOn' => $refreshedOn->toDateString()]);
    }

    /** Without a default, a missing file is an error. */
    private function read(string $file, mixed ...$default): mixed
    {
        $path = "{$this->folder}/{$file}";

        return $default !== [] && File::missing($path) ? $default[0] : File::json($path, JSON_THROW_ON_ERROR);
    }

    private function write(string $file, mixed $data): void
    {
        $json = json_encode($data, JSON_PRETTY_PRINT | JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES | JSON_THROW_ON_ERROR);

        File::put("{$this->folder}/{$file}", "{$json}\n");
    }
}

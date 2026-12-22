<?php

namespace App\Console\Commands;

use App\Players\DataValidator;
use App\Players\Facts;
use App\Players\Player;
use App\Players\PlayerMerger;
use App\Players\PlayerRepository;
use App\Players\PlayerResolver;
use App\Players\ScheduleBuilder;
use App\Players\SeedPlayer;
use App\Players\UnresolvedPlayer;
use App\Players\WikidataClient;
use Carbon\CarbonImmutable;
use Illuminate\Console\Command;
use Illuminate\Http\Client\ConnectionException;
use Illuminate\Http\Client\RequestException;
use Random\Randomizer;

class RefreshPlayers extends Command
{
    protected $signature = 'players:refresh';

    protected $description = 'Update the players from Wikidata and plan the coming daily puzzles';

    public function handle(
        PlayerRepository $repository,
        WikidataClient $wikidata,
        PlayerMerger $merger,
        ScheduleBuilder $scheduleBuilder,
        DataValidator $validator,
    ): int {
        $today = CarbonImmutable::today();
        $seed = $repository->seed();

        try {
            $facts = $wikidata->facts(array_column($seed, 'id'));
        } catch (ConnectionException|RequestException $exception) {
            return $this->stop(["Wikidata: {$exception->getMessage()}"]);
        }

        [$refreshed, $problems] = $this->resolveAll(
            new PlayerResolver($repository->nations(), $repository->labels()),
            $seed,
            $facts,
        );

        if ($problems !== []) {
            return $this->stop($problems);
        }

        $existing = $repository->schedule();
        $activeIds = array_column($refreshed, 'id');
        $players = $merger->merge($repository->players(), $refreshed, $existing?->frozenIds($today) ?? []);
        $schedule = $scheduleBuilder->build($existing, $activeIds, $today, launchDate: $today, random: new Randomizer);

        if ($problems = $validator->validate($players, $schedule, $today)) {
            return $this->stop($problems);
        }

        $repository->save($players, $schedule, $today);

        foreach ($players as $player) {
            if ($player->active && ! in_array($player->id, $activeIds, true)) {
                $this->warn("{$player->name} stays active, because his puzzle is being played or due within two days. Refresh again after that.");
            }
        }

        $this->info(count($refreshed).' players saved. Review the changes before committing them.');

        return self::SUCCESS;
    }

    /**
     * @param  list<SeedPlayer>  $seed
     * @param  array<string, Facts>  $facts
     * @return array{list<Player>, list<string>} the players, and the problems with the others
     */
    private function resolveAll(PlayerResolver $resolver, array $seed, array $facts): array
    {
        $players = $problems = [];

        foreach ($seed as $entry) {
            try {
                $players[] = $resolver->resolve($entry, $facts[$entry->id]);
            } catch (UnresolvedPlayer $unresolved) {
                $name = $entry->overrides['name'] ?? $facts[$entry->id]->name ?? 'Unknown';
                $problems[] = "{$name} ({$entry->id}): {$unresolved->getMessage()}";
            }
        }

        return [$players, $problems];
    }

    /** @param list<string> $problems */
    private function stop(array $problems): int
    {
        foreach ($problems as $problem) {
            $this->error($problem);
        }

        $this->line('Nothing was changed.');

        return self::FAILURE;
    }
}

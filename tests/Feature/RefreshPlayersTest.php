<?php

namespace Tests\Feature;

use Illuminate\Http\Client\Request;
use Illuminate\Support\Facades\File;
use Illuminate\Support\Facades\Http;
use Tests\TestCase;

class RefreshPlayersTest extends TestCase
{
    private string $folder;

    protected function setUp(): void
    {
        parent::setUp();

        $this->travelTo('2027-02-01 10:00:00');
        $this->folder = $this->temporaryDataFolder();

        $seed = array_map(fn (int $number): array => ['id' => "Q{$number}", 'position' => 'MF'], range(1001, 1120));
        $this->write('players.seed.json', $seed);
        $this->write('nations.json', ['Q21' => ['code' => 'ENG', 'name' => 'England', 'confederation' => 'UEFA']]);
        $this->write('labels.json', ['Q2' => 'Arsenal']);
        File::delete(["{$this->folder}/players.json", "{$this->folder}/schedule.json", "{$this->folder}/meta.json"]);
    }

    public function test_it_writes_players_schedule_and_refresh_date(): void
    {
        $this->fakeWikidata();

        $this->artisan('players:refresh')->assertSuccessful();

        $players = $this->read('players.json');
        $this->assertCount(120, $players);
        $this->assertSame([
            'id' => 'Q1001',
            'name' => 'Player Q1001',
            'birthDate' => '2000-05-06',
            'nation' => ['code' => 'ENG', 'name' => 'England', 'confederation' => 'UEFA'],
            'club' => 'Arsenal',
            'league' => 'Premier League',
            'position' => 'MF',
            'active' => true,
        ], $players[0]);
        $this->assertSame('2027-02-01', $this->read('schedule.json')['launchDate']);
        $this->assertCount(730, $this->read('schedule.json')['playerIds']);
        $this->assertSame(['refreshedOn' => '2027-02-01'], $this->read('meta.json'));
        $this->artisan('players:validate')->assertSuccessful();
    }

    public function test_it_asks_wikidata_for_at_most_50_players_at_a_time(): void
    {
        $this->fakeWikidata();

        $this->artisan('players:refresh')->assertSuccessful();

        Http::assertSentCount(3);
        Http::assertSent(fn (Request $request): bool => $request->hasHeader('User-Agent', 'guess-the-football-player-data-refresh'));
    }

    public function test_a_second_refresh_keeps_the_launch_date_and_the_frozen_days(): void
    {
        $this->fakeWikidata();
        $this->artisan('players:refresh')->assertSuccessful();
        $before = $this->read('schedule.json');

        $this->travelTo('2027-02-11 10:00:00');
        $this->artisan('players:refresh')->assertSuccessful();
        $after = $this->read('schedule.json');

        $this->assertSame($before['launchDate'], $after['launchDate']);
        $this->assertSame(array_slice($before['playerIds'], 0, 13), array_slice($after['playerIds'], 0, 13));
        $this->assertNotSame($before['playerIds'], array_slice($after['playerIds'], 0, 730));
    }

    public function test_a_removed_player_whose_puzzle_is_frozen_stays_active_and_is_named(): void
    {
        $this->fakeWikidata();
        $this->artisan('players:refresh')->assertSuccessful();
        $today = $this->read('schedule.json')['playerIds'][0];
        $this->write('players.seed.json', array_values(array_filter(
            $this->read('players.seed.json'),
            fn (array $player): bool => $player['id'] !== $today,
        )));

        $this->artisan('players:refresh')
            ->expectsOutputToContain("Player {$today} stays active")
            ->assertSuccessful();

        $this->assertTrue(array_column($this->read('players.json'), 'active', 'id')[$today]);
    }

    public function test_an_unresolved_player_stops_the_refresh_before_anything_is_written(): void
    {
        $this->fakeWikidata(['Q1001' => ['death' => '2025-07-03T00:00:00Z'], 'Q1100' => ['nation' => 'Q99', 'nationLabel' => 'Atlantis']]);

        $this->artisan('players:refresh')
            ->expectsOutputToContain('Player Q1001 (Q1001): deceased')
            ->expectsOutputToContain('Player Q1100 (Q1100): nation Atlantis (Q99) is not in nations.json')
            ->assertFailed();

        $this->assertFileDoesNotExist("{$this->folder}/players.json");
        $this->assertFileDoesNotExist("{$this->folder}/schedule.json");
    }

    public function test_a_wikidata_error_stops_the_refresh_before_anything_is_written(): void
    {
        Http::fake(['query.wikidata.org/*' => Http::response('Too many requests', 429)]);

        $this->artisan('players:refresh')->expectsOutputToContain('429')->assertFailed();

        $this->assertFileDoesNotExist("{$this->folder}/players.json");
    }

    public function test_validate_fails_and_names_the_problem(): void
    {
        $this->fakeWikidata();
        $this->artisan('players:refresh')->assertSuccessful();
        $players = $this->read('players.json');
        $players[0]['club'] = '';
        $this->write('players.json', $players);

        $this->artisan('players:validate')->expectsOutputToContain('has no club')->assertFailed();
    }

    /** @param array<string, array<string, string>> $changes */
    private function fakeWikidata(array $changes = []): void
    {
        Http::fake(['query.wikidata.org/*' => function (Request $request) use ($changes) {
            preg_match_all('/wd:(Q\d+)/', $request->data()['query'], $ids);

            return Http::response(['results' => ['bindings' => array_map(
                fn (string $id): array => $this->row($id, $changes[$id] ?? []),
                $ids[1],
            )]]);
        }]);
    }

    /**
     * @param  array<string, string>  $changes
     * @return array<string, array{value: string}>
     */
    private function row(string $id, array $changes): array
    {
        $values = [
            'player' => $id,
            'playerLabel' => "Player {$id}",
            'birth' => '2000-05-06T00:00:00Z',
            'nation' => 'Q21',
            'nationLabel' => 'England',
            'club' => 'Q2',
            'clubLabel' => 'Arsenal F.C.',
            'league' => 'Q9448',
            'leagueLabel' => 'Premier League',
            ...$changes,
        ];

        foreach (['player', 'nation', 'club', 'league'] as $entity) {
            $values[$entity] = "http://www.wikidata.org/entity/{$values[$entity]}";
        }

        return array_map(fn (string $value): array => ['value' => $value], $values);
    }

    private function write(string $file, mixed $data): void
    {
        File::put("{$this->folder}/{$file}", json_encode($data, JSON_THROW_ON_ERROR));
    }

    /** @return array<mixed> */
    private function read(string $file): array
    {
        return File::json("{$this->folder}/{$file}");
    }
}

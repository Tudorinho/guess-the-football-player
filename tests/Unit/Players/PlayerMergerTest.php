<?php

namespace Tests\Unit\Players;

use App\Players\Player;
use App\Players\PlayerMerger;
use PHPUnit\Framework\TestCase;
use Tests\BuildsPlayers;

class PlayerMergerTest extends TestCase
{
    use BuildsPlayers;

    public function test_refreshed_players_replace_their_old_version(): void
    {
        $merged = (new PlayerMerger)->merge(
            [$this->player('Q1', active: false, club: 'Arsenal')],
            [$this->player('Q1', club: 'Chelsea'), $this->player('Q2')],
            [],
        );

        $this->assertSame(['Q1' => true, 'Q2' => true], $this->activity($merged));
        $this->assertSame('Chelsea', $merged[0]->club);
    }

    public function test_a_player_who_left_stays_as_inactive_unless_his_puzzle_is_frozen(): void
    {
        $merged = (new PlayerMerger)->merge(
            [$this->player('Q1'), $this->player('Q2'), $this->player('Q3')],
            [$this->player('Q3')],
            ['Q2'],
        );

        $this->assertSame(['Q1' => false, 'Q2' => true, 'Q3' => true], $this->activity($merged));
    }

    /**
     * @param  list<Player>  $players
     * @return array<string, bool>
     */
    private function activity(array $players): array
    {
        return array_column(array_map(fn (Player $player): array => $player->jsonSerialize(), $players), 'active', 'id');
    }
}

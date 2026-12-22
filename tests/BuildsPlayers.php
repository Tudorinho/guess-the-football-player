<?php

namespace Tests;

use App\Players\Confederation;
use App\Players\Nation;
use App\Players\Player;
use App\Players\Position;

trait BuildsPlayers
{
    protected function player(string $id, bool $active = true, string $club = 'Arsenal'): Player
    {
        return new Player(
            id: $id,
            name: "Player {$id}",
            birthDate: '2000-01-01',
            nation: new Nation('ENG', 'England', Confederation::UEFA),
            club: $club,
            league: 'Premier League',
            position: Position::FW,
            active: $active,
        );
    }

    /** @return list<string> */
    protected function ids(int $count, int $from = 1): array
    {
        return array_map(fn (int $number): string => "Q{$number}", range($from, $from + $count - 1));
    }
}

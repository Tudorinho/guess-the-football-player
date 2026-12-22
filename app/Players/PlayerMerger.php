<?php

namespace App\Players;

final class PlayerMerger
{
    /**
     * Players who left the list are kept as inactive, so that past puzzles still make sense. Someone
     * whose puzzle can no longer be changed stays active until it has been played.
     *
     * @param  list<Player>  $previous
     * @param  list<Player>  $refreshed
     * @param  list<string>  $frozenIds
     * @return list<Player>
     */
    public function merge(array $previous, array $refreshed, array $frozenIds): array
    {
        $refreshedIds = array_column($refreshed, 'id');

        $left = array_filter($previous, fn (Player $player): bool => ! in_array($player->id, $refreshedIds, true));
        $left = array_map(fn (Player $player): Player => $player->withActive(in_array($player->id, $frozenIds, true)), $left);

        $players = [...$left, ...$refreshed];
        usort($players, fn (Player $a, Player $b): int => strnatcmp($a->id, $b->id));

        return $players;
    }
}

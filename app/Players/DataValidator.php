<?php

namespace App\Players;

use Carbon\CarbonImmutable;

final class DataValidator
{
    /**
     * @param  list<Player>  $players
     * @return list<string> the problems found
     */
    public function validate(array $players, Schedule $schedule, CarbonImmutable $today): array
    {
        return [...$this->checkPlayers($players), ...$this->checkSchedule($players, $schedule, $today)];
    }

    /**
     * @param  list<Player>  $players
     * @return list<string>
     */
    private function checkPlayers(array $players): array
    {
        $problems = [];

        foreach (array_count_values(array_column($players, 'id')) as $id => $count) {
            if ($count > 1) {
                $problems[] = "{$id} is listed twice.";
            }
        }

        foreach ($players as $player) {
            foreach (['name' => 'name', 'birthDate' => 'birth date', 'club' => 'club', 'league' => 'league'] as $field => $label) {
                if (trim($player->{$field}) === '') {
                    $problems[] = "{$player->id} has no {$label}.";
                }
            }
        }

        return $problems;
    }

    /**
     * @param  list<Player>  $players
     * @return list<string>
     */
    private function checkSchedule(array $players, Schedule $schedule, CarbonImmutable $today): array
    {
        $problems = [];
        $activity = array_column($players, 'active', 'id');
        $firstOpenDay = $schedule->firstOpenDay($today);
        $lastUsed = [];

        foreach ($schedule->playerIds as $day => $id) {
            $entry = "{$id}, scheduled for {$schedule->dateOf($day)},";

            if (! array_key_exists($id, $activity)) {
                $problems[] = "{$entry} does not exist.";
            } elseif ($day >= $firstOpenDay && ! $activity[$id]) {
                $problems[] = "{$entry} is not active.";
            }

            $rest = $day - ($lastUsed[$id] ?? -INF);
            if ($rest <= ScheduleBuilder::REST_DAYS) {
                $problems[] = "{$entry} was already used {$rest} days earlier.";
            }

            $lastUsed[$id] = $day;
        }

        return $problems;
    }
}

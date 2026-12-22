<?php

namespace App\Players;

use Carbon\CarbonImmutable;
use InvalidArgumentException;
use Random\Randomizer;

final class ScheduleBuilder
{
    /** Nobody comes back within this many days. */
    public const REST_DAYS = 100;

    /**
     * Keeps the days that are already settled and fills the rest at random.
     *
     * @param  list<string>  $activeIds
     */
    public function build(
        ?Schedule $existing,
        array $activeIds,
        CarbonImmutable $today,
        CarbonImmutable $launchDate,
        Randomizer $random,
        int $days = 730,
    ): Schedule {
        if (count($activeIds) <= self::REST_DAYS) {
            throw new InvalidArgumentException('The schedule needs more than '.self::REST_DAYS.' active players.');
        }

        $existing ??= new Schedule($launchDate->toDateString(), []);
        $playerIds = $existing->settledIds($today);
        $length = max(0, $existing->dayOf($today)) + $days;

        while (count($playerIds) < $length) {
            $rested = array_values(array_diff($activeIds, array_slice($playerIds, -self::REST_DAYS)));
            $playerIds[] = $rested[$random->getInt(0, count($rested) - 1)];
        }

        return new Schedule($existing->launchDate, $playerIds);
    }
}

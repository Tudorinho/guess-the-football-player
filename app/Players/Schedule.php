<?php

namespace App\Players;

use Carbon\CarbonImmutable;
use JsonSerializable;

/** One player id per day, starting on the launch date. */
final readonly class Schedule implements JsonSerializable
{
    /** West of UTC it may still be yesterday. */
    private const DAYS_BEHIND = 1;

    /** East of UTC it may already be tomorrow; the day after leaves time to deploy. */
    private const DAYS_AHEAD = 2;

    /** @param list<string> $playerIds */
    public function __construct(
        public string $launchDate,
        public array $playerIds,
    ) {}

    public function dayOf(CarbonImmutable $date): int
    {
        return (int) CarbonImmutable::parse($this->launchDate)->diffInDays($date->startOfDay());
    }

    public function dateOf(int $day): string
    {
        return CarbonImmutable::parse($this->launchDate)->addDays($day)->toDateString();
    }

    /**
     * Everything up to the end of the frozen days, which a rebuild must keep.
     *
     * @return list<string>
     */
    public function settledIds(CarbonImmutable $today): array
    {
        return array_slice($this->playerIds, 0, max(0, $this->dayOf($today) + self::DAYS_AHEAD + 1));
    }

    /** The first day that is still being played somewhere. */
    public function firstOpenDay(CarbonImmutable $today): int
    {
        return max(0, $this->dayOf($today) - self::DAYS_BEHIND);
    }

    /** @return list<string> */
    public function frozenIds(CarbonImmutable $today): array
    {
        return array_slice($this->settledIds($today), $this->firstOpenDay($today));
    }

    /** @return array{launchDate: string, playerIds: list<string>} */
    public function jsonSerialize(): array
    {
        return ['launchDate' => $this->launchDate, 'playerIds' => $this->playerIds];
    }
}

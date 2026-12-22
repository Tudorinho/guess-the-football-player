<?php

namespace App\Players;

use Carbon\CarbonImmutable;
use JsonSerializable;

/** One player id per day, starting on the launch date. */
final readonly class Schedule implements JsonSerializable
{
    /** Today, tomorrow and the day after: wherever someone lives, their current puzzle is among them. */
    private const FROZEN_DAYS = 3;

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
        return array_slice($this->playerIds, 0, max(0, $this->dayOf($today) + self::FROZEN_DAYS));
    }

    /** @return list<string> */
    public function frozenIds(CarbonImmutable $today): array
    {
        return array_slice($this->settledIds($today), max(0, $this->dayOf($today)));
    }

    /** @return array{launchDate: string, playerIds: list<string>} */
    public function jsonSerialize(): array
    {
        return ['launchDate' => $this->launchDate, 'playerIds' => $this->playerIds];
    }
}

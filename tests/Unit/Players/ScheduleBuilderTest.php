<?php

namespace Tests\Unit\Players;

use App\Players\Schedule;
use App\Players\ScheduleBuilder;
use Carbon\CarbonImmutable;
use InvalidArgumentException;
use PHPUnit\Framework\TestCase;
use Random\Engine\Mt19937;
use Random\Randomizer;
use Tests\BuildsPlayers;

class ScheduleBuilderTest extends TestCase
{
    use BuildsPlayers;

    public function test_a_first_schedule_covers_two_years_from_launch(): void
    {
        $schedule = $this->build(null, $this->ids(120), '2027-01-04');

        $this->assertSame('2027-01-04', $schedule->launchDate);
        $this->assertCount(730, $schedule->playerIds);
        $this->assertNoRepeatsWithin100Days($schedule);
    }

    public function test_a_rebuild_keeps_every_day_up_to_two_days_ahead(): void
    {
        $existing = $this->build(null, $this->ids(120), '2027-01-04');
        $rebuilt = $this->build($existing, $this->ids(120), '2027-02-01', seed: 2);

        $this->assertSame('2027-01-04', $rebuilt->launchDate);
        $this->assertSame(array_slice($existing->playerIds, 0, 31), array_slice($rebuilt->playerIds, 0, 31));
        $this->assertNotSame(array_slice($existing->playerIds, 31), array_slice($rebuilt->playerIds, 31, 699));
        $this->assertCount(758, $rebuilt->playerIds);
        $this->assertNoRepeatsWithin100Days($rebuilt);
    }

    public function test_later_days_only_use_the_current_players(): void
    {
        $existing = $this->build(null, $this->ids(120), '2027-01-04');
        $current = $this->ids(120, from: 11);
        $rebuilt = $this->build($existing, $current, '2027-02-01');

        $this->assertSame([], array_values(array_diff(array_slice($rebuilt->playerIds, 31), $current)));
        $this->assertContains('Q130', $rebuilt->playerIds);
    }

    public function test_a_schedule_that_ran_out_is_extended_past_today(): void
    {
        $existing = new Schedule('2027-01-04', $this->ids(5));
        $rebuilt = $this->build($existing, $this->ids(120), '2027-02-01');

        $this->assertSame($this->ids(5), array_slice($rebuilt->playerIds, 0, 5));
        $this->assertCount(758, $rebuilt->playerIds);
    }

    public function test_it_needs_more_than_100_players(): void
    {
        $this->expectException(InvalidArgumentException::class);

        $this->build(null, $this->ids(100), '2027-01-04');
    }

    public function test_frozen_ids_cover_every_time_zone_from_yesterday_to_two_days_ahead(): void
    {
        $schedule = new Schedule('2027-01-04', $this->ids(10));

        $this->assertSame(['Q2', 'Q3', 'Q4', 'Q5'], $schedule->frozenIds(CarbonImmutable::parse('2027-01-06')));
        $this->assertSame(['Q9', 'Q10'], $schedule->frozenIds(CarbonImmutable::parse('2027-01-13')));
        $this->assertSame(['Q1'], $schedule->frozenIds(CarbonImmutable::parse('2027-01-02')));
        $this->assertSame([], $schedule->frozenIds(CarbonImmutable::parse('2026-12-01')));
    }

    /** @param list<string> $activeIds */
    private function build(?Schedule $existing, array $activeIds, string $today, int $seed = 1): Schedule
    {
        return (new ScheduleBuilder)->build(
            existing: $existing,
            activeIds: $activeIds,
            today: CarbonImmutable::parse($today),
            launchDate: CarbonImmutable::parse($today),
            random: new Randomizer(new Mt19937($seed)),
        );
    }

    private function assertNoRepeatsWithin100Days(Schedule $schedule): void
    {
        $lastSeen = [];

        foreach ($schedule->playerIds as $day => $id) {
            if (isset($lastSeen[$id])) {
                $this->assertGreaterThan(100, $day - $lastSeen[$id], "{$id} repeats too soon.");
            }
            $lastSeen[$id] = $day;
        }
    }
}

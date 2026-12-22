<?php

namespace Tests\Unit\Players;

use App\Players\DataValidator;
use App\Players\Player;
use App\Players\Schedule;
use Carbon\CarbonImmutable;
use PHPUnit\Framework\TestCase;
use Tests\BuildsPlayers;

class DataValidatorTest extends TestCase
{
    use BuildsPlayers;

    public function test_good_data_has_no_problems(): void
    {
        $this->assertSame([], $this->problems([$this->player('Q1'), $this->player('Q2')], ['Q1', 'Q2']));
    }

    public function test_it_reports_a_player_listed_twice(): void
    {
        $this->assertSame(['Q1 is listed twice.'], $this->problems([$this->player('Q1'), $this->player('Q1')], ['Q1']));
    }

    public function test_it_reports_an_empty_field(): void
    {
        $this->assertSame(['Q1 has no club.'], $this->problems([$this->player('Q1', club: ' ')], ['Q1']));
    }

    public function test_it_reports_a_scheduled_player_who_does_not_exist(): void
    {
        $this->assertSame(['Q9, scheduled for 2027-01-05, does not exist.'], $this->problems([$this->player('Q1')], ['Q1', 'Q9']));
    }

    public function test_it_reports_an_inactive_player_from_yesterday_onwards(): void
    {
        $players = [$this->player('Q1', active: false), $this->player('Q2', active: false)];

        $this->assertSame(
            ['Q2, scheduled for 2027-01-05, is not active.'],
            $this->problems($players, ['Q1', 'Q2'], today: '2027-01-06'),
        );
    }

    public function test_it_reports_a_repeat_within_100_days(): void
    {
        $others = $this->ids(100, from: 2);
        $players = array_map(fn (string $id): Player => $this->player($id), ['Q1', ...$others]);

        $this->assertSame([], $this->problems($players, ['Q1', ...$others, 'Q1']));
        $this->assertSame(
            ['Q1, scheduled for 2027-04-14, was already used 100 days earlier.'],
            $this->problems($players, ['Q1', ...array_slice($others, 1), 'Q1']),
        );
    }

    /**
     * @param  list<Player>  $players
     * @param  list<string>  $scheduled
     * @return list<string>
     */
    private function problems(array $players, array $scheduled, string $today = '2027-01-04'): array
    {
        return (new DataValidator)->validate($players, new Schedule('2027-01-04', $scheduled), CarbonImmutable::parse($today));
    }
}

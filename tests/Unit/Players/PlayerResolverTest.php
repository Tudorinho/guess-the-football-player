<?php

namespace Tests\Unit\Players;

use App\Players\Confederation;
use App\Players\Facts;
use App\Players\Item;
use App\Players\Membership;
use App\Players\Nation;
use App\Players\PlayerResolver;
use App\Players\Position;
use App\Players\SeedPlayer;
use App\Players\UnresolvedPlayer;
use PHPUnit\Framework\Attributes\DataProvider;
use PHPUnit\Framework\TestCase;

class PlayerResolverTest extends TestCase
{
    public function test_it_combines_the_curated_position_with_the_facts(): void
    {
        $player = $this->resolve($this->facts());

        $this->assertSame([
            'id' => 'Q1',
            'name' => 'Bukayo Saka',
            'birthDate' => '2001-09-05',
            'nation' => ['code' => 'ENG', 'name' => 'England', 'confederation' => 'UEFA'],
            'club' => 'Arsenal',
            'league' => 'Premier League',
            'position' => 'FW',
            'active' => true,
        ], $player);
    }

    /** @return array<string, array{string}> */
    public static function nationalTeams(): array
    {
        return [
            'plain' => ['Argentina national football team'],
            'association' => ["England men's national association football team"],
            'youth' => ['England national under-21 football team'],
            'regional' => ['Basque Country regional football team'],
        ];
    }

    #[DataProvider('nationalTeams')]
    public function test_national_teams_are_not_clubs(string $label): void
    {
        $facts = $this->facts(memberships: [
            new Membership(new Item('Q90', $label), []),
            $this->arsenal(),
        ]);

        $this->assertSame('Arsenal', $this->resolve($facts)['club']);
    }

    public function test_a_club_with_national_in_its_name_is_still_a_club(): void
    {
        $facts = $this->facts(memberships: [
            new Membership(new Item('Q91', 'Atlético Nacional'), [new Item('Q92', 'Categoría Primera A')]),
        ]);

        $this->assertSame('Atlético Nacional', $this->resolve($facts)['club']);
    }

    /** @return array<string, array{array<string, mixed>, string, array<string, string>, array<string, mixed>}> */
    public static function unclearFacts(): array
    {
        $league = new Item('Q9', 'Premier League');
        $arsenal = new Membership(new Item('Q2', 'Arsenal F.C.'), [$league]);
        $chelsea = new Membership(new Item('Q3', 'Chelsea F.C.'), [$league]);
        $club = ['club' => 'Chelsea F.C.', 'league' => 'Premier League'];

        return [
            'no name' => [['name' => null], 'no name', ['name' => 'Saka'], ['name' => 'Saka']],
            'no birth date' => [['birthDates' => []], 'no birth date', ['birthDate' => '2001-01-02'], ['birthDate' => '2001-01-02']],
            'several birth dates' => [['birthDates' => ['2001-01-02', '2001-01-03']], 'several birth dates: 2001-01-02, 2001-01-03', ['birthDate' => '2001-01-03'], ['birthDate' => '2001-01-03']],
            'no nation' => [['nations' => []], 'no nation', ['nationId' => 'Q21'], []],
            'several nations' => [['nations' => [new Item('Q21', 'England'), new Item('Q22', 'Scotland')]], 'several nations: England, Scotland', ['nationId' => 'Q21'], []],
            'unknown nation' => [['nations' => [new Item('Q99', 'Atlantis')]], 'nation Atlantis (Q99) is not in nations.json', ['nationId' => 'Q21'], []],
            'no club' => [['memberships' => []], 'no club', $club, $club],
            'several clubs' => [['memberships' => [$arsenal, $chelsea]], 'several clubs: Arsenal, Chelsea F.C.', ['club' => 'Chelsea F.C.'], $club],
            'no league' => [['memberships' => [new Membership(new Item('Q2', 'Arsenal F.C.'), [])]], 'no league', ['league' => 'Cup'], ['league' => 'Cup']],
            'several leagues' => [['memberships' => [new Membership(new Item('Q2', 'Arsenal F.C.'), [$league, new Item('Q10', 'Cup')])]], 'several leagues: Premier League, Cup', ['league' => 'Cup'], ['league' => 'Cup']],
            'club without a label' => [['memberships' => [new Membership(new Item('Q77', 'Q77'), [$league])]], 'Q77 has no name; add it to labels.json', ['club' => 'New Club', 'league' => 'Cup'], ['club' => 'New Club']],
        ];
    }

    /**
     * @param  array<string, mixed>  $facts
     * @param  array<string, string>  $overrides
     * @param  array<string, mixed>  $expected
     */
    #[DataProvider('unclearFacts')]
    public function test_unclear_facts_are_reported_until_an_override_settles_them(array $facts, string $error, array $overrides, array $expected): void
    {
        $this->assertSame([$error], $this->errors($this->facts(...$facts)));

        $player = $this->resolve($this->facts(...$facts), $overrides);

        $this->assertSame('ENG', $player['nation']['code']);
        $this->assertSame($expected, array_intersect_key($player, $expected));
    }

    public function test_every_problem_is_reported_at_once(): void
    {
        $this->assertSame(['no name', 'no nation', 'no club'], $this->errors($this->facts(name: null, nations: [], memberships: [])));
    }

    public function test_a_deceased_player_is_always_refused(): void
    {
        $facts = $this->facts(deceased: true);

        $this->assertSame(['deceased'], $this->errors($facts));
        $this->assertSame(['deceased'], $this->errors($facts, ['name' => 'Someone']));
    }

    /**
     * @param  list<string>  $birthDates
     * @param  list<Item>|null  $nations
     * @param  list<Membership>|null  $memberships
     */
    private function facts(
        ?string $name = 'Bukayo Saka',
        array $birthDates = ['2001-09-05'],
        ?array $nations = null,
        ?array $memberships = null,
        bool $deceased = false,
    ): Facts {
        return new Facts('Q1', $name, $birthDates, $nations ?? [new Item('Q21', 'England')], $memberships ?? [$this->arsenal()], $deceased);
    }

    private function arsenal(): Membership
    {
        return new Membership(new Item('Q2', 'Arsenal F.C.'), [new Item('Q9', 'Premier League')]);
    }

    /**
     * @param  array<string, string>  $overrides
     * @return array<string, mixed>
     */
    private function resolve(Facts $facts, array $overrides = []): array
    {
        $resolver = new PlayerResolver(
            nations: ['Q21' => new Nation('ENG', 'England', Confederation::UEFA)],
            labels: ['Q2' => 'Arsenal'],
        );

        return $resolver->resolve(new SeedPlayer('Q1', Position::FW, $overrides), $facts)->jsonSerialize();
    }

    /**
     * @param  array<string, string>  $overrides
     * @return list<string>
     */
    private function errors(Facts $facts, array $overrides = []): array
    {
        try {
            $this->resolve($facts, $overrides);
        } catch (UnresolvedPlayer $unresolved) {
            return $unresolved->errors;
        }

        $this->fail('The player was resolved.');
    }
}

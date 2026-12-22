<?php

namespace App\Players;

/** Turns the facts about a player into exactly one answer per attribute, or explains why it cannot. */
final class PlayerResolver
{
    private const REPRESENTATIVE_TEAM = '/\b(national|regional)\b.*\bteam\b/i';

    /** @var list<string> */
    private array $errors = [];

    /**
     * @param  array<string, Nation>  $nations  by Wikidata id
     * @param  array<string, string>  $labels  short club and league names, by Wikidata id
     */
    public function __construct(
        private readonly array $nations,
        private readonly array $labels,
    ) {}

    /** @throws UnresolvedPlayer */
    public function resolve(SeedPlayer $seed, Facts $facts): Player
    {
        $this->errors = [];

        if ($facts->deceased) {
            throw new UnresolvedPlayer(['deceased']);
        }

        $name = $seed->overrides['name'] ?? $facts->name ?? $this->fail('no name');
        $birthDate = $seed->overrides['birthDate'] ?? $this->only($facts->birthDates, 'birth date');
        $nation = $this->nation($seed, $facts);
        [$club, $league] = $this->clubAndLeague($seed, $facts);

        if ($this->errors !== [] || $name === null || $birthDate === null || $nation === null || $club === null || $league === null) {
            throw new UnresolvedPlayer($this->errors);
        }

        return new Player($facts->id, $name, $birthDate, $nation, $club, $league, $seed->position);
    }

    private function nation(SeedPlayer $seed, Facts $facts): ?Nation
    {
        $overrideId = $seed->overrides['nationId'] ?? null;

        if ($overrideId !== null) {
            return $this->nations[$overrideId] ?? $this->fail("nation {$overrideId} is not in nations.json");
        }

        $labels = array_column($facts->nations, 'label', 'id');
        $label = $this->only(array_values($labels), 'nation');

        if ($label === null) {
            return null;
        }

        $id = (string) array_key_first($labels);

        return $this->nations[$id] ?? $this->fail("nation {$label} ({$id}) is not in nations.json");
    }

    /** @return array{?string, ?string} */
    private function clubAndLeague(SeedPlayer $seed, Facts $facts): array
    {
        $leaguesByClub = [];

        foreach ($facts->memberships as $membership) {
            if (preg_match(self::REPRESENTATIVE_TEAM, $membership->club->label) !== 1) {
                $leaguesByClub[$this->nameOf($membership->club)] = $membership->leagues;
            }
        }

        $club = $seed->overrides['club'] ?? $this->only(array_keys($leaguesByClub), 'club');

        if ($club === null) {
            return [null, null];
        }

        $leagues = array_map($this->nameOf(...), $leaguesByClub[$club] ?? []);
        $league = $seed->overrides['league'] ?? $this->only(array_values(array_unique($leagues)), 'league');

        $this->requireName($club);
        $this->requireName($league);

        return [$club, $league];
    }

    /** @param list<string> $values */
    private function only(array $values, string $what): ?string
    {
        return match (count($values)) {
            0 => $this->fail("no {$what}"),
            1 => $values[0],
            default => $this->fail("several {$what}s: ".implode(', ', $values)),
        };
    }

    private function nameOf(Item $item): string
    {
        return $this->labels[$item->id] ?? $item->label;
    }

    private function requireName(?string $name): void
    {
        if ($name !== null && preg_match('/^Q\d+$/', $name) === 1) {
            $this->fail("{$name} has no name; add it to labels.json");
        }
    }

    private function fail(string $error): null
    {
        $this->errors[] = $error;

        return null;
    }
}

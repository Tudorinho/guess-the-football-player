<?php

namespace App\Players;

use Illuminate\Http\Client\ConnectionException;
use Illuminate\Http\Client\RequestException;
use Illuminate\Support\Facades\Http;

final class WikidataClient
{
    private const ENDPOINT = 'https://query.wikidata.org/sparql';

    private const BATCH_SIZE = 50;

    /** Current teams are the memberships without an end date. */
    private const QUERY = <<<'SPARQL'
        SELECT ?player ?playerLabel ?birth ?death ?nation ?nationLabel ?club ?clubLabel ?league ?leagueLabel WHERE {
          VALUES ?player { %s }
          OPTIONAL { ?player wdt:P569 ?birth }
          OPTIONAL { ?player wdt:P570 ?death }
          OPTIONAL { ?player wdt:P1532 ?nation }
          OPTIONAL {
            ?player p:P54 ?membership .
            ?membership ps:P54 ?club .
            FILTER NOT EXISTS { ?membership pq:P582 ?end }
            MINUS { ?membership wikibase:rank wikibase:DeprecatedRank }
            OPTIONAL { ?club wdt:P118 ?league }
          }
          SERVICE wikibase:label { bd:serviceParam wikibase:language "en,mul". }
        }
        SPARQL;

    /**
     * @param  list<string>  $ids
     * @return array<string, Facts> by player id
     *
     * @throws ConnectionException
     * @throws RequestException
     */
    public function facts(array $ids): array
    {
        $rows = [];

        foreach (array_chunk($ids, self::BATCH_SIZE) as $batch) {
            foreach ($this->query($batch) as $row) {
                $rows[$this->idOf($row['player']['value'])][] = $row;
            }
        }

        $facts = [];

        foreach ($ids as $id) {
            $facts[$id] = $this->combine($id, $rows[$id] ?? []);
        }

        return $facts;
    }

    /**
     * @param  list<string>  $ids
     * @return list<non-empty-array<string, array{value: string}>>
     */
    private function query(array $ids): array
    {
        $values = implode(' ', array_map(fn (string $id): string => "wd:{$id}", $ids));

        /** @var list<non-empty-array<string, array{value: string}>> */
        return Http::withUserAgent('guess-the-football-player-data-refresh')
            ->accept('application/sparql-results+json')
            ->timeout(60)
            ->get(self::ENDPOINT, ['query' => sprintf(self::QUERY, $values)])
            ->throw()
            ->json('results.bindings');
    }

    /**
     * Wikidata returns one row for every combination of values, so most values appear several times.
     *
     * @param  list<non-empty-array<string, array{value: string}>>  $rows
     */
    private function combine(string $id, array $rows): Facts
    {
        $name = null;
        $deceased = false;
        $birthDates = $nations = $clubs = $leagues = [];

        foreach ($rows as $row) {
            $label = $row['playerLabel']['value'] ?? $id;
            $name = $label === $id ? $name : $label;
            $deceased = $deceased || isset($row['death']);

            if (isset($row['birth'])) {
                $birthDates[] = substr($row['birth']['value'], 0, 10);
            }

            if ($nation = $this->item($row, 'nation')) {
                $nations[$nation->id] = $nation;
            }

            if ($club = $this->item($row, 'club')) {
                $clubs[$club->id] = $club;

                if ($league = $this->item($row, 'league')) {
                    $leagues[$club->id][$league->id] = $league;
                }
            }
        }

        return new Facts(
            id: $id,
            name: $name,
            birthDates: array_values(array_unique($birthDates)),
            nations: array_values($nations),
            memberships: array_values(array_map(
                fn (Item $club): Membership => new Membership($club, array_values($leagues[$club->id] ?? [])),
                $clubs,
            )),
            deceased: $deceased,
        );
    }

    /** @param array<string, array{value: string}> $row */
    private function item(array $row, string $key): ?Item
    {
        if (! isset($row[$key])) {
            return null;
        }

        $id = $this->idOf($row[$key]['value']);

        return new Item($id, $row["{$key}Label"]['value'] ?? $id);
    }

    private function idOf(string $uri): string
    {
        return basename($uri);
    }
}

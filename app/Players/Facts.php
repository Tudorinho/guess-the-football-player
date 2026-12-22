<?php

namespace App\Players;

/** Everything Wikidata says about a player, including contradictions. */
final readonly class Facts
{
    /**
     * @param  list<string>  $birthDates
     * @param  list<Item>  $nations
     * @param  list<Membership>  $memberships
     */
    public function __construct(
        public string $id,
        public ?string $name,
        public array $birthDates,
        public array $nations,
        public array $memberships,
        public bool $deceased,
    ) {}
}

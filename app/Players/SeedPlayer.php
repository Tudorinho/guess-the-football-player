<?php

namespace App\Players;

/**
 * One entry of the hand-picked list: who is in the game and where he plays.
 *
 * @phpstan-type Overrides array{name?: string, birthDate?: string, nationId?: string, club?: string, league?: string}
 */
final readonly class SeedPlayer
{
    /** @param Overrides $overrides Facts that Wikidata has wrong, or leaves unclear. */
    public function __construct(
        public string $id,
        public Position $position,
        public array $overrides = [],
    ) {}
}

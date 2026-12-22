<?php

namespace App\Players;

/** A team the player belongs to today, with the leagues that team plays in. */
final readonly class Membership
{
    /** @param list<Item> $leagues */
    public function __construct(
        public Item $club,
        public array $leagues,
    ) {}
}

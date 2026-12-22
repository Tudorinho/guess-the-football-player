<?php

namespace App\Players;

/** A Wikidata item, such as a club or a country. Without a label, Wikidata repeats the id. */
final readonly class Item
{
    public function __construct(
        public string $id,
        public string $label,
    ) {}
}

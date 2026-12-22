<?php

namespace App\Players;

use RuntimeException;

final class UnresolvedPlayer extends RuntimeException
{
    /** @param list<string> $errors */
    public function __construct(public readonly array $errors)
    {
        parent::__construct(implode('; ', $errors));
    }
}

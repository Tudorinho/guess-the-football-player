<?php

namespace App\Players;

use JsonSerializable;

final readonly class Nation implements JsonSerializable
{
    public function __construct(
        public string $code,
        public string $name,
        public Confederation $confederation,
    ) {}

    /** @param array{code: string, name: string, confederation: string} $data */
    public static function fromArray(array $data): self
    {
        return new self($data['code'], $data['name'], Confederation::from($data['confederation']));
    }

    /** @return array{code: string, name: string, confederation: string} */
    public function jsonSerialize(): array
    {
        return ['code' => $this->code, 'name' => $this->name, 'confederation' => $this->confederation->value];
    }
}

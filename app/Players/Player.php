<?php

namespace App\Players;

use JsonSerializable;

/**
 * A footballer as the game sees him. The JSON has the same shape as Player in resources/js/engine/types.ts.
 *
 * @phpstan-type PlayerData array{
 *     id: string,
 *     name: string,
 *     birthDate: string,
 *     nation: array{code: string, name: string, confederation: string},
 *     club: string,
 *     league: string,
 *     position: string,
 *     active: bool,
 * }
 */
final readonly class Player implements JsonSerializable
{
    public function __construct(
        public string $id,
        public string $name,
        public string $birthDate,
        public Nation $nation,
        public string $club,
        public string $league,
        public Position $position,
        public bool $active = true,
    ) {}

    /** @param PlayerData $data */
    public static function fromArray(array $data): self
    {
        return new self(
            id: $data['id'],
            name: $data['name'],
            birthDate: $data['birthDate'],
            nation: Nation::fromArray($data['nation']),
            club: $data['club'],
            league: $data['league'],
            position: Position::from($data['position']),
            active: $data['active'],
        );
    }

    public function withActive(bool $active): self
    {
        return new self($this->id, $this->name, $this->birthDate, $this->nation, $this->club, $this->league, $this->position, $active);
    }

    /** @return PlayerData */
    public function jsonSerialize(): array
    {
        return [
            'id' => $this->id,
            'name' => $this->name,
            'birthDate' => $this->birthDate,
            'nation' => $this->nation->jsonSerialize(),
            'club' => $this->club,
            'league' => $this->league,
            'position' => $this->position->value,
            'active' => $this->active,
        ];
    }
}

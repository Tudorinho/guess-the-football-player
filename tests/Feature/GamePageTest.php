<?php

namespace Tests\Feature;

use Illuminate\Support\Facades\File;
use Tests\TestCase;

class GamePageTest extends TestCase
{
    public function test_the_page_has_a_mount_point_and_a_message_without_javascript(): void
    {
        $this->get('/')
            ->assertOk()
            ->assertSee('<div id="app"', false)
            ->assertSee('<noscript>', false);
    }

    public function test_the_page_embeds_the_game_data_as_json(): void
    {
        $data = $this->embeddedData($this->get('/')->getContent());

        $this->assertSame(['players', 'schedule', 'refreshedOn'], array_keys($data));
        $this->assertSame(
            File::json(resource_path('data/players.json')),
            $data['players'],
        );
        $this->assertSame(['launchDate', 'playerIds'], array_keys($data['schedule']));
        $this->assertMatchesRegularExpression('/^\d{4}-\d{2}-\d{2}$/', $data['refreshedOn']);
    }

    public function test_a_player_name_cannot_close_the_script_tag(): void
    {
        $folder = $this->temporaryDataFolder();
        $players = File::json("{$folder}/players.json");
        $players[0]['name'] = 'Eve </script><script>alert(1)</script>';
        File::put("{$folder}/players.json", json_encode($players));

        $html = $this->get('/')->getContent();

        $this->assertStringNotContainsString('<script>alert(1)', $html);
        $this->assertSame($players[0]['name'], $this->embeddedData($html)['players'][0]['name']);
    }

    /** @return array<string, mixed> */
    private function embeddedData(string $html): array
    {
        $found = preg_match('#<script type="application/json" id="game-data">(.*?)</script>#s', $html, $match);

        $this->assertSame(1, $found, 'The page has no embedded game data.');

        return json_decode($match[1], true, flags: JSON_THROW_ON_ERROR);
    }
}

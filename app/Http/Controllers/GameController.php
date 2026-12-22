<?php

namespace App\Http\Controllers;

use Illuminate\Contracts\View\View;
use Illuminate\Support\Facades\File;

class GameController
{
    public function __invoke(): View
    {
        $folder = config()->string('game.data_path');

        return view('game', ['gameData' => [
            'players' => File::json("{$folder}/players.json"),
            'schedule' => File::json("{$folder}/schedule.json"),
            'refreshedOn' => File::json("{$folder}/meta.json")['refreshedOn'],
        ]]);
    }
}

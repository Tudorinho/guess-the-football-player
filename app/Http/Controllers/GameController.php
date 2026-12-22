<?php

namespace App\Http\Controllers;

use App\Players\PlayerRepository;
use Illuminate\Contracts\View\View;

class GameController
{
    public function __invoke(PlayerRepository $repository): View
    {
        return view('game', ['gameData' => [
            'players' => $repository->players(),
            'schedule' => $repository->schedule(),
            'refreshedOn' => $repository->refreshedOn(),
        ]]);
    }
}

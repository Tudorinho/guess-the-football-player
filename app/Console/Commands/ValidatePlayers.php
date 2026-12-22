<?php

namespace App\Console\Commands;

use App\Players\DataValidator;
use App\Players\PlayerRepository;
use Carbon\CarbonImmutable;
use Illuminate\Console\Command;

class ValidatePlayers extends Command
{
    protected $signature = 'players:validate';

    protected $description = 'Check the committed players and daily schedule';

    public function handle(PlayerRepository $repository, DataValidator $validator): int
    {
        $schedule = $repository->schedule();

        if ($schedule === null) {
            $this->error('There is no schedule. Run players:refresh first.');

            return self::FAILURE;
        }

        $problems = $validator->validate($repository->players(), $schedule, CarbonImmutable::today());

        foreach ($problems as $problem) {
            $this->error($problem);
        }

        if ($problems === []) {
            $this->info('The data is valid.');
        }

        return $problems === [] ? self::SUCCESS : self::FAILURE;
    }
}

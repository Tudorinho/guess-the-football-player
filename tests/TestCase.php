<?php

namespace Tests;

use Illuminate\Foundation\Testing\TestCase as BaseTestCase;
use Illuminate\Support\Facades\File;

abstract class TestCase extends BaseTestCase
{
    protected function setUp(): void
    {
        parent::setUp();

        $this->withoutVite();
    }

    /** Copies the committed data somewhere a test may change it, and points the app there. */
    protected function temporaryDataFolder(): string
    {
        $folder = sys_get_temp_dir().'/guess-the-football-player-'.bin2hex(random_bytes(6));

        File::copyDirectory(resource_path('data'), $folder);
        config(['game.data_path' => $folder]);
        $this->beforeApplicationDestroyed(fn () => File::deleteDirectory($folder));

        return $folder;
    }
}

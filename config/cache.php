<?php

return [

    // Laravel only runs at build time, so nothing needs to outlive one command.
    'default' => env('CACHE_STORE', 'array'),

];

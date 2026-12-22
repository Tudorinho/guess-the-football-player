<?php

return [

    // The site is one page, so there is nothing to crawl.
    'crawl' => false,

    'paths' => ['/'],

    'include_files' => ['public' => ''],

    'exclude_file_patterns' => ['/\.php$/', '/\.htaccess$/', '/(^|\/)hot$/'],

    'clean_before_export' => true,

    // Without a disk, the export goes to dist/.
    'disk' => null,

    'before' => [],

    'after' => [],

];

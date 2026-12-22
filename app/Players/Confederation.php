<?php

namespace App\Players;

enum Confederation: string
{
    case UEFA = 'UEFA';
    case CONMEBOL = 'CONMEBOL';
    case CONCACAF = 'CONCACAF';
    case CAF = 'CAF';
    case AFC = 'AFC';
    case OFC = 'OFC';
}

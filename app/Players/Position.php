<?php

namespace App\Players;

enum Position: string
{
    case GK = 'GK';
    case DF = 'DF';
    case MF = 'MF';
    case FW = 'FW';
}

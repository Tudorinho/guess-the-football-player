/** A calendar date without a time, as 'YYYY-MM-DD'. */
export type DateKey = string;

export type Position = 'GK' | 'DF' | 'MF' | 'FW';

export type Confederation = 'UEFA' | 'CONMEBOL' | 'CONCACAF' | 'CAF' | 'AFC' | 'OFC';

export interface Nation {
    code: string;
    name: string;
    confederation: Confederation;
}

export interface Player {
    id: string;
    name: string;
    birthDate: DateKey;
    nation: Nation;
    club: string;
    league: string;
    position: Position;
    active: boolean;
}

/** One player id per day, starting on the launch date. */
export interface Schedule {
    launchDate: DateKey;
    playerIds: string[];
}

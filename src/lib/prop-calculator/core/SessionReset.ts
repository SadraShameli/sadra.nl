export interface SessionReset {
    readonly hour: number;
    readonly timeZone: string;
}

export const NEW_YORK_FUTURES_RESET: SessionReset = {
    hour: 17,
    timeZone: 'America/New_York',
};

export const PRAGUE_MIDNIGHT_RESET: SessionReset = {
    hour: 0,
    timeZone: 'Europe/Prague',
};

export function sessionResetKey(reset: SessionReset): string {
    return `${reset.timeZone}@${reset.hour}`;
}

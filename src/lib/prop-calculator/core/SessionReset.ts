export interface SessionReset {
    readonly hour: number;
    readonly timeZone: string;
}

export const NEW_YORK_FUTURES_RESET: SessionReset = {
    hour: 17,
    timeZone: 'America/New_York',
};

export function sessionResetKey(reset: SessionReset): string {
    return `${reset.timeZone}@${reset.hour}`;
}

'use client';

import { millisecondsToSeconds } from 'date-fns';
import { useSyncExternalStore } from 'react';

const CHECK_MS = 250;

export function useSecondsLeft(endsAt: null | number): null | number {
    return useSyncExternalStore(
        subscribeToClock,
        () =>
            endsAt === null
                ? null
                : Math.max(0, millisecondsToSeconds(endsAt - Date.now() + 999)),
        unknownOnServer,
    );
}

function subscribeToClock(onTick: () => void): () => void {
    const timer = setInterval(onTick, CHECK_MS);
    return () => clearInterval(timer);
}

function unknownOnServer(): null {
    return null;
}

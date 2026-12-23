'use client';

import { minutesToMilliseconds, secondsToMilliseconds } from 'date-fns';
import { useMemo, useSyncExternalStore } from 'react';

const MINUTE_MS = minutesToMilliseconds(1);
const CHECK_MS = secondsToMilliseconds(5);

export function useCurrentMinute(): Date | null {
    const minute = useSyncExternalStore(
        subscribeToClock,
        currentMinute,
        noMinuteOnServer,
    );
    return useMemo(
        () => (minute === null ? null : new Date(minute * MINUTE_MS)),
        [minute],
    );
}

function currentMinute(): number {
    return Math.floor(Date.now() / MINUTE_MS);
}

function noMinuteOnServer(): null {
    return null;
}

function subscribeToClock(onTick: () => void): () => void {
    const timer = setInterval(onTick, CHECK_MS);
    return () => clearInterval(timer);
}

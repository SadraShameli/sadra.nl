'use client';

import { useMemo, useSyncExternalStore } from 'react';

const MS_PER_MINUTE = 60_000;

export function useNow(): Date | null {
    const minute = useSyncExternalStore(
        subscribeToMinutes,
        currentMinute,
        unknownMinute,
    );
    return useMemo(
        () => (minute === null ? null : new Date(minute * MS_PER_MINUTE)),
        [minute],
    );
}

function currentMinute(): number {
    return Math.floor(Date.now() / MS_PER_MINUTE);
}

function subscribeToMinutes(onChange: () => void): () => void {
    let timer: ReturnType<typeof setTimeout>;
    const tick = () => {
        timer = setTimeout(
            () => {
                onChange();
                tick();
            },
            MS_PER_MINUTE - (Date.now() % MS_PER_MINUTE),
        );
    };
    tick();
    return () => clearTimeout(timer);
}

function unknownMinute(): null {
    return null;
}

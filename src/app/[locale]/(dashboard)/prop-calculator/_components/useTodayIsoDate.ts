'use client';

import { startOfTomorrow } from 'date-fns';
import { useEffect, useEffectEvent, useRef, useState } from 'react';

import { localIsoDate } from '~/lib/localDate';

export function useFollowToday({
    isEnabled,
    read,
    today,
    write,
}: {
    readonly isEnabled: boolean;
    readonly read: () => string;
    readonly today: string;
    readonly write: (day: string) => void;
}) {
    const seededDay = useRef(today);
    const follow = useEffectEvent((day: string) => {
        const previous = seededDay.current;
        seededDay.current = day;
        if (isEnabled && read() === previous) write(day);
    });
    useEffect(() => {
        if (seededDay.current !== today) follow(today);
    }, [today]);
}

export function useTodayIsoDate(): string {
    const [nowMs, setNowMs] = useState(() => Date.now());
    useEffect(() => {
        const timer = setTimeout(() => {
            setNowMs(Date.now());
        }, startOfTomorrow().getTime() - Date.now());
        return () => {
            clearTimeout(timer);
        };
    }, [nowMs]);
    useEffect(() => {
        const resync = () => {
            if (document.visibilityState === 'hidden') return;
            const current = Date.now();
            setNowMs((previous) =>
                localIsoDate(new Date(current)) ===
                localIsoDate(new Date(previous))
                    ? previous
                    : current,
            );
        };
        document.addEventListener('visibilitychange', resync);
        window.addEventListener('focus', resync);
        return () => {
            document.removeEventListener('visibilitychange', resync);
            window.removeEventListener('focus', resync);
        };
    }, []);
    return localIsoDate(new Date(nowMs));
}

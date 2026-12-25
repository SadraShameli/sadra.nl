'use client';

import { useLocaleFormat } from '~/lib/i18n/useText';

import { useIsClient } from './useIsClient';

export function useDisplayDate() {
    const { date } = useLocaleFormat();
    return useIsClient() ? date : inUtc(date);
}

export function useDisplayDateTime() {
    const { dateTime } = useLocaleFormat();
    return useIsClient() ? dateTime : inUtc(dateTime);
}

function inUtc(write: (value: Date | string) => string) {
    return (value: Date | string): string => {
        const iso = new Date(value).toISOString();
        return write(iso.slice(0, -1));
    };
}

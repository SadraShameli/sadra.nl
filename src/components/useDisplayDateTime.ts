'use client';

import { useLocaleFormat } from '~/lib/i18n/useText';

import { useIsClient } from './useIsClient';

export function useDisplayDate() {
    const { date } = useLocaleFormat();
    return useIsClient() ? date : formatUtcDate;
}

export function useDisplayDateTime() {
    const { dateTime } = useLocaleFormat();
    return useIsClient() ? dateTime : formatUtc;
}

function formatUtc(value: Date | string): string {
    const iso = new Date(value).toISOString();
    return `${iso.slice(0, 16).replace('T', ' ')} UTC`;
}

function formatUtcDate(value: Date | string): string {
    return `${new Date(value).toISOString().slice(0, 10)} UTC`;
}

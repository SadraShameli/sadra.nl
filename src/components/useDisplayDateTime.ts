'use client';

import { formatDisplayDate, formatDisplayDateTime } from '~/lib/format';

import { useIsClient } from './useIsClient';

export function useDisplayDate() {
    return useIsClient() ? formatDisplayDate : formatUtcDate;
}

export function useDisplayDateTime() {
    return useIsClient() ? formatDisplayDateTime : formatUtc;
}

function formatUtc(value: Date | string): string {
    const iso = new Date(value).toISOString();
    return `${iso.slice(0, 16).replace('T', ' ')} UTC`;
}

function formatUtcDate(value: Date | string): string {
    return `${new Date(value).toISOString().slice(0, 10)} UTC`;
}

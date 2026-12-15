'use client';

import { formatDisplayDateTime } from '~/lib/format';

import { useIsClient } from './useIsClient';

export function useDisplayDateTime() {
    return useIsClient() ? formatDisplayDateTime : formatUtc;
}

function formatUtc(value: Date | string): string {
    const iso = new Date(value).toISOString();
    return `${iso.slice(0, 16).replace('T', ' ')} UTC`;
}

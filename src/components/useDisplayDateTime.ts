'use client';

import { useLocaleFormat } from '~/lib/i18n/useText';
import { OWNER_TIME_ZONE } from '~/lib/site/ownerTimeZone';

import { useIsClient } from './useIsClient';

const ZONED_CLOCK = new Intl.DateTimeFormat('sv-SE', {
    dateStyle: 'short',
    timeStyle: 'medium',
    timeZone: OWNER_TIME_ZONE,
});

export function useDisplayDate() {
    const { date } = useLocaleFormat();
    return useIsClient() ? date : inOwnerZone(date);
}

export function useDisplayDateTime() {
    const { dateTime } = useLocaleFormat();
    return useIsClient() ? dateTime : inOwnerZone(dateTime);
}

function inOwnerZone(write: (value: Date | string) => string) {
    return (value: Date | string): string =>
        write(ZONED_CLOCK.format(new Date(value)).replace(' ', 'T'));
}

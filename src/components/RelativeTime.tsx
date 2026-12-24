'use client';

import { useIsClient } from '~/components/useIsClient';
import { useLocaleFormat } from '~/lib/i18n/useText';

export function RelativeTime({
    className,
    value,
}: {
    readonly className?: string;
    readonly value: Date | string;
}) {
    const format = useLocaleFormat();
    const isClient = useIsClient();
    const date = new Date(value);
    return (
        <time className={className} dateTime={date.toISOString()}>
            {isClient ? format.distanceToNow(date) : null}
        </time>
    );
}

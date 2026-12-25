'use client';

import {
    Tooltip,
    TooltipContent,
    TooltipTrigger,
} from '~/components/ui/tooltip';
import { useDisplayDateTime } from '~/components/useDisplayDateTime';
import { useIsClient } from '~/components/useIsClient';
import { useLocaleFormat } from '~/lib/i18n/useText';

export function RelativeTime({
    className,
    text,
    value,
}: {
    readonly className?: string;
    readonly text?: string;
    readonly value: Date | string;
}) {
    const format = useLocaleFormat();
    const displayDateTime = useDisplayDateTime();
    const isClient = useIsClient();
    const date = new Date(value);
    return (
        <Tooltip>
            <TooltipTrigger asChild>
                <time className={className} dateTime={date.toISOString()}>
                    {text ?? displayDateTime(date)}
                </time>
            </TooltipTrigger>
            {isClient && (
                <TooltipContent>{format.distanceToNow(date)}</TooltipContent>
            )}
        </Tooltip>
    );
}

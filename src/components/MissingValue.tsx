'use client';

import { useTranslations } from 'next-intl';
import { type ReactNode, use } from 'react';

import { IsInDataTable } from '~/components/ui/data-table-context';
import InfoPopover from '~/components/ui/info-popover';
import {
    Tooltip,
    TooltipContent,
    TooltipTrigger,
} from '~/components/ui/tooltip';

const MISSING_VALUE_GLYPH = '-';

export function MissingValue({ reason }: { readonly reason?: ReactNode }) {
    const label = useTranslations('common.status')('notAvailable');
    const isInTable = use(IsInDataTable);
    const dash = (
        <>
            <span aria-hidden>{MISSING_VALUE_GLYPH}</span>
            <span className="sr-only">{label}</span>
        </>
    );
    return (
        <span
            className="inline-flex items-center gap-1.5 text-ink-muted"
            data-slot="missing-value"
        >
            {reason === undefined ? (
                dash
            ) : isInTable ? (
                <Tooltip>
                    <TooltipTrigger asChild>
                        <span>
                            {dash}
                            <span className="sr-only">{reason}</span>
                        </span>
                    </TooltipTrigger>
                    <TooltipContent className="max-w-80 whitespace-normal">
                        {reason}
                    </TooltipContent>
                </Tooltip>
            ) : (
                <>
                    {dash}
                    <InfoPopover title={label}>{reason}</InfoPopover>
                </>
            )}
        </span>
    );
}

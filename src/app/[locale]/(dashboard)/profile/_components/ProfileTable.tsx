'use client';

import { type RowData } from '@tanstack/react-table';
import { type LucideIcon } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { type ReactNode } from 'react';

import { MissingValue } from '~/components/MissingValue';
import { type DataTableRow } from '~/components/ui/data-table';
import { EmptyState } from '~/components/ui/empty-state';
import { SkeletonText } from '~/components/ui/skeleton';
import { useIsClient } from '~/components/useIsClient';
import { type LocaleFormat } from '~/lib/i18n/LocaleFormat';
import { useLocaleFormat } from '~/lib/i18n/useText';
import { cn } from '~/lib/utilities';

export const ProfileDatePrecision = {
    Day: 'day',
    Minute: 'minute',
} as const;

export type ProfileDatePrecision =
    (typeof ProfileDatePrecision)[keyof typeof ProfileDatePrecision];

export function formatProfileDate(
    format: LocaleFormat,
    value: Date,
    precision: ProfileDatePrecision,
): string {
    switch (precision) {
        case ProfileDatePrecision.Day: {
            return format.date(value);
        }
        case ProfileDatePrecision.Minute: {
            return format.dateTime(value);
        }
    }
}

export function MutedCell({
    children,
    className,
}: {
    children: ReactNode;
    className?: string;
}) {
    return (
        <span className={cn('text-muted-foreground tabular-nums', className)}>
            {children}
        </span>
    );
}

export function PrimaryCell({ children }: { children: ReactNode }) {
    return (
        <span className="font-medium text-foreground tabular-nums">
            {children}
        </span>
    );
}

export function ProfileCollectionEmpty({
    description,
    icon,
    noun,
}: {
    description: string;
    icon: LucideIcon;
    noun: string;
}) {
    const t = useTranslations('profile.table');
    return (
        <EmptyState
            description={description}
            icon={icon}
            title={t('empty', { noun })}
        />
    );
}

export function ProfileDateCell({
    precision,
    value,
}: {
    precision: ProfileDatePrecision;
    value: Date | null;
}) {
    const format = useLocaleFormat();
    const isClient = useIsClient();
    return value === null ? (
        <MissingValue />
    ) : (
        <MutedCell>
            {isClient ? (
                formatProfileDate(format, value, precision)
            ) : (
                <SkeletonText className="w-20" />
            )}
        </MutedCell>
    );
}

export function sortByText<TData extends RowData>({
    collator,
}: LocaleFormat): (
    a: DataTableRow<TData>,
    b: DataTableRow<TData>,
    columnId: string,
) => number {
    return (a, b, columnId) =>
        collator.compare(
            String(a.getValue(columnId)),
            String(b.getValue(columnId)),
        );
}

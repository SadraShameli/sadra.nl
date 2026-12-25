'use client';

import { type ReactNode } from 'react';

import { useIsPagePending } from '~/components/PendingPage';
import { TextWithInfo } from '~/components/TextWithInfo';
import { SkeletonText } from '~/components/ui/skeleton';
import { cn } from '~/lib/utilities';

import {
    type StatStripColumns,
    statStripColumns,
    StatStripTier,
} from './statStripColumns';

export enum StatStripSize {
    Compact = 'compact',
    Default = 'default',
    Large = 'large',
}

export enum StatTone {
    Default = 'default',
    Muted = 'muted',
}

export interface StatStripItem {
    readonly caption?: ReactNode;
    readonly id: string;
    readonly info?: ReactNode;
    readonly isKnown?: boolean;
    readonly isLoading?: boolean;
    readonly label: string;
    readonly pendingCaption?: ReactNode;
    readonly pendingValue?: ReactNode;
    readonly tone?: StatTone;
    readonly value: ReactNode;
}

const TONE_CLASS: Readonly<Record<StatTone, string>> = {
    [StatTone.Default]: 'text-ink',
    [StatTone.Muted]: 'text-ink-muted',
};

const VALUE_CLASS: Readonly<Record<StatStripSize, string>> = {
    [StatStripSize.Compact]: 'text-sm font-medium',
    [StatStripSize.Default]: 'type-display-item',
    [StatStripSize.Large]: 'type-display-figure',
};

const PHONE_COLUMNS_CLASS: Readonly<Record<number, string>> = {
    1: 'grid-cols-1',
    2: 'grid-cols-2',
    3: 'grid-cols-3',
};

const CARD_COLUMNS_CLASS: Readonly<Record<number, string>> = {
    1: '@md:grid-cols-1',
    2: '@md:grid-cols-2',
    3: '@md:grid-cols-3',
};

const PAGE_COLUMNS_CLASS: Readonly<Record<number, string>> = {
    1: '@2xl:grid-cols-1',
    2: '@2xl:grid-cols-2',
    3: '@2xl:grid-cols-3',
    4: '@2xl:grid-cols-4',
};

const WIDE_COLUMNS_CLASS: Readonly<Record<number, string>> = {
    1: '@4xl:grid-cols-1',
    2: '@4xl:grid-cols-2',
    3: '@4xl:grid-cols-3',
    4: '@4xl:grid-cols-4',
    5: '@4xl:grid-cols-5',
    6: '@4xl:grid-cols-6',
};

enum LineLayout {
    BelowCard = 'below-card',
    BelowPage = 'below-page',
    Never = 'never',
}

interface CellClasses {
    readonly caption?: string;
    readonly cell: string;
    readonly value?: string;
}

const CELL_CLASS: Readonly<Record<LineLayout, CellClasses>> = {
    [LineLayout.BelowCard]: {
        caption: '@max-md:col-span-2',
        cell: '@max-md:grid-cols-[minmax(40%,1fr)_minmax(0,auto)] @max-md:items-baseline @max-md:gap-x-4 @max-md:pr-4 @md:row-span-3 @md:grid-rows-subgrid',
        value: '@max-md:mt-0 @max-md:text-right',
    },
    [LineLayout.BelowPage]: {
        caption: '@max-2xl:col-span-2',
        cell: '@max-2xl:grid-cols-[minmax(40%,1fr)_minmax(0,auto)] @max-2xl:items-baseline @max-2xl:gap-x-4 @max-2xl:pr-4 @2xl:row-span-3 @2xl:grid-rows-subgrid',
        value: '@max-2xl:mt-0 @max-2xl:text-right',
    },
    [LineLayout.Never]: { cell: 'row-span-3 grid-rows-subgrid' },
};

export function knownCaption(
    text: ReactNode,
): Pick<StatStripItem, 'caption' | 'pendingCaption'> {
    return { caption: text, pendingCaption: text };
}

export function StatStrip({
    className,
    isLoading: areItemsLoading = false,
    isStackedOnPhone = false,
    items,
    label,
    mostColumns,
    size = StatStripSize.Default,
}: {
    readonly className?: string;
    readonly isLoading?: boolean;
    readonly isStackedOnPhone?: boolean;
    readonly items: readonly StatStripItem[];
    readonly label?: string;
    readonly mostColumns?: number;
    readonly size?: StatStripSize;
}) {
    const isLoading = useIsPagePending() || areItemsLoading;
    const columns = statStripColumns(
        items.length,
        isStackedOnPhone,
        mostColumns,
    );
    const cellClass =
        CELL_CLASS[
            isStackedOnPhone
                ? LineLayout.Never
                : lineLayoutOf(items.length, columns)
        ];
    return (
        <div
            aria-busy={isLoading || undefined}
            aria-label={label}
            className={cn(
                'app-stat-strip',
                '@container min-w-0 overflow-hidden rounded-xl border border-line',
                className,
            )}
            data-size={size}
            role={label === undefined ? undefined : 'group'}
        >
            <dl
                className={cn(
                    '-mr-px -mb-px grid gap-0',
                    PHONE_COLUMNS_CLASS[columns[StatStripTier.Phone]],
                    CARD_COLUMNS_CLASS[columns[StatStripTier.Card]],
                    PAGE_COLUMNS_CLASS[columns[StatStripTier.Page]],
                    WIDE_COLUMNS_CLASS[columns[StatStripTier.Wide]],
                )}
            >
                {items.map((item) => {
                    const isItemLoading =
                        item.isKnown !== true &&
                        (isLoading || item.isLoading === true);
                    return (
                        <div
                            className={cn(
                                'grid min-w-0 content-start border-r border-b border-line py-3 pr-3 pl-(--stat-gutter,1rem) @md:pr-4',
                                cellClass.cell,
                            )}
                            key={item.id}
                        >
                            <dt className="min-w-0 type-micro wrap-break-word text-ink-muted">
                                <TextWithInfo
                                    info={item.info}
                                    title={item.label}
                                >
                                    {item.label}
                                </TextWithInfo>
                            </dt>
                            <dd
                                className={cn(
                                    'm-0 mt-1.5 min-w-0 wrap-break-word tabular-nums',
                                    cellClass.value,
                                    TONE_CLASS[item.tone ?? StatTone.Default],
                                    VALUE_CLASS[size],
                                )}
                            >
                                {isItemLoading
                                    ? (item.pendingValue ?? (
                                          <SkeletonText className="w-20" />
                                      ))
                                    : item.value}
                            </dd>
                            {item.caption !== undefined && (
                                <dd
                                    className={cn(
                                        'm-0 mt-1.5 min-w-0 text-xs text-pretty text-ink-muted',
                                        cellClass.caption,
                                    )}
                                >
                                    {isItemLoading
                                        ? (item.pendingCaption ?? (
                                              <SkeletonText className="w-28" />
                                          ))
                                        : item.caption}
                                </dd>
                            )}
                        </div>
                    );
                })}
            </dl>
        </div>
    );
}

function lineLayoutOf(count: number, columns: StatStripColumns): LineLayout {
    if (count === 1 || columns[StatStripTier.Phone] > 1)
        return LineLayout.Never;
    return columns[StatStripTier.Card] === 1
        ? LineLayout.BelowPage
        : LineLayout.BelowCard;
}

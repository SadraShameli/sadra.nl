import { type ReactNode } from 'react';

import { TextWithInfo } from '~/components/TextWithInfo';
import { cn } from '~/lib/utilities';

export enum DetailListLayout {
    Columns = 'columns',
    Stacked = 'stacked',
    Wide = 'wide',
}

const LAYOUT_CLASS: Readonly<Record<DetailListLayout, string>> = {
    [DetailListLayout.Columns]:
        'md:grid-cols-[minmax(0,14rem)_minmax(0,1fr)] md:gap-x-6 md:gap-y-2',
    [DetailListLayout.Stacked]: '',
    [DetailListLayout.Wide]:
        'md:grid-cols-[minmax(0,26rem)_minmax(0,1fr)] md:gap-x-6 md:gap-y-2',
};

const LINE_CLASS = 'flex min-w-0 items-baseline justify-between gap-x-4';

const VALUE_CLASS: Readonly<Record<DetailListLayout, string>> = {
    [DetailListLayout.Columns]: 'text-right md:text-left',
    [DetailListLayout.Stacked]: 'text-right',
    [DetailListLayout.Wide]: 'text-right md:text-left',
};

const ITEM_CLASS: Readonly<Record<DetailListLayout, string>> = {
    [DetailListLayout.Columns]: `${LINE_CLASS} md:contents`,
    [DetailListLayout.Stacked]: LINE_CLASS,
    [DetailListLayout.Wide]: `${LINE_CLASS} md:contents`,
};

const LONG_TEXT_CLASS = 'flex-col items-stretch gap-y-1';

export interface DetailListItem {
    readonly id: string;
    readonly info?: ReactNode;
    readonly isLongText?: boolean;
    readonly label: string;
    readonly value: ReactNode;
}

export function DetailList({
    className,
    items,
    label,
    layout = DetailListLayout.Columns,
}: {
    readonly className?: string;
    readonly items: readonly DetailListItem[];
    readonly label?: string;
    readonly layout?: DetailListLayout;
}) {
    return (
        <dl
            aria-label={label}
            className={cn(
                'app-detail-list',
                'm-0 grid gap-y-3 text-sm',
                LAYOUT_CLASS[layout],
                className,
            )}
        >
            {items.map((item) => (
                <div
                    className={cn(
                        ITEM_CLASS[layout],
                        item.isLongText === true && LONG_TEXT_CLASS,
                    )}
                    key={item.id}
                >
                    <dt className="max-w-3/5 min-w-0 shrink-0 text-ink-muted md:max-w-none">
                        <TextWithInfo info={item.info} title={item.label}>
                            {item.label}
                        </TextWithInfo>
                    </dt>
                    <dd
                        className={cn(
                            'm-0 min-w-0 wrap-break-word text-ink',
                            VALUE_CLASS[layout],
                            item.isLongText === true && 'text-left',
                        )}
                    >
                        {item.value}
                    </dd>
                </div>
            ))}
        </dl>
    );
}

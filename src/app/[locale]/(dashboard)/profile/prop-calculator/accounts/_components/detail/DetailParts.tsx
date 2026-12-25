'use client';

import { type RowData } from '@tanstack/react-table';
import { Plus, Trash2 } from 'lucide-react';
import { type ComponentProps, type ReactNode } from 'react';

import { QueryErrorNotice } from '~/app/[locale]/(dashboard)/profile/prop-calculator/accounts/_components/QueryErrorNotice';
import {
    StaleDataNotice,
    type StaleSubject,
} from '~/components/StaleDataNotice';
import { ToolPanel } from '~/components/ToolPanel';
import { Button } from '~/components/ui/button';
import { ConfirmDialog } from '~/components/ui/confirm-dialog';
import {
    DataTableCardPriority,
    type DataTableColumn,
} from '~/components/ui/data-table';
import { type Messages } from '~/lib/i18n/messages';
import { useText } from '~/lib/i18n/useText';
import { cn } from '~/lib/utilities';

export interface ListQuery<Row> {
    readonly data: readonly Row[] | undefined;
    readonly error: null | { readonly message: string };
}

export type RecordSubject =
    keyof Messages['propAccountDetail']['records']['loadFailed'] & StaleSubject;

export function AddRecordButton({
    isDisabled,
    label,
    onAdd,
    variant = 'outline',
}: {
    readonly isDisabled: boolean;
    readonly label: string;
    readonly onAdd: () => void;
    readonly variant?: ComponentProps<typeof Button>['variant'];
}) {
    return (
        <Button
            disabled={isDisabled}
            onClick={onAdd}
            size="sm"
            type="button"
            variant={variant}
        >
            <Plus />
            {label}
        </Button>
    );
}

export function DetailSection({
    actions,
    children,
    description,
    id,
    info,
    title,
}: {
    readonly actions?: ReactNode;
    readonly children: ReactNode;
    readonly description?: ReactNode;
    readonly id: string;
    readonly info?: ReactNode;
    readonly title: string;
}) {
    const headingId = `prop-account-${id}-heading`;
    return (
        <section
            aria-labelledby={headingId}
            className={cn('app-prop-accounts__detail-section')}
        >
            <ToolPanel
                actions={actions}
                contentClassName="gap-4"
                description={description}
                info={info}
                title={title}
                titleId={headingId}
            >
                {children}
            </ToolPanel>
        </section>
    );
}

export function hasListRows<Row>(query: ListQuery<Row>): boolean {
    return query.data === undefined
        ? isListPending(query)
        : query.data.length > 0;
}

export function isListPending<Row>(query: ListQuery<Row>): boolean {
    return query.data === undefined && query.error === null;
}

export function ListQueryStatus<Row>({
    query,
    subject,
}: {
    readonly query: ListQuery<Row>;
    readonly subject: RecordSubject;
}) {
    const { t } = useText('propAccountDetail');
    if (query.error === null) return null;
    return query.data === undefined ? (
        <QueryErrorNotice
            query={query}
            title={t(`records.loadFailed.${subject}`)}
        />
    ) : (
        <StaleDataNotice queries={[query]} subject={subject} />
    );
}

export function RemoveRecordDialog({
    confirmText,
    description,
    isPending,
    onConfirm,
    title,
    triggerLabel,
}: {
    readonly confirmText: string;
    readonly description: string;
    readonly isPending: boolean;
    readonly onConfirm: () => void;
    readonly title: string;
    readonly triggerLabel: string;
}) {
    return (
        <ConfirmDialog
            confirmLabel={confirmText}
            description={description}
            onConfirm={onConfirm}
            title={title}
        >
            <Button disabled={isPending} type="button" variant="destructive">
                <Trash2 />
                {triggerLabel}
            </Button>
        </ConfirmDialog>
    );
}

export function withoutEmptyColumns<Row extends RowData>(
    columns: readonly DataTableColumn<Row>[],
    { data }: Pick<ListQuery<Row>, 'data'>,
): DataTableColumn<Row>[] {
    return columns.filter(
        (column) =>
            data === undefined ||
            !('accessorFn' in column) ||
            column.meta?.cardPriority === DataTableCardPriority.Main ||
            data.some((row, index) => column.accessorFn(row, index) != null),
    );
}

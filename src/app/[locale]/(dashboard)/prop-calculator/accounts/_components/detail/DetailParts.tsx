'use client';

import { Plus, Trash2 } from 'lucide-react';
import { type ReactNode } from 'react';

import { QueryErrorNotice } from '~/app/[locale]/(dashboard)/prop-calculator/accounts/_components/QueryErrorNotice';
import { StaleDataNotice } from '~/components/StaleDataNotice';
import { ToolPanel } from '~/components/ToolPanel';
import { Button } from '~/components/ui/button';
import { ConfirmDialog } from '~/components/ui/confirm-dialog';
import { Skeleton } from '~/components/ui/skeleton';
import { type Messages } from '~/lib/i18n/messages';
import { useText } from '~/lib/i18n/useText';
import { cn } from '~/lib/utilities';

export interface ListQuery<Row> {
    readonly data: readonly Row[] | undefined;
    readonly error: null | { readonly message: string };
}

export type RecordSubject =
    keyof Messages['propAccountDetail']['records']['loading'];

export function AddRecordButton({
    isDisabled,
    label,
    onAdd,
}: {
    readonly isDisabled: boolean;
    readonly label: string;
    readonly onAdd: () => void;
}) {
    return (
        <div>
            <Button
                disabled={isDisabled}
                onClick={onAdd}
                type="button"
                variant="outline"
            >
                <Plus />
                {label}
            </Button>
        </div>
    );
}

export function DetailSection({
    children,
    id,
    title,
}: {
    readonly children: ReactNode;
    readonly id: string;
    readonly title: string;
}) {
    const headingId = `prop-account-${id}-heading`;
    return (
        <section
            aria-labelledby={headingId}
            className={cn('app-prop-accounts__detail-section')}
        >
            <ToolPanel
                contentClassName="gap-4"
                title={title}
                titleId={headingId}
            >
                {children}
            </ToolPanel>
        </section>
    );
}

export function ListQueryStatus<Row>({
    query,
    subject,
}: {
    readonly query: ListQuery<Row>;
    readonly subject: RecordSubject;
}) {
    const { t } = useText('propAccountDetail');
    if (query.error !== null) {
        return query.data === undefined ? (
            <QueryErrorNotice
                query={query}
                title={t(`records.loadFailed.${subject}`)}
            />
        ) : (
            <StaleDataNotice queries={[query]} subject={subject} />
        );
    }
    return query.data === undefined ? (
        <div aria-busy="true" aria-label={t(`records.loading.${subject}`)}>
            <Skeleton className="h-24 w-full" />
        </div>
    ) : null;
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
            <Button disabled={isPending} type="button" variant="outline">
                <Trash2 />
                {triggerLabel}
            </Button>
        </ConfirmDialog>
    );
}

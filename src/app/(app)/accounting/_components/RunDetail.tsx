'use client';

import { useQuery, useQueryClient } from '@tanstack/react-query';
import { AlertCircle } from 'lucide-react';
import { useMemo } from 'react';
import { toast } from 'sonner';

import type { LedgerReference } from '~/lib/accounting/core/types';

import { LoadNotice } from '~/components/LoadedContent';
import { MissingValue } from '~/components/MissingValue';
import { StatStrip } from '~/components/StatStrip';
import { StatusRow, StatusTone } from '~/components/StatusRow';
import { ToolPanel } from '~/components/ToolPanel';
import { Alert, AlertDescription } from '~/components/ui/alert';
import { Skeleton } from '~/components/ui/skeleton';
import { useDisplayDateTime } from '~/components/useDisplayDateTime';
import { Eur } from '~/lib/accounting/core/money';
import { CredentialRegistry } from '~/lib/accounting/credentials/index';
import { type RunStatus } from '~/lib/accounting/runs/types';
import { formatDisplayDate } from '~/lib/format';
import { type RouterOutputs, useTRPC } from '~/trpc/react';

import { PushPanel } from './PushPanel';
import { BookingsTable } from './ResultTables';
import { RunStatusBadge } from './RunStatusBadge';
import { useBookingEdits } from './useBookingEdits';

type RunDetailData = RouterOutputs['accounting']['runs']['get'];

const PUSHABLE_STATUSES: ReadonlySet<RunStatus> = new Set([
    'failed',
    'partial',
    'planned',
]);

export function RunDetail({ initial }: { initial: RunDetailData }) {
    const formatDateTime = useDisplayDateTime();
    const api = useTRPC();
    const queryClient = useQueryClient();
    const runQ = useQuery(
        api.accounting.runs.get.queryOptions(
            { id: initial.id },
            { initialData: initial },
        ),
    );
    const run = runQ.data;

    const { bookings, editBooking } = useBookingEdits(run.bookings, run.id);

    const credentialsQ = useQuery(
        api.accounting.credentials.list.queryOptions(),
    );
    const accountingCredential = credentialsQ.data?.find(
        (c) => c.id === run.accountingCredentialId,
    );
    const accountingCredentialId = accountingCredential?.id ?? '';
    const targetLabel = accountingCredential
        ? (CredentialRegistry.instance.get(accountingCredential.kind)?.label ??
          accountingCredential.label)
        : 'accounting backend';
    const isPostable =
        accountingCredentialId.length > 0 &&
        (run.isInterrupted || PUSHABLE_STATUSES.has(run.status));
    const skippedCount =
        run.summary === null
            ? null
            : run.summary.skippedCurrency + run.summary.skippedNoBank;

    const ledgersQ = useQuery(
        api.accounting.ledgers.list.queryOptions(
            { credentialId: accountingCredentialId },
            { enabled: !!accountingCredentialId },
        ),
    );
    const rulesQ = useQuery(
        api.accounting.rules.list.queryOptions(
            { credentialId: accountingCredentialId },
            { enabled: !!accountingCredentialId },
        ),
    );
    const ledgerOptions = useMemo<LedgerReference[]>(
        () =>
            (ledgersQ.data ?? []).map((l) => ({
                id: l.externalId,
                label: `${l.code} ${l.description}`,
            })),
        [ledgersQ.data],
    );

    const handlePushCompleted = async (s: {
        failed: number;
        posted: number;
    }) => {
        await queryClient.invalidateQueries(
            api.accounting.runs.get.queryFilter({ id: run.id }),
        );
        if (s.failed > 0) {
            toast.warning(
                `Posted ${s.posted}, ${s.failed} failed. See list below.`,
            );
        } else if (s.posted > 0) {
            toast.success(`Posted ${s.posted} mutation(s).`);
        }
    };

    return (
        <div className="flex flex-col gap-6">
            <LoadNotice noun="this run" query={runQ} />
            <LoadNotice noun="your connections" query={credentialsQ} />
            <LoadNotice noun="the booking rules" query={rulesQ} />
            <div className="flex flex-wrap items-center gap-3">
                <RunStatusBadge
                    isInterrupted={run.isInterrupted}
                    status={run.status}
                />
                <span className="text-sm text-ink-muted">
                    Created {formatDateTime(run.createdAt)} · transactions since{' '}
                    {formatDisplayDate(run.startDate)} · target{' '}
                    {credentialsQ.isPending ? (
                        <Skeleton className="inline-block h-4 w-24 align-middle" />
                    ) : (
                        targetLabel
                    )}
                </span>
            </div>

            {run.isInterrupted && (
                <StatusRow
                    detail="Continue it below to post what is missing."
                    title="This run stopped while it was posting"
                    tone={StatusTone.Warn}
                />
            )}

            {!run.isInterrupted && run.errorMessage && (
                <Alert variant="destructive">
                    <AlertCircle className="size-4" />
                    <AlertDescription>{run.errorMessage}</AlertDescription>
                </Alert>
            )}

            <StatStrip
                items={[
                    {
                        id: 'bookings',
                        label: 'Bookings',
                        value: run.summary?.bookingsCount.toString() ?? (
                            <MissingValue />
                        ),
                    },
                    {
                        id: 'total',
                        label: 'Total',
                        value:
                            run.summary === null ? (
                                <MissingValue />
                            ) : (
                                Eur.format(run.summary.totalEur)
                            ),
                    },
                    {
                        id: 'unknown',
                        label: 'Unknown txns',
                        value: run.summary?.unknownsCount.toString() ?? (
                            <MissingValue />
                        ),
                    },
                    {
                        id: 'skipped',
                        label: 'Skipped',
                        value: skippedCount?.toString() ?? <MissingValue />,
                    },
                ]}
            />

            <ToolPanel
                description={`${String(bookings.length)} bookings in this run. Edits are saved as you make them.`}
                title="Bookings"
            >
                <BookingsTable
                    bookingLocks={run.bookingLocks}
                    bookings={bookings}
                    credentialId={accountingCredentialId}
                    ledgerOptions={ledgerOptions}
                    onEdit={(txnId, patch) => void editBooking(txnId, patch)}
                    rules={rulesQ.data ?? []}
                />
            </ToolPanel>

            {isPostable && (
                <ToolPanel
                    title={`${run.isInterrupted ? 'Continue posting' : 'Post'} to ${targetLabel}`}
                >
                    <PushPanel
                        accountingCredentialId={accountingCredentialId || null}
                        bookings={bookings}
                        isContinuing={run.isInterrupted}
                        onCompleted={(s) => void handlePushCompleted(s)}
                        runId={run.id}
                        targetLabel={targetLabel}
                    />
                </ToolPanel>
            )}
        </div>
    );
}

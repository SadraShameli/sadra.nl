'use client';

import { useQuery, useQueryClient } from '@tanstack/react-query';
import { AlertCircle } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { useMemo } from 'react';
import { toast } from 'sonner';

import type { Booking, LedgerReference } from '~/lib/accounting/core/types';

import { LoadNotice } from '~/components/LoadedContent';
import { MissingValue } from '~/components/MissingValue';
import { StatStrip } from '~/components/StatStrip';
import { StatusRow, StatusTone } from '~/components/StatusRow';
import { ToolPanel } from '~/components/ToolPanel';
import { Alert, AlertDescription } from '~/components/ui/alert';
import { Badge } from '~/components/ui/badge';
import { SkeletonText } from '~/components/ui/skeleton';
import { useDisplayDateTime } from '~/components/useDisplayDateTime';
import { CredentialRegistry } from '~/lib/accounting/credentials/index';
import { type RunStatus } from '~/lib/accounting/runs/types';
import { useErrorText, useText } from '~/lib/i18n/useText';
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

const NO_BOOKINGS: Booking[] = [];

export function RunDetail({
    initial,
}: {
    initial: RunDetailData | undefined;
}) {
    const { format, t } = useText('accounting.runs.detail');
    const pushText = useTranslations('accounting.runs.push');
    const label = useTranslations('accounting.labels');
    const loads = useTranslations('accounting.labels.loads');
    const translateError = useErrorText();
    const formatDateTime = useDisplayDateTime();
    const api = useTRPC();
    const queryClient = useQueryClient();
    const runQ = useQuery(
        api.accounting.runs.get.queryOptions(
            { id: initial?.id ?? '' },
            { enabled: initial !== undefined, initialData: initial },
        ),
    );
    const run = runQ.data;

    const { bookings, editBooking } = useBookingEdits(
        run?.bookings ?? NO_BOOKINGS,
        run?.id ?? null,
    );

    const credentialsQ = useQuery(
        api.accounting.credentials.list.queryOptions(),
    );
    const accountingCredential = credentialsQ.data?.find(
        (c) => c.id === run?.accountingCredentialId,
    );
    const accountingCredentialId = accountingCredential?.id ?? '';
    const targetLabel = accountingCredential
        ? (CredentialRegistry.instance.get(accountingCredential.kind)?.label ??
          accountingCredential.label)
        : label('accountingBackend');
    const isPostable =
        run !== undefined &&
        accountingCredentialId.length > 0 &&
        (run.isInterrupted || PUSHABLE_STATUSES.has(run.status));
    const skippedCount =
        run?.summary == null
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
            api.accounting.runs.get.queryFilter({ id: run?.id }),
        );
        if (s.failed > 0) {
            toast.warning(
                pushText('partly', {
                    failed: String(s.failed),
                    posted: String(s.posted),
                }),
            );
        } else if (s.posted > 0) {
            toast.success(pushText('done', { posted: s.posted }));
        }
    };

    return (
        <div className="flex flex-col gap-6">
            <LoadNotice noun={loads('run')} query={runQ} />
            <LoadNotice noun={loads('connections')} query={credentialsQ} />
            <LoadNotice noun={loads('rules')} query={rulesQ} />
            <div className="flex flex-wrap items-center gap-3">
                {run === undefined ? (
                    <Badge className="h-5.5">
                        <SkeletonText className="w-12" />
                    </Badge>
                ) : (
                    <RunStatusBadge
                        isInterrupted={run.isInterrupted}
                        status={run.status}
                    />
                )}
                <span className="text-sm text-ink-muted">
                    {t.rich('summary', {
                        created: run ? formatDateTime(run.createdAt) : '',
                        moment: (chunks) =>
                            run === undefined ? <SkeletonText /> : chunks,
                        since: run ? format.date(run.startDate) : '',
                        target: () =>
                            credentialsQ.isPending ? (
                                <SkeletonText />
                            ) : (
                                targetLabel
                            ),
                    })}
                </span>
            </div>

            {run?.isInterrupted && (
                <StatusRow
                    detail={t('interruptedDetail')}
                    title={t('interruptedTitle')}
                    tone={StatusTone.Warn}
                />
            )}

            {run && !run.isInterrupted && run.errorMessage && (
                <Alert variant="destructive">
                    <AlertCircle className="size-4" />
                    <AlertDescription>
                        {translateError(
                            run.summary?.errorText ?? run.errorMessage,
                        )}
                    </AlertDescription>
                </Alert>
            )}

            <StatStrip
                items={[
                    {
                        id: 'bookings',
                        label: t('bookings'),
                        value: run?.summary?.bookingsCount.toString() ?? (
                            <MissingValue />
                        ),
                    },
                    {
                        id: 'total',
                        label: t('total'),
                        value:
                            run?.summary == null ? (
                                <MissingValue />
                            ) : (
                                format.euros(run.summary.totalEur)
                            ),
                    },
                    {
                        id: 'unknown',
                        label: t('unknown'),
                        value: run?.summary?.unknownsCount.toString() ?? (
                            <MissingValue />
                        ),
                    },
                    {
                        id: 'skipped',
                        label: t('skipped'),
                        value: skippedCount?.toString() ?? <MissingValue />,
                    },
                ]}
            />

            <ToolPanel
                description={t.rich('bookingsDescription', {
                    count: bookings.length,
                    number: (chunks) =>
                        run === undefined ? <SkeletonText /> : chunks,
                })}
                title={t('bookings')}
            >
                <BookingsTable
                    bookingLocks={run?.bookingLocks}
                    bookings={bookings}
                    credentialId={accountingCredentialId}
                    ledgerOptions={ledgerOptions}
                    onEdit={(txnId, patch) => void editBooking(txnId, patch)}
                    rules={rulesQ.data ?? []}
                />
            </ToolPanel>

            {isPostable && (
                <ToolPanel
                    title={pushText(
                        run.isInterrupted ? 'continuePosting' : 'postTo',
                        { target: targetLabel },
                    )}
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

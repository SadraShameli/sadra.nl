'use client';

import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { AlertCircle } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { useCallback, useEffect, useMemo, useState } from 'react';
import { toast } from 'sonner';

import type { Booking, LedgerReference } from '~/lib/accounting/core/types';

import { StatStrip } from '~/components/StatStrip';
import { ToolPanel } from '~/components/ToolPanel';
import { Alert, AlertDescription } from '~/components/ui/alert';
import { Skeleton } from '~/components/ui/skeleton';
import { useDisplayDateTime } from '~/components/useDisplayDateTime';
import { CredentialRegistry } from '~/lib/accounting/credentials/index';
import { type RunStatus } from '~/lib/accounting/runs/types';
import { useErrorText, useText } from '~/lib/i18n/useText';
import { type RouterOutputs, useTRPC } from '~/trpc/react';

import { PushPanel } from './PushPanel';
import { BookingsTable } from './ResultTables';
import { RunStatusBadge } from './RunStatusBadge';

type RunDetailData = RouterOutputs['accounting']['runs']['get'];

const toastError = (error: { message: string }) => toast.error(error.message);

const PUSHABLE_STATUSES: ReadonlySet<RunStatus> = new Set([
    'failed',
    'partial',
    'planned',
]);

export function RunDetail({ initial }: { initial: RunDetailData }) {
    const { format, t } = useText('accounting.runs.detail');
    const pushText = useTranslations('accounting.runs.push');
    const label = useTranslations('accounting.labels');
    const translateError = useErrorText();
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

    const [bookings, setBookings] = useState<Booking[]>(run.bookings);
    useEffect(() => {
        setBookings(run.bookings);
    }, [run.bookings]);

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
        : label('accountingBackend');
    const isPostable =
        accountingCredentialId.length > 0 && PUSHABLE_STATUSES.has(run.status);
    const skippedCount =
        run.summary.skippedCurrency + run.summary.skippedNoBank;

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

    const { mutate: updateBooking } = useMutation(
        api.accounting.runs.updateBooking.mutationOptions({
            onError: toastError,
        }),
    );
    const editBooking = useCallback(
        (txnId: string, patch: Partial<Booking>) => {
            setBookings((previous) =>
                previous.map((b) =>
                    b.txnId === txnId ? { ...b, ...patch } : b,
                ),
            );
            updateBooking({
                patch: {
                    counterpartLedger: patch.counterpartLedger,
                    counterpartName: patch.counterpartName,
                    direction: patch.direction,
                    isRefund: patch.isRefund,
                    taxCode: patch.taxCode,
                },
                runId: run.id,
                txnId,
            });
        },
        [run.id, updateBooking],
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
            <div className="flex flex-wrap items-center gap-3">
                <RunStatusBadge status={run.status} />
                <span className="text-sm text-ink-muted">
                    {t.rich('summary', {
                        created: formatDateTime(run.createdAt),
                        since: format.date(run.startDate),
                        target: () =>
                            credentialsQ.isPending ? (
                                <Skeleton className="inline-block h-4 w-24 align-middle" />
                            ) : (
                                targetLabel
                            ),
                    })}
                </span>
            </div>

            {run.errorMessage && (
                <Alert variant="destructive">
                    <AlertCircle className="size-4" />
                    <AlertDescription>
                        {translateError(
                            run.summary.errorText ?? run.errorMessage,
                        )}
                    </AlertDescription>
                </Alert>
            )}

            <StatStrip
                items={[
                    {
                        id: 'bookings',
                        label: t('bookings'),
                        value: run.summary.bookingsCount.toString(),
                    },
                    {
                        id: 'total',
                        label: t('total'),
                        value: format.euros(run.summary.totalEur),
                    },
                    {
                        id: 'unknown',
                        label: t('unknown'),
                        value: run.summary.unknownsCount.toString(),
                    },
                    {
                        id: 'skipped',
                        label: t('skipped'),
                        value: skippedCount.toString(),
                    },
                ]}
            />

            <ToolPanel
                description={t('bookingsDescription', {
                    count: bookings.length,
                })}
                title={t('bookings')}
            >
                <BookingsTable
                    bookings={bookings}
                    credentialId={accountingCredentialId}
                    ledgerOptions={ledgerOptions}
                    onEdit={editBooking}
                    rules={rulesQ.data ?? []}
                />
            </ToolPanel>

            {isPostable && (
                <ToolPanel title={pushText('postTo', { target: targetLabel })}>
                    <PushPanel
                        accountingCredentialId={accountingCredentialId || null}
                        bookings={bookings}
                        onCompleted={(s) => void handlePushCompleted(s)}
                        runId={run.id}
                        targetLabel={targetLabel}
                    />
                </ToolPanel>
            )}
        </div>
    );
}

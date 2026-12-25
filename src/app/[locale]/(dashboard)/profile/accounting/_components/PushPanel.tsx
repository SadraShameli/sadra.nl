'use client';

import { useQuery } from '@tanstack/react-query';
import { AlertCircle, CheckCircle2, Circle, Send, XCircle } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { useEffect, useMemo, useRef, useState } from 'react';

import type { ExternalId, RunId } from '~/lib/accounting/core/ids';
import type { Booking } from '~/lib/accounting/core/types';
import type { ImportEvent } from '~/lib/accounting/runner-types';

import { LoadNotice } from '~/components/LoadedContent';
import { StatusRow, StatusTone } from '~/components/StatusRow';
import { Alert, AlertDescription } from '~/components/ui/alert';
import { Badge } from '~/components/ui/badge';
import { Button } from '~/components/ui/button';
import { Card } from '~/components/ui/card';
import { ConfirmDialog } from '~/components/ui/confirm-dialog';
import { Progress } from '~/components/ui/progress';
import { Spinner } from '~/components/ui/spinner';
import { useErrorText, useText } from '~/lib/i18n/useText';
import { apiRoutes } from '~/lib/site/routes';
import { useTRPC } from '~/trpc/react';

import { useImportStream } from './useImportStream';

type PostRowStatus = 'failed' | 'pending' | 'posted';

interface Properties {
    accountingCredentialId: null | string;
    bookings: Booking[];
    isContinuing?: boolean;
    onCompleted: (summary: { failed: number; posted: number }) => void;
    runId: null | RunId;
    targetLabel: string;
}

interface RowState {
    error?: string;
    externalId?: ExternalId;
    status: PostRowStatus;
    txnId: string;
}

export function PushPanel({
    accountingCredentialId,
    bookings,
    isContinuing = false,
    onCompleted,
    runId,
    targetLabel,
}: Properties) {
    const { format, t } = useText('accounting.runs.push');
    const loads = useTranslations('accounting.labels.loads');
    const translateError = useErrorText();
    const api = useTRPC();
    const [progress, setProgress] = useState<null | {
        current: number;
        total: number;
    }>(null);
    const stream = useImportStream<ImportEvent>();
    const runQ = useQuery(
        api.accounting.runs.get.queryOptions(
            { id: runId ?? '' },
            { enabled: !!runId },
        ),
    );

    const rowMap = useMemo(() => {
        const map = new Map<string, RowState>();
        for (const b of bookings)
            map.set(b.txnId, { status: 'pending', txnId: b.txnId });
        const outcomeEntries = Object.entries(runQ.data?.outcomes ?? {});
        for (const [txnId, outcome] of outcomeEntries) {
            map.set(txnId, {
                error: outcome.errorText ?? outcome.error,
                externalId: outcome.externalId,
                status: outcome.status,
                txnId,
            });
        }
        for (const event of stream.events) {
            if (event.kind === 'posted') {
                map.set(event.txnId, {
                    externalId: event.externalId,
                    status: 'posted',
                    txnId: event.txnId,
                });
            } else if (event.kind === 'failed') {
                map.set(event.txnId, {
                    error: event.error,
                    status: 'failed',
                    txnId: event.txnId,
                });
            }
        }
        return map;
    }, [bookings, runQ.data, stream.events]);
    const completedSeenReference = useRef(0);
    useEffect(() => {
        for (
            let index = completedSeenReference.current;
            index < stream.events.length;
            index++
        ) {
            const event = stream.events[index];
            if (!event) continue;
            if (event.kind === 'progress' && event.stage === 'post') {
                setProgress({ current: event.current, total: event.total });
            }
            if (event.kind !== 'done') continue;
            onCompleted(sentOutcomes(stream.events));
        }
        completedSeenReference.current = stream.events.length;
    }, [onCompleted, stream.events]);

    const handleSend = async () => {
        if (!accountingCredentialId || !runId) return;
        setProgress({ current: 0, total: bookings.length });
        await stream.start({
            body: JSON.stringify({
                accountingCredentialId,
                runId,
            }),
            headers: { 'Content-Type': 'application/json' },
            method: 'POST',
            url: apiRoutes.accounting.post,
        });
    };

    const failedCount = rowMap
        .values()
        .filter((r) => r.status === 'failed')
        .toArray().length;
    const postedCount = rowMap
        .values()
        .filter((r) => r.status === 'posted')
        .toArray().length;
    const isPending = stream.running;
    const messages = stream.events.filter((event) => event.kind === 'log');
    const sendButton = (
        <Button
            disabled={
                isPending ||
                !accountingCredentialId ||
                !runId ||
                runQ.data === undefined ||
                runQ.isError
            }
            onClick={isContinuing ? undefined : handleSend}
        >
            {isPending ? (
                <Spinner className="size-3" />
            ) : (
                <Send className="size-3" />
            )}
            {isContinuing
                ? t('continue')
                : t('postTo', { target: targetLabel })}
        </Button>
    );

    return (
        <div className="flex flex-col gap-4">
            <LoadNotice noun={loads('postedBookings')} query={runQ} />
            <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="text-sm">
                    {t.rich('summary', {
                        count: bookings.length,
                        strong: (chunks) => <strong>{chunks}</strong>,
                        target: targetLabel,
                        total: String(bookings.length),
                    })}
                </div>
                {isContinuing ? (
                    <ConfirmDialog
                        confirmLabel={t('continue')}
                        description={t('continueDescription', {
                            target: targetLabel,
                        })}
                        onConfirm={() => void handleSend()}
                        title={t('continueTitle')}
                    >
                        {sendButton}
                    </ConfirmDialog>
                ) : (
                    sendButton
                )}
            </div>

            {progress && (
                <div className="flex flex-col gap-2">
                    <div className="flex items-center justify-between text-xs text-muted-foreground">
                        <span>
                            {progress.current} / {progress.total}
                        </span>
                        <span>
                            <span>
                                {t('postedCount', {
                                    count: String(postedCount),
                                })}
                            </span>
                            {failedCount > 0 && (
                                <span className="ml-3">
                                    {t('failedCount', {
                                        count: String(failedCount),
                                    })}
                                </span>
                            )}
                        </span>
                    </div>
                    <Progress
                        value={
                            (progress.current / Math.max(progress.total, 1)) *
                            100
                        }
                    />
                </div>
            )}

            {messages.map(({ level, message }, index) => (
                <StatusRow
                    key={index}
                    title={translateError(message)}
                    tone={
                        level === 'info' ? StatusTone.Neutral : StatusTone.Warn
                    }
                />
            ))}

            {stream.error && (
                <Alert variant="destructive">
                    <AlertCircle className="size-4" />
                    <AlertDescription>{stream.error}</AlertDescription>
                </Alert>
            )}

            <Card className="max-h-80 overflow-y-auto py-0">
                <ul className="divide-y divide-border/40">
                    {bookings.map((b) => {
                        const row = rowMap.get(b.txnId) ?? {
                            status: 'pending' as const,
                            txnId: b.txnId,
                        };
                        return (
                            <li
                                className="flex flex-col gap-1 px-3 py-2 text-xs"
                                key={b.txnId}
                            >
                                <div className="flex items-center justify-between gap-2">
                                    <div className="flex min-w-0 items-center gap-2">
                                        <RowIcon
                                            isPosting={isPending}
                                            status={row.status}
                                        />
                                        <span className="tabular-nums">
                                            {b.txnId}
                                        </span>
                                        <span className="truncate text-muted-foreground">
                                            {b.counterpartName} ·{' '}
                                            {format.date(b.date)}
                                        </span>
                                    </div>
                                    {row.status === 'posted' &&
                                        row.externalId !== undefined && (
                                            <Badge>
                                                {t('posted', {
                                                    externalId: row.externalId,
                                                })}
                                            </Badge>
                                        )}
                                </div>
                                {row.status === 'failed' && (
                                    <div className="pl-5">
                                        <Badge>
                                            {row.error === undefined
                                                ? t('failed')
                                                : t('failedReason', {
                                                      reason: translateError(
                                                          row.error,
                                                      ),
                                                  })}
                                        </Badge>
                                    </div>
                                )}
                            </li>
                        );
                    })}
                </ul>
            </Card>

            <div className="text-xs text-muted-foreground">
                {t('total', { count: bookings.length })}
            </div>
        </div>
    );
}

function RowIcon({
    isPosting,
    status,
}: {
    isPosting: boolean;
    status: PostRowStatus;
}) {
    if (status === 'posted')
        return <CheckCircle2 aria-hidden className="size-3.5 text-ink" />;
    if (status === 'failed')
        return <XCircle aria-hidden className="size-3.5 text-ink" />;
    return isPosting ? (
        <Spinner className="size-3.5 text-ink" />
    ) : (
        <Circle aria-hidden className="size-3.5 text-ink" />
    );
}

function sentOutcomes(events: readonly ImportEvent[]): {
    failed: number;
    posted: number;
} {
    const outcomes = events.filter(
        (event) => event.kind === 'failed' || event.kind === 'posted',
    );
    const count = (kind: 'failed' | 'posted') =>
        new Set(
            outcomes
                .filter((outcome) => outcome.kind === kind)
                .map((outcome) => outcome.txnId),
        ).size;
    return { failed: count('failed'), posted: count('posted') };
}

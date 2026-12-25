'use client';

import { useQuery } from '@tanstack/react-query';
import { useEffect, useMemo, useRef, useState } from 'react';

import type { ExternalId, RunId } from '~/lib/accounting/core/ids';
import type { Booking } from '~/lib/accounting/core/types';
import type { ImportEvent } from '~/lib/accounting/runner-types';

import { type LoadedQuery } from '~/components/LoadedContent';
import { errorText } from '~/lib/i18n/ErrorText';
import { apiRoutes } from '~/lib/site/routes';
import { useTRPC } from '~/trpc/react';

import { useImportStream } from './useImportStream';

const CONNECTION_LOST = errorText('accounting.postingConnectionLost');

export enum BookingPostingState {
    Failed = 'failed',
    Open = 'open',
    Posted = 'posted',
    Unconfirmed = 'unconfirmed',
    Waiting = 'waiting',
}

export interface BookingPosting {
    readonly externalId?: ExternalId;
    readonly reason?: string;
    readonly state: BookingPostingState;
}

export interface PostingCounts {
    readonly failed: number;
    readonly posted: number;
}

export interface RunPosting {
    readonly byTxnId: ReadonlyMap<string, BookingPosting>;
    readonly canSend: boolean;
    readonly counts: PostingCounts;
    readonly error: null | string;
    readonly isSending: boolean;
    readonly messages: readonly LogEvent[];
    readonly progress: null | PostingProgress;
    readonly run: LoadedQuery;
    readonly send: () => Promise<void>;
}

type LogEvent = Extract<ImportEvent, { kind: 'log' }>;

interface PostingProgress {
    readonly current: number;
    readonly total: number;
}

export function useRunPosting({
    accountingCredentialId,
    bookings,
    onCompleted,
    runId,
}: {
    accountingCredentialId: string;
    bookings: readonly Booking[];
    onCompleted: (sent: PostingCounts) => void;
    runId: null | RunId;
}): RunPosting {
    const api = useTRPC();
    const [progress, setProgress] = useState<null | PostingProgress>(null);
    const stream = useImportStream<ImportEvent>(CONNECTION_LOST);
    const runQ = useQuery(
        api.accounting.runs.get.queryOptions(
            { id: runId ?? '' },
            { enabled: runId !== null },
        ),
    );
    const isSentElsewhere =
        runQ.data?.status === 'posting' && !runQ.data.isInterrupted;
    const isPosted = runQ.data?.status === 'posted';

    const isInterrupted = runQ.data?.isInterrupted === true;

    const byTxnId = useMemo(() => {
        const state = initialState({
            isInterrupted,
            isPosted,
            isSending: stream.running || isSentElsewhere,
        });
        const map = new Map<string, BookingPosting>(
            bookings.map(({ txnId }) => [txnId, { state }]),
        );
        const outcomes = Object.entries(runQ.data?.outcomes ?? {});
        for (const [txnId, outcome] of outcomes) {
            if (!map.has(txnId)) continue;
            map.set(txnId, {
                externalId: outcome.externalId,
                reason: outcome.errorText ?? outcome.error,
                state:
                    outcome.status === 'posted'
                        ? BookingPostingState.Posted
                        : BookingPostingState.Failed,
            });
        }
        for (const event of stream.events) {
            if (event.kind === 'posted') {
                map.set(event.txnId, {
                    externalId: event.externalId,
                    state: BookingPostingState.Posted,
                });
            } else if (event.kind === 'failed') {
                map.set(event.txnId, {
                    reason: event.error,
                    state: BookingPostingState.Failed,
                });
            }
        }
        return map;
    }, [
        bookings,
        isInterrupted,
        isPosted,
        isSentElsewhere,
        runQ.data,
        stream.events,
        stream.running,
    ]);

    const seenReference = useRef(0);
    useEffect(() => {
        for (
            let index = seenReference.current;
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
        seenReference.current = stream.events.length;
    }, [onCompleted, stream.events]);

    const send = async () => {
        if (accountingCredentialId === '' || runId === null) return;
        setProgress({ current: 0, total: bookings.length });
        await stream.start({
            body: JSON.stringify({ accountingCredentialId, runId }),
            headers: { 'Content-Type': 'application/json' },
            method: 'POST',
            url: apiRoutes.accounting.post,
        });
    };

    const countOf = (state: BookingPostingState) =>
        byTxnId
            .values()
            .filter((posting) => posting.state === state)
            .toArray().length;

    return {
        byTxnId,
        canSend:
            !stream.running &&
            accountingCredentialId !== '' &&
            runId !== null &&
            runQ.data !== undefined &&
            !runQ.isError,
        counts: {
            failed: countOf(BookingPostingState.Failed),
            posted: countOf(BookingPostingState.Posted),
        },
        error: stream.error,
        isSending: stream.running,
        messages: stream.events.filter((event) => event.kind === 'log'),
        progress,
        run: runQ,
        send,
    };
}

function initialState({
    isInterrupted,
    isPosted,
    isSending,
}: {
    readonly isInterrupted: boolean;
    readonly isPosted: boolean;
    readonly isSending: boolean;
}): BookingPostingState {
    if (isPosted) return BookingPostingState.Posted;
    if (isSending) return BookingPostingState.Waiting;
    return isInterrupted
        ? BookingPostingState.Unconfirmed
        : BookingPostingState.Open;
}

function sentOutcomes(events: readonly ImportEvent[]): PostingCounts {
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

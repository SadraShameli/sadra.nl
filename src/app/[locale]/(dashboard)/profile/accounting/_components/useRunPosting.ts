'use client';

import { useQuery, useQueryClient } from '@tanstack/react-query';
import { useEffect, useMemo, useRef, useState } from 'react';

import type { ExternalId, RunId } from '~/lib/accounting/core/ids';
import type { Booking } from '~/lib/accounting/core/types';
import type { ImportEvent } from '~/lib/accounting/runner-types';
import type { RunStatus } from '~/lib/accounting/runs/types';

import { type LoadedQuery } from '~/components/LoadedContent';
import { errorText } from '~/lib/i18n/ErrorText';
import { apiRoutes } from '~/lib/site/routes';
import { useTRPC } from '~/trpc/react';

import { useImportStream } from './useImportStream';

const CONNECTION_LOST = errorText('accounting.postingConnectionLost');

const FINAL_STATUSES: ReadonlySet<RunStatus> = new Set([
    'failed',
    'partial',
    'posted',
]);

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
    readonly unconfirmed: number;
}

export interface RunPosting {
    readonly byTxnId: ReadonlyMap<string, BookingPosting>;
    readonly canSend: boolean;
    readonly counts: PostingCounts;
    readonly error: null | string;
    readonly isCutOff: boolean;
    readonly isReadAgain: boolean;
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
    isSavingEdits,
    onCompleted,
    runId,
}: {
    accountingCredentialId: string;
    bookings: readonly Booking[];
    isSavingEdits: boolean;
    onCompleted: (sent: PostingCounts) => void;
    runId: null | RunId;
}): RunPosting {
    const api = useTRPC();
    const queryClient = useQueryClient();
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

    const [versionBefore, setVersionBefore] = useState<Date>();
    const isSettled =
        runQ.data !== undefined &&
        FINAL_STATUSES.has(runQ.data.status) &&
        (versionBefore === undefined || runQ.data.updatedAt > versionBefore);
    const isCutOff = !isSettled && stream.isCutOff;
    const isReadAgain = isSettled && stream.isCutOff;
    const isUncertain =
        !stream.running && (isCutOff || runQ.data?.isInterrupted === true);

    const byTxnId = useMemo(() => {
        const state = initialState({
            isPosted,
            isSending: stream.running || isSentElsewhere,
            isUncertain,
        });
        const map = new Map<string, BookingPosting>(
            bookings.map(({ txnId }) => [txnId, { state }]),
        );
        const outcomes = Object.entries(runQ.data?.outcomes ?? {});
        for (const [txnId, outcome] of outcomes) {
            if (!map.has(txnId)) continue;
            const isPostedBooking = outcome.status === 'posted';
            const isUnsure = outcome.mayBePosted === true;
            if (isUncertain && !isPostedBooking && !isUnsure) continue;
            map.set(txnId, {
                externalId: outcome.externalId,
                reason: outcome.errorText ?? outcome.error,
                state: isPostedBooking
                    ? BookingPostingState.Posted
                    : failedState(isUnsure),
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
                    state: failedState(event.mayBePosted === true),
                });
            }
        }
        return map;
    }, [
        bookings,
        isPosted,
        isSentElsewhere,
        isUncertain,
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
        setVersionBefore(runQ.data?.updatedAt);
        await stream.start({
            body: JSON.stringify({ accountingCredentialId, runId }),
            headers: { 'Content-Type': 'application/json' },
            method: 'POST',
            url: apiRoutes.accounting.post,
        });
        await queryClient.invalidateQueries({
            ...api.accounting.runs.pathFilter(),
            refetchType: 'all',
        });
        await queryClient.refetchQueries(
            api.accounting.mutations.latestDate.queryFilter({
                credentialId: accountingCredentialId,
            }),
        );
    };

    return {
        byTxnId,
        canSend:
            !stream.running &&
            !isSavingEdits &&
            accountingCredentialId !== '' &&
            runId !== null &&
            runQ.data !== undefined &&
            !runQ.isError &&
            !runQ.isPaused,
        counts: countsOf(
            byTxnId
                .values()
                .map(({ state }) => state)
                .toArray(),
        ),
        error: isReadAgain ? null : stream.error,
        isCutOff,
        isReadAgain,
        isSending: stream.running,
        messages: stream.events.filter((event) => event.kind === 'log'),
        progress: isReadAgain ? null : progress,
        run: runQ,
        send,
    };
}

function countsOf(states: readonly BookingPostingState[]): PostingCounts {
    const countOf = (state: BookingPostingState) =>
        states.filter((counted) => counted === state).length;
    return {
        failed: countOf(BookingPostingState.Failed),
        posted: countOf(BookingPostingState.Posted),
        unconfirmed: countOf(BookingPostingState.Unconfirmed),
    };
}

function failedState(isUnsure: boolean): BookingPostingState {
    return isUnsure
        ? BookingPostingState.Unconfirmed
        : BookingPostingState.Failed;
}

function initialState({
    isPosted,
    isSending,
    isUncertain,
}: {
    readonly isPosted: boolean;
    readonly isSending: boolean;
    readonly isUncertain: boolean;
}): BookingPostingState {
    if (isPosted) return BookingPostingState.Posted;
    if (isUncertain) return BookingPostingState.Unconfirmed;
    return isSending ? BookingPostingState.Waiting : BookingPostingState.Open;
}

function sentOutcomes(events: readonly ImportEvent[]): PostingCounts {
    const states = new Map<string, BookingPostingState>();
    for (const event of events) {
        if (event.kind === 'posted') {
            states.set(event.txnId, BookingPostingState.Posted);
        } else if (event.kind === 'failed') {
            states.set(event.txnId, failedState(event.mayBePosted === true));
        }
    }
    return countsOf(states.values().toArray());
}

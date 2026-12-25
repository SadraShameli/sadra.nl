'use client';

import {
    useMutation,
    useMutationState,
    useQueryClient,
} from '@tanstack/react-query';
import { useCallback, useMemo } from 'react';
import { toast } from 'sonner';

import type { RunId } from '~/lib/accounting/core/ids';
import type { Booking } from '~/lib/accounting/core/types';

import { errorMessage } from '~/lib/errorMessage';
import { useTRPC } from '~/trpc/react';

interface BookingEdit {
    readonly patch: Partial<Booking>;
    readonly txnId: string;
}

export function useBookingEdits(saved: Booking[], runId: null | RunId) {
    const api = useTRPC();
    const queryClient = useQueryClient();
    const scopeId = `accounting-run:${runId ?? ''}`;

    const { mutate: updateBooking } = useMutation(
        api.accounting.runs.updateBooking.mutationOptions({
            onError: (error) => toast.error(errorMessage(error)),
            onSettled: async (_data, error, { patch, runId: id, txnId }) => {
                const run = api.accounting.runs.get.queryFilter({ id });
                await queryClient.cancelQueries(run);
                if (error === null) {
                    const edit = { patch, txnId } as BookingEdit;
                    queryClient.setQueryData(
                        api.accounting.runs.get.queryKey({ id }),
                        (stored) =>
                            stored && {
                                ...stored,
                                bookings: withEdits(stored.bookings, [edit]),
                            },
                    );
                }
                await queryClient.refetchQueries(run);
            },
            scope: { id: scopeId },
        }),
    );
    const unsaved = useMutationState({
        filters: {
            predicate: ({ options }) => options.scope?.id === scopeId,
            status: 'pending',
        },
        select: ({ state }) => state.variables as BookingEdit,
    });

    const editBooking = useCallback(
        (txnId: string, patch: Partial<Booking>) => {
            if (runId !== null) updateBooking({ patch, runId, txnId });
        },
        [runId, updateBooking],
    );

    return {
        bookings: useMemo(() => withEdits(saved, unsaved), [saved, unsaved]),
        editBooking,
        isSaving: unsaved.length > 0,
    };
}

function withEdits(
    bookings: Booking[],
    edits: readonly BookingEdit[],
): Booking[] {
    if (edits.length === 0) return bookings;
    return bookings.map((booking) => {
        const patches = edits
            .filter(({ txnId }) => txnId === booking.txnId)
            .map(({ patch }) => patch);
        return Object.assign({}, booking, ...patches) as Booking;
    });
}

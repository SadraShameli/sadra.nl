'use client';

import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useCallback, useEffect, useState } from 'react';
import { toast } from 'sonner';

import type { RunId } from '~/lib/accounting/core/ids';
import type { Booking } from '~/lib/accounting/core/types';

import { errorMessage } from '~/lib/errorMessage';
import { useTRPC } from '~/trpc/react';

export function useBookingEdits(saved: Booking[], runId: null | RunId) {
    const api = useTRPC();
    const queryClient = useQueryClient();
    const [bookings, setBookings] = useState(saved);
    useEffect(() => {
        setBookings(saved);
    }, [saved]);

    const { mutateAsync: updateBooking } = useMutation(
        api.accounting.runs.updateBooking.mutationOptions(),
    );

    const editBooking = useCallback(
        async (txnId: string, patch: Partial<Booking>) => {
            const before = bookings.find((b) => b.txnId === txnId);
            const show = (fields: Partial<Booking>) =>
                setBookings((previous) =>
                    previous.map((b) =>
                        b.txnId === txnId ? { ...b, ...fields } : b,
                    ),
                );
            show(patch);
            if (runId === null || before === undefined) return;
            const {
                counterpartLedger,
                counterpartName,
                direction,
                isRefund,
                taxCode,
            } = patch;
            try {
                await updateBooking({
                    patch: {
                        counterpartLedger,
                        counterpartName,
                        direction,
                        isRefund,
                        taxCode,
                    },
                    runId,
                    txnId,
                });
            } catch (error) {
                show({
                    counterpartLedger: before.counterpartLedger,
                    counterpartName: before.counterpartName,
                    direction: before.direction,
                    isRefund: before.isRefund,
                    taxCode: before.taxCode,
                });
                toast.error(errorMessage(error));
                await queryClient.invalidateQueries(
                    api.accounting.runs.get.queryFilter({ id: runId }),
                );
            }
        },
        [api, bookings, queryClient, runId, updateBooking],
    );

    return { bookings, editBooking };
}

'use client';

import { useQuery } from '@tanstack/react-query';
import { useMemo } from 'react';

import { useTodayIsoDate } from '~/app/[locale]/(dashboard)/profile/prop-calculator/_components/useTodayIsoDate';
import { ACCOUNT_LIST_INPUT } from '~/app/[locale]/(dashboard)/profile/prop-calculator/accounts/_components/accountListFilters';
import {
    EVENT_LIST_INPUT,
    LEDGER_LIST_INPUT,
} from '~/app/[locale]/(dashboard)/profile/prop-calculator/accounts/_components/overview/overviewModel';
import { useIsPagePending } from '~/components/PendingPage';
import { useSession } from '~/lib/auth/client';
import { useText } from '~/lib/i18n/useText';
import { firmKeyId, PortfolioLedger } from '~/lib/prop-accounts';
import { type AccountsText } from '~/lib/prop-accounts/core';
import {
    type LiveTransferRate,
    liveTransferRate,
    type LiveTransferRateUnavailable,
    liveTransferUnavailableText,
    recordedAtLiveText,
} from '~/lib/prop-accounts/firms';
import { type FirmId } from '~/lib/prop-calculator';
import { useTRPC } from '~/trpc/react';

import {
    type MeasuredHazard,
    measuredHazardsOf,
    modeledFirmRows,
    recordedAtLiveByFirm,
} from './rulebookFormValues';

export interface MeasuredHazardsState {
    readonly failed: boolean;
    readonly measured: Partial<Record<FirmId, MeasuredHazard>>;
    readonly pending: boolean;
    readonly refreshFailed: boolean;
    readonly unavailable: Partial<Record<FirmId, UnavailableHazard>>;
}

interface UnavailableHazard {
    readonly reason: LiveTransferRateUnavailable;
    readonly text: string;
}

const NOTHING_MEASURED: Partial<Record<FirmId, MeasuredHazard>> = {};
const NOTHING_UNAVAILABLE: Partial<Record<FirmId, UnavailableHazard>> = {};
const PENDING: MeasuredHazardsState = {
    failed: false,
    measured: NOTHING_MEASURED,
    pending: true,
    refreshFailed: false,
    unavailable: NOTHING_UNAVAILABLE,
};
const FAILED: MeasuredHazardsState = {
    failed: true,
    measured: NOTHING_MEASURED,
    pending: false,
    refreshFailed: false,
    unavailable: NOTHING_UNAVAILABLE,
};
const NOT_AVAILABLE: MeasuredHazardsState = {
    failed: false,
    measured: NOTHING_MEASURED,
    pending: false,
    refreshFailed: false,
    unavailable: NOTHING_UNAVAILABLE,
};

export function useMeasuredHazards(): MeasuredHazardsState {
    const accountsText = useText('propAccounts');
    const api = useTRPC();
    const session = useSession();
    const accountsQuery = useQuery(
        api.propAccounts.account.list.queryOptions(ACCOUNT_LIST_INPUT),
    );
    const eventsQuery = useQuery(
        api.propAccounts.event.list.queryOptions(EVENT_LIST_INPUT),
    );
    const feesQuery = useQuery(
        api.propAccounts.fee.list.queryOptions(LEDGER_LIST_INPUT),
    );
    const payoutsQuery = useQuery(
        api.propAccounts.payout.list.queryOptions(LEDGER_LIST_INPUT),
    );
    const userId = session.data?.user.id;
    const isSessionPending = session.isPending;
    const accounts = accountsQuery.data;
    const events = eventsQuery.data;
    const fees = feesQuery.data;
    const payouts = payoutsQuery.data;
    const isQueryFailed =
        accountsQuery.isError ||
        eventsQuery.isError ||
        feesQuery.isError ||
        payoutsQuery.isError;

    const isHeld = useIsPagePending();
    const today = useTodayIsoDate();
    return useMemo(() => {
        if (isHeld) return PENDING;
        if (
            accounts === undefined ||
            events === undefined ||
            fees === undefined ||
            payouts === undefined
        ) {
            return isQueryFailed ? FAILED : PENDING;
        }
        if (userId === undefined) {
            return isSessionPending ? PENDING : NOT_AVAILABLE;
        }
        const ledger = ledgerOf(userId, { accounts, events, fees, payouts });
        if (ledger === null) return FAILED;
        const rate = liveTransferRate(ledger, today);
        return {
            failed: false,
            measured: measuredHazardsOf(rate, ledger),
            pending: false,
            refreshFailed: isQueryFailed,
            unavailable: unavailableHazardsOf(accountsText, rate, ledger),
        };
    }, [
        accountsText,
        accounts,
        events,
        fees,
        isHeld,
        isQueryFailed,
        isSessionPending,
        payouts,
        today,
        userId,
    ]);
}

function ledgerOf(
    userId: string,
    rows: Parameters<typeof PortfolioLedger.fromRows>[1],
): null | PortfolioLedger {
    try {
        return PortfolioLedger.fromRows(userId, rows);
    } catch (error) {
        console.error(
            'Could not read the ledger rows for measured rates',
            error,
        );
        return null;
    }
}

function unavailableHazardsOf(
    accountsText: AccountsText,
    rate: LiveTransferRate,
    ledger: PortfolioLedger,
): Partial<Record<FirmId, UnavailableHazard>> {
    const recordedAtLive = recordedAtLiveByFirm(ledger);
    const unavailable: Partial<Record<FirmId, UnavailableHazard>> = {};
    for (const { firmId, row } of modeledFirmRows(rate.perFirm)) {
        if (row.perPaidPayoutUnavailable === null) continue;
        const recordedCount = recordedAtLive.get(firmKeyId(row.firmKey)) ?? 0;
        const reasonText = liveTransferUnavailableText(
            accountsText,
            row.perPaidPayoutUnavailable,
            row,
        );
        unavailable[firmId] = {
            reason: row.perPaidPayoutUnavailable,
            text:
                recordedCount > 0
                    ? `${reasonText}, ${recordedAtLiveText(accountsText, recordedCount)}`
                    : reasonText,
        };
    }
    return unavailable;
}

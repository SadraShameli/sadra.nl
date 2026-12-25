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
import { type StaleCheckQuery } from '~/components/StaleDataNotice';
import { IsoDateError, PortfolioLedger } from '~/lib/prop-accounts';
import {
    REALIZED_LOSS_RISK_SEED,
    type RealizedLossRisk,
    realizedLossRisk,
    TO_FIRST_PAYOUT_FALLBACK_DAYS,
} from '~/lib/prop-accounts/bankroll';
import {
    CENTS_PER_DOLLAR,
    type Dollars,
    type Fraction0to1,
} from '~/lib/prop-calculator';
import { type SampleThresholds } from '~/lib/prop-calculator/advisor';
import { LOSS_RISK_DRAWS } from '~/lib/prop-calculator/economics';
import { useTRPC } from '~/trpc/react';

export enum RealizedBankrollRiskStatus {
    Failed = 'failed',
    Loading = 'loading',
    Ready = 'ready',
}

export interface RealizedBankrollRiskInputs {
    readonly budget: Dollars | null;
    readonly costPerAttempt: number;
    readonly lossThreshold: Fraction0to1 | null;
    readonly samples: SampleThresholds;
    readonly userId: string;
}

export type RealizedBankrollRiskState = RealizedBankrollRiskOutcome & {
    readonly queries: readonly StaleCheckQuery[];
};

type RealizedBankrollRiskOutcome =
    | {
          readonly risk: RealizedLossRisk;
          readonly status: RealizedBankrollRiskStatus.Ready;
      }
    | {
          readonly status:
              | RealizedBankrollRiskStatus.Failed
              | RealizedBankrollRiskStatus.Loading;
      };

export function useRealizedBankrollRisk({
    budget,
    costPerAttempt,
    lossThreshold,
    samples,
    userId,
}: RealizedBankrollRiskInputs): RealizedBankrollRiskState {
    const api = useTRPC();
    const isPagePending = useIsPagePending();
    const today = useTodayIsoDate();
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

    const accounts = accountsQuery.data;
    const events = eventsQuery.data;
    const fees = feesQuery.data;
    const payouts = payoutsQuery.data;
    const hasFailure = [
        accountsQuery,
        eventsQuery,
        feesQuery,
        payoutsQuery,
    ].some((query) => query.isError && query.data === undefined);

    const outcome = useMemo((): RealizedBankrollRiskOutcome => {
        if (hasFailure) return { status: RealizedBankrollRiskStatus.Failed };
        if (
            isPagePending ||
            accounts === undefined ||
            events === undefined ||
            fees === undefined ||
            payouts === undefined
        ) {
            return { status: RealizedBankrollRiskStatus.Loading };
        }
        try {
            return {
                risk: realizedLossRisk({
                    asOfDate: today,
                    attemptCostCents: Math.round(
                        costPerAttempt * CENTS_PER_DOLLAR,
                    ),
                    availableCents: Math.round(
                        (budget ?? 0) * CENTS_PER_DOLLAR,
                    ),
                    draws: LOSS_RISK_DRAWS,
                    ledger: PortfolioLedger.fromRows(userId, {
                        accounts,
                        events,
                        fees,
                        payouts,
                    }),
                    lossRiskThreshold: lossThreshold,
                    sampleThresholds: samples,
                    seed: REALIZED_LOSS_RISK_SEED,
                    toFirstPayoutFallbackDays: TO_FIRST_PAYOUT_FALLBACK_DAYS,
                }),
                status: RealizedBankrollRiskStatus.Ready,
            };
        } catch (error) {
            if (error instanceof IsoDateError) {
                return { status: RealizedBankrollRiskStatus.Failed };
            }
            throw error;
        }
    }, [
        accounts,
        budget,
        costPerAttempt,
        events,
        fees,
        hasFailure,
        isPagePending,
        lossThreshold,
        payouts,
        samples,
        today,
        userId,
    ]);
    return {
        ...outcome,
        queries: [accountsQuery, eventsQuery, feesQuery, payoutsQuery],
    };
}

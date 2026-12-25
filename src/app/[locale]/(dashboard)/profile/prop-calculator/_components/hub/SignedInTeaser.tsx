'use client';

import { useQuery } from '@tanstack/react-query';
import { useEffect, useMemo } from 'react';

import { useTodayIsoDate } from '~/app/[locale]/(dashboard)/profile/prop-calculator/_components/useTodayIsoDate';
import {
    ACCOUNT_LIST_INPUT,
    type AccountListAccount,
} from '~/app/[locale]/(dashboard)/profile/prop-calculator/accounts/_components/accountListFilters';
import { GrossOnlyPayoutsNote } from '~/app/[locale]/(dashboard)/profile/prop-calculator/accounts/_components/GrossOnlyPayoutsNote';
import {
    EVENT_LIST_INPUT,
    type HubPortfolio,
    hubPortfolioOf,
    LEDGER_LIST_INPUT,
    type SetupChecklistCardModel,
} from '~/app/[locale]/(dashboard)/profile/prop-calculator/accounts/_components/overview/overviewModel';
import { RetryFailedLoads } from '~/components/RetryFailedLoads';
import { StaleDataNotice } from '~/components/StaleDataNotice';
import { Alert, AlertDescription } from '~/components/ui/alert';
import { useText } from '~/lib/i18n/useText';
import {
    isActiveAccount,
    type LedgerAccountRow,
    type LedgerFeeRow,
    type LedgerPayoutRow,
    summarizeCash,
    type UsdCents,
    usdCentsText,
} from '~/lib/prop-accounts';
import { useTRPC } from '~/trpc/react';

import {
    AccountTotals,
    OpenAccountsButton,
    PendingTeaser,
} from './AccountTotals';
import { TeaserFrame } from './TeaserFrame';

interface HubAccountsInputs {
    readonly accounts: readonly (AccountListAccount & LedgerAccountRow)[];
    readonly fees: readonly LedgerFeeRow[];
    readonly payouts: readonly LedgerPayoutRow[];
    readonly portfolio: HubPortfolio | null;
}

interface HubAccountsSummary {
    readonly activeAccounts: number;
    readonly alertCount: null | number;
    readonly grossOnlyPayouts: number;
    readonly net: UsdCents;
    readonly payouts: UsdCents;
    readonly setup: null | SetupChecklistCardModel;
    readonly spend: UsdCents;
}

export default function SignedInTeaser({
    onSetupChange,
    userId,
}: {
    readonly onSetupChange: (setup: null | SetupChecklistCardModel) => void;
    readonly userId: string;
}) {
    const accountsText = useText('propAccounts');
    const overviewText = useText('propOverview');
    const { format, t, writeError } = useText('propToolPages.hub.accounts');
    const api = useTRPC();
    const accountsQuery = useQuery(
        api.propAccounts.account.list.queryOptions(ACCOUNT_LIST_INPUT),
    );
    const decisionsQuery = useQuery(
        api.propAccounts.decision.list.queryOptions(LEDGER_LIST_INPUT),
    );
    const eventsQuery = useQuery(
        api.propAccounts.event.list.queryOptions(EVENT_LIST_INPUT),
    );
    const feesQuery = useQuery(
        api.propAccounts.fee.list.queryOptions(LEDGER_LIST_INPUT),
    );
    const firmStatementsQuery = useQuery(
        api.propAccounts.firmStatement.list.queryOptions(),
    );
    const payoutsQuery = useQuery(
        api.propAccounts.payout.list.queryOptions(LEDGER_LIST_INPUT),
    );
    const copyGroupsQuery = useQuery(
        api.propAccounts.copyGroup.list.queryOptions(),
    );
    const roundsQuery = useQuery(api.propAccounts.round.list.queryOptions());
    const rulebookQuery = useQuery(
        api.propAccounts.rulebook.get.queryOptions(),
    );
    const snapshotsQuery = useQuery(
        api.propAccounts.snapshot.latestTwoForAll.queryOptions(),
    );
    const transfersQuery = useQuery(
        api.propAccounts.bankroll.list.queryOptions(),
    );

    const failed = [accountsQuery, feesQuery, payoutsQuery].find(
        (query) => query.isError && query.data === undefined,
    );
    const alertFailure =
        [
            copyGroupsQuery,
            decisionsQuery,
            eventsQuery,
            firmStatementsQuery,
            roundsQuery,
            rulebookQuery,
            snapshotsQuery,
            transfersQuery,
        ].find((query) => query.isError && query.data === undefined)?.error ??
        null;
    const isAlertCountUnavailable = alertFailure !== null;

    const accounts = accountsQuery.data;
    const events = eventsQuery.data;
    const fees = feesQuery.data;
    const firmStatements = firmStatementsQuery.data;
    const payouts = payoutsQuery.data;
    const copyGroups = copyGroupsQuery.data;
    const decisions = decisionsQuery.data;
    const rounds = roundsQuery.data;
    const rulebook = rulebookQuery.data;
    const snapshots = snapshotsQuery.data;
    const transfers = transfersQuery.data;
    const today = useTodayIsoDate();
    const summary = useMemo(() => {
        if (
            accounts === undefined ||
            fees === undefined ||
            payouts === undefined
        ) {
            return null;
        }
        if (isAlertCountUnavailable) {
            return hubAccountsSummary({
                accounts,
                fees,
                payouts,
                portfolio: null,
            });
        }
        if (
            copyGroups === undefined ||
            decisions === undefined ||
            firmStatements === undefined ||
            rounds === undefined ||
            rulebook === undefined ||
            snapshots === undefined ||
            transfers === undefined
        ) {
            return null;
        }
        const portfolio = hubPortfolioOf(overviewText, accountsText, {
            accounts,
            copyGroups,
            decisions,
            events,
            fees,
            firmStatements,
            payouts,
            rounds,
            rulebook,
            snapshots,
            today,
            transfers,
            userId,
        });
        return hubAccountsSummary({ accounts, fees, payouts, portfolio });
    }, [
        accountsText,
        accounts,
        copyGroups,
        decisions,
        events,
        fees,
        firmStatements,
        isAlertCountUnavailable,
        overviewText,
        payouts,
        rounds,
        rulebook,
        snapshots,
        today,
        transfers,
        userId,
    ]);

    const setup = summary?.setup ?? null;
    useEffect(() => {
        onSetupChange(setup);
        return () => onSetupChange(null);
    }, [onSetupChange, setup]);

    if (failed?.error) {
        return (
            <TeaserFrame>
                <Alert variant="destructive">
                    <AlertDescription>
                        {t('failure', {
                            reason: writeError(failed.error.message),
                        })}
                    </AlertDescription>
                    <RetryFailedLoads className="mt-2" />
                </Alert>
            </TeaserFrame>
        );
    }
    if (summary === null) return <PendingTeaser />;

    return (
        <TeaserFrame action={<OpenAccountsButton />}>
            <StaleDataNotice
                queries={[
                    accountsQuery,
                    copyGroupsQuery,
                    decisionsQuery,
                    eventsQuery,
                    feesQuery,
                    firmStatementsQuery,
                    payoutsQuery,
                    roundsQuery,
                    rulebookQuery,
                    snapshotsQuery,
                    transfersQuery,
                ]}
                subject="account totals"
            />
            <AccountTotals
                totals={{
                    activeAccounts: String(summary.activeAccounts),
                    alertCount:
                        summary.alertCount === null
                            ? null
                            : String(summary.alertCount),
                    net: usdCentsText(format, summary.net),
                    payouts: usdCentsText(format, summary.payouts),
                    spend: usdCentsText(format, summary.spend),
                }}
            />
            {alertFailure !== null && (
                <Alert variant="destructive">
                    <AlertDescription>
                        {t('alertFailure', {
                            reason: writeError(alertFailure.message),
                        })}
                    </AlertDescription>
                    <RetryFailedLoads className="mt-2" />
                </Alert>
            )}
            <GrossOnlyPayoutsNote count={summary.grossOnlyPayouts} />
        </TeaserFrame>
    );
}

function hubAccountsSummary(inputs: HubAccountsInputs): HubAccountsSummary {
    const cash = summarizeCash(inputs.fees, inputs.payouts);
    return {
        activeAccounts: inputs.accounts.filter((account) =>
            isActiveAccount(account),
        ).length,
        alertCount: inputs.portfolio?.alertCount ?? null,
        grossOnlyPayouts: cash.grossOnlyPayouts,
        net: cash.net,
        payouts: cash.payouts,
        setup: inputs.portfolio?.setup ?? null,
        spend: cash.spend,
    };
}

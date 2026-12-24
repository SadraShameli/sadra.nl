'use client';

import { useQuery } from '@tanstack/react-query';
import { ArrowRight } from 'lucide-react';
import { useMemo } from 'react';

import { useTodayIsoDate } from '~/app/[locale]/(dashboard)/prop-calculator/_components/useTodayIsoDate';
import { ValueOrMissing } from '~/app/[locale]/(dashboard)/prop-calculator/_components/ValueOrMissing';
import {
    ACCOUNT_LIST_INPUT,
    type AccountListAccount,
} from '~/app/[locale]/(dashboard)/prop-calculator/accounts/_components/accountListFilters';
import { GrossOnlyPayoutsNote } from '~/app/[locale]/(dashboard)/prop-calculator/accounts/_components/GrossOnlyPayoutsNote';
import {
    EVENT_LIST_INPUT,
    type HubPortfolio,
    hubPortfolioOf,
    LEDGER_LIST_INPUT,
    type SetupChecklistCardModel,
} from '~/app/[locale]/(dashboard)/prop-calculator/accounts/_components/overview/overviewModel';
import { SetupChecklistCompact } from '~/app/[locale]/(dashboard)/prop-calculator/accounts/_components/overview/SetupChecklistCard';
import { RetryFailedLoads } from '~/components/RetryFailedLoads';
import { StaleDataNotice } from '~/components/StaleDataNotice';
import { StatStrip } from '~/components/StatStrip';
import { Alert, AlertDescription } from '~/components/ui/alert';
import { Button } from '~/components/ui/button';
import { Link } from '~/lib/i18n/navigation';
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
import { routes } from '~/lib/site/routes';
import { useTRPC } from '~/trpc/react';

import { TeaserFrame, TeaserSkeleton } from './TeaserFrame';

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
    userId,
}: {
    readonly userId: string;
}) {
    const accountsText = useText('propAccounts');
    const overviewText = useText('propOverview');
    const toolsText = useText('propTools');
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
    const payoutsQuery = useQuery(
        api.propAccounts.payout.list.queryOptions(LEDGER_LIST_INPUT),
    );
    const copyGroupsQuery = useQuery(
        api.propAccounts.copyGroup.list.queryOptions(),
    );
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
            rulebookQuery,
            snapshotsQuery,
            transfersQuery,
        ].find((query) => query.isError && query.data === undefined)?.error ??
        null;
    const isAlertCountUnavailable = alertFailure !== null;

    const accounts = accountsQuery.data;
    const events = eventsQuery.data;
    const fees = feesQuery.data;
    const payouts = payoutsQuery.data;
    const copyGroups = copyGroupsQuery.data;
    const decisions = decisionsQuery.data;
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
            payouts,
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
        isAlertCountUnavailable,
        overviewText,
        payouts,
        rulebook,
        snapshots,
        today,
        transfers,
        userId,
    ]);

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
    if (summary === null) return <TeaserSkeleton />;

    return (
        <TeaserFrame
            action={
                <Button asChild size="sm" variant="outline">
                    <Link href={routes.propCalculator.accounts.index}>
                        {t('open')}
                        <ArrowRight aria-hidden />
                    </Link>
                </Button>
            }
        >
            <StaleDataNotice
                queries={[
                    accountsQuery,
                    copyGroupsQuery,
                    decisionsQuery,
                    eventsQuery,
                    feesQuery,
                    payoutsQuery,
                    rulebookQuery,
                    snapshotsQuery,
                    transfersQuery,
                ]}
                subject="account totals"
            />
            <StatStrip
                items={[
                    {
                        id: 'spend',
                        label: t('spend'),
                        value: usdCentsText(format, summary.spend),
                    },
                    {
                        id: 'payouts-received',
                        label: t('payoutsReceived'),
                        value: usdCentsText(format, summary.payouts),
                    },
                    {
                        id: 'net',
                        label: t('net'),
                        value: usdCentsText(format, summary.net),
                    },
                    {
                        id: 'active-accounts',
                        label: t('activeAccounts'),
                        value: String(summary.activeAccounts),
                    },
                    {
                        id: 'alerts',
                        label: t('alerts'),
                        value: (
                            <ValueOrMissing
                                reason={toolsText.t(
                                    'missingReason.workspaceAlerts',
                                )}
                                value={
                                    summary.alertCount === null
                                        ? null
                                        : String(summary.alertCount)
                                }
                            />
                        ),
                    },
                ]}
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
            {summary.setup !== null && !summary.setup.isComplete && (
                <SetupChecklistCompact model={summary.setup} />
            )}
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

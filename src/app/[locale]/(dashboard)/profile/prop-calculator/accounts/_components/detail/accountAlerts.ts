import { type AccountDetailText } from '~/app/[locale]/(dashboard)/profile/prop-calculator/accounts/_components/AccountDetailText';
import {
    accountStatesFromLoad,
    alertExtrasOf,
    alertsFor,
    combinedNote,
    decisionsCaveatFor,
    type OverviewAlerts,
    portfolioLoad,
    type PortfolioLoad,
    type PortfolioQueries,
    PortfolioSource,
} from '~/app/[locale]/(dashboard)/profile/prop-calculator/accounts/_components/overview/overviewModel';
import { type OverviewText } from '~/app/[locale]/(dashboard)/profile/prop-calculator/accounts/_components/overview/OverviewText';
import {
    type AccountAlert,
    AlertKind,
    AlertSubjectKind,
    NO_ACCOUNT_STATES,
} from '~/lib/prop-accounts';
import { type AccountsText } from '~/lib/prop-accounts/core';
import { type EngineText } from '~/lib/prop-calculator/EngineText';

interface AccountAlertInputs {
    readonly accountId: string;
    readonly queries: AccountAlertQueries;
    readonly today: string;
}

type AccountAlertQueries = Partial<
    Pick<
        PortfolioQueries,
        | PortfolioSource.Decisions
        | PortfolioSource.Events
        | PortfolioSource.Fees
        | PortfolioSource.Transfers
    >
> &
    Pick<
        PortfolioQueries,
        | PortfolioSource.Accounts
        | PortfolioSource.CopyGroups
        | PortfolioSource.Payouts
        | PortfolioSource.Rulebook
        | PortfolioSource.Snapshots
    >;

const KINDS_ABOUT_ALL_ACCOUNTS: ReadonlySet<AlertKind> = new Set([
    AlertKind.CapacityExceeded,
    AlertKind.ConcentratedFirmProfit,
    AlertKind.RoundBudgetReached,
    AlertKind.WeeklyReviewDue,
]);

const LEDGER_ONLY_SOURCE = { data: undefined, error: null } as const;

export function accountAlerts(
    text: AccountDetailText,
    overviewText: OverviewText,
    accountsText: AccountsText,
    engineText: EngineText,
    { accountId, queries, today }: AccountAlertInputs,
): OverviewAlerts {
    const eventsQuery = queries[PortfolioSource.Events];
    const isLedgerWired =
        eventsQuery !== undefined &&
        queries[PortfolioSource.Fees] !== undefined &&
        queries[PortfolioSource.Transfers] !== undefined;
    const load = portfolioLoad({
        ...queries,
        [PortfolioSource.Decisions]:
            queries[PortfolioSource.Decisions] ?? LEDGER_ONLY_SOURCE,
        [PortfolioSource.Events]: eventsQuery ?? LEDGER_ONLY_SOURCE,
        [PortfolioSource.Fees]:
            queries[PortfolioSource.Fees] ?? LEDGER_ONLY_SOURCE,
        [PortfolioSource.Transfers]:
            queries[PortfolioSource.Transfers] ?? LEDGER_ONLY_SOURCE,
        [PortfolioSource.Violations]: LEDGER_ONLY_SOURCE,
    });
    const userId = queries[PortfolioSource.Accounts].data?.find(
        (account) => account.id === accountId,
    )?.userId;
    const hasUser = userId !== undefined;
    return alertsFor(
        overviewText,
        accountsText,
        engineText,
        load.alerts,
        today,
        (alert) => isAboutAccount(alert, accountId),
        isLedgerWired && hasUser
            ? accountStatesFromLoad(userId, today, load)
            : NO_ACCOUNT_STATES,
        isLedgerWired ? load.ledger : null,
        null,
        eventsQuery?.data,
        {
            ...(hasUser && alertExtrasOf(overviewText, load, today, userId)),
            decisionsCaveat: combinedNote(
                decisionsNoteOf(text, overviewText, load, queries),
                isLedgerWired ? null : ledgerOnlyCaveatOf(text, load),
            ),
        },
    );
}

function decisionsNoteOf(
    { t }: AccountDetailText,
    overviewText: OverviewText,
    load: PortfolioLoad,
    queries: AccountAlertQueries,
): null | string {
    if (queries[PortfolioSource.Decisions] !== undefined) {
        return decisionsCaveatFor(overviewText, load);
    }
    return (load.rulebook?.alerts.payoutReadyRiskAboveRungCents ?? null) ===
        null
        ? null
        : t('state.alerts.notChecked.decisions');
}

function isAboutAccount(alert: AccountAlert, accountId: string): boolean {
    const { subject } = alert;
    switch (subject.kind) {
        case AlertSubjectKind.Account: {
            return subject.accountId === accountId;
        }
        case AlertSubjectKind.CopyGroup: {
            return subject.accountIds.includes(accountId);
        }
        case AlertSubjectKind.Portfolio: {
            return (
                !KINDS_ABOUT_ALL_ACCOUNTS.has(alert.kind) &&
                subject.accountIds.includes(accountId)
            );
        }
    }
}

function ledgerOnlyCaveatOf(
    { t }: AccountDetailText,
    load: PortfolioLoad,
): null | string {
    const thresholds = load.rulebook?.alerts;
    return combinedNote(
        (thresholds?.dayLossBankrollFraction ?? null) === null
            ? null
            : t('state.alerts.notChecked.dayLoss'),
        (thresholds?.payoutReadyLossFraction ?? null) === null
            ? null
            : t('state.alerts.notChecked.withdrawableDrop'),
    );
}

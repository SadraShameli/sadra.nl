import {
    type OverviewRequest,
    withPreviousAccount,
} from '~/app/[locale]/(dashboard)/profile/prop-calculator/_workers/overviewWorkerMessages';
import { alertSubjectView } from '~/app/[locale]/(dashboard)/profile/prop-calculator/accounts/_components/accountListFilters';
import {
    accountFromStateRequestOf,
    accountPlanValuesRequestOf,
    readinessOverridesOf,
} from '~/app/[locale]/(dashboard)/profile/prop-calculator/accounts/_components/advice/personalRuleOptions';
import {
    type AccountAlert,
    type AccountStateEntry,
    AccountStateKind,
    AlertEvaluator,
    type AlertEventRow,
    type AlertInputs,
    AlertKind,
    alertKindLabel,
    alertMessage,
    type AlertRoundRow,
    type AlertSeverity,
    AlertSubjectKind,
    createAlertContext,
    DEFAULT_ALERT_RULES,
    type FirmPayoutCount,
    firmPayoutCountOrNull,
    firmPayoutCounts,
    firmReconciliation,
    type FirmReconciliationEntry,
    hasUnreadablePersonalRules,
    isActiveAccount,
    isModeledAccount,
    latestTwoSnapshots,
    type LedgerEventRow,
    type LedgerRoundRow,
    measuredRebuyLagFromStats,
    NO_ACCOUNT_STATES,
    NO_FIRM_PAYOUT_COUNTS,
    PortfolioLedger,
    replacementStats,
    roundCents,
    snapshotInputFrom,
    summarizeCash,
    trackedAccountOf,
    type UsdCents,
} from '~/lib/prop-accounts';
import {
    bankrollOf,
    type RealizedLossRisk,
    roundBudgetStatus,
} from '~/lib/prop-accounts/bankroll';
import type { AccountsText } from '~/lib/prop-accounts/core';
import { serializePlanId, TradingPhase } from '~/lib/prop-calculator';
import { ReconstructedLiveKind } from '~/lib/prop-calculator/advisor';
import type { EngineText } from '~/lib/prop-calculator/EngineText';
import { routes } from '~/lib/site/routes';

import {
    evalValueLossDollarsOf,
    previousAccountOf,
} from './accountFromStateModel';
import { type AlertAction, alertActionOf } from './alertAction';
import type { SlotEngine } from './engineSlot';
import type { OverviewText } from './OverviewText';
import {
    accountStateAccountRowOf,
    accountStatesForRows,
    accountStateSnapshotRowOf,
    type AlertRows,
    type LedgerComputation,
    ledgerOrDateFailure,
    type OverviewDecisionRow,
    OverviewSectionStatus,
    type PortfolioLoad,
    type PortfolioSource,
    type SectionLoadGap,
} from './portfolioLoad';

export interface OverviewAlert {
    readonly action: AlertAction;
    readonly disclosures: readonly string[];
    readonly href: null | ReturnType<
        typeof routes.propCalculator.accounts.detail
    >;
    readonly key: string;
    readonly kind: AlertKind;
    readonly kindLabel: string;
    readonly message: string;
    readonly severity: AlertSeverity;
    readonly subjectLabel: null | string;
}

export type OverviewAlerts =
    | OverviewSectionGap
    | {
          readonly accountStatesCaveat: null | string;
          readonly alerts: readonly OverviewAlert[];
          readonly kind: OverviewSectionStatus.Ready;
      };

export type OverviewEngine = SlotEngine;

const NO_ALERT_EXTRAS: AlertExtras = {};

const NO_EVAL_LOSSES: ReadonlyMap<string, number> = new Map();

const PAYOUT_ALERTS: ReadonlySet<AlertKind> = new Set([
    AlertKind.PayoutEligible,
    AlertKind.PayoutReadyOpenRisk,
    AlertKind.PayoutReadyWithdrawableDrop,
]);

const PORTFOLIO_EVALUATOR = new AlertEvaluator(DEFAULT_ALERT_RULES);

export interface AccountFromStateEntry {
    readonly accountId: string;
    readonly isFunded: boolean;
    readonly label: string;
    readonly plan: string;
    readonly planSerial: string;
    readonly planValuesRequest: OverviewRequest | undefined;
    readonly request: OverviewRequest;
}

export type OverviewSectionGap =
    | { readonly kind: OverviewSectionStatus.Failed; readonly message: string }
    | { readonly kind: OverviewSectionStatus.Pending };

export interface PlanNames {
    of(planSerial: string): string;
}

interface AlertExtras {
    readonly availableBankrollCents?: null | UsdCents;
    readonly checksGap?: SectionLoadGap;
    readonly decisions?: readonly OverviewDecisionRow[];
    readonly decisionsCaveat?: null | string;
    readonly evalValueLossDollars?: ReadonlyMap<string, number>;
    readonly firmReconciliation?: readonly FirmReconciliationEntry[];
    readonly rounds?: readonly AlertRoundRow[];
}

export function accountFromStateEntriesOf(
    load: PortfolioLoad,
    userId: string,
    today: string,
    accountStates: readonly AccountStateEntry[],
): readonly AccountFromStateEntry[] {
    const { alerts, ledger: section, rulebook } = load;
    if (
        rulebook === null ||
        alerts.status !== OverviewSectionStatus.Ready ||
        section.status !== OverviewSectionStatus.Ready
    ) {
        return [];
    }
    const ledger = PortfolioLedger.fromRows(userId, section.rows);
    const names = writtenPlanNames(ledger);
    const stats = replacementStats(ledger);
    const firmCounts = firmPayoutCounts(ledger, today);
    const firmCountsByDate = new Map<string, readonly FirmPayoutCount[]>([
        [today, firmCounts],
    ]);
    const firmCountsAt = (asOf: string): readonly FirmPayoutCount[] => {
        const known = firmCountsByDate.get(asOf);
        if (known !== undefined) return known;
        const counts = firmPayoutCounts(ledger, asOf);
        firmCountsByDate.set(asOf, counts);
        return counts;
    };
    const { accounts, payouts, snapshots } = alerts.rows;
    const entries: AccountFromStateEntry[] = [];
    for (const { accountId, state } of accountStates) {
        if (
            state.kind !== AccountStateKind.Reconstructed ||
            state.latest.reconstructed.kind === ReconstructedLiveKind.Live
        ) {
            continue;
        }
        const row = accounts.find((candidate) => candidate.id === accountId);
        if (
            row === undefined ||
            !isActiveAccount(row) ||
            hasUnreadablePersonalRules(row)
        ) {
            continue;
        }
        const tracked = trackedAccountOf(accountStateAccountRowOf(row));
        if (!isModeledAccount(tracked)) continue;
        const accountSnapshots = snapshots
            .filter(
                (snapshot) =>
                    snapshot.accountId === accountId &&
                    snapshot.userId === userId,
            )
            .map(accountStateSnapshotRowOf);
        const { latest } = latestTwoSnapshots(accountSnapshots);
        const { plan } = state;
        const firmCount = firmPayoutCountOrNull(firmCounts, plan.id.firm);
        if (firmCount === null) continue;
        const accountEvents = section.rows.events.filter(
            (event) => event.accountId === accountId && event.userId === userId,
        );
        const accountPayouts = payouts.filter(
            (payout) =>
                payout.accountId === accountId && payout.userId === userId,
        );
        const { input, pendingPayoutCounts, personalMaxRiskPerTrade } =
            snapshotInputFrom(
                plan,
                tracked,
                latest,
                accountEvents,
                accountPayouts,
                today,
                firmCount,
            );
        const planSerial = serializePlanId(plan.id);
        const measuredRebuyLag = measuredRebuyLagFromStats(stats, planSerial);
        const request = withPreviousAccount(
            accountFromStateRequestOf({
                account: input,
                measuredRebuyLag,
                pendingPayoutCounts,
                personalMaxRiskPerTrade,
                personalRules: row.personalRules,
                plan,
                rulebook,
            }),
            previousAccountOf({
                accountId,
                events: accountEvents,
                firmCountAt: (asOf) =>
                    firmPayoutCountOrNull(firmCountsAt(asOf), plan.id.firm),
                payouts: accountPayouts,
                plan,
                rulebook,
                snapshots: accountSnapshots,
                state,
                tracked,
            }),
        );
        if (request === undefined) continue;
        entries.push({
            accountId,
            isFunded: state.latest.reconstructed.kind === TradingPhase.Funded,
            label: row.label,
            plan: names.of(planSerial),
            planSerial,
            planValuesRequest: accountPlanValuesRequestOf({
                measuredRebuyLag,
                personalMaxRiskPerTrade,
                personalRules: row.personalRules,
                plan,
                rulebook,
            }),
            request,
        });
    }
    return entries;
}

export function accountStatesFromLoad(
    userId: string,
    today: string,
    load: PortfolioLoad,
): readonly AccountStateEntry[] {
    if (
        load.alerts.status !== OverviewSectionStatus.Ready ||
        load.ledger.status !== OverviewSectionStatus.Ready
    ) {
        return NO_ACCOUNT_STATES;
    }
    const { accounts, payouts, rulebook, snapshots } = load.alerts.rows;
    return accountStatesForRows(
        userId,
        today,
        accounts,
        load.ledger.rows.events,
        payouts,
        snapshots,
        rulebook.live.cushionPercent,
    );
}

export function alertExtrasOf(
    text: OverviewText,
    load: PortfolioLoad,
    today: string,
    userId: string,
    engine?: OverviewEngine,
): AlertExtras {
    return alertExtrasWith(
        text,
        load,
        today,
        userId,
        engine,
        fromStateEntriesFor(
            load,
            userId,
            today,
            engine === undefined
                ? NO_ACCOUNT_STATES
                : accountStatesFromLoad(userId, today, load),
        ),
    );
}

export function alertExtrasWith(
    text: OverviewText,
    load: PortfolioLoad,
    today: string,
    userId: string,
    engine: OverviewEngine | undefined,
    fromState: LedgerComputation<readonly AccountFromStateEntry[]>,
): AlertExtras {
    return {
        availableBankrollCents: availableBankrollCentsFor(load, today, userId),
        ...(load.checks.status !== OverviewSectionStatus.Ready && {
            checksGap: load.checks,
        }),
        decisions:
            load.decisions.status === OverviewSectionStatus.Ready
                ? load.decisions.rows
                : [],
        decisionsCaveat: decisionsCaveatFor(text, load),
        ...(engine !== undefined && {
            evalValueLossDollars:
                fromState.kind === OverviewSectionStatus.Ready
                    ? evalValueLossDollarsOf(fromState.value, engine)
                    : NO_EVAL_LOSSES,
        }),
        ...reconciliationExtrasFor(load, userId),
    };
}

export function alertInputsOf(
    rows: AlertRows,
    today: string,
    accountStates: readonly AccountStateEntry[],
    accountStatesSource: null | PortfolioLoad['ledger'],
    realizedLossRiskInput: null | RealizedLossRisk,
    eventsOverride: readonly AlertEventRow[] | undefined,
    extras: AlertExtras,
): AlertInputs {
    const { accounts, copyGroups, payouts, rulebook, snapshots } = rows;
    return {
        accounts,
        accountStates,
        availableBankrollCents: extras.availableBankrollCents ?? null,
        copyGroups,
        decisions: extras.decisions ?? [],
        evalValueLossDollars: extras.evalValueLossDollars ?? NO_EVAL_LOSSES,
        events: eventsOverride ?? eventsFrom(accountStatesSource),
        firmReconciliation: extras.firmReconciliation ?? [],
        payouts,
        personalPolicies: new Map(
            readinessOverridesOf(accounts, NO_FIRM_PAYOUT_COUNTS)
                .entries()
                .map(([accountId, override]) => [accountId, override.policy]),
        ),
        realizedLossRisk: realizedLossRiskInput,
        rounds: extras.rounds ?? [],
        rulebook,
        snapshots,
        today,
    };
}

export function alertsFor(
    text: OverviewText,
    accountsText: AccountsText,
    engineText: EngineText,
    section: PortfolioLoad['alerts'],
    today: string,
    isIncluded: (alert: AccountAlert) => boolean,
    accountStates: readonly AccountStateEntry[] = NO_ACCOUNT_STATES,
    accountStatesSource: null | PortfolioLoad['ledger'] = null,
    realizedLossRiskInput: null | RealizedLossRisk = null,
    eventsOverride?: readonly AlertEventRow[],
    extras: AlertExtras = NO_ALERT_EXTRAS,
): OverviewAlerts {
    switch (section.status) {
        case OverviewSectionStatus.Failed: {
            return {
                kind: OverviewSectionStatus.Failed,
                message: text.t('alerts.failed', {
                    sources: sourceList(text, section.failed),
                }),
            };
        }
        case OverviewSectionStatus.Pending: {
            return { kind: OverviewSectionStatus.Pending };
        }
        case OverviewSectionStatus.Ready: {
            if (extras.checksGap !== undefined) {
                return checksGapAlerts(text, extras.checksGap);
            }
            return {
                accountStatesCaveat: combinedNote(
                    accountStatesCaveatFor(text, accountStatesSource),
                    extras.decisionsCaveat ?? null,
                ),
                alerts: portfolioAlerts(
                    alertInputsOf(
                        section.rows,
                        today,
                        accountStates,
                        accountStatesSource,
                        realizedLossRiskInput,
                        eventsOverride,
                        extras,
                    ),
                )
                    .filter((alert) => isIncluded(alert))
                    .map((alert) =>
                        overviewAlert(text, accountsText, engineText, alert),
                    ),
                kind: OverviewSectionStatus.Ready,
            };
        }
    }
}

export function availableBankrollCentsFor(
    load: PortfolioLoad,
    today: string,
    userId: string,
): null | UsdCents {
    if (load.ledger.status !== OverviewSectionStatus.Ready) return null;
    const { rows } = load.ledger;
    const computed = ledgerOrDateFailure(() =>
        availableCentsOf(PortfolioLedger.fromRows(userId, rows), today),
    );
    return computed.kind === OverviewSectionStatus.Ready
        ? computed.value
        : null;
}

export function availableCentsOf(
    ledger: PortfolioLedger,
    today: string,
): UsdCents {
    return roundCents(bankrollOf(ledger, today).availableCents);
}

export function combinedNote(
    ...notes: readonly (null | string)[]
): null | string {
    const present = notes.filter((note): note is string => note !== null);
    return present.length === 0 ? null : present.join(' ');
}

export function decisionsCaveatFor(
    text: OverviewText,
    load: PortfolioLoad,
): null | string {
    const threshold =
        load.rulebook?.alerts.payoutReadyRiskAboveRungCents ?? null;
    if (threshold === null) return null;
    switch (load.decisions.status) {
        case OverviewSectionStatus.Failed: {
            return text.t('alerts.decisionsFailed', {
                sources: sourceList(text, load.decisions.failed),
            });
        }
        case OverviewSectionStatus.Pending: {
            return text.t('alerts.decisionsPending');
        }
        case OverviewSectionStatus.Ready: {
            return null;
        }
    }
}

export function fromStateEntriesFor(
    load: PortfolioLoad,
    userId: string,
    today: string,
    accountStates: readonly AccountStateEntry[],
): LedgerComputation<readonly AccountFromStateEntry[]> {
    return ledgerOrDateFailure(() =>
        accountFromStateEntriesOf(load, userId, today, accountStates),
    );
}

export function portfolioAlerts(inputs: AlertInputs): readonly AccountAlert[] {
    const alerts = PORTFOLIO_EVALUATOR.evaluate(createAlertContext(inputs));
    const changedIds = new Set(
        alerts.flatMap(({ kind, subject }) =>
            kind === AlertKind.PlanRulesChanged &&
            subject.kind === AlertSubjectKind.Account
                ? subject.accountId
                : [],
        ),
    );
    return alerts.filter(
        ({ kind, subject }) =>
            !PAYOUT_ALERTS.has(kind) ||
            subject.kind !== AlertSubjectKind.Account ||
            !changedIds.has(subject.accountId),
    );
}

export function reconciliationExtrasOfLedger(
    ledger: PortfolioLedger,
): Required<Pick<AlertExtras, 'firmReconciliation' | 'rounds'>> {
    return {
        firmReconciliation: firmReconciliation(ledger),
        rounds: ledger.rounds.map((round) => alertRoundOf(ledger, round)),
    };
}

export function sourceList(
    text: OverviewText,
    sources: readonly PortfolioSource[],
): string {
    return text.format.conjunctionList(
        sources.map((source) => text.t(`shared.source.${source}`)),
    );
}

export function writtenPlanNames(ledger: PortfolioLedger): PlanNames {
    const names = new Map(
        ledger
            .planGroups()
            .map((group) => [
                group.planSerial,
                `${group.firm.displayName} ${group.plan.label}`,
            ]),
    );
    return { of: (planSerial) => names.get(planSerial) ?? planSerial };
}

function accountStatesCaveatFor(
    text: OverviewText,
    accountStatesSource: null | PortfolioLoad['ledger'],
): null | string {
    if (accountStatesSource === null) return null;
    switch (accountStatesSource.status) {
        case OverviewSectionStatus.Failed: {
            return text.t('alerts.historyFailed', {
                sources: sourceList(text, accountStatesSource.failed),
            });
        }
        case OverviewSectionStatus.Pending: {
            return text.t('alerts.historyPending');
        }
        case OverviewSectionStatus.Ready: {
            return null;
        }
    }
}

function alertRoundOf(
    ledger: PortfolioLedger,
    round: LedgerRoundRow,
): AlertRoundRow {
    const members = ledger.membersOfRound(round.id);
    const { spend } = summarizeCash(
        members.flatMap((entry) => entry.fees),
        [],
    );
    return {
        budget: roundBudgetStatus(round.budgetCents, spend),
        id: round.id,
        label: round.label,
        status: round.status,
    };
}

function checksGapAlerts(
    text: OverviewText,
    gap: SectionLoadGap,
): OverviewAlerts {
    switch (gap.status) {
        case OverviewSectionStatus.Failed: {
            return {
                kind: OverviewSectionStatus.Failed,
                message: text.t('alerts.failed', {
                    sources: sourceList(text, gap.failed),
                }),
            };
        }
        case OverviewSectionStatus.Pending: {
            return { kind: OverviewSectionStatus.Pending };
        }
    }
}

function eventsFrom(
    accountStatesSource: null | PortfolioLoad['ledger'],
): readonly LedgerEventRow[] | undefined {
    if (accountStatesSource === null) return undefined;
    return accountStatesSource.status === OverviewSectionStatus.Ready
        ? accountStatesSource.rows.events
        : undefined;
}

function overviewAlert(
    text: OverviewText,
    accountsText: AccountsText,
    engineText: EngineText,
    alert: AccountAlert,
): OverviewAlert {
    const subject = alertSubjectView(accountsText, alert);
    return {
        action: alertActionOf(alert),
        disclosures: alert.disclosures.map((disclosure) =>
            text.t(`alerts.disclosure.${disclosure}`),
        ),
        href:
            alert.subject.kind === AlertSubjectKind.Account
                ? routes.propCalculator.accounts.detail(alert.subject.accountId)
                : null,
        key: subject.key,
        kind: alert.kind,
        kindLabel: alertKindLabel(accountsText, alert.kind),
        message: alertMessage(accountsText, engineText, alert),
        severity: alert.severity,
        subjectLabel:
            alert.subject.kind === AlertSubjectKind.Portfolio
                ? null
                : subject.label,
    };
}

function reconciliationExtrasFor(
    load: PortfolioLoad,
    userId: string,
): Pick<AlertExtras, 'firmReconciliation' | 'rounds'> {
    if (
        load.ledger.status !== OverviewSectionStatus.Ready ||
        load.checks.status !== OverviewSectionStatus.Ready
    ) {
        return {};
    }
    const { firmStatements, rounds } = load.checks.rows;
    const { rows } = load.ledger;
    const computed = ledgerOrDateFailure(() =>
        reconciliationExtrasOfLedger(
            PortfolioLedger.fromRows(userId, {
                ...rows,
                firmStatements,
                rounds,
            }),
        ),
    );
    return computed.kind === OverviewSectionStatus.Ready ? computed.value : {};
}

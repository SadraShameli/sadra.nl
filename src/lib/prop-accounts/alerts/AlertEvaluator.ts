import { AccountStateKind } from '~/lib/prop-accounts/metrics';

import {
    type AccountAlert,
    type AlertSubject,
    AlertSubjectKind,
} from './AccountAlert';
import type { AlertContext } from './AlertContext';
import type { AlertRule } from './AlertRule';
import { alertSeverityRank } from './AlertSeverity';
import { BankrollLossRiskAboveThresholdRule } from './BankrollLossRiskAboveThresholdRule';
import { CalendarInactivityRule } from './CalendarInactivityRule';
import { CapacityExceededRule } from './CapacityExceededRule';
import { ConcentratedFirmProfitRule } from './ConcentratedFirmProfitRule';
import { ConductPatternRule } from './ConductPatternRule';
import { ConsistencyBrokenRule } from './ConsistencyBrokenRule';
import { ConsistencyNearBreachRule } from './ConsistencyNearBreachRule';
import { CooldownActiveRule } from './CooldownActiveRule';
import { DashboardFloorMismatchRule } from './DashboardFloorMismatchRule';
import { EvalDayCapRule } from './EvalDayCapRule';
import { FirmPayoutTotalMismatchRule } from './FirmPayoutTotalMismatchRule';
import { IdleSessionLimitRule } from './IdleSessionLimitRule';
import { InvalidStoredDateRule } from './InvalidStoredDateRule';
import { LargeDayLossRule } from './LargeDayLossRule';
import { LifetimeDollarCapRule } from './LifetimeDollarCapRule';
import { LifetimePayoutCountRule } from './LifetimePayoutCountRule';
import { LiveExclusivityRule } from './LiveExclusivityRule';
import { LiveTriggerNearRule } from './LiveTriggerNearRule';
import { MixedStageCopyGroupRule } from './MixedStageCopyGroupRule';
import { NearFloorRule } from './NearFloorRule';
import { PayoutCountMismatchRule } from './PayoutCountMismatchRule';
import { PayoutDollarMismatchRule } from './PayoutDollarMismatchRule';
import { PayoutEligibleRule } from './PayoutEligibleRule';
import { PayoutReadyOpenRiskRule } from './PayoutReadyOpenRiskRule';
import { PayoutReadyWithdrawableDropRule } from './PayoutReadyWithdrawableDropRule';
import { PlanRulesChangedRule } from './PlanRulesChangedRule';
import { PooledCapReachedRule } from './PooledCapReachedRule';
import { RoundBudgetReachedRule } from './RoundBudgetReachedRule';
import { StaleSnapshotRule } from './StaleSnapshotRule';
import { SubscriptionRenewalDueRule } from './SubscriptionRenewalDueRule';
import { TierChangeRule } from './TierChangeRule';
import { UnresolvablePlanRule } from './UnresolvablePlanRule';
import { WeeklyReviewDueRule } from './WeeklyReviewDueRule';

export const DEFAULT_ALERT_RULES: readonly AlertRule[] = [
    new InvalidStoredDateRule(),
    new ConsistencyBrokenRule(),
    new ConsistencyNearBreachRule(),
    new DashboardFloorMismatchRule(),
    new StaleSnapshotRule(),
    new WeeklyReviewDueRule(),
    new EvalDayCapRule(),
    new IdleSessionLimitRule(),
    new LifetimePayoutCountRule(),
    new LifetimeDollarCapRule(),
    new UnresolvablePlanRule(),
    new PayoutCountMismatchRule(),
    new PayoutDollarMismatchRule(),
    new PayoutEligibleRule(),
    new PayoutReadyWithdrawableDropRule(),
    new PayoutReadyOpenRiskRule(),
    new MixedStageCopyGroupRule(),
    new NearFloorRule(),
    new SubscriptionRenewalDueRule(),
    new PlanRulesChangedRule(),
    new TierChangeRule(),
    new RoundBudgetReachedRule(),
    new BankrollLossRiskAboveThresholdRule(),
    new FirmPayoutTotalMismatchRule(),
    new LiveTriggerNearRule(),
    new PooledCapReachedRule(),
    new LiveExclusivityRule(),
    new CooldownActiveRule(),
    new CalendarInactivityRule(),
    new ConductPatternRule(),
    new LargeDayLossRule(),
    new ConcentratedFirmProfitRule(),
    new CapacityExceededRule(),
];

const SORT_LOCALE = 'en';

interface SubjectSortKey {
    readonly id: string;
    readonly label: string;
    readonly rank: number;
}

export class AlertEvaluator {
    constructor(readonly rules: readonly AlertRule[] = DEFAULT_ALERT_RULES) {}

    evaluate(context: AlertContext): readonly AccountAlert[] {
        const cushions = cushionsOf(context);
        return this.rules
            .flatMap((rule) => rule.evaluate(context))
            .toSorted((left, right) => compareAlerts(left, right, cushions));
    }
}

export function compareAlerts(
    left: AccountAlert,
    right: AccountAlert,
    cushions: ReadonlyMap<string, number>,
): number {
    const leftSubject = subjectSortKey(left.subject);
    const rightSubject = subjectSortKey(right.subject);
    return (
        alertSeverityRank(left.severity) - alertSeverityRank(right.severity) ||
        leftSubject.rank - rightSubject.rank ||
        compareCushions(
            cushions.get(leftSubject.id),
            cushions.get(rightSubject.id),
        ) ||
        leftSubject.label.localeCompare(rightSubject.label, SORT_LOCALE) ||
        leftSubject.id.localeCompare(rightSubject.id, SORT_LOCALE) ||
        left.kind.localeCompare(right.kind, SORT_LOCALE)
    );
}

function compareCushions(
    left: number | undefined,
    right: number | undefined,
): number {
    if (left === undefined || right === undefined) {
        return Number(left === undefined) - Number(right === undefined);
    }
    return left - right;
}

function cushionsOf({ accounts }: AlertContext): ReadonlyMap<string, number> {
    return new Map(
        accounts.flatMap(({ account, accountState }) => {
            const cushion =
                accountState?.kind === AccountStateKind.Reconstructed
                    ? accountState.latest.reconstructed.cushion
                    : null;
            return cushion === null ? [] : [[account.id, cushion] as const];
        }),
    );
}

function subjectSortKey(subject: AlertSubject): SubjectSortKey {
    switch (subject.kind) {
        case AlertSubjectKind.Account: {
            return { id: subject.accountId, label: subject.label, rank: 1 };
        }
        case AlertSubjectKind.CopyGroup: {
            return { id: subject.copyGroupId, label: subject.name, rank: 1 };
        }
        case AlertSubjectKind.Portfolio: {
            return { id: '', label: '', rank: 0 };
        }
    }
}

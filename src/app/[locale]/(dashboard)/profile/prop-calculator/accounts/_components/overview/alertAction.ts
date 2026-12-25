import { type AppRoute } from '~/lib/i18n/AppRoute';
import {
    type AccountAlert,
    AlertKind,
    AlertSubjectKind,
} from '~/lib/prop-accounts';
import { routes } from '~/lib/site/routes';

import { overviewSectionHref, OverviewSectionId } from './overviewSections';

export enum AlertActionTarget {
    Account = 'account',
    Accounts = 'accounts',
    Balance = 'balance',
    Bankroll = 'bankroll',
    Caps = 'caps',
    Concentration = 'concentration',
    CopyGroups = 'copyGroups',
    Edit = 'edit',
    Firms = 'firms',
    Ledger = 'ledger',
    Rounds = 'rounds',
    Rulebook = 'rulebook',
    Rules = 'rules',
}

export interface AlertAction {
    readonly href: AppRoute;
    readonly target: AlertActionTarget;
}

const RULES_TAB = 'tab=rules';

export function alertActionOf(alert: AccountAlert): AlertAction {
    const target = alertActionTarget(alert.kind);
    const accountId = accountIdOf(alert);
    const { accounts } = routes.propCalculator;
    switch (target) {
        case AlertActionTarget.Account: {
            return accountId === null
                ? { href: accounts.ledger, target: AlertActionTarget.Ledger }
                : { href: accounts.detail(accountId), target };
        }
        case AlertActionTarget.Accounts: {
            return {
                href: overviewSectionHref(OverviewSectionId.Accounts),
                target,
            };
        }
        case AlertActionTarget.Balance: {
            return { href: accounts.review, target };
        }
        case AlertActionTarget.Bankroll: {
            return {
                href: overviewSectionHref(OverviewSectionId.Bankroll),
                target,
            };
        }
        case AlertActionTarget.Caps: {
            return {
                href: overviewSectionHref(OverviewSectionId.PooledCaps),
                target,
            };
        }
        case AlertActionTarget.Concentration: {
            return {
                href: overviewSectionHref(
                    OverviewSectionId.ProfitConcentration,
                ),
                target,
            };
        }
        case AlertActionTarget.CopyGroups: {
            return { href: accounts.copyGroups, target };
        }
        case AlertActionTarget.Edit: {
            return accountId === null
                ? { href: accounts.ledger, target: AlertActionTarget.Ledger }
                : { href: accounts.edit(accountId), target };
        }
        case AlertActionTarget.Firms: {
            return { href: accounts.firms, target };
        }
        case AlertActionTarget.Ledger: {
            return { href: accounts.ledger, target };
        }
        case AlertActionTarget.Rounds: {
            return { href: accounts.rounds, target };
        }
        case AlertActionTarget.Rulebook: {
            return { href: accounts.rulebook, target };
        }
        case AlertActionTarget.Rules: {
            return accountId === null
                ? {
                      href: accounts.rulebook,
                      target: AlertActionTarget.Rulebook,
                  }
                : {
                      href: `${accounts.detail(accountId)}?${RULES_TAB}`,
                      target,
                  };
        }
    }
}

function accountIdOf({ subject }: AccountAlert): null | string {
    return subject.kind === AlertSubjectKind.Account ? subject.accountId : null;
}

function alertActionTarget(kind: AlertKind): AlertActionTarget {
    switch (kind) {
        case AlertKind.BankrollLossRiskAboveThreshold:
        case AlertKind.BankrollLossRiskNotChecked: {
            return AlertActionTarget.Bankroll;
        }
        case AlertKind.CalendarInactivity:
        case AlertKind.CooldownActive:
        case AlertKind.DashboardFloorMismatch:
        case AlertKind.EvalDayCapNear:
        case AlertKind.IdleSessionLimit:
        case AlertKind.InvalidStoredDate:
        case AlertKind.LifetimeDollarCapNear:
        case AlertKind.LifetimePayoutCountNear:
        case AlertKind.LiveTriggerNear:
        case AlertKind.NearFloor:
        case AlertKind.PayoutEligible:
        case AlertKind.PayoutReadyOpenRisk:
        case AlertKind.PayoutReadyWithdrawableDrop:
        case AlertKind.SubscriptionRenewalDue: {
            return AlertActionTarget.Account;
        }
        case AlertKind.CapacityExceeded: {
            return AlertActionTarget.Rulebook;
        }
        case AlertKind.ConcentratedFirmProfit: {
            return AlertActionTarget.Concentration;
        }
        case AlertKind.ConductPattern:
        case AlertKind.LargeDayLoss: {
            return AlertActionTarget.Accounts;
        }
        case AlertKind.ConsistencyBroken:
        case AlertKind.ConsistencyNearBreach:
        case AlertKind.PlanRulesChanged:
        case AlertKind.TierChange: {
            return AlertActionTarget.Rules;
        }
        case AlertKind.FirmPayoutTotalMismatch:
        case AlertKind.PayoutCountMismatch:
        case AlertKind.PayoutDollarMismatch: {
            return AlertActionTarget.Ledger;
        }
        case AlertKind.LiveExclusivity: {
            return AlertActionTarget.Firms;
        }
        case AlertKind.MixedStageCopyGroup: {
            return AlertActionTarget.CopyGroups;
        }
        case AlertKind.PooledCapReached: {
            return AlertActionTarget.Caps;
        }
        case AlertKind.RoundBudgetReached: {
            return AlertActionTarget.Rounds;
        }
        case AlertKind.StaleSnapshot:
        case AlertKind.WeeklyReviewDue: {
            return AlertActionTarget.Balance;
        }
        case AlertKind.UnresolvablePlan: {
            return AlertActionTarget.Edit;
        }
    }
}

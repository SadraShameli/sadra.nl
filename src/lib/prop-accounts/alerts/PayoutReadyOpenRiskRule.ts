import { accountSubstateOf } from '~/lib/prop-accounts/advice';
import {
    accountsMessage,
    type AccountsPart,
    centsPart,
    compareText,
    dollarsPart,
    hasUnreadablePersonalRules,
    usdCents,
    usdCentsToDollars,
} from '~/lib/prop-accounts/core';
import {
    AccountStateKind,
    payoutReadinessBoardOf,
    PayoutReadinessRowKind,
} from '~/lib/prop-accounts/metrics';
import { type Dollars, findFirm, TradingPhase } from '~/lib/prop-calculator';
import {
    createSizingAdvisor,
    NextTradeRiskVerdict,
    NO_PERSONAL_CAPS,
    pendingPayoutCountsOf,
    pendingPayoutCountsOr,
    type PersonalCaps,
} from '~/lib/prop-calculator/advisor';
import { dayProgressFromCounts } from '~/lib/prop-calculator/advisor/actions';

import { type AccountAlert } from './AccountAlert';
import {
    type AccountPersonalPolicy,
    type AlertContext,
    type AlertDecisionRow,
    isActive,
    liveTriggerDisclosuresOf,
    type MonitoredAccount,
    paidPayoutsSinceLastLiveAccountIn,
    pendingPayoutCountsIn,
    personalPolicyIn,
} from './AlertContext';
import { AlertKind } from './AlertKind';
import { AccountAlertRule } from './AlertRule';
import { AlertSeverity } from './AlertSeverity';

export class PayoutReadyOpenRiskRule extends AccountAlertRule {
    readonly kind = AlertKind.PayoutReadyOpenRisk;

    protected evaluateAccount(
        monitored: MonitoredAccount,
        context: AlertContext,
    ): AccountAlert | null {
        const thresholdCents =
            context.rulebook.alerts.payoutReadyRiskAboveRungCents;
        const state = monitored.accountState;
        if (
            thresholdCents === null ||
            !isActive(monitored) ||
            state?.kind !== AccountStateKind.Reconstructed ||
            hasUnreadablePersonalRules(monitored.account)
        ) {
            return null;
        }
        const { plan } = state;
        const { reconstructed } = state.latest;
        if (reconstructed.kind !== TradingPhase.Funded) return null;
        const paidPayoutsSinceLastLiveAccount =
            paidPayoutsSinceLastLiveAccountIn(
                context,
                monitored,
                context.today,
            );
        const pendingPayoutCounts = pendingPayoutCountsIn(
            context,
            monitored,
            context.today,
        );
        const policy = personalPolicyIn(context, monitored.account.id);
        const boardCounts = pendingPayoutCountsOr(
            pendingPayoutCounts,
            pendingPayoutCountsOf(reconstructed),
        );
        const [row] = payoutReadinessBoardOf(
            context.rulebook,
            [{ accountId: monitored.account.id, state }],
            new Map([
                [
                    monitored.account.id,
                    {
                        paidPayoutsSinceLastLiveAccount,
                        pendingPayoutCounts: boardCounts,
                        personalRequestOverride: policy.payoutRequestOverride,
                        personalRetainedCushion: policy.retainedCushionRequest,
                    },
                ],
            ]),
        ).rows;
        if (row?.kind !== PayoutReadinessRowKind.Eligible) return null;
        const decision = latestDecisionOf(context, monitored.account.id);
        if (decision === null) return null;
        const riskCents =
            decision.actualRiskCents ?? decision.acceptedRiskCents;
        const checkWith = (
            personalCaps: PersonalCaps,
            personalDll: Dollars | null,
        ) => {
            const advisor = createSizingAdvisor(state.latest.reconstructed, {
                accountPolicy: findFirm(plan.id.firm)?.accountPolicy,
                paidPayoutsSinceLastLiveAccount,
                personalCaps,
                personalDll,
                personalPayoutOverride: policy.payoutRequestOverride,
                personalRetainedCushion: policy.retainedCushionRequest,
                rulebook: context.rulebook,
                snapshotAsOf: state.latest.asOf,
                substate: accountSubstateOf(monitored.account.status),
                today: context.today,
            });
            return advisor.checkNextTradeRisk(
                usdCentsToDollars(riskCents),
                dayProgressFromCounts(advisor, 0, 0),
            );
        };
        const check = checkWith(policy.personalCaps, policy.personalDll);
        if (
            check?.verdict !== NextTradeRiskVerdict.AboveDocumented ||
            check.excessCents <= thresholdCents
        ) {
            return null;
        }
        const basis =
            decision.actualRiskCents === null ? 'accepted' : 'recorded';
        const documentedRung = hasPersonalLimits(policy)
            ? (checkWith(NO_PERSONAL_CAPS, null)?.documentedRung ?? null)
            : check.documentedRung;
        const excessCents = usdCents(check.excessCents);
        return this.alertFor(
            monitored,
            AlertSeverity.Warning,
            accountsMessage('alerts.payoutReadyOpenRisk.message', {
                basis,
                excess: centsPart(excessCents),
                risk: centsPart(riskCents),
                rung: rungPart(check.documentedRung, documentedRung),
            }),
            liveTriggerDisclosuresOf(
                row.liveTriggerCoverage,
                pendingPayoutCounts,
            ),
        );
    }
}

function hasPersonalLimits(policy: AccountPersonalPolicy): boolean {
    return (
        policy.personalDll !== null ||
        policy.personalCaps.dailyProfitCap !== null ||
        policy.personalCaps.maxRiskPerTrade !== null ||
        policy.personalCaps.maxTradesPerDay !== null
    );
}

function isNewerDecision(
    candidate: AlertDecisionRow,
    current: AlertDecisionRow,
): boolean {
    const byCreation =
        candidate.createdAt.getTime() - current.createdAt.getTime();
    return (
        (byCreation === 0
            ? compareText(candidate.id, current.id)
            : byCreation) > 0
    );
}

function latestDecisionOf(
    context: AlertContext,
    accountId: string,
): AlertDecisionRow | null {
    return context.decisions
        .filter(
            (decision) =>
                decision.accountId === accountId &&
                decision.decidedOn === context.today,
        )
        .reduce<AlertDecisionRow | null>(
            (newest, decision) =>
                newest === null || isNewerDecision(decision, newest)
                    ? decision
                    : newest,
            null,
        );
}

function rungPart(
    appliedRung: Dollars | null,
    documentedRung: Dollars | null,
): AccountsPart {
    if (appliedRung === documentedRung) {
        return appliedRung === null
            ? accountsMessage(
                  'alerts.payoutReadyOpenRisk.overDocumentedStopped',
              )
            : accountsMessage('alerts.payoutReadyOpenRisk.overDocumented', {
                  rung: dollarsPart(appliedRung),
              });
    }
    const documented =
        documentedRung === null
            ? accountsMessage(
                  'alerts.payoutReadyOpenRisk.documentedPlanStopped',
              )
            : accountsMessage('alerts.payoutReadyOpenRisk.documentedRung', {
                  rung: dollarsPart(documentedRung),
              });
    return appliedRung === null
        ? accountsMessage('alerts.payoutReadyOpenRisk.overPersonalStopped', {
              documented,
          })
        : accountsMessage('alerts.payoutReadyOpenRisk.overPersonal', {
              documented,
              rung: dollarsPart(appliedRung),
          });
}

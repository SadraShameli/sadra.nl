import {
    type AccountsMessage,
    accountsMessage,
    type AccountsPart,
    bothParts,
    centsPart,
    hasUnreadablePersonalRules,
    joinedParts,
    modeledFirmName,
    percentPart,
    UNKNOWN_PERSONAL_CUSHION_NOTE,
} from '~/lib/prop-accounts/core';
import {
    AccountStateKind,
    AccountStateUnavailableKind,
    type ConcentrationAccount,
    type FirmConcentration,
    type FirmProfitConcentration,
    firmProfitConcentrationOf,
} from '~/lib/prop-accounts/metrics';
import {
    type FirmPolicySource,
    LiveTriggerKind,
    PolicyVerification,
} from '~/lib/prop-calculator';

import { type AccountAlert, AlertSubjectKind } from './AccountAlert';
import {
    type AlertContext,
    isActive,
    isModeledMonitored,
    type MonitoredAccount,
    personalPolicyIn,
    personalRulebookOf,
    type ResolvedFirmAccount,
    resolvedFirmAccountsOf,
} from './AlertContext';
import { AlertKind } from './AlertKind';
import { AlertRule } from './AlertRule';
import { AlertSeverity } from './AlertSeverity';
import { TradingSessionCalendar } from './TradingSessionCalendar';

export const FIRM_CONCENTRATION_RECENT_PAYOUT_DAYS = 30;

enum FirmThresholdStance {
    PublishesNone = 'publishes-none',
    PublishesTrigger = 'publishes-trigger',
    Unverified = 'unverified',
}

const NON_NUMERIC_TRIGGER_KINDS: ReadonlySet<LiveTriggerKind> = new Set([
    LiveTriggerKind.Discretionary,
    LiveTriggerKind.NotChecked,
]);

const STANCE_MESSAGE: Readonly<Record<FirmThresholdStance, AccountsMessage>> = {
    [FirmThresholdStance.PublishesNone]: accountsMessage(
        'alerts.concentratedFirmProfit.publishesNoThreshold',
    ),
    [FirmThresholdStance.PublishesTrigger]: accountsMessage(
        'alerts.concentratedFirmProfit.publishesTrigger',
    ),
    [FirmThresholdStance.Unverified]: accountsMessage(
        'alerts.concentratedFirmProfit.unverifiedThreshold',
    ),
};

export class ConcentratedFirmProfitRule extends AlertRule {
    readonly kind = AlertKind.ConcentratedFirmProfit;

    evaluate(context: AlertContext): readonly AccountAlert[] {
        const {
            firmProfitConcentrationCount: count,
            firmProfitConcentrationShare: share,
        } = context.rulebook.alerts;
        if (count === null && share === null) return [];
        const resolved = Map.groupBy(
            resolvedFirmAccountsOf(context),
            (entry) => entry.monitored.planKey.firmId,
        );
        const flagged = firmProfitConcentrationOfContext(context).firms.filter(
            (firm) =>
                (count !== null && firm.inProfitAccounts >= count) ||
                (share !== null &&
                    firm.withdrawableShare !== null &&
                    firm.withdrawableShare >= share),
        );
        return flagged.length === 0
            ? []
            : [
                  {
                      disclosures: [],
                      kind: this.kind,
                      message: joinedParts(
                          flagged.flatMap((firm) =>
                              sentencesOf(
                                  firm,
                                  resolved.get(firm.firmId) ?? [],
                              ),
                          ),
                          ' ',
                      ),
                      severity: AlertSeverity.Warning,
                      subject: {
                          accountIds: flagged.flatMap(
                              (firm) => firm.inProfitAccountIds,
                          ),
                          kind: AlertSubjectKind.Portfolio,
                      },
                  },
              ];
    }
}

export function firmProfitConcentrationOfContext(
    context: AlertContext,
): FirmProfitConcentration {
    return firmProfitConcentrationOf(
        context.accounts
            .filter(isModeledMonitored)
            .map((monitored): ConcentrationAccount => ({
                accountId: monitored.account.id,
                firmId: monitored.planKey.firmId,
                isActive: isActive(monitored),
                isPersonalCushionUnknown: hasUnreadablePersonalRules(
                    monitored.account,
                ),
                isStale: isStaleSnapshot(monitored, context),
                movedLiveOn: monitored.movedLiveOn,
                paidPayouts: monitored.payouts,
                personalRulebook: personalRulebookOf(
                    context.rulebook,
                    personalPolicyIn(context, monitored.account.id),
                ),
                state: monitored.accountState ?? {
                    kind: AccountStateKind.Unavailable,
                    reason: { kind: AccountStateUnavailableKind.NoSnapshot },
                },
            })),
        {
            recentDays: FIRM_CONCENTRATION_RECENT_PAYOUT_DAYS,
            rulebook: context.rulebook,
            today: context.today,
        },
    );
}

function caveatsOf(firm: FirmConcentration): readonly AccountsPart[] {
    const caveats = [
        ...(firm.staleAccounts === 0
            ? []
            : [
                  accountsMessage(
                      'alerts.concentratedFirmProfit.staleAccounts',
                      { count: firm.staleAccounts },
                  ),
              ]),
        ...(firm.accountsWithoutBalance === 0
            ? []
            : [
                  accountsMessage(
                      'alerts.concentratedFirmProfit.accountsWithoutBalance',
                      { count: firm.accountsWithoutBalance },
                  ),
              ]),
        ...(firm.restartedAccounts === 0
            ? []
            : [
                  accountsMessage(
                      'alerts.concentratedFirmProfit.restartedAccounts',
                      { count: firm.restartedAccounts },
                  ),
              ]),
        ...(firm.unreadableAccounts === 0
            ? []
            : [
                  accountsMessage(
                      'alerts.concentratedFirmProfit.unreadableAccounts',
                      { count: firm.unreadableAccounts },
                  ),
              ]),
    ];
    return [
        ...(caveats.length === 0
            ? []
            : [
                  accountsMessage('alerts.concentratedFirmProfit.caveat', {
                      caveats: bothParts(caveats),
                  }),
              ]),
        ...(firm.unknownPersonalCushions === 0
            ? []
            : [
                  accountsMessage('alerts.concentratedFirmProfit.note', {
                      note: UNKNOWN_PERSONAL_CUSHION_NOTE,
                  }),
              ]),
    ];
}

function isConfirmed(source: FirmPolicySource | undefined): boolean {
    return source?.verification === PolicyVerification.Confirmed;
}

function isStaleSnapshot(
    monitored: MonitoredAccount,
    context: AlertContext,
): boolean {
    const { accountState } = monitored;
    return (
        accountState?.kind === AccountStateKind.Reconstructed &&
        TradingSessionCalendar.isStale(
            monitored.account.stage,
            accountState.latest.asOf,
            context.today,
            context.rulebook.review.fundedStaleDays,
        )
    );
}

function sentencesOf(
    firm: FirmConcentration,
    entries: readonly ResolvedFirmAccount[],
): readonly AccountsPart[] {
    return [
        accountsMessage('alerts.concentratedFirmProfit.firm', {
            accounts: firm.inProfitAccounts,
            firm: modeledFirmName(firm.firmId),
            share:
                firm.withdrawableShare === null
                    ? 'none'
                    : percentPart(firm.withdrawableShare),
            withdrawable: centsPart(firm.withdrawableCents),
        }),
        ...caveatsOf(firm),
        STANCE_MESSAGE[stanceOf(entries)],
    ];
}

function stanceOf(
    entries: readonly ResolvedFirmAccount[],
): FirmThresholdStance {
    const triggers = entries.flatMap((entry) =>
        entry.firm.accountPolicy.liveTriggersFor(entry.plan),
    );
    if (
        triggers.some(
            (trigger) =>
                !NON_NUMERIC_TRIGGER_KINDS.has(trigger.kind) &&
                isConfirmed(trigger.source),
        )
    ) {
        return FirmThresholdStance.PublishesTrigger;
    }
    return triggers.length > 0 &&
        triggers.every(
            (trigger) =>
                trigger.kind === LiveTriggerKind.Discretionary &&
                isConfirmed(trigger.source),
        )
        ? FirmThresholdStance.PublishesNone
        : FirmThresholdStance.Unverified;
}

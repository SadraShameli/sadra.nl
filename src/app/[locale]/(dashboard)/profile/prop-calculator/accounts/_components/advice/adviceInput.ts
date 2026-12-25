import { type AccountDetailText } from '~/app/[locale]/(dashboard)/profile/prop-calculator/accounts/_components/AccountDetailText';
import {
    FirmPayoutCountKind,
    type FirmPayoutCountOutcome,
    StateCardKind,
    stateCardOf,
} from '~/app/[locale]/(dashboard)/profile/prop-calculator/accounts/_components/detail/detailState';
import { type PayoutPlannerLinkInput } from '~/app/[locale]/(dashboard)/profile/prop-calculator/accounts/_components/payoutPlannerLinkForAccount';
import { errorMessage } from '~/lib/errorMessage';
import {
    type AccountStage,
    hasUnreadablePersonalRules,
    isEndedAccountRow,
    isModeledAccount,
    latestTwoSnapshots,
    PlanKeyResolutionKind,
    resolvePlanKey,
    type trackedAccountOf,
} from '~/lib/prop-accounts';
import { type AccountsText } from '~/lib/prop-accounts/core';
import {
    type InstrumentSymbol,
    type Plan,
    points,
    type TierProfitContext,
    TradingPhase,
} from '~/lib/prop-calculator';
import {
    type MeasuredRebuyLag,
    PENDING_PAYOUT_COUNTS_NOT_CHECKED,
    pendingPayoutCountsOf,
    type ReconstructedAccount,
    ReconstructedLiveKind,
    type RiskDisplayUnit,
    type RulebookParameters,
    type SizingAdvisorCreateOptions,
} from '~/lib/prop-calculator/advisor';
import { type RouterOutputs } from '~/trpc/react';

import {
    type AdviceValueRequestInput,
    AdviceValueRequestKind,
    adviceValueRequestOf,
    type AdviceValueRequestResult,
    valueSpecOf,
} from './adviceValueModel';
import { type PersonalLimits } from './adviceViewModel';
import {
    buildSizingAdvisor,
    personalAdvisorOptionsOf,
    personalLimitsOf,
    planRulesFingerprintCheckOf,
    type SizingAdvisorBuild,
    SizingAdvisorBuildKind,
} from './personalRuleOptions';
import { type UseAccountAdviceInput } from './useAccountAdvice';

export enum AdviceInputKind {
    Inactive = 'inactive',
    Loading = 'loading',
    NoSnapshot = 'no-snapshot',
    NotModeled = 'not-modeled',
    Ready = 'ready',
}

export type AdviceInput =
    | ReadyAdviceInput
    | { readonly kind: AdviceInputKind.Inactive }
    | { readonly kind: AdviceInputKind.Loading }
    | { readonly kind: AdviceInputKind.NoSnapshot }
    | { readonly kind: AdviceInputKind.NotModeled; readonly reason: string };

export interface ReadyAdviceInput {
    readonly account: ReconstructedAccount;
    readonly balanceOn: string;
    readonly input: UseAccountAdviceInput;
    readonly kind: AdviceInputKind.Ready;
    readonly limits: PersonalLimits;
    readonly payoutPlan: null | PayoutPlannerLinkInput;
    readonly phase: null | TradingPhase;
    readonly plan: Plan;
    readonly riskUnit: RiskDisplayUnit;
    readonly snapshotId: null | string;
    readonly spec: ReturnType<typeof valueSpecOf>;
    readonly stage: AccountStage;
    readonly stepCents: number;
    readonly tierContext: null | TierProfitContext;
    readonly today: string;
}

type AccountRow = ReturnType<
    typeof trackedAccountOf<RouterOutputs['propAccounts']['account']['get']>
>;

type EventRow =
    RouterOutputs['propAccounts']['event']['listForAccount'][number];

type LedgerAccountRow =
    RouterOutputs['propAccounts']['account']['list'][number];

type LedgerEventRow = RouterOutputs['propAccounts']['event']['list'][number];

type PayoutRow = RouterOutputs['propAccounts']['payout']['list'][number];

type SnapshotRow =
    RouterOutputs['propAccounts']['snapshot']['listForAccount'][number];

export function adviceInputOf(
    { t }: AccountDetailText,
    accountsText: AccountsText,
    args: {
        readonly account: AccountRow | undefined;
        readonly events: readonly EventRow[] | undefined;
        readonly firmPayoutCount: FirmPayoutCountOutcome;
        readonly ledgerAccounts: readonly LedgerAccountRow[] | undefined;
        readonly ledgerEvents: readonly LedgerEventRow[] | undefined;
        readonly measuredRebuyLag: MeasuredRebuyLag | null;
        readonly payouts: readonly PayoutRow[] | undefined;
        readonly positionSizing: null | {
            readonly instrument: InstrumentSymbol;
            readonly stopPoints: number;
        };
        readonly rulebook: RulebookParameters | undefined;
        readonly snapshots: readonly SnapshotRow[] | undefined;
        readonly today: string;
    },
): AdviceInput {
    const {
        account,
        events,
        firmPayoutCount,
        ledgerAccounts,
        ledgerEvents,
        measuredRebuyLag,
        payouts,
        positionSizing,
        rulebook,
        snapshots,
        today,
    } = args;
    if (account === undefined || rulebook === undefined) {
        return { kind: AdviceInputKind.Loading };
    }
    if (isEndedAccountRow(account)) {
        return { kind: AdviceInputKind.Inactive };
    }
    if (!isModeledAccount(account)) {
        return {
            kind: AdviceInputKind.NotModeled,
            reason: t('advicePanel.notModeled.ledgerOnly'),
        };
    }
    const resolution = resolvePlanKey(account);
    if (resolution.kind !== PlanKeyResolutionKind.Resolved) {
        return {
            kind: AdviceInputKind.NotModeled,
            reason: t('advicePanel.notModeled.unresolvedPlan'),
        };
    }
    if (hasUnreadablePersonalRules(account)) {
        return {
            kind: AdviceInputKind.NotModeled,
            reason: accountsText.t('storedAccount.unreadablePersonalRules'),
        };
    }
    if (snapshots?.length === 0) return { kind: AdviceInputKind.NoSnapshot };
    if (
        events === undefined ||
        snapshots === undefined ||
        payouts === undefined ||
        ledgerAccounts === undefined ||
        ledgerEvents === undefined ||
        firmPayoutCount.kind === FirmPayoutCountKind.Pending
    ) {
        return { kind: AdviceInputKind.Loading };
    }
    const { plan } = resolution;
    const { latest } = latestTwoSnapshots(snapshots);
    const view = stateCardOf(
        plan,
        account,
        latest,
        events,
        payouts,
        today,
        firmPayoutCount.kind === FirmPayoutCountKind.Ready
            ? firmPayoutCount.count
            : PENDING_PAYOUT_COUNTS_NOT_CHECKED,
        rulebook.live.cushionPercent,
    );
    if (view.kind === StateCardKind.NoSnapshot) {
        return { kind: AdviceInputKind.NoSnapshot };
    }
    if (view.kind !== StateCardKind.Ready) {
        return { kind: AdviceInputKind.NotModeled, reason: view.message };
    }
    const options = personalAdvisorOptionsOf({
        account: view.account,
        measuredRebuyLag,
        paidPayoutsSinceLastLiveAccount:
            firmPayoutCount.kind === FirmPayoutCountKind.Ready
                ? firmPayoutCount.count.paidPayoutsSinceLastLiveAccount
                : null,
        personalRules: account.personalRules,
        plan,
        planRulesFingerprint: planRulesFingerprintCheckOf(account),
        positionSizing,
        rulebook,
        snapshotAsOf: view.input.asOf,
        status: account.status,
        today,
    });
    const build = advisorBuildOf(view.account, options);
    if (build.kind === SizingAdvisorBuildKind.NotModeled) {
        return { kind: AdviceInputKind.NotModeled, reason: build.reason };
    }
    const { advisor } = build;
    const limits: PersonalLimits = {
        ...personalLimitsOf(options),
        viewContext: { placement: positionSizing, plan },
    };
    const valueInput: AdviceValueRequestInput = {
        account: view.account,
        accountPolicy: options.accountPolicy,
        advice: advisor.assemble([]),
        measuredRebuyLag,
        personalCaps: limits.caps,
        personalDll: limits.dailyLossLimit,
        personalPayoutOverride: options.personalPayoutOverride,
        personalRetainedCushion: options.personalRetainedCushion,
        plan,
        positionSizing:
            options.positionSizing == null
                ? null
                : {
                      instrument: options.positionSizing.instrument,
                      stopPoints: points(options.positionSizing.stopPoints),
                  },
        rulebook,
    };
    const valueRequest: AdviceValueRequestResult =
        adviceValueRequestOf(valueInput);
    const paidPayoutsSinceLastLiveAccount =
        firmPayoutCount.kind === FirmPayoutCountKind.Ready
            ? firmPayoutCount.count.paidPayoutsSinceLastLiveAccount
            : null;
    return {
        account: view.account,
        balanceOn: view.asOf,
        input: {
            advisor,
            firmId: plan.id.firm,
            optIns: account.optIns,
            planSerial: account.planSerial,
            values:
                valueRequest.kind === AdviceValueRequestKind.Ready
                    ? valueRequest.request
                    : null,
            valuesUnavailableReason:
                valueRequest.kind === AdviceValueRequestKind.Failed
                    ? valueRequest.reason
                    : null,
        },
        kind: AdviceInputKind.Ready,
        limits,
        payoutPlan:
            view.account.kind === TradingPhase.Funded
                ? {
                      account,
                      paidPayoutsSinceLastLiveAccount,
                      pendingPayoutCounts: pendingPayoutCountsOf(view.account),
                      plan,
                      snapshot: view.input,
                  }
                : null,
        phase:
            view.account.kind === ReconstructedLiveKind.Live
                ? null
                : view.account.kind,
        plan,
        riskUnit: rulebook.display.riskUnit,
        snapshotId: latest?.id ?? null,
        spec: valueSpecOf(valueInput),
        stage: account.stage,
        stepCents: rulebook.eval.roundingStepCents,
        tierContext:
            view.account.kind === ReconstructedLiveKind.Live
                ? null
                : plan.tierProfitContext(view.account.state),
        today,
    };
}

function advisorBuildOf(
    account: ReconstructedAccount,
    options: SizingAdvisorCreateOptions,
): SizingAdvisorBuild {
    try {
        return buildSizingAdvisor(account, options);
    } catch (error) {
        return {
            kind: SizingAdvisorBuildKind.NotModeled,
            reason: errorMessage(error),
        };
    }
}

import { payoutPathStepText } from '~/app/[locale]/(dashboard)/profile/prop-calculator/_components/payoutPlanner/payoutPlannerModel';
import { type ToolPagesText } from '~/app/[locale]/(dashboard)/profile/prop-calculator/_components/ToolPagesText';
import { stepAssumptionsHeading } from '~/app/[locale]/(dashboard)/profile/prop-calculator/_components/value/valueChainStepLabels';
import {
    overviewPlanOptInsOf,
    type OverviewRequest,
    OverviewRequestKind,
    overviewRetireRequestsFor,
    overviewValueChainRequestsFor,
    type ValueChainFigures,
    ValueChainStepOutcomeKind,
} from '~/app/[locale]/(dashboard)/profile/prop-calculator/_workers/overviewWorkerMessages';
import { type AccountDetailText } from '~/app/[locale]/(dashboard)/profile/prop-calculator/accounts/_components/AccountDetailText';
import {
    accountFromStateRequestOf,
    personalAccountRequestOf,
} from '~/app/[locale]/(dashboard)/profile/prop-calculator/accounts/_components/advice/personalRuleOptions';
import {
    type EngineSlot,
    EngineSlotKind,
    engineSlotOf,
    type SlotEngine,
} from '~/app/[locale]/(dashboard)/profile/prop-calculator/accounts/_components/overview/engineSlot';
import { type PersonalRules } from '~/lib/prop-accounts';
import {
    type Dollars,
    type Plan,
    serializePlanId,
    TradingPhase,
} from '~/lib/prop-calculator';
import {
    type AccountPendingPayoutCounts,
    type AccountSnapshotInput,
    type DocumentedPolicySpec,
    labelledAssumptionLines,
    type MeasuredRebuyLag,
    payoutAfterSnapshotReason,
    payoutPath,
    type ReconstructedAccount,
    resolveDocumentedPayoutRequestSize,
    resolveDocumentedRetainedCushion,
    type RulebookParameters,
} from '~/lib/prop-calculator/advisor';
import {
    type RetireComparisonResult,
    RetireComparisonVerdict,
    valueAssumptionText,
    ValueChainStepKind,
    type ValueResult,
} from '~/lib/prop-calculator/advisor/value';
import { type EngineText } from '~/lib/prop-calculator/EngineText';
import { type UncertainValue } from '~/lib/prop-calculator/stats';

export enum ChainPositionViewKind {
    Pending = 'pending',
    Ready = 'ready',
    Unavailable = 'unavailable',
}

export enum FromStateDetailKind {
    Pending = 'pending',
    Ready = 'ready',
    Unavailable = 'unavailable',
}

export enum RetireViewKind {
    Failed = 'failed',
    Pending = 'pending',
    Ready = 'ready',
    Refused = 'refused',
}

export type ChainPositionView =
    | { readonly kind: ChainPositionViewKind.Pending }
    | {
          readonly kind: ChainPositionViewKind.Ready;
          readonly model: ValueChainPositionModel;
      }
    | {
          readonly kind: ChainPositionViewKind.Unavailable;
          readonly reason: string;
      };

export type FromStateDetail =
    | {
          readonly engine: SlotEngine;
          readonly kind: FromStateDetailKind.Ready;
          readonly requests: FromStateDetailRequests;
      }
    | { readonly kind: FromStateDetailKind.Pending }
    | {
          readonly kind: FromStateDetailKind.Unavailable;
          readonly reason: string;
      };

export interface FromStateDetailInput {
    readonly input: AccountSnapshotInput;
    readonly measuredRebuyLag: MeasuredRebuyLag | null;
    readonly pendingPayoutCounts: AccountPendingPayoutCounts;
    readonly personalMaxRiskPerTrade: Dollars | null;
    readonly personalRules: null | PersonalRules | undefined;
    readonly plan: Plan;
    readonly rulebook: RulebookParameters;
}

export interface FromStateDetailRequests {
    readonly account: OverviewRequest;
    readonly chain: OverviewRequest;
    readonly retire: OverviewRequest;
}

export type RetireView =
    | { readonly kind: RetireViewKind.Failed; readonly reason: string }
    | { readonly kind: RetireViewKind.Pending }
    | { readonly kind: RetireViewKind.Ready; readonly model: RetireModel }
    | { readonly kind: RetireViewKind.Refused; readonly reason: string };

export interface ValueChainPositionModel {
    readonly above: readonly string[];
    readonly below: readonly string[];
    readonly eligibleAssumptions: null | {
        readonly heading: string;
        readonly lines: readonly string[];
    };
    readonly unavailable: readonly UnavailableStep[];
}

interface RetireModel {
    readonly comparedWith: string;
    readonly isComparable: boolean;
    readonly keepRate: string;
    readonly liveTransferNotes: readonly string[];
    readonly reason: null | string;
    readonly remainingDays: string;
    readonly switchCost: string;
    readonly switchRate: string;
    readonly verdict: string;
}

interface UnavailableStep {
    readonly reason: string;
    readonly step: string;
}

export function chainPositionViewOf(
    toolText: ToolPagesText,
    engineText: EngineText,
    engine: SlotEngine,
    requests: FromStateDetailRequests,
): ChainPositionView {
    const chain = valueChainSlotOf(engine, requests.chain);
    const account = engineSlotOf(engine, requests.account, (result) =>
        result.kind === OverviewRequestKind.AccountFromState
            ? result.figures
            : null,
    );
    switch (chain.kind) {
        case EngineSlotKind.Failed:
        case EngineSlotKind.Refused: {
            return {
                kind: ChainPositionViewKind.Unavailable,
                reason: chain.reason,
            };
        }
        case EngineSlotKind.Pending: {
            return { kind: ChainPositionViewKind.Pending };
        }
        case EngineSlotKind.Ready: {
            if (account.kind !== EngineSlotKind.Ready) {
                return account.kind === EngineSlotKind.Pending
                    ? { kind: ChainPositionViewKind.Pending }
                    : {
                          kind: ChainPositionViewKind.Unavailable,
                          reason: account.reason,
                      };
            }
            return {
                kind: ChainPositionViewKind.Ready,
                model: valueChainPositionOf(
                    toolText,
                    engineText,
                    account.figures.valueNow,
                    chain.figures,
                ),
            };
        }
    }
}

export function fromStateDetailRequestsOf(
    input: FromStateDetailInput,
): FromStateDetailRequests | null {
    const { measuredRebuyLag, plan, rulebook } = input;
    const planInput = {
        account: input.input,
        firmId: plan.id.firm,
        measuredRebuyLag,
        optIns: overviewPlanOptInsOf(plan),
        pendingPayoutCounts: input.pendingPayoutCounts,
        planSerial: serializePlanId(plan.id),
    };
    const account = accountFromStateRequestOf({
        account: input.input,
        measuredRebuyLag,
        pendingPayoutCounts: input.pendingPayoutCounts,
        personalMaxRiskPerTrade: input.personalMaxRiskPerTrade,
        personalRules: input.personalRules,
        plan,
        rulebook,
    });
    const [retireRequest] = overviewRetireRequestsFor([planInput], rulebook);
    const [chainRequest] = overviewValueChainRequestsFor([planInput], rulebook);
    return account === undefined ||
        chainRequest === undefined ||
        retireRequest === undefined
        ? null
        : {
              account,
              chain: personalAccountRequestOf(
                  chainRequest,
                  input.personalRules,
                  input.personalMaxRiskPerTrade,
              ),
              retire: personalAccountRequestOf(
                  retireRequest,
                  input.personalRules,
                  input.personalMaxRiskPerTrade,
              ),
          };
}

export function payoutPathLinesOf(
    toolText: ToolPagesText,
    engineText: EngineText,
    account: ReconstructedAccount,
    spec: DocumentedPolicySpec,
): null | readonly string[] {
    if (
        account.kind !== TradingPhase.Funded ||
        account.fundedTracker === null
    ) {
        return null;
    }
    if (payoutAfterSnapshotReason(account.pendingPayouts ?? 0) !== null) {
        return [engineText.t('advisor.nextPayout.payoutAfterSnapshot')];
    }
    const { enginePolicy, rulebook } = spec;
    return payoutPath(
        account.state,
        account.plan,
        account.fundedTracker,
        resolveDocumentedRetainedCushion(enginePolicy, rulebook.payout),
        resolveDocumentedPayoutRequestSize(
            account.plan,
            enginePolicy,
            rulebook.payout,
        ),
    ).map((step) => payoutPathStepText(toolText, step));
}

export function retireViewOf(
    text: AccountDetailText,
    engineText: EngineText,
    engine: SlotEngine,
    request: OverviewRequest,
): RetireView {
    const slot = engineSlotOf(engine, request, (result) =>
        result.kind === OverviewRequestKind.RetireComparison
            ? result.figures
            : null,
    );
    switch (slot.kind) {
        case EngineSlotKind.Failed: {
            return { kind: RetireViewKind.Failed, reason: slot.reason };
        }
        case EngineSlotKind.Pending: {
            return { kind: RetireViewKind.Pending };
        }
        case EngineSlotKind.Ready: {
            return {
                kind: RetireViewKind.Ready,
                model: retireModelOf(text, engineText, slot.figures),
            };
        }
        case EngineSlotKind.Refused: {
            return { kind: RetireViewKind.Refused, reason: slot.reason };
        }
    }
}

export function valueChainPositionOf(
    toolText: ToolPagesText,
    engineText: EngineText,
    valueNow: ValueResult,
    chain: ValueChainFigures,
): ValueChainPositionModel {
    const above: string[] = [];
    const below: string[] = [];
    const unavailable: UnavailableStep[] = [];
    let eligibleAssumptions: ValueChainPositionModel['eligibleAssumptions'] =
        null;
    for (const step of chain.steps) {
        const label = engineText.t(`advisor.value.step.${step.kind}`);
        const { outcome } = step;
        if (outcome.kind === ValueChainStepOutcomeKind.Unavailable) {
            unavailable.push({ reason: outcome.reason, step: label });
            continue;
        }
        if (
            step.kind === ValueChainStepKind.FirstPayoutEligible &&
            step.assumptions.length > 0
        ) {
            eligibleAssumptions = {
                heading: stepAssumptionsHeading(
                    toolText,
                    engineText,
                    step.kind,
                ),
                lines: step.assumptions.map((assumption) =>
                    valueAssumptionText(engineText, assumption),
                ),
            };
        }
        if (valueNow.creditFree.value > outcome.value.creditFree.value) {
            above.push(label);
        } else {
            below.push(label);
        }
    }
    return { above, below, eligibleAssumptions, unavailable };
}

function isNotComparable(figures: RetireComparisonResult): boolean {
    return (
        (figures.isSlotRateHazardFree === true ||
            figures.isSlotRateTriggerFree === true) &&
        figures.verdict === RetireComparisonVerdict.SwitchBeatsKeep
    );
}

function perDayText(
    { format, t }: AccountDetailText,
    rate: UncertainValue,
): string {
    const amount = format.currency(rate.value, 2);
    return rate.standardError === null
        ? t('fromState.retire.perDay', { amount })
        : t('fromState.retire.perDayWithError', {
              amount,
              standardError: format.currency(rate.standardError, 2),
          });
}

function retireLiveTransferLinesOf(
    { t }: AccountDetailText,
    engineText: EngineText,
    figures: RetireComparisonResult,
): readonly string[] {
    return [
        ...labelledAssumptionLines(
            engineText,
            t('fromState.retire.keeping'),
            figures.liveTransfer,
        ),
        ...(figures.isSlotRateHazardFree === true
            ? [t('fromState.retire.slotRateHazardFree')]
            : []),
        ...labelledAssumptionLines(
            engineText,
            t('fromState.retire.fresh'),
            figures.replacementLiveTransfer,
        ),
        ...labelledAssumptionLines(
            engineText,
            t('fromState.retire.keeping'),
            figures.cumulativePayoutTrigger,
        ),
        ...(figures.isSlotRateTriggerFree === true
            ? [t('fromState.retire.slotRateTriggerFree')]
            : []),
        ...labelledAssumptionLines(
            engineText,
            t('fromState.retire.fresh'),
            figures.replacementCumulativePayoutTrigger,
        ),
    ];
}

function retireModelOf(
    text: AccountDetailText,
    engineText: EngineText,
    figures: RetireComparisonResult,
): RetireModel {
    const { format, t } = text;
    const isComparable = !isNotComparable(figures);
    return {
        comparedWith: t('fromState.retire.comparedWith', {
            basis: t(`fromState.retire.basis.${figures.basis}`),
        }),
        isComparable,
        keepRate: perDayText(text, figures.keepRate),
        liveTransferNotes: retireLiveTransferLinesOf(text, engineText, figures),
        reason:
            figures.reason === null
                ? null
                : t(`fromState.retire.reason.${figures.reason}`),
        remainingDays: t('fromState.retire.days', {
            days: format.count(figures.remainingDays),
        }),
        switchCost: format.currency(figures.switchCost),
        switchRate: perDayText(text, figures.switchRate),
        verdict: isComparable
            ? t(`fromState.retire.verdict.${figures.verdict}`)
            : retireNotComparableVerdictOf(text, figures),
    };
}

function retireNotComparableVerdictOf(
    { t }: AccountDetailText,
    figures: RetireComparisonResult,
): string {
    if (figures.isSlotRateHazardFree !== true) {
        return t('fromState.retire.notComparable.trigger');
    }
    return t(
        figures.isSlotRateTriggerFree === true
            ? 'fromState.retire.notComparable.hazardAndTrigger'
            : 'fromState.retire.notComparable.hazard',
    );
}

function valueChainSlotOf(
    engine: SlotEngine,
    request: OverviewRequest,
): EngineSlot<ValueChainFigures> {
    return engineSlotOf(engine, request, (result) =>
        result.kind === OverviewRequestKind.ValueChain ? result.figures : null,
    );
}

import { errorText, errorTextList } from '~/lib/i18n/ErrorText';
import {
    dollars,
    type Dollars,
    DrawdownKind,
    type DrawdownStrategy,
    fundedResetsBeforeFirstPayout,
    isAtOrBelowWithinCentTolerance,
    type LivePlan,
    ONE_CENT,
    PayoutFloorEffect,
    type Plan,
    TradingPhase,
} from '~/lib/prop-calculator/core';
import {
    LiveApplicabilityKind,
    type LivePlanApplicability,
    livePlanApplicability,
} from '~/lib/prop-calculator/firms';

import { type AccountSnapshotInput } from './AccountSnapshotInput';
import {
    DashboardBalanceConvention,
    nominalBalanceOf,
} from './DashboardBalanceConvention';
import { SizingStage } from './SizingStage';
import { SnapshotInputField } from './SnapshotInputField';

export enum SnapshotIssueSeverity {
    Impossible = 'impossible',
    Unlikely = 'unlikely',
}

export enum SnapshotPlausibilityIssueKind {
    BalanceFarAboveAccountSize = 'balance-far-above-account-size',
    BalanceLooksNominal = 'balance-looks-nominal',
    BalanceLooksZeroBased = 'balance-looks-zero-based',
    CushionAboveDrawdown = 'cushion-above-drawdown',
    FloorAtOrAboveBalance = 'floor-at-or-above-balance',
    FloorBelowStartingFloor = 'floor-below-starting-floor',
    FundedResetsAboveAllowed = 'funded-resets-above-allowed',
    HighestEodBelowBalance = 'highest-eod-below-balance',
    HighestIntradayBelowClose = 'highest-intraday-below-close',
    LiveStartOutsideDocumented = 'live-start-outside-documented',
}

export type SnapshotDraftFields = Partial<
    Omit<AccountSnapshotInput, 'asOf' | 'dashboardConvention' | 'stage'>
>;

export interface SnapshotPlausibilityIssue {
    readonly field: SnapshotInputField;
    readonly kind: SnapshotPlausibilityIssueKind;
    readonly message: string;
    readonly severity: SnapshotIssueSeverity;
}

type BalanceField =
    | SnapshotInputField.Balance
    | SnapshotInputField.BalanceAtLastPayout
    | SnapshotInputField.HighestEodBalance
    | SnapshotInputField.HighestIntradayBalance;

interface DraftContext {
    readonly accountSize: Dollars;
    readonly convention: DashboardBalanceConvention;
    readonly fields: SnapshotDraftFields;
    readonly plan: Plan;
    readonly stage: SizingStage;
}

type FloorField =
    SnapshotInputField.DashboardFloor | SnapshotInputField.FloorAtLastPayout;

interface FloorPair {
    readonly balance: Dollars | undefined;
    readonly balanceField: BalanceField;
    readonly floor: Dollars | undefined;
    readonly floorField: FloorField;
}

interface TrailingCheck {
    readonly drawdown: DrawdownStrategy;
    readonly payoutFloorEffect: PayoutFloorEffect;
    readonly peakProfitOf: (peak: Dollars) => null | number;
}

const BALANCE_FIELDS: readonly BalanceField[] = [
    SnapshotInputField.Balance,
    SnapshotInputField.BalanceAtLastPayout,
    SnapshotInputField.HighestEodBalance,
    SnapshotInputField.HighestIntradayBalance,
];

export class ImplausibleSnapshotError extends Error {
    constructor(readonly issues: readonly SnapshotPlausibilityIssue[]) {
        const texts = issues.map(fieldIssueText);
        super(
            errorText('propEngine.snapshot.implausible', {
                issues: errorTextList(texts, ' '),
            }),
        );
        this.name = 'ImplausibleSnapshotError';
    }
}

export function assertPlausibleSnapshot(
    plan: Plan,
    input: AccountSnapshotInput,
    acknowledgedUnlikely: readonly SnapshotPlausibilityIssueKind[] = [],
): readonly SnapshotPlausibilityIssue[] {
    const issues = snapshotInputIssues(plan, input);
    const blocking = issues.filter(
        (issue) => !isAcknowledged(issue, acknowledgedUnlikely),
    );
    if (blocking.length > 0) throw new ImplausibleSnapshotError(blocking);
    return issues;
}

export function snapshotDraftIssues(
    plan: Plan,
    stage: SizingStage,
    dashboardConvention: DashboardBalanceConvention,
    accountSize: Dollars,
    fields: SnapshotDraftFields,
): readonly SnapshotPlausibilityIssue[] {
    const context: DraftContext = {
        accountSize,
        convention: dashboardConvention,
        fields,
        plan,
        stage,
    };
    return [
        ...balanceRangeIssues(context),
        ...floorIssues(context),
        ...peakIssues(fields),
        ...cushionIssues(context),
        ...fundedResetIssues(plan, fields),
        ...liveStartIssues(context),
    ];
}

export function snapshotInputIssues(
    plan: Plan,
    input: AccountSnapshotInput,
): readonly SnapshotPlausibilityIssue[] {
    return snapshotDraftIssues(
        plan,
        input.stage,
        input.dashboardConvention,
        plan.accountSize,
        input,
    );
}

function balanceCeilingProfit(
    context: DraftContext,
    phase: TradingPhase,
): number {
    switch (phase) {
        case TradingPhase.Eval: {
            return (
                context.plan.profitTarget +
                context.plan.drawdownFor(TradingPhase.Eval).amount
            );
        }
        case TradingPhase.Funded: {
            return context.accountSize;
        }
    }
}

function balanceFarAboveText(
    context: DraftContext,
    phase: TradingPhase,
    field: BalanceField,
    amount: Dollars,
): string {
    const { accountSize, convention } = context;
    const nominal = nominalBalanceOf(amount, convention, accountSize);
    const values = {
        above: nominal - accountSize,
        accountSize,
        amount,
        ceiling: balanceCeilingProfit(context, phase),
        field,
        phase,
    };
    switch (convention) {
        case DashboardBalanceConvention.Nominal: {
            return errorText('propEngine.snapshot.balanceFarAbove', values);
        }
        case DashboardBalanceConvention.ZeroBased: {
            return errorText('propEngine.snapshot.balanceFarAboveZeroBased', {
                ...values,
                nominal,
            });
        }
    }
}

function balanceRangeIssue(
    context: DraftContext,
    phase: TradingPhase,
    field: BalanceField,
    amount: Dollars,
): null | SnapshotPlausibilityIssue {
    return (
        conventionIssue(context, phase, field, amount) ??
        ceilingIssue(context, phase, field, amount)
    );
}

function balanceRangeIssues(
    context: DraftContext,
): readonly SnapshotPlausibilityIssue[] {
    const phase = stagePhase(context.stage);
    if (phase === null) return [];
    return BALANCE_FIELDS.flatMap((field) => {
        const amount = context.fields[field];
        if (amount === undefined) return [];
        const issue = balanceRangeIssue(context, phase, field, amount);
        return issue === null ? [] : [issue];
    });
}

function canHaveLockedOnPayout(
    effect: PayoutFloorEffect,
    payoutsTaken: number | undefined,
): boolean {
    return (
        effect !== PayoutFloorEffect.None &&
        (payoutsTaken === undefined || payoutsTaken > 0)
    );
}

function ceilingIssue(
    context: DraftContext,
    phase: TradingPhase,
    field: BalanceField,
    amount: Dollars,
): null | SnapshotPlausibilityIssue {
    const { accountSize, convention } = context;
    const nominal = nominalBalanceOf(amount, convention, accountSize);
    const ceilingProfit = balanceCeilingProfit(context, phase);
    if (
        isAtOrBelowWithinCentTolerance(
            nominal,
            accountSize + ceilingProfit + ONE_CENT,
        )
    )
        return null;
    return {
        field,
        kind: SnapshotPlausibilityIssueKind.BalanceFarAboveAccountSize,
        message: balanceFarAboveText(context, phase, field, amount),
        severity: SnapshotIssueSeverity.Unlikely,
    };
}

function conventionIssue(
    context: DraftContext,
    phase: TradingPhase,
    field: BalanceField,
    amount: Dollars,
): null | SnapshotPlausibilityIssue {
    const { accountSize, convention, plan } = context;
    const startingFloor = plan.drawdownFor(phase).initialThreshold(accountSize);
    const isAtOrBelowStartingFloor = isAtOrBelowWithinCentTolerance(
        amount,
        startingFloor,
    );
    switch (convention) {
        case DashboardBalanceConvention.Nominal: {
            return isAtOrBelowStartingFloor
                ? {
                      field,
                      kind: SnapshotPlausibilityIssueKind.BalanceLooksZeroBased,
                      message: errorText(
                          'propEngine.snapshot.balanceLooksZeroBased',
                          { accountSize, amount, field, startingFloor },
                      ),
                      severity: SnapshotIssueSeverity.Unlikely,
                  }
                : null;
        }
        case DashboardBalanceConvention.ZeroBased: {
            return isAtOrBelowStartingFloor
                ? null
                : {
                      field,
                      kind: SnapshotPlausibilityIssueKind.BalanceLooksNominal,
                      message: errorText(
                          'propEngine.snapshot.balanceLooksNominal',
                          {
                              accountSize,
                              amount,
                              field,
                              nominal: nominalBalanceOf(
                                  amount,
                                  convention,
                                  accountSize,
                              ),
                          },
                      ),
                      severity: SnapshotIssueSeverity.Unlikely,
                  };
        }
    }
}

function cushionIssues(
    context: DraftContext,
): readonly SnapshotPlausibilityIssue[] {
    const { balance, dashboardFloor } = context.fields;
    if (balance === undefined || dashboardFloor === undefined) return [];
    const check = trailingCheck(context);
    if (check === null || !isCertainlyBeforeLock(context, check)) return [];
    const { drawdown } = check;
    const cushion = balance - dashboardFloor;
    if (isAtOrBelowWithinCentTolerance(cushion, drawdown.amount + ONE_CENT))
        return [];
    const values = {
        balance,
        cushion,
        drawdown: drawdown.amount,
        floor: dashboardFloor,
    };
    return [
        {
            field: SnapshotInputField.DashboardFloor,
            kind: SnapshotPlausibilityIssueKind.CushionAboveDrawdown,
            message: errorText(
                drawdown.kind === DrawdownKind.EodTrailing
                    ? 'propEngine.snapshot.cushionAboveDrawdownAtClose'
                    : 'propEngine.snapshot.cushionAboveDrawdown',
                values,
            ),
            severity: SnapshotIssueSeverity.Impossible,
        },
    ];
}

function fieldIssueText({ field, message }: SnapshotPlausibilityIssue): string {
    return errorText('propEngine.snapshot.issue', {
        field,
        issue: errorTextList([message]),
    });
}

function floorAboveBalanceIssue(
    pair: FloorPair,
): null | SnapshotPlausibilityIssue {
    const { balance, balanceField, floor, floorField } = pair;
    if (
        balance === undefined ||
        floor === undefined ||
        !isAtOrBelowWithinCentTolerance(balance, floor)
    )
        return null;
    return {
        field: floorField,
        kind: SnapshotPlausibilityIssueKind.FloorAtOrAboveBalance,
        message: errorText('propEngine.snapshot.floorAtOrAboveBalance', {
            balance,
            balanceField,
            field: floorField,
            floor,
        }),
        severity: SnapshotIssueSeverity.Impossible,
    };
}

function floorBelowStartIssue(
    context: DraftContext,
    phase: TradingPhase,
    floorField: FloorField,
    floor: Dollars | undefined,
): null | SnapshotPlausibilityIssue {
    if (floor === undefined) return null;
    const { accountSize, convention, plan } = context;
    const startingFloor = plan.drawdownFor(phase).initialThreshold(accountSize);
    const nominalFloor = nominalBalanceOf(floor, convention, accountSize);
    if (isAtOrBelowWithinCentTolerance(startingFloor, nominalFloor + ONE_CENT))
        return null;
    return {
        field: floorField,
        kind: SnapshotPlausibilityIssueKind.FloorBelowStartingFloor,
        message: floorBelowStartText(context, floorField, floor, startingFloor),
        severity: SnapshotIssueSeverity.Impossible,
    };
}

function floorBelowStartText(
    { accountSize, convention }: DraftContext,
    field: FloorField,
    amount: Dollars,
    startingFloor: number,
): string {
    const values = { accountSize, amount, field, startingFloor };
    switch (convention) {
        case DashboardBalanceConvention.Nominal: {
            return errorText('propEngine.snapshot.floorBelowStart', values);
        }
        case DashboardBalanceConvention.ZeroBased: {
            return errorText('propEngine.snapshot.floorBelowStartZeroBased', {
                ...values,
                nominal: nominalBalanceOf(amount, convention, accountSize),
            });
        }
    }
}

function floorIssues(
    context: DraftContext,
): readonly SnapshotPlausibilityIssue[] {
    const { fields } = context;
    const phase = stagePhase(context.stage);
    const pairs: readonly FloorPair[] = [
        {
            balance: fields.balance,
            balanceField: SnapshotInputField.Balance,
            floor: fields.dashboardFloor,
            floorField: SnapshotInputField.DashboardFloor,
        },
        {
            balance: fields.balanceAtLastPayout,
            balanceField: SnapshotInputField.BalanceAtLastPayout,
            floor: fields.floorAtLastPayout,
            floorField: SnapshotInputField.FloorAtLastPayout,
        },
    ];
    return pairs.flatMap((pair) => {
        const issue =
            (phase === null
                ? null
                : floorBelowStartIssue(
                      context,
                      phase,
                      pair.floorField,
                      pair.floor,
                  )) ?? floorAboveBalanceIssue(pair);
        return issue === null ? [] : [issue];
    });
}

function fundedResetIssues(
    plan: Plan,
    fields: SnapshotDraftFields,
): readonly SnapshotPlausibilityIssue[] {
    const used = fields.fundedResetsUsed;
    if (used === undefined) return [];
    const allowed = fundedResetsBeforeFirstPayout(plan);
    if (used <= allowed) return [];
    return [
        {
            field: SnapshotInputField.FundedResetsUsed,
            kind: SnapshotPlausibilityIssueKind.FundedResetsAboveAllowed,
            message: fundedResetMessage(plan, used, allowed),
            severity: SnapshotIssueSeverity.Impossible,
        },
    ];
}

function fundedResetMessage(plan: Plan, used: number, allowed: number): string {
    if (plan.fundedReset === null) {
        return errorText('propEngine.snapshot.fundedResetNotOffered', {
            plan: plan.label,
            used,
        });
    }
    return plan.takesFundedReset
        ? errorText('propEngine.snapshot.fundedResetsAboveAllowed', {
              allowed,
              plan: plan.label,
              used: String(used),
          })
        : errorText('propEngine.snapshot.fundedResetNotTaken', {
              option: plan.fundedReset.label,
              used,
          });
}

function isAcknowledged(
    issue: SnapshotPlausibilityIssue,
    acknowledgedUnlikely: readonly SnapshotPlausibilityIssueKind[],
): boolean {
    switch (issue.severity) {
        case SnapshotIssueSeverity.Impossible: {
            return false;
        }
        case SnapshotIssueSeverity.Unlikely: {
            return acknowledgedUnlikely.includes(issue.kind);
        }
    }
}

function isCertainlyBeforeLock(
    context: DraftContext,
    check: TrailingCheck,
): boolean {
    const { fields } = context;
    const { drawdown, payoutFloorEffect } = check;
    const canHaveLocked = canHaveLockedOnPayout(
        payoutFloorEffect,
        fields.payoutsTaken,
    );
    switch (drawdown.kind) {
        case DrawdownKind.EodTrailing: {
            return (
                !canHaveLocked &&
                isPeakBelowLockTrigger(check, fields.highestEodBalance)
            );
        }
        case DrawdownKind.IntradayTrailing: {
            return (
                !canHaveLocked &&
                isPeakBelowLockTrigger(check, fields.highestIntradayBalance)
            );
        }
        case DrawdownKind.Static: {
            return false;
        }
    }
}

function isPeakBelowLockTrigger(
    check: TrailingCheck,
    peak: Dollars | undefined,
): boolean {
    const trigger = check.drawdown.lock?.atProfit ?? null;
    if (trigger === null) return true;
    if (peak === undefined) return false;
    const peakProfit = check.peakProfitOf(peak);
    return peakProfit !== null && peakProfit < trigger;
}

function liveStartIssues(
    context: DraftContext,
): readonly SnapshotPlausibilityIssue[] {
    const { accountSize, fields, plan, stage } = context;
    const liveStart = fields.liveStartBalance;
    if (liveStart === undefined || stage !== SizingStage.Live) return [];
    const applicability = livePlanApplicability(plan.id);
    if (applicability.kind !== LiveApplicabilityKind.Builder) return [];
    const range = applicability.documentedStart?.(accountSize) ?? null;
    if (range === null) return [];
    if (
        isAtOrBelowWithinCentTolerance(range.lowest, liveStart + ONE_CENT) &&
        isAtOrBelowWithinCentTolerance(liveStart, range.highest + ONE_CENT)
    )
        return [];
    return [
        {
            field: SnapshotInputField.LiveStartBalance,
            kind: SnapshotPlausibilityIssueKind.LiveStartOutsideDocumented,
            message:
                range.lowest === range.highest
                    ? errorText('propEngine.snapshot.liveStart', {
                          entered: liveStart,
                          plan: plan.label,
                          start: range.lowest,
                      })
                    : errorText('propEngine.snapshot.liveStartRange', {
                          entered: liveStart,
                          highest: range.highest,
                          lowest: range.lowest,
                          plan: plan.label,
                      }),
            severity: SnapshotIssueSeverity.Impossible,
        },
    ];
}

function modeledLivePlan(
    applicability: LivePlanApplicability,
): LivePlan | null {
    switch (applicability.kind) {
        case LiveApplicabilityKind.Builder: {
            return applicability.builder(applicability.defaultCushionPercent);
        }
        case LiveApplicabilityKind.NotModeled: {
            return null;
        }
        case LiveApplicabilityKind.TransitionBuilder: {
            return applicability.transitionBuilder(
                applicability.defaultCushionPercent,
                dollars(0),
            );
        }
    }
}

function peakIssues(
    fields: SnapshotDraftFields,
): readonly SnapshotPlausibilityIssue[] {
    const { balance, highestEodBalance, highestIntradayBalance } = fields;
    const issues: SnapshotPlausibilityIssue[] = [];
    if (
        balance !== undefined &&
        highestEodBalance !== undefined &&
        !isAtOrBelowWithinCentTolerance(balance, highestEodBalance + ONE_CENT)
    ) {
        issues.push({
            field: SnapshotInputField.HighestEodBalance,
            kind: SnapshotPlausibilityIssueKind.HighestEodBelowBalance,
            message: errorText('propEngine.snapshot.highestEodBelowBalance', {
                balance,
                highest: highestEodBalance,
            }),
            severity: SnapshotIssueSeverity.Impossible,
        });
    }
    const highestClose = Math.max(
        balance ?? -Infinity,
        highestEodBalance ?? -Infinity,
    );
    if (
        highestIntradayBalance !== undefined &&
        Number.isFinite(highestClose) &&
        !isAtOrBelowWithinCentTolerance(
            highestClose,
            highestIntradayBalance + ONE_CENT,
        )
    ) {
        issues.push({
            field: SnapshotInputField.HighestIntradayBalance,
            kind: SnapshotPlausibilityIssueKind.HighestIntradayBelowClose,
            message: errorText(
                'propEngine.snapshot.highestIntradayBelowClose',
                { close: highestClose, highest: highestIntradayBalance },
            ),
            severity: SnapshotIssueSeverity.Impossible,
        });
    }
    return issues;
}

function stagePhase(stage: SizingStage): null | TradingPhase {
    switch (stage) {
        case SizingStage.Eval: {
            return TradingPhase.Eval;
        }
        case SizingStage.Funded: {
            return TradingPhase.Funded;
        }
        case SizingStage.Live: {
            return null;
        }
    }
}

function trailingCheck(context: DraftContext): null | TrailingCheck {
    const { accountSize, convention, fields, plan } = context;
    const phase = stagePhase(context.stage);
    if (phase !== null) {
        return {
            drawdown: plan.drawdownFor(phase),
            payoutFloorEffect:
                phase === TradingPhase.Funded
                    ? plan.payoutFloorEffect
                    : PayoutFloorEffect.None,
            peakProfitOf: (peak) =>
                nominalBalanceOf(peak, convention, accountSize) - accountSize,
        };
    }
    const livePlan = modeledLivePlan(livePlanApplicability(plan.id));
    const drawdown = livePlan?.liveDrawdown ?? null;
    if (livePlan === null || drawdown === null) return null;
    const liveStart = fields.liveStartBalance;
    return {
        drawdown,
        payoutFloorEffect: livePlan.payoutFloorEffect,
        peakProfitOf: (peak) =>
            liveStart === undefined ? null : peak - liveStart,
    };
}

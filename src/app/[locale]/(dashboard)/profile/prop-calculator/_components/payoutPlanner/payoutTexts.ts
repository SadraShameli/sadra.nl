import type { ToolPagesText } from '~/app/[locale]/(dashboard)/profile/prop-calculator/_components/ToolPagesText';
import { PayoutGate } from '~/lib/prop-calculator';
import {
    liveTriggerCountText,
    type PayoutBlockReason,
    PayoutBlockReasonKind,
    type PayoutPathStep,
    PayoutPathStepUnit,
    type PayoutWait,
    PayoutWaitBasis,
} from '~/lib/prop-calculator/advisor';
import type { EngineText } from '~/lib/prop-calculator/EngineText';

const TERMINAL_GATES: ReadonlySet<PayoutGate> = new Set([
    PayoutGate.AccountConcluded,
    PayoutGate.LadderExhausted,
    PayoutGate.LifetimeDollarCapReached,
]);

const AMOUNT_GATES: ReadonlySet<PayoutGate> = new Set([
    PayoutGate.BelowFullRequest,
    PayoutGate.BelowMinRequest,
    PayoutGate.NothingWithdrawable,
]);

export function isTerminalPayoutGate(gate: PayoutGate): boolean {
    return TERMINAL_GATES.has(gate);
}

export function joinedPayoutPath(
    path: readonly PayoutPathStep[],
): readonly PayoutPathStep[] {
    const isOpen = (gate: PayoutGate) =>
        path.some((step) => step.gate === gate && !step.satisfied);
    const leading = [
        PayoutGate.BelowMinPayoutProfit,
        PayoutGate.NothingWithdrawable,
        PayoutGate.BelowMinRequest,
    ].find(isOpen);
    if (leading === undefined) return path;
    const isJoined = (step: PayoutPathStep) =>
        !step.satisfied &&
        step.gate !== leading &&
        AMOUNT_GATES.has(step.gate) &&
        (leading !== PayoutGate.BelowMinRequest ||
            step.gate === PayoutGate.BelowFullRequest);
    const [largest] = path
        .filter(
            (step) =>
                step.unit === PayoutPathStepUnit.Dollars &&
                (step.gate === leading || isJoined(step)),
        )
        .toSorted(
            (a, b) => (b.remaining ?? Infinity) - (a.remaining ?? Infinity),
        );
    return path
        .filter((step) => !isJoined(step))
        .map((step) => {
            if (step.gate === leading) {
                return { ...(largest ?? step), gate: leading };
            }
            return step.gate === PayoutGate.EarlyWithdrawalBelowMinimum
                ? { ...step, remaining: null }
                : step;
        });
}

export function payoutBlockReasonText(
    { t }: ToolPagesText,
    engineText: EngineText,
    reason: PayoutBlockReason,
): string {
    switch (reason.kind) {
        case PayoutBlockReasonKind.Gate: {
            return t(`payoutGate.blocked.${reason.gate}`);
        }
        case PayoutBlockReasonKind.PayoutPending: {
            return engineText.t('advisor.nextPayout.payoutAfterSnapshot');
        }
        case PayoutBlockReasonKind.WouldTriggerLive: {
            return t('payoutGate.wouldTriggerLive', {
                trigger: liveTriggerCountText(engineText, reason.trigger),
            });
        }
    }
}

export function payoutPathStepText(
    { format, t }: ToolPagesText,
    step: PayoutPathStep,
): string {
    if (step.satisfied) {
        return t(`payoutGate.cleared.${step.gate}`);
    }
    const gate = t(`payoutGate.blocked.${step.gate}`);
    if (step.remaining === null) return gate;
    switch (step.unit) {
        case PayoutPathStepUnit.Count: {
            return t('payoutGate.step.count', {
                count: step.remaining,
                countText: format.exact(step.remaining),
                gate,
            });
        }
        case PayoutPathStepUnit.Days: {
            return t('payoutGate.step.days', {
                count: step.remaining,
                countText: format.exact(step.remaining),
                gate,
            });
        }
        case PayoutPathStepUnit.Dollars: {
            if (step.remaining < 1) return gate;
            const amount = format.currency(Math.ceil(step.remaining));
            return step.largestDayProfit === undefined
                ? t('payoutGate.step.dollars', { amount, gate })
                : t('payoutGate.step.dollarsSpread', {
                      amount,
                      gate,
                      largest: format.currency(
                          Math.floor(step.largestDayProfit),
                      ),
                  });
        }
        case PayoutPathStepUnit.None: {
            return gate;
        }
    }
}

export function payoutWaitText(
    { format, t }: ToolPagesText,
    wait: null | PayoutWait,
    reason: PayoutBlockReason,
): string {
    const resolved =
        reason.kind === PayoutBlockReasonKind.WouldTriggerLive
            ? null
            : (wait ?? unmeasuredWaitFor(reason));
    if (resolved === null) return t('payoutGate.wait.never');
    switch (resolved.basis) {
        case PayoutWaitBasis.CalendarDays: {
            return t('payoutGate.wait.calendarDays', {
                count: resolved.daysStillNeeded,
                countText: format.exact(resolved.daysStillNeeded),
            });
        }
        case PayoutWaitBasis.NoClosedForm: {
            return t('payoutGate.wait.noClosedForm');
        }
        case PayoutWaitBasis.Profit: {
            const { largestDayProfit, profitStillNeeded } = resolved;
            if (profitStillNeeded < 1) return t('payoutGate.wait.someProfit');
            const amount = format.currency(Math.ceil(profitStillNeeded));
            return largestDayProfit === undefined
                ? t('payoutGate.wait.profit', { amount })
                : t('payoutGate.wait.profitSpread', {
                      amount,
                      largest: format.currency(Math.floor(largestDayProfit)),
                  });
        }
        case PayoutWaitBasis.QualifyingDays: {
            return t('payoutGate.wait.qualifyingDays', {
                count: resolved.daysStillNeeded,
                countText: format.exact(resolved.daysStillNeeded),
            });
        }
    }
}

function unmeasuredWaitFor(reason: PayoutBlockReason): null | PayoutWait {
    switch (reason.kind) {
        case PayoutBlockReasonKind.Gate: {
            return isTerminalPayoutGate(reason.gate)
                ? null
                : { basis: PayoutWaitBasis.NoClosedForm };
        }
        case PayoutBlockReasonKind.PayoutPending: {
            return { basis: PayoutWaitBasis.NoClosedForm };
        }
        case PayoutBlockReasonKind.WouldTriggerLive: {
            return null;
        }
    }
}

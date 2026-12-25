import {
    type OverviewOutcome,
    OverviewOutcomeKind,
    OverviewRequestKind,
    type OverviewResult,
    type ValueChainStepOutcome,
    ValueChainStepOutcomeKind,
} from '~/app/[locale]/(dashboard)/profile/prop-calculator/_workers/overviewWorkerMessages';
import { type TranslateErrorText } from '~/lib/i18n/ErrorText';

export function writtenOutcome(
    writeError: TranslateErrorText,
    outcome: OverviewOutcome,
): OverviewOutcome {
    switch (outcome.kind) {
        case OverviewOutcomeKind.Failed: {
            return { ...outcome, reason: writeError(outcome.reason) };
        }
        case OverviewOutcomeKind.Succeeded: {
            return {
                ...outcome,
                result: writtenResult(writeError, outcome.result),
            };
        }
    }
}

function writtenResult(
    writeError: TranslateErrorText,
    result: OverviewResult,
): OverviewResult {
    switch (result.kind) {
        case OverviewRequestKind.AccountFromState: {
            const { figures } = result;
            const { milestone } = figures;
            return {
                ...result,
                figures: {
                    ...figures,
                    milestone: {
                        ...milestone,
                        value: writtenStep(writeError, milestone.value),
                    },
                },
            };
        }
        case OverviewRequestKind.DocumentedRun:
        case OverviewRequestKind.PayoutSizeOptimum:
        case OverviewRequestKind.PlanValues:
        case OverviewRequestKind.PortfolioProjection:
        case OverviewRequestKind.RetireComparison: {
            return result;
        }
        case OverviewRequestKind.ValueChain: {
            const { figures } = result;
            return {
                ...result,
                figures: {
                    ...figures,
                    steps: figures.steps.map((step) => ({
                        ...step,
                        outcome: writtenStep(writeError, step.outcome),
                    })),
                },
            };
        }
    }
}

function writtenStep(
    writeError: TranslateErrorText,
    outcome: ValueChainStepOutcome,
): ValueChainStepOutcome {
    switch (outcome.kind) {
        case ValueChainStepOutcomeKind.Unavailable: {
            return { ...outcome, reason: writeError(outcome.reason) };
        }
        case ValueChainStepOutcomeKind.Value: {
            return outcome;
        }
    }
}

import {
    joinedPayoutPath,
    payoutPathStepText,
} from '~/app/[locale]/(dashboard)/profile/prop-calculator/_components/payoutPlanner/payoutPlannerModel';
import { type ToolPagesText } from '~/app/[locale]/(dashboard)/profile/prop-calculator/_components/ToolPagesText';
import { sentenceOf } from '~/app/[locale]/(dashboard)/profile/prop-calculator/accounts/_components/sentenceText';
import { TradingPhase } from '~/lib/prop-calculator';
import {
    type DocumentedPolicySpec,
    payoutAfterSnapshotReason,
    payoutPath,
    type ReconstructedAccount,
    resolveDocumentedPayoutRequestSize,
    resolveDocumentedRetainedCushion,
} from '~/lib/prop-calculator/advisor';

export interface PayoutPathItem {
    readonly isMet: boolean;
    readonly text: string;
}

export function payoutPathItemsOf(
    toolText: ToolPagesText,
    account: ReconstructedAccount,
    spec: Pick<DocumentedPolicySpec, 'enginePolicy' | 'rulebook'>,
): readonly PayoutPathItem[] {
    if (
        account.kind !== TradingPhase.Funded ||
        account.fundedTracker === null ||
        payoutAfterSnapshotReason(account.pendingPayouts ?? 0) !== null
    ) {
        return [];
    }
    const { enginePolicy, rulebook } = spec;
    return joinedPayoutPath(
        payoutPath(
            account.state,
            account.plan,
            account.fundedTracker,
            resolveDocumentedRetainedCushion(enginePolicy, rulebook.payout),
            resolveDocumentedPayoutRequestSize(
                account.plan,
                enginePolicy,
                rulebook.payout,
            ),
        ),
    )
        .map((step) => ({
            isMet: step.satisfied,
            text: sentenceOf(
                step.satisfied
                    ? toolText.t(`payoutGate.cleared.${step.gate}`)
                    : payoutPathStepText(toolText, step),
            ),
        }))
        .toSorted((a, b) => Number(a.isMet) - Number(b.isMet));
}

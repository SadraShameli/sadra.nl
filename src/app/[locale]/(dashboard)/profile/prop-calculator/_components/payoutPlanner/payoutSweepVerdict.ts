import { type RulebookOwner } from '~/app/[locale]/(dashboard)/profile/prop-calculator/_components/bankroll/rulebookSource';
import { type ToolPagesText } from '~/app/[locale]/(dashboard)/profile/prop-calculator/_components/ToolPagesText';
import {
    type PayoutSizeSweepOptimum,
    type PayoutSizeSweepRow,
} from '~/lib/prop-calculator/advisor';
import { shareOfTrialsText } from '~/lib/prop-calculator/simulator';

const ERRORS_THAT_COUNT = 2;
const SHARE_WORTH_NAMING = 0.05;

export function sweepLossText(
    { format, t }: ToolPagesText,
    rows: readonly PayoutSizeSweepRow[],
    sizes: readonly number[],
): null | string {
    const safest = rows.toSorted(
        (left, right) => lossShareOf(left) - lossShareOf(right),
    )[0];
    const riskiest = rows
        .filter(({ requestSize }) => sizes.includes(requestSize))
        .toSorted((left, right) => lossShareOf(right) - lossShareOf(left))[0];
    if (
        safest === undefined ||
        riskiest === undefined ||
        !isLostMoreOften(riskiest, safest) ||
        lossShareOf(riskiest) - lossShareOf(safest) < SHARE_WORTH_NAMING
    ) {
        return null;
    }
    const shareOf = (row: PayoutSizeSweepRow) =>
        shareOfTrialsText(format, row.out, lossShareOf(row));
    return t('payoutPlanner.sweep.riskiest', {
        safeShare: shareOf(safest),
        safeSize: format.wholeOrCentsCurrency(safest.requestSize),
        share: shareOf(riskiest),
        size: format.wholeOrCentsCurrency(riskiest.requestSize),
    });
}

export function sweepVerdict(
    { format, t }: ToolPagesText,
    optimum: PayoutSizeSweepOptimum,
    documentedSize: number,
    owner: RulebookOwner,
): string {
    const { isDocumentedWithinNoise, rows, winner } = optimum;
    const documented = rows.find((row) => row.requestSize === documentedSize);
    const own = format.wholeOrCentsCurrency(documentedSize);
    if (documented === undefined) {
        return t('payoutPlanner.sweep.offGrid', { owner, size: own });
    }
    const size = format.wholeOrCentsCurrency(winner.requestSize);
    if (winner.requestSize === documentedSize) {
        return t('payoutPlanner.sweep.optimumIsDocumented', { owner });
    }
    if (isDocumentedWithinNoise === true) {
        return t('payoutPlanner.sweep.withinNoise', { own, owner, size });
    }
    if (isLostMoreOften(winner, documented)) {
        return t('payoutPlanner.sweep.higherBust', { own, owner, size });
    }
    return t(
        isLostMoreOften(documented, winner)
            ? 'payoutPlanner.sweep.lowerBust'
            : 'payoutPlanner.sweep.optimum',
        { own, owner, size },
    );
}

function isLostMoreOften(
    row: PayoutSizeSweepRow,
    other: PayoutSizeSweepRow,
): boolean {
    const margin =
        ERRORS_THAT_COUNT *
        Math.hypot(
            row.out.estimates.fundedBustProbability.standardError,
            other.out.estimates.fundedBustProbability.standardError,
        );
    return lossShareOf(row) - lossShareOf(other) > margin;
}

function lossShareOf({ out }: PayoutSizeSweepRow): number {
    return out.fundedBustProbability;
}

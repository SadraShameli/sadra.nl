import {
    payoutAfterSnapshotReason,
    type ReconstructedAccount,
} from '~/lib/prop-calculator/advisor';

export function isPayoutAfterBalance({
    pendingPayouts,
}: ReconstructedAccount): boolean {
    return payoutAfterSnapshotReason(pendingPayouts ?? 0) !== null;
}

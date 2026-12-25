import {
    type AccountSnapshotInput,
    type ReconstructedAccount,
} from '~/lib/prop-calculator/advisor';

export interface AccountRoom {
    readonly asOf: string;
    readonly balance: number;
    readonly cushion: number;
    readonly deducted: number;
    readonly isLimitFixed: boolean;
    readonly limit: number;
}

export function accountRoomOf(
    { cushion, pendingPayouts, state }: ReconstructedAccount,
    { asOf }: Pick<AccountSnapshotInput, 'asOf'>,
): AccountRoom | null {
    if (state === null || cushion === null) return null;
    const deducted = pendingPayouts ?? 0;
    return {
        asOf,
        balance: state.balance + deducted,
        cushion,
        deducted,
        isLimitFixed: state.thresholdLocked,
        limit: state.threshold,
    };
}

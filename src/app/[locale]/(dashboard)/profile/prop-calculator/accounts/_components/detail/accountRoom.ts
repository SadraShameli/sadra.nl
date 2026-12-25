import { dollars, DrawdownKind } from '~/lib/prop-calculator';
import {
    type AccountSnapshotInput,
    nominalBalanceOf,
    type ReconstructedAccount,
    ReconstructedLiveKind,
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
    account: ReconstructedAccount,
    {
        asOf,
        dashboardConvention,
    }: Pick<AccountSnapshotInput, 'asOf' | 'dashboardConvention'>,
): AccountRoom | null {
    const { cushion, pendingPayouts, plan, state } = account;
    if (state === null || cushion === null) return null;
    const deducted = pendingPayouts ?? 0;
    const zero = nominalBalanceOf(
        dollars(0),
        dashboardConvention,
        plan.accountSize,
    );
    return {
        asOf,
        balance: state.balance + deducted - zero,
        cushion,
        deducted,
        isLimitFixed: state.thresholdLocked || hasStaticLimit(account),
        limit: state.threshold - zero,
    };
}

function hasStaticLimit(account: ReconstructedAccount): boolean {
    const drawdown =
        account.kind === ReconstructedLiveKind.Live
            ? account.livePlan?.liveDrawdown
            : account.plan.drawdownFor(account.kind);
    return drawdown?.kind === DrawdownKind.Static;
}

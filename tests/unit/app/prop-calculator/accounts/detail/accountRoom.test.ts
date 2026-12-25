import { describe, expect, it } from 'vitest';

import { accountRoomOf } from '~/app/[locale]/(dashboard)/profile/prop-calculator/accounts/_components/detail/accountRoom';
import { DashboardBalanceConvention } from '~/lib/prop-accounts';
import {
    ALL_FIRMS,
    dollars,
    DrawdownKind,
    TradingPhase,
} from '~/lib/prop-calculator';
import {
    AccountReconstruction,
    type AccountSnapshotInput,
    DEFAULT_RULEBOOK,
    SizingStage,
} from '~/lib/prop-calculator/advisor';

function fundedPlanWith(kind: DrawdownKind) {
    const plan = ALL_FIRMS.flatMap((firm) => firm.plans).find(
        (candidate) =>
            candidate.accountSize === 50_000 &&
            candidate.drawdownFor(TradingPhase.Funded).kind === kind,
    );
    if (plan === undefined) throw new Error(`no funded plan with ${kind}`);
    return plan;
}

function roomOf(
    kind: DrawdownKind,
    overrides: Partial<AccountSnapshotInput> = {},
) {
    const plan = fundedPlanWith(kind);
    const input: AccountSnapshotInput = {
        asOf: '2026-12-23',
        balance: dollars(50_500),
        dashboardConvention: DashboardBalanceConvention.Nominal,
        highestEodBalance: dollars(50_500),
        highestIntradayBalance: dollars(50_500),
        payoutsTaken: 0,
        purchasedOn: '2026-09-14',
        stage: SizingStage.Funded,
        ...overrides,
    };
    const account = AccountReconstruction.rebuild(
        input,
        plan,
        null,
        { otherAccountsPendingPayoutCount: 0, pendingPayoutCount: 0 },
        DEFAULT_RULEBOOK.live.cushionPercent,
    );
    const room = accountRoomOf(account, input);
    if (room === null) throw new Error('no room');
    return room;
}

describe('accountRoomOf', () => {
    it('never says of a static limit that it still moves', () => {
        expect(roomOf(DrawdownKind.Static).isLimitFixed).toBe(true);
        expect(roomOf(DrawdownKind.EodTrailing).isLimitFixed).toBe(false);
    });

    it('counts from $0 when the balance of the account starts at $0', () => {
        const nominal = roomOf(DrawdownKind.EodTrailing);
        const zeroBased = roomOf(DrawdownKind.EodTrailing, {
            balance: dollars(500),
            dashboardConvention: DashboardBalanceConvention.ZeroBased,
            highestEodBalance: dollars(500),
            highestIntradayBalance: dollars(500),
        });
        expect(zeroBased).toEqual({
            ...nominal,
            balance: 500,
            limit: nominal.limit - 50_000,
        });
    });
});

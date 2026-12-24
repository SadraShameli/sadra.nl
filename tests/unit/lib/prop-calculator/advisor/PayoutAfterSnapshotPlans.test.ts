import { describe, expect, it } from 'vitest';

import {
    AccountReconstruction,
    AccountReconstructionError,
    type AccountSnapshotInput,
    createSizingAdvisor,
    DashboardBalanceConvention,
    DEFAULT_RULEBOOK,
    NO_PENDING_PAYOUT_COUNTS,
    type ReconstructedAccount,
    ReconstructedLiveKind,
    ReconstructionErrorReason,
    SizingStage,
} from '~/lib/prop-calculator/advisor';
import {
    dollars,
    FirmId,
    type Plan,
    serializePlanId,
    TopStepVariant,
} from '~/lib/prop-calculator/core';
import { ALL_FIRMS } from '~/lib/prop-calculator/firms';

const SNAPSHOT_ON = '2026-09-21';
const PAYOUT_ON = '2026-09-22';
const PLANS = ALL_FIRMS.flatMap((firm) => firm.plans);
const PROFITS = [700, 1500, 2600, 4000, 7000];
const PAYOUTS = [125, 600, 1500];
const PEAKS_ABOVE_BALANCE = [0, 400];
const SHAPES: readonly Shape[] = [
    { deducted: () => ({}), fresh: () => ({}), name: 'both peaks' },
    {
        deducted: ({ floorBefore }) => ({
            dashboardFloor: dollars(floorBefore),
            highestEodBalance: undefined,
            highestIntradayBalance: undefined,
        }),
        fresh: () => ({}),
        name: 'dashboard floor only',
    },
    {
        deducted: ({ floorBefore }) => ({
            dashboardFloor: dollars(floorBefore + 300),
        }),
        fresh: ({ floorAfter, floorBefore }) => ({
            dashboardFloor: dollars(Math.max(floorAfter, floorBefore + 300)),
        }),
        name: 'peaks and a dashboard floor above the engine floor',
    },
    {
        deducted: ({ floorBefore }) => ({
            dashboardFloor: dollars(floorBefore - 300),
        }),
        fresh: () => ({}),
        name: 'peaks and a dashboard floor below the engine floor',
    },
    {
        deducted: ({ floorBefore }) => ({
            floorAtLastPayout: dollars(floorBefore),
        }),
        fresh: ({ floorBefore, payoutsTaken }) =>
            payoutsTaken > 0 ? { floorAtLastPayout: dollars(floorBefore) } : {},
        name: 'the floor at the last payout entered',
    },
];
const STAGES = [SizingStage.Funded, SizingStage.Live] as const;

interface KnownFloor {
    readonly floorAfter: number;
    readonly floorBefore: number;
    readonly payoutsTaken: number;
}

interface Pair {
    readonly deducted: null | ReconstructedAccount;
    readonly fresh: ReconstructedAccount;
    readonly name: string;
}

interface Shape {
    readonly deducted: (known: KnownFloor) => Partial<AccountSnapshotInput>;
    readonly fresh: (known: KnownFloor) => Partial<AccountSnapshotInput>;
    readonly name: string;
}

interface Size {
    readonly cushion: number;
    readonly rungs: readonly number[];
}

function floorOf(account: ReconstructedAccount): number {
    return account.state?.threshold ?? 0;
}

function pairsOf(
    plan: Plan,
    stage: SizingStage.Funded | SizingStage.Live,
    shape: Shape,
): readonly Pair[] {
    const start = startOf(plan, stage);
    if (start === null) return [];
    return PROFITS.flatMap((profit) =>
        PEAKS_ABOVE_BALANCE.flatMap((peakAbove) =>
            [0, 1].flatMap((payoutsTaken) =>
                PAYOUTS.filter((payout) => payout < profit).map((payout) => {
                    const balance = start + profit;
                    const snapshot: AccountSnapshotInput = {
                        asOf: SNAPSHOT_ON,
                        balance: dollars(balance),
                        balanceAtLastPayout:
                            payoutsTaken === 0
                                ? undefined
                                : dollars(start + 100),
                        cycleBestDayProfit: dollars(profit / 2),
                        dashboardConvention: DashboardBalanceConvention.Nominal,
                        firstFundedTradeOn: '2026-08-01',
                        highestEodBalance: dollars(balance + peakAbove),
                        highestIntradayBalance: dollars(balance + peakAbove),
                        lastPayoutOn:
                            payoutsTaken === 0 ? undefined : '2026-09-01',
                        liveStartBalance:
                            stage === SizingStage.Live
                                ? dollars(start)
                                : undefined,
                        payoutsTaken,
                        qualifyingDaysSinceLastPayout: 10,
                        stage,
                        tradingDays: 20,
                    };
                    const afterPayout: AccountSnapshotInput = {
                        ...snapshot,
                        asOf: PAYOUT_ON,
                        balance: dollars(balance - payout),
                        balanceAtLastPayout: dollars(balance - payout),
                        cycleBestDayProfit: dollars(0),
                        lastPayoutOn: PAYOUT_ON,
                        payoutsTaken: payoutsTaken + 1,
                        qualifyingDaysSinceLastPayout: 0,
                    };
                    const known: KnownFloor = {
                        floorAfter: floorOf(rebuild(plan, afterPayout)),
                        floorBefore: floorOf(rebuild(plan, snapshot)),
                        payoutsTaken,
                    };
                    return {
                        deducted: rebuildOrRefuse(plan, {
                            ...snapshot,
                            ...shape.deducted(known),
                            pendingPayouts: dollars(payout),
                        }),
                        fresh: rebuild(plan, {
                            ...afterPayout,
                            ...shape.fresh(known),
                        }),
                        name: `profit ${String(profit)}, peak +${String(peakAbove)}, payouts ${String(payoutsTaken)}, payout ${String(payout)}`,
                    };
                }),
            ),
        ),
    );
}

function rebuild(plan: Plan, input: AccountSnapshotInput) {
    return AccountReconstruction.rebuild(
        input,
        plan,
        null,
        NO_PENDING_PAYOUT_COUNTS,
        DEFAULT_RULEBOOK.live.cushionPercent,
    );
}

function rebuildOrRefuse(
    plan: Plan,
    input: AccountSnapshotInput,
): null | ReconstructedAccount {
    try {
        return rebuild(plan, input);
    } catch (error) {
        if (
            error instanceof AccountReconstructionError &&
            error.reason === ReconstructionErrorReason.NewSnapshotRequired
        ) {
            return null;
        }
        throw error;
    }
}

function sizeOf(account: ReconstructedAccount): Size {
    const documented = createSizingAdvisor(account, {
        paidPayoutsSinceLastLiveAccount: null,
        rulebook: DEFAULT_RULEBOOK,
        snapshotAsOf: PAYOUT_ON,
        substate: null,
        today: PAYOUT_ON,
    }).documented();
    return {
        cushion: account.cushion ?? 0,
        rungs: documented?.rungs.map((rung) => rung.risk) ?? [],
    };
}

function startOf(
    plan: Plan,
    stage: SizingStage.Funded | SizingStage.Live,
): null | number {
    if (stage === SizingStage.Funded) return plan.accountSize;
    const probe = rebuild(plan, {
        asOf: SNAPSHOT_ON,
        balance: dollars(plan.accountSize),
        dashboardConvention: DashboardBalanceConvention.Nominal,
        highestEodBalance: dollars(plan.accountSize),
        highestIntradayBalance: dollars(plan.accountSize),
        stage,
    });
    return probe.kind === ReconstructedLiveKind.Live && probe.state !== null
        ? probe.state.startingBalance
        : null;
}

function violationsOf({ deducted, fresh, name }: Pair): readonly string[] {
    if (deducted === null) return [];
    const shown = sizeOf(deducted);
    const actual = sizeOf(fresh);
    const isCushionTooLarge = shown.cushion > actual.cushion + 0.005;
    const isRungTooLarge = shown.rungs.some(
        (rung, index) => rung > (actual.rungs[index] ?? 0) + 0.005,
    );
    return isCushionTooLarge || isRungTooLarge
        ? [
              `${name}: cushion ${String(shown.cushion)} against ${String(actual.cushion)}, rungs ${shown.rungs.join('/')} against ${actual.rungs.join('/')}`,
          ]
        : [];
}

describe('a payout taken off an old snapshot is sized like a fresh snapshot after it, or smaller', () => {
    it.each(
        SHAPES.flatMap((shape) =>
            STAGES.flatMap((stage) =>
                PLANS.map((plan) => ({
                    name: `${shape.name}: ${stage} ${serializePlanId(plan.id)}`,
                    plan,
                    shape,
                    stage,
                })),
            ),
        ),
    )('$name', ({ plan, shape, stage }) => {
        expect(
            pairsOf(plan, stage, shape).flatMap((pair) => violationsOf(pair)),
        ).toEqual([]);
    });
});

describe('the TopStep 50K example: peak and balance 51,500, a payout of 600 a day later', () => {
    const plan = PLANS.find(
        (candidate) =>
            candidate.id.firm === FirmId.TopStep &&
            candidate.id.variant === TopStepVariant.StandardStandard,
    );
    if (plan === undefined) throw new Error('no TopStep 50K plan');
    const snapshot: AccountSnapshotInput = {
        asOf: SNAPSHOT_ON,
        balance: dollars(51_500),
        dashboardConvention: DashboardBalanceConvention.Nominal,
        highestEodBalance: dollars(51_500),
        pendingPayouts: dollars(600),
        stage: SizingStage.Funded,
    };

    it('raises the floor to 50,000, so the cushion is 900 and the last rung 150', () => {
        const account = rebuild(plan, snapshot);

        expect(account.state?.threshold).toBe(50_000);
        expect(sizeOf(account)).toEqual({
            cushion: 900,
            rungs: [250, 250, 250, 150],
        });
    });

    it('keeps the balance and floor of the snapshot itself for comparisons', () => {
        const { atSnapshot } = rebuild(plan, snapshot);

        expect(atSnapshot?.state?.balance).toBe(51_500);
        expect(atSnapshot?.state?.threshold).toBe(49_500);
        expect(atSnapshot?.cushion).toBe(2000);
    });

    it('gives no state when only the dashboard floor is known and a day close may have raised it', () => {
        const withoutPeak = {
            ...snapshot,
            balance: dollars(51_900),
            dashboardFloor: dollars(49_500),
            highestEodBalance: undefined,
        };

        expect(
            rebuild(plan, { ...withoutPeak, pendingPayouts: undefined })
                .cushion,
        ).toBe(2400);
        let reason: null | ReconstructionErrorReason = null;
        try {
            rebuild(plan, withoutPeak);
        } catch (error) {
            if (!(error instanceof AccountReconstructionError)) throw error;
            ({ reason } = error);
        }
        expect(reason).toBe(ReconstructionErrorReason.NewSnapshotRequired);
    });
});

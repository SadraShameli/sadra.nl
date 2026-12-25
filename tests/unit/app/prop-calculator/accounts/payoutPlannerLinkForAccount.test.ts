import { describe, expect, it } from 'vitest';

import {
    PayoutPlannerMissingInput,
    type PayoutPlannerResult,
    PayoutPlannerResultKind,
    planPayoutReadiness,
} from '~/app/[locale]/(dashboard)/profile/prop-calculator/_components/payoutPlanner/payoutPlannerModel';
import {
    decodePayoutPlannerUrlState,
    hasPayoutPlannerUrlRequest,
    payoutPlannerRulebookRequest,
} from '~/app/[locale]/(dashboard)/profile/prop-calculator/_components/payoutPlanner/payoutPlannerUrlState';
import {
    payoutPlannerLinkForAccount,
    type PayoutPlannerLinkInput,
    PayoutPlannerLinkKind,
    PayoutPlannerLinkRefusal,
} from '~/app/[locale]/(dashboard)/profile/prop-calculator/accounts/_components/payoutPlannerLinkForAccount';
import { AccountReadIssueKind } from '~/lib/prop-accounts';
import {
    ALL_FIRMS,
    dollars,
    findFirm,
    FirmId,
    type Plan,
    TradingPhase,
} from '~/lib/prop-calculator';
import {
    AccountReconstruction,
    AccountReconstructionError,
    type AccountSnapshotInput,
    DashboardBalanceConvention,
    DEFAULT_RULEBOOK,
    fundedPayoutRuleContextOf,
    liveTriggerLimitsFor,
    payoutReadiness,
    PayoutReadinessKind,
    type ReconstructedFundedOrEvalAccount,
    retainedCushionForStage,
    ruleCappedWithdrawable,
    SizingStage,
} from '~/lib/prop-calculator/advisor';

import { ACCOUNT_DETAIL_TEXT } from '../../../../stubs/accountDetailText';
import { ENGINE_TEXT } from '../../../../stubs/engineText';
import { TOOL_PAGES_TEXT } from '../../../../stubs/toolPagesText';

const TODAY = '2026-12-24';
const SNAPSHOT_ON = '2026-12-10';
const GAINS = [0.017, 0.045, 0.09];
const COUNTS = {
    otherAccountsPendingPayoutCount: 1,
    pendingPayoutCount: 0,
};
const PAID_SINCE_LIVE = 2;
const PLANS = ALL_FIRMS.flatMap((firm) => firm.plans);

enum StoredBounds {
    Both = 'both',
    Floor = 'floor',
    None = 'none',
    Peak = 'peak',
}

function accountFigureOf(
    plan: Plan,
    snapshot: AccountSnapshotInput,
    personalCushion: null | number,
) {
    const account = AccountReconstruction.rebuild(
        snapshot,
        plan,
        null,
        COUNTS,
        DEFAULT_RULEBOOK.live.cushionPercent,
    );
    if (account.kind !== TradingPhase.Funded || account.fundedTracker === null)
        throw new Error('expected a funded-account');
    const { fundedTracker: tracker, state } = account;
    const liveTrigger = liveTriggerLimitsFor(
        findFirm(plan.id.firm)?.accountPolicy,
        plan,
        PAID_SINCE_LIVE,
    );
    const { amount: cushion } = retainedCushionForStage(
        DEFAULT_RULEBOOK,
        fundedPayoutRuleContextOf({
            ...COUNTS,
            liveTrigger,
            pendingPayouts: 0,
            personalRequestOverride: null,
            personalRetainedCushion:
                personalCushion === null ? null : dollars(personalCushion),
            plan,
            state,
            tracker,
        }),
    );
    const readiness = payoutReadiness(plan, state, tracker, {
        ...COUNTS,
        liveTrigger,
        minRetainedCushion: cushion,
        payoutRequestSize: payoutPlannerRulebookRequest(DEFAULT_RULEBOOK),
        pendingPayouts: 0,
    });
    return {
        cushion: account.cushion,
        limits: limitsOf(account),
        readiness,
        state,
        tracker,
        withdrawable:
            readiness.kind === PayoutReadinessKind.Eligible
                ? ruleCappedWithdrawable(plan, tracker, state, cushion)
                : null,
    };
}

function accountOf(
    personalRules: unknown = {},
): PayoutPlannerLinkInput['account'] {
    return { personalRules, readIssues: [] };
}

function limitsOf({
    contractLimit,
    microContractLimit,
    otherAccountsPendingPayoutCount,
    pendingPayoutCount,
    resolvedDailyLossLimit,
}: ReconstructedFundedOrEvalAccount) {
    return {
        contractLimit,
        microContractLimit,
        otherAccountsPendingPayoutCount,
        pendingPayoutCount,
        resolvedDailyLossLimit,
    };
}

function linkInput(
    plan: Plan,
    snapshot: AccountSnapshotInput,
    personalRules: unknown = {},
): PayoutPlannerLinkInput {
    return {
        account: accountOf(personalRules),
        paidPayoutsSinceLastLiveAccount: PAID_SINCE_LIVE,
        pendingPayoutCounts: COUNTS,
        plan,
        snapshot,
    };
}

function plannedFrom(
    input: PayoutPlannerLinkInput,
): null | PayoutPlannerResult {
    const link = payoutPlannerLinkForAccount(input);
    if (link.kind === PayoutPlannerLinkKind.Refused) return null;
    const query = new URLSearchParams(link.href.split('?', 2)[1]);
    const state = decodePayoutPlannerUrlState(query);
    return planPayoutReadiness(TOOL_PAGES_TEXT, ENGINE_TEXT, {
        ...state,
        asOf: TODAY,
        requestSize: hasPayoutPlannerUrlRequest(query)
            ? state.requestSize
            : payoutPlannerRulebookRequest(DEFAULT_RULEBOOK),
        rulebook: DEFAULT_RULEBOOK,
    });
}

function planOf(firmId: FirmId, serial: string): Plan {
    const plan = findFirm(firmId)?.findPlanBySerial(serial);
    if (!plan) throw new Error(`no plan ${serial}`);
    return plan;
}

function snapshotOf(
    plan: Plan,
    options: {
        readonly bounds: StoredBounds;
        readonly convention: DashboardBalanceConvention;
        readonly gain: number;
        readonly payoutsTaken: number;
        readonly stage?: SizingStage;
    },
): AccountSnapshotInput {
    const { bounds, convention, gain, payoutsTaken } = options;
    const size = plan.accountSize;
    const shown = (nominal: number) =>
        dollars(
            convention === DashboardBalanceConvention.ZeroBased
                ? nominal - size
                : nominal,
        );
    const balance = Math.round(size * (1 + gain));
    const hasPeak =
        bounds === StoredBounds.Peak || bounds === StoredBounds.Both;
    const hasFloor =
        bounds === StoredBounds.Floor || bounds === StoredBounds.Both;
    return {
        asOf: SNAPSHOT_ON,
        balance: shown(balance),
        cycleBestDayProfit: dollars(size * 0.004),
        dashboardConvention: convention,
        elapsedDaysSinceAttemptStart: 3,
        evalBestDayProfit: dollars(100),
        firstFundedTradeOn: '2026-11-02',
        fundedOn: '2026-11-01',
        lastTradedOn: '2026-12-09',
        payoutsTaken,
        purchasedOn: '2026-10-01',
        qualifyingDaysSinceLastPayout: 6,
        requestedPayoutsAssumedInBalance: 1,
        stage: options.stage ?? SizingStage.Funded,
        tradingDays: 22,
        ...(payoutsTaken > 0 && {
            balanceAtLastPayout: shown(Math.round(size * (1 + gain * 0.55))),
            cumulativePayout: dollars(1500 * payoutsTaken),
            ...(payoutsTaken > 1 && {
                floorAtLastPayout: shown(size + 260),
                fundedResetsUsed: 1,
            }),
            lastPayoutOn: '2026-12-01',
        }),
        ...(hasPeak && {
            highestEodBalance: shown(balance + 150),
            highestIntradayBalance: shown(balance + 400),
        }),
        ...(hasFloor && { dashboardFloor: shown(balance - 1967) }),
    };
}

describe('the planner opened from an account shows the figure of the account', () => {
    it.each(PLANS.map((plan) => [plan.label, plan] as const))(
        'for every stored peak, floor and payout count: %s',
        (_label, plan) => {
            let compared = 0;
            for (const bounds of Object.values(StoredBounds)) {
                for (const convention of Object.values(
                    DashboardBalanceConvention,
                )) {
                    for (const payoutsTaken of [0, 1, 2, 3]) {
                        for (const gain of GAINS) {
                            const snapshot = snapshotOf(plan, {
                                bounds,
                                convention,
                                gain,
                                payoutsTaken,
                            });
                            const planned = plannedFrom(
                                linkInput(plan, snapshot),
                            );
                            const expected = figureOrNull(plan, snapshot);
                            if (planned === null) {
                                expect(
                                    plan.takesFundedReset ||
                                        plan.takesOneTimeEarlyWithdrawal,
                                ).toBe(true);
                                continue;
                            }
                            if (
                                planned.kind !==
                                    PayoutPlannerResultKind.Ready &&
                                planned.kind !== PayoutPlannerResultKind.Blocked
                            ) {
                                expect(planned.kind).not.toBe(
                                    PayoutPlannerResultKind.NeedsInput,
                                );
                                continue;
                            }
                            compared += 1;
                            expect({
                                cushion: planned.account.cushion,
                                limits: limitsOf(planned.account),
                                readiness: planned.readiness,
                                state: planned.account.state,
                                tracker: planned.account.fundedTracker,
                                withdrawable:
                                    planned.kind ===
                                    PayoutPlannerResultKind.Ready
                                        ? planned.ruleCappedWithdrawable
                                        : null,
                            }).toEqual(expected);
                        }
                    }
                }
            }
            expect(compared).toBeGreaterThan(20);
        },
    );

    it('gives no payout for the FTMO account whose floor was stored without a peak', () => {
        const plan = planOf(FirmId.FtmoFutures, 'ftmo-futures-100000-growth');
        const snapshot: AccountSnapshotInput = {
            ...snapshotOf(plan, {
                bounds: StoredBounds.None,
                convention: DashboardBalanceConvention.Nominal,
                gain: 0.01,
                payoutsTaken: 1,
            }),
            balance: dollars(101_669),
            balanceAtLastPayout: dollars(101_000),
            dashboardFloor: dollars(99_702),
        };
        const planned = plannedFrom(linkInput(plan, snapshot));

        expect(accountFigureOf(plan, snapshot, null).cushion).toBe(1967);
        expect(planned?.kind).toBe(PayoutPlannerResultKind.Blocked);
        expect(planned).toMatchObject({ account: { cushion: 1967 } });
    });

    it('keeps the larger cushion and the limits of the account', () => {
        const plan = planOf(FirmId.TopStep, 'topstep-50000-standard-standard');
        const snapshot = snapshotOf(plan, {
            bounds: StoredBounds.Peak,
            convention: DashboardBalanceConvention.Nominal,
            gain: 0.12,
            payoutsTaken: 0,
        });
        const input = linkInput(plan, snapshot, {
            dailyLossLimitCents: 40_000,
            maxTradesPerDay: 2,
            payoutRequestOverrideCents: 75_000,
            retainedCushionCents: 400_000,
        });
        const planned = plannedFrom(input);
        const link = payoutPlannerLinkForAccount(input);
        const { stored } = decodePayoutPlannerUrlState(
            new URLSearchParams(
                link.kind === PayoutPlannerLinkKind.Link
                    ? link.href.split('?', 2)[1]
                    : '',
            ),
        );

        expect(planned).toMatchObject({
            kind: PayoutPlannerResultKind.Ready,
            readiness: { requestedAmount: 750 },
            retainedCushion: { amount: 4000 },
            ruleCappedWithdrawable: accountWithdrawable(plan, snapshot, 4000),
        });
        expect(stored?.policy).toMatchObject({
            personalCaps: { maxTradesPerDay: 2 },
            personalDll: 400,
        });
    });

    it('asks for a balance at the last payout the account does not have', () => {
        const plan = planOf(FirmId.TopStep, 'topstep-50000-standard-standard');
        const planned = plannedFrom(
            linkInput(plan, {
                ...snapshotOf(plan, {
                    bounds: StoredBounds.Peak,
                    convention: DashboardBalanceConvention.Nominal,
                    gain: 0.09,
                    payoutsTaken: 1,
                }),
                balanceAtLastPayout: undefined,
            }),
        );

        expect(planned).toEqual({
            kind: PayoutPlannerResultKind.NeedsInput,
            missing: [PayoutPlannerMissingInput.BalanceAtLastPayout],
        });
    });
});

describe('an account the planner cannot take over gets no link, with the reason', () => {
    const plan = planOf(FirmId.TopStep, 'topstep-50000-standard-standard');
    const options = {
        bounds: StoredBounds.Peak,
        convention: DashboardBalanceConvention.Nominal,
        gain: 0.05,
        payoutsTaken: 1,
    };
    const base = linkInput(plan, snapshotOf(plan, options));
    const withFundedReset = PLANS.find(
        (candidate) => candidate.fundedReset !== null,
    )?.withOverrides({ takesFundedReset: true });

    it.each<
        [string, Partial<PayoutPlannerLinkInput>, PayoutPlannerLinkRefusal]
    >([
        [
            'unreadable rules',
            {
                account: {
                    personalRules: {},
                    readIssues: [
                        { kind: AccountReadIssueKind.CorruptPersonalRules },
                    ],
                },
            },
            PayoutPlannerLinkRefusal.UnreadableRules,
        ],
        [
            'a payout after the snapshot',
            { snapshot: { ...base.snapshot, pendingPayouts: dollars(500) } },
            PayoutPlannerLinkRefusal.PayoutAfterSnapshot,
        ],
        [
            'a chosen funded reset',
            { plan: withFundedReset },
            PayoutPlannerLinkRefusal.FundedReset,
        ],
    ])('%s', (_name, change, refusal) => {
        expect(payoutPlannerLinkForAccount({ ...base, ...change })).toEqual({
            kind: PayoutPlannerLinkKind.Refused,
            refusal,
        });
        if (refusal === PayoutPlannerLinkRefusal.PayoutAfterSnapshot) return;
        expect(
            ACCOUNT_DETAIL_TEXT.t(`state.planPayout.refusal.${refusal}`),
        ).toMatch(/cannot be read|does not know/);
    });

    it('refuses a live account and an evaluation of every plan', () => {
        for (const candidate of PLANS) {
            for (const stage of [SizingStage.Eval, SizingStage.Live]) {
                const snapshot = snapshotOf(candidate, { ...options, stage });
                const link = payoutPlannerLinkForAccount(
                    linkInput(candidate, snapshot),
                );
                expect(link).toMatchObject({
                    refusal: PayoutPlannerLinkRefusal.NotFunded,
                });
            }
        }
    });
});

function accountWithdrawable(
    plan: Plan,
    snapshot: AccountSnapshotInput,
    cushion: number,
): null | number {
    return accountFigureOf(plan, snapshot, cushion).withdrawable;
}

function figureOrNull(plan: Plan, snapshot: AccountSnapshotInput) {
    try {
        return accountFigureOf(plan, snapshot, null);
    } catch (error) {
        if (error instanceof AccountReconstructionError) return null;
        throw error;
    }
}

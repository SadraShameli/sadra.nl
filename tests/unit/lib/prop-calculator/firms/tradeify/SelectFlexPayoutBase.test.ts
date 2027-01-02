import { parseArgs } from 'citty';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { ENGINE_TEXT } from '~tests/stubs/engineText';
import { TOOL_PAGES_TEXT } from '~tests/stubs/toolPagesText';

import {
    PayoutPlannerResultKind,
    planPayoutReadiness,
} from '~/app/[locale]/(dashboard)/profile/prop-calculator/_components/payoutPlanner/payoutPlannerModel';
import {
    adviceReportLines,
    adviseArguments,
    readAdviseInputs,
} from '~/cli/commands/prop/advise/command';
import { formatCurrency } from '~/lib/format';
import {
    AccountReconstruction,
    createSizingAdvisor,
    DEFAULT_RULEBOOK,
    LIVE_TRIGGER_NOT_CHECKED,
    NO_PENDING_PAYOUT_COUNTS,
    payoutReadiness,
    PayoutReadinessKind,
    PayoutRequestDecisionKind,
} from '~/lib/prop-calculator/advisor';
import { dpValidationFor } from '~/lib/prop-calculator/advisor/dp';
import {
    dollars,
    newFundedCycleTracker,
    PayoutEvaluationKind,
    PayoutGate,
    serializePlanId,
    TradingPhase,
} from '~/lib/prop-calculator/core';

const RETAINED_CUSHION = 2000;
const SNAPSHOT_DATE = '2026-12-24';

interface PayoutCase {
    readonly allowed: null | number;
    readonly balance: number;
    readonly lastPayoutBalance: number;
    readonly name: string;
    readonly payouts: number;
}

const CASES: readonly PayoutCase[] = [
    {
        allowed: 2300,
        balance: 54_600,
        lastPayoutBalance: 50_000,
        name: 'the first payout, half of $4,600',
        payouts: 0,
    },
    {
        allowed: 2300,
        balance: 54_600,
        lastPayoutBalance: 53_600,
        name: 'a second payout with $1,000 of new profit, still half of $4,600',
        payouts: 1,
    },
    {
        allowed: null,
        balance: 53_500,
        lastPayoutBalance: 53_600,
        name: 'no new profit since the last payout',
        payouts: 1,
    },
    {
        allowed: 2500,
        balance: 57_000,
        lastPayoutBalance: 56_000,
        name: 'half of $7,000 above the $2,500 cap',
        payouts: 2,
    },
];

function adviseCase(
    { balance, lastPayoutBalance, payouts }: PayoutCase,
    requestSize: number,
) {
    const sinceLastPayout =
        payouts === 0
            ? []
            : [
                  '--last-payout-balance',
                  String(lastPayoutBalance),
                  '--floor-at-last-payout',
                  '50100',
                  '--cumulative-payout',
                  '1000',
              ];
    const { options, plan, snapshot } = readAdviseInputs(
        parseArgs<typeof adviseArguments>(
            [
                '--firm',
                'tradeify',
                '--variant',
                'select-flex',
                '--stage',
                'funded',
                '--balance',
                String(balance),
                '--highest-eod',
                '57000',
                '--payouts',
                String(payouts),
                '--qualifying-days',
                '5',
                '--trading-days',
                '10',
                '--retain-cushion',
                String(RETAINED_CUSHION),
                '--request-size',
                String(requestSize),
                '--snapshot-date',
                SNAPSHOT_DATE,
                ...sinceLastPayout,
            ],
            adviseArguments,
        ),
    );
    const account = AccountReconstruction.rebuild(
        snapshot,
        plan,
        null,
        NO_PENDING_PAYOUT_COUNTS,
        options.rulebook.live.cushionPercent,
    );
    if (account.kind !== TradingPhase.Funded || account.fundedTracker === null)
        throw new Error('expected a funded-account');
    const advice = createSizingAdvisor(account, options).assemble([]);
    return {
        advice,
        lines: adviceReportLines(advice, null, null, plan),
        plan,
        state: account.state,
        tracker: account.fundedTracker,
    };
}

describe('Tradeify Select Flex sizes a payout on the total profit (article 12853966)', () => {
    beforeEach(() => {
        vi.useFakeTimers({ now: new Date(`${SNAPSHOT_DATE}T12:00:00`) });
    });

    afterEach(() => {
        vi.useRealTimers();
    });

    it("allows the $2,000 of the firm's own example: $54,000 after $53,000 at the last payout", () => {
        const { plan } = adviseCase(CASES[0] ?? failCase(), 2300);
        const state = plan.initialState();
        plan.beginFundedPhase(state);
        const tracker = newFundedCycleTracker(state);
        tracker.payoutsIssued = 1;
        tracker.lastPayoutBalance = 53_000;
        state.balance = 54_000;
        state.threshold = 50_100;
        state.thresholdLocked = true;
        state.qualifyingDays = 5;

        expect(
            tracker.evaluatePayout({
                minRetainedCushion: 0,
                payoutRequestSize: undefined,
                plan,
                state,
            }),
        ).toMatchObject({ debited: 2000, kind: PayoutEvaluationKind.Eligible });
    });

    it.each(CASES)(
        'gives one answer in the engine, the readiness, the advice and the CLI: $name',
        (payoutCase) => {
            const { allowed } = payoutCase;
            const size = allowed ?? 500;
            const { advice, lines, plan, state, tracker } = adviseCase(
                payoutCase,
                size,
            );
            const evaluation = tracker.evaluatePayout({
                minRetainedCushion: RETAINED_CUSHION,
                payoutRequestSize: undefined,
                plan,
                state,
            });
            const readiness = payoutReadiness(plan, state, tracker, {
                ...NO_PENDING_PAYOUT_COUNTS,
                liveTrigger: LIVE_TRIGGER_NOT_CHECKED,
                minRetainedCushion: RETAINED_CUSHION,
                payoutRequestSize: size,
                pendingPayouts: 0,
            });
            const documented = advice.payoutAdvice?.documented;

            if (allowed === null) {
                expect(evaluation).toMatchObject({
                    gate: PayoutGate.BelowMinPayoutProfit,
                    kind: PayoutEvaluationKind.Blocked,
                });
                expect(readiness.kind).toBe(PayoutReadinessKind.Blocked);
                expect(documented?.kind).not.toBe(
                    PayoutRequestDecisionKind.Request,
                );
                return;
            }
            expect(evaluation).toMatchObject({
                debited: allowed,
                kind: PayoutEvaluationKind.Eligible,
            });
            expect(readiness).toMatchObject({
                kind: PayoutReadinessKind.Eligible,
                requestedAmount: allowed,
            });
            expect(documented).toMatchObject({
                kind: PayoutRequestDecisionKind.Request,
                requestAmount: allowed,
            });
            expect(lines.join('\n')).toContain(formatCurrency(allowed));
        },
    );

    it('refuses a request one dollar above half of the total profit', () => {
        const secondPayout = CASES[1] ?? failCase();
        const { advice, plan, state, tracker } = adviseCase(secondPayout, 2301);

        expect(
            payoutReadiness(plan, state, tracker, {
                ...NO_PENDING_PAYOUT_COUNTS,
                liveTrigger: LIVE_TRIGGER_NOT_CHECKED,
                minRetainedCushion: RETAINED_CUSHION,
                payoutRequestSize: 2301,
                pendingPayouts: 0,
            }).kind,
        ).toBe(PayoutReadinessKind.Blocked);
        expect(advice.payoutAdvice?.documented.kind).not.toBe(
            PayoutRequestDecisionKind.Request,
        );
    });

    it('agrees in the payout planner on the first payout', () => {
        const first = CASES[0] ?? failCase();
        const { plan } = adviseCase(first, 2300);
        const plannedAt = (requestSize: number) =>
            planPayoutReadiness(TOOL_PAGES_TEXT, ENGINE_TEXT, {
                asOf: '2026-12-24',
                balance: dollars(first.balance),
                balanceAtLastPayout: null,
                cycleBestDayProfit: null,
                firstFundedTradeOn: null,
                floorAtLastPayout: null,
                lastPayoutOn: null,
                payoutsTaken: 0,
                peak: dollars(57_000),
                plan,
                qualifyingDaysSinceLastPayout: 5,
                requestSize: dollars(requestSize),
                rulebook: {
                    ...DEFAULT_RULEBOOK,
                    payout: {
                        ...DEFAULT_RULEBOOK.payout,
                        retainedCushionCents: RETAINED_CUSHION * 100,
                    },
                },
                stored: null,
            }).kind;

        expect(plannedAt(2300)).toBe(PayoutPlannerResultKind.Ready);
        expect(plannedAt(2301)).toBe(PayoutPlannerResultKind.Blocked);
    });

    it('no longer counts the DP run on the old request size as valid', () => {
        const { plan } = adviseCase(CASES[0] ?? failCase(), 2300);
        expect(dpValidationFor(serializePlanId(plan.id)).validated).toBe(false);
    });
});

function failCase(): never {
    throw new Error('missing payout case');
}

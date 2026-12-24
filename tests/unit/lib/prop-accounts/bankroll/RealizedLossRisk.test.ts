import { readFileSync } from 'node:fs';
import path from 'node:path';
import { describe, expect, expectTypeOf, it } from 'vitest';

import {
    type RealizedLossRisk,
    realizedLossRisk,
    RealizedSampleKind,
} from '~/lib/prop-accounts/bankroll';
import {
    AccountEventKind,
    AccountStage,
    addIsoDays,
    FeeKind,
} from '~/lib/prop-accounts/core';
import { type Dollars } from '~/lib/prop-calculator';
import { DEFAULT_RULEBOOK } from '~/lib/prop-calculator/advisor';
import { type Quantity } from '~/lib/prop-calculator/economics';

import { englishPart } from '../../../../stubs/accountsText';
import {
    account,
    EVAL_PLAN,
    event,
    fee,
    INSTANT_PLAN,
    ledger,
    payout,
} from '../metrics/ledgerFixtures';

const REPO_ROOT = path.resolve(import.meta.dirname, '../../../../..');
const THREE_POINT_COST_CENTS = 25_000;
const BOOTSTRAP_FLOOR_ATTEMPTS = 59;
const THREE_POINT_CEILING_ATTEMPTS = 100;

function fundedAccount() {
    return account(INSTANT_PLAN, {});
}

function kindOf(nets: readonly number[], min: number) {
    return riskOfNets(nets, min).sampleNote?.kind ?? null;
}

function lost(count: number): readonly number[] {
    return Array.from({ length: count }, () => -100);
}

function mixed(count: number): readonly number[] {
    return [...won(1), ...lost(count - 1)];
}

function riskOfNets(
    netDollars: readonly number[],
    minEvalAttempts: null | number = null,
) {
    const accounts = netDollars.map(() =>
        account(INSTANT_PLAN, { purchasedOn: '2026-01-01' }),
    );
    return realizedLossRisk({
        asOfDate: '2026-06-01',
        attemptCostCents: 10_000,
        availableCents: 100_000,
        draws: 500,
        ledger: ledger({
            accounts,
            events: accounts.map((acc) =>
                event(acc, AccountEventKind.Purchased, acc.purchasedOn),
            ),
            fees: accounts.map((acc) =>
                fee(acc, FeeKind.EvalPurchase, 10_000, acc.purchasedOn),
            ),
            payouts: accounts.flatMap((acc, index) => {
                const cents = ((netDollars[index] ?? 0) + 100) * 100;
                return cents === 0
                    ? []
                    : payout(acc, cents, {
                          netCents: cents,
                          paidOn: '2026-01-10',
                      });
            }),
        }),
        lossRiskThreshold: 0.1,
        sampleThresholds: { ...DEFAULT_RULEBOOK.samples, minEvalAttempts },
        seed: 1,
        toFirstPayoutFallbackDays: 30,
    });
}

function textOf(relativePath: string): string {
    return readFileSync(path.join(REPO_ROOT, relativePath), 'utf8');
}

function textOfNets(nets: readonly number[], min: null | number = null) {
    const note = riskOfNets(nets, min).sampleNote;
    return note === null ? undefined : englishPart(note.message);
}

function won(count: number): readonly number[] {
    return Array.from({ length: count }, () => 300);
}

describe('realizedLossRisk', () => {
    it('brands the minimum budget as Dollars, not a raw number', () => {
        expectTypeOf<RealizedLossRisk['minimumBudget']>().toEqualTypeOf<
            Quantity<Dollars>
        >();
    });

    it('is NoPositiveEdge when the realized mean net per attempt is not positive', () => {
        const accounts = [fundedAccount(), fundedAccount()];
        const result = realizedLossRisk({
            asOfDate: '2026-06-01',
            attemptCostCents: 50_000,
            availableCents: 500_000,
            draws: 500,
            ledger: ledger({
                accounts,
                events: accounts.map((acc) =>
                    event(acc, AccountEventKind.Purchased, '2026-01-01'),
                ),
                fees: accounts.map((acc) =>
                    fee(acc, FeeKind.EvalPurchase, 50_000, '2026-01-01'),
                ),
                payouts: accounts.map((acc) =>
                    payout(acc, 20_000, {
                        netCents: 20_000,
                        paidOn: '2026-01-10',
                    }),
                ),
            }),
            lossRiskThreshold: null,
            sampleThresholds: {
                ...DEFAULT_RULEBOOK.samples,
                minEvalAttempts: 2,
            },
            seed: 1,
            toFirstPayoutFallbackDays: 30,
        });
        expect(result.reason).toBe('no-positive-edge');
        expect(result.batchLossProbability).toBeNull();
    });

    it('excludes an open attempt younger than the payout timing window', () => {
        const winner = fundedAccount();
        const winnerFee = fee(
            winner,
            FeeKind.EvalPurchase,
            10_000,
            '2026-01-01',
        );
        const winnerPayout = payout(winner, 50_000, {
            netCents: 50_000,
            paidOn: '2026-01-20',
        });
        const young = fundedAccount();
        const youngFee = fee(young, FeeKind.EvalPurchase, 10_000, '2026-05-25');
        const result = realizedLossRisk({
            asOfDate: '2026-06-01',
            attemptCostCents: 10_000,
            availableCents: 100_000,
            draws: 500,
            ledger: ledger({
                accounts: [winner, young],
                events: [
                    event(winner, AccountEventKind.Purchased, '2026-01-01'),
                    event(young, AccountEventKind.Purchased, '2026-05-25'),
                ],
                fees: [winnerFee, youngFee],
                payouts: [winnerPayout],
            }),
            lossRiskThreshold: null,
            sampleThresholds: DEFAULT_RULEBOOK.samples,
            seed: 1,
            toFirstPayoutFallbackDays: 30,
        });
        expect(result.attemptPaysRate?.n).toBe(1);
        expect(result.sampleCount).toBe(1);
    });

    it('counts copied accounts as one attempt in the paying rate and in the sample', () => {
        const purchasedOn = '2026-01-01';
        const copies = Array.from({ length: 3 }, () =>
            account(INSTANT_PLAN, { copyGroupId: 'group', purchasedOn }),
        );
        const accounts = [...copies, account(INSTANT_PLAN, { purchasedOn })];
        const result = realizedLossRisk({
            asOfDate: '2026-06-01',
            attemptCostCents: 10_000,
            availableCents: 40_000,
            draws: 500,
            ledger: ledger({
                accounts,
                events: accounts.map((acc) =>
                    event(acc, AccountEventKind.Purchased, acc.purchasedOn),
                ),
                fees: accounts.map((acc) =>
                    fee(acc, FeeKind.EvalPurchase, 10_000, acc.purchasedOn),
                ),
                payouts: copies.map((acc) =>
                    payout(acc, 90_000, {
                        netCents: 90_000,
                        paidOn: addIsoDays(acc.purchasedOn, 10),
                    }),
                ),
            }),
            lossRiskThreshold: null,
            sampleThresholds: DEFAULT_RULEBOOK.samples,
            seed: 1,
            toFirstPayoutFallbackDays: 30,
        });
        expect(result.sampleCount).toBe(2);
        expect(result.attemptPaysRate).toMatchObject({ n: 2, value: 0.5 });
    });

    it('computes a positive batch-loss probability at the affordable attempt count', () => {
        const accounts = Array.from({ length: 6 }, () => fundedAccount());
        const fees = accounts.map((acc, index) =>
            fee(acc, FeeKind.EvalPurchase, 10_000, `2026-01-0${index + 1}`),
        );
        const payouts = accounts.slice(0, 4).map((acc, index) =>
            payout(acc, 30_000, {
                netCents: 30_000,
                paidOn: `2026-01-1${index + 1}`,
            }),
        );
        const events = accounts.map((acc, index) =>
            event(acc, AccountEventKind.Purchased, `2026-01-0${index + 1}`),
        );
        const result = realizedLossRisk({
            asOfDate: '2026-06-01',
            attemptCostCents: 10_000,
            availableCents: 40_000,
            draws: 1000,
            ledger: ledger({ accounts, events, fees, payouts }),
            lossRiskThreshold: null,
            sampleThresholds: DEFAULT_RULEBOOK.samples,
            seed: 7,
            toFirstPayoutFallbackDays: 30,
        });
        expect(result.reason).toBeNull();
        expect(result.attempts).toBe(4);
        expect(result.batchLossProbability?.value).toBeGreaterThanOrEqual(0);
        expect(result.batchLossProbability?.value).toBeLessThanOrEqual(1);
        expect(result.noPayoutProbability).not.toBeNull();
    });

    it.each([
        ...[1, 2, 4].flatMap((count) => [
            { count, kind: RealizedSampleKind.TooFew, nets: lost(count) },
            { count, kind: RealizedSampleKind.TooFew, nets: won(count) },
        ]),
        ...[2, 4].map((count) => ({
            count,
            kind: RealizedSampleKind.TooFew,
            nets: mixed(count),
        })),
        ...[5, 20].flatMap((count) => [
            { count, kind: RealizedSampleKind.AllLost, nets: lost(count) },
            { count, kind: RealizedSampleKind.NoneLost, nets: won(count) },
            { count, kind: null, nets: mixed(count) },
        ]),
    ])(
        'without a minimum, $count attempts with nets $nets are $kind',
        ({ count, kind, nets }) => {
            const result = riskOfNets(nets);
            expect(result.sampleCount).toBe(count);
            expect(result.sampleNote?.kind ?? null).toBe(kind);
            if (kind === null) return;
            expect(result).toMatchObject({
                batchLossProbability: null,
                noPayoutProbability: null,
            });
            expect(result.minimumBudget.value).toBeNull();
        },
    );

    it('words the three notes as plain facts without a probability', () => {
        expect(textOfNets(lost(20))).toBe(
            'All 20 attempts lost money (copied accounts count once)',
        );
        expect(textOfNets(won(5))).toBe(
            'None of the 5 attempts lost money yet (copied accounts count once), so the risk of a loss cannot be estimated',
        );
        expect(textOfNets([-100, 50])).toBe(
            '2 ended attempts (copied accounts count once) are too few to tell whether there is an edge',
        );
        expect(textOfNets(lost(4), 6)).toBe(
            '4 ended attempts (copied accounts count once) are below your minimum of 6, too few to tell whether there is an edge',
        );
    });

    it('lets your own minimum win over the built-in one, lower or higher', () => {
        expect(kindOf([300, -100], 2)).toBeNull();
        expect(kindOf(lost(2), 2)).toBe(RealizedSampleKind.AllLost);
        expect(kindOf(lost(20), 30)).toBe(RealizedSampleKind.TooFew);
        expect(kindOf(mixed(5), 6)).toBe(RealizedSampleKind.TooFew);
    });

    it('reports a minimum budget under the loss-risk threshold when set', () => {
        const accounts = Array.from({ length: 6 }, () => fundedAccount());
        const fees = accounts.map((acc, index) =>
            fee(acc, FeeKind.EvalPurchase, 10_000, `2026-01-0${index + 1}`),
        );
        const payouts = accounts.slice(0, 5).map((acc, index) =>
            payout(acc, 40_000, {
                netCents: 40_000,
                paidOn: `2026-01-1${index + 1}`,
            }),
        );
        const events = accounts.map((acc, index) =>
            event(acc, AccountEventKind.Purchased, `2026-01-0${index + 1}`),
        );
        const result = realizedLossRisk({
            asOfDate: '2026-06-01',
            attemptCostCents: 10_000,
            availableCents: 1_000_000,
            draws: 500,
            ledger: ledger({ accounts, events, fees, payouts }),
            lossRiskThreshold: 0.1,
            sampleThresholds: DEFAULT_RULEBOOK.samples,
            seed: 3,
            toFirstPayoutFallbackDays: 30,
        });
        expect(result.reason).toBeNull();
        expect(result.minimumBudget.value).not.toBeNull();
    });

    it('uses the fallback days when no payout timing is measured', () => {
        const acc = fundedAccount();
        const feeRow = fee(acc, FeeKind.EvalPurchase, 10_000, '2026-01-01');
        const result = realizedLossRisk({
            asOfDate: '2026-01-05',
            attemptCostCents: 10_000,
            availableCents: 100_000,
            draws: 500,
            ledger: ledger({
                accounts: [acc],
                events: [event(acc, AccountEventKind.Purchased, '2026-01-01')],
                fees: [feeRow],
                payouts: [],
            }),
            lossRiskThreshold: null,
            sampleThresholds: DEFAULT_RULEBOOK.samples,
            seed: 1,
            toFirstPayoutFallbackDays: 45,
        });
        expect(result.toFirstPayoutDays).toBe(45);
        expect(result.toFirstPayoutMeasured).toBe(false);
    });
});

describe('realizedLossRisk keys the minimum budget on the compound distribution (PT-80)', () => {
    it('needs more attempts for a 5% threshold than the one-value binomial says when realized payouts are dispersed', () => {
        const nets = [
            ...Array.from({ length: 16 }, () => 0),
            ...Array.from({ length: 3 }, () => 75_000),
            1_025_000,
        ];
        const accounts = nets.map(() => fundedAccount());
        const fees = accounts.map((acc) =>
            fee(
                acc,
                FeeKind.EvalPurchase,
                THREE_POINT_COST_CENTS,
                '2026-01-01',
            ),
        );
        const payouts = accounts.flatMap((acc, index) => {
            const net = nets[index] ?? 0;
            return net === 0
                ? []
                : [payout(acc, net, { netCents: net, paidOn: '2026-01-10' })];
        });
        const result = realizedLossRisk({
            asOfDate: '2026-06-01',
            attemptCostCents: THREE_POINT_COST_CENTS,
            availableCents: 1_000_000,
            draws: 500,
            ledger: ledger({
                accounts,
                events: accounts.map((acc) =>
                    event(acc, AccountEventKind.Purchased, '2026-01-01'),
                ),
                fees,
                payouts,
            }),
            lossRiskThreshold: 0.05,
            sampleThresholds: DEFAULT_RULEBOOK.samples,
            seed: 1,
            toFirstPayoutFallbackDays: 30,
        });
        expect(result.reason).toBeNull();
        const budget = result.minimumBudget.value;
        if (budget === null) throw new Error('no minimum budget');
        const attempts = Math.round(budget / (THREE_POINT_COST_CENTS / 100));
        expect(attempts).toBeGreaterThanOrEqual(BOOTSTRAP_FLOOR_ATTEMPTS);
        expect(attempts).toBeLessThanOrEqual(THREE_POINT_CEILING_ATTEMPTS);
    });
});

describe('realizedLossRisk pays rate counts every attempt (PT-80)', () => {
    it('counts the failed eval attempt of an ended unfunded account beside a funded attempt that paid', () => {
        const busted = account(EVAL_PLAN);
        const passed = account(EVAL_PLAN, { stage: AccountStage.Funded });
        const result = realizedLossRisk({
            asOfDate: '2026-06-01',
            attemptCostCents: 10_000,
            availableCents: 100_000,
            draws: 500,
            ledger: ledger({
                accounts: [busted, passed],
                events: [
                    event(busted, AccountEventKind.Purchased, '2026-01-01'),
                    event(busted, AccountEventKind.Busted, '2026-01-10'),
                    event(passed, AccountEventKind.Purchased, '2026-01-01'),
                    event(passed, AccountEventKind.EvalPassed, '2026-01-05'),
                ],
                fees: [
                    fee(busted, FeeKind.EvalPurchase, 10_000, '2026-01-01'),
                    fee(passed, FeeKind.EvalPurchase, 10_000, '2026-01-01'),
                ],
                payouts: [
                    payout(passed, 50_000, {
                        netCents: 50_000,
                        paidOn: '2026-01-20',
                    }),
                ],
            }),
            lossRiskThreshold: null,
            sampleThresholds: DEFAULT_RULEBOOK.samples,
            seed: 1,
            toFirstPayoutFallbackDays: 30,
        });
        expect(result.attemptPaysRate?.n).toBe(2);
        expect(result.attemptPaysRate?.value).toBe(0.5);
    });

    it('counts an ended attempt as paying when its first payout came after the mean days to first payout (PT-50 escalation on PT-80)', () => {
        const paidOnDates = [
            '2026-01-11',
            '2026-01-21',
            '2026-01-31',
            '2026-03-02',
        ];
        const accounts = paidOnDates.map(() =>
            account(EVAL_PLAN, { stage: AccountStage.Funded }),
        );
        const result = realizedLossRisk({
            asOfDate: '2026-06-01',
            attemptCostCents: 10_000,
            availableCents: 100_000,
            draws: 500,
            ledger: ledger({
                accounts,
                events: accounts.flatMap((entry) => [
                    event(entry, AccountEventKind.Purchased, '2026-01-01'),
                    event(entry, AccountEventKind.EvalPassed, '2026-01-01'),
                    event(entry, AccountEventKind.Busted, '2026-04-01'),
                ]),
                fees: accounts.map((entry) =>
                    fee(entry, FeeKind.EvalPurchase, 10_000, '2026-01-01'),
                ),
                payouts: accounts.map((entry, index) =>
                    payout(entry, 50_000, {
                        netCents: 50_000,
                        paidOn: paidOnDates[index] ?? '2026-01-11',
                    }),
                ),
            }),
            lossRiskThreshold: null,
            sampleThresholds: DEFAULT_RULEBOOK.samples,
            seed: 1,
            toFirstPayoutFallbackDays: 30,
        });
        expect(result.toFirstPayoutDays).toBeLessThan(60);
        expect(result.attemptPaysRate?.n).toBe(4);
        expect(result.attemptPaysRate?.value).toBe(1);
    });
});

function firstPayoutResultFor(rows: Parameters<typeof ledger>[0]) {
    return realizedLossRisk({
        asOfDate: '2026-06-01',
        attemptCostCents: 10_000,
        availableCents: 100_000,
        draws: 500,
        ledger: ledger(rows),
        lossRiskThreshold: null,
        sampleThresholds: DEFAULT_RULEBOOK.samples,
        seed: 1,
        toFirstPayoutFallbackDays: 99,
    });
}

describe('realizedLossRisk measured days to first payout come from payoutTiming (PT-80)', () => {
    it('is the n-weighted mean of the plans first-payout figures', () => {
        const slow = Array.from({ length: 3 }, () => fundedAccount());
        const quick = account(EVAL_PLAN, { stage: AccountStage.Funded });
        const result = firstPayoutResultFor({
            accounts: [...slow, quick],
            events: [
                ...slow.map((acc) =>
                    event(acc, AccountEventKind.Purchased, '2026-01-01'),
                ),
                event(quick, AccountEventKind.Purchased, '2026-01-01'),
                event(quick, AccountEventKind.EvalPassed, '2026-01-01'),
            ],
            fees: [],
            payouts: [
                ...slow.map((acc) =>
                    payout(acc, 40_000, {
                        netCents: 40_000,
                        paidOn: '2026-02-10',
                    }),
                ),
                payout(quick, 40_000, {
                    netCents: 40_000,
                    paidOn: '2026-01-11',
                }),
            ],
        });
        expect(result.toFirstPayoutMeasured).toBe(true);
        expect(result.toFirstPayoutDays).toBeCloseTo((3 * 40 + 10) / 4, 9);
    });

    it('ignores a Paid payout dated before the funded date', () => {
        const funded = account(EVAL_PLAN, { stage: AccountStage.Funded });
        const result = firstPayoutResultFor({
            accounts: [funded],
            events: [
                event(funded, AccountEventKind.Purchased, '2026-01-01'),
                event(funded, AccountEventKind.EvalPassed, '2026-01-10'),
            ],
            fees: [],
            payouts: [
                payout(funded, 10_000, {
                    netCents: 10_000,
                    paidOn: '2026-01-05',
                }),
                payout(funded, 10_000, {
                    netCents: 10_000,
                    paidOn: '2026-01-20',
                }),
            ],
        });
        expect(result.toFirstPayoutDays).toBe(10);
    });

    it('has one first-payout day count in the accounts library, and it is not in this file', () => {
        const realized = textOf(
            'src/lib/prop-accounts/bankroll/RealizedLossRisk.ts',
        );
        const timing = textOf('src/lib/prop-accounts/metrics/PayoutTiming.ts');
        expect(realized).toMatch(/\bpayoutTiming\(/);
        expect(realized).not.toMatch(/\bisoDaysBetween\(/);
        expect(realized).not.toMatch(/\bpaidPayoutCash\(/);
        expect(timing.match(/\btoFirstPayout: sampledMean\(/g)).toHaveLength(1);
    });
});

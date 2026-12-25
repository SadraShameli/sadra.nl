import { describe, expect, it } from 'vitest';

import {
    attemptEconomicsCardModel,
    type AttemptEconomicsRunOutputs,
} from '~/app/[locale]/(dashboard)/profile/prop-calculator/_components/economics/attemptEconomicsModel';
import { kpiDescription } from '~/app/[locale]/(dashboard)/profile/prop-calculator/_components/kpiDescriptions';
import {
    EconomicsReason,
    fundedValueToAttemptCostLabel,
} from '~/lib/prop-calculator/economics';

import { ENGINE_TEXT } from '../../../stubs/engineText';
import { TOOL_PAGES_TEXT } from '../../../stubs/toolPagesText';

const FUNDED_TRIALS = 90;
const TRIALS = 200;

function sentinelOutputs(
    overrides: Partial<AttemptEconomicsRunOutputs> = {},
): AttemptEconomicsRunOutputs {
    return {
        anyPayoutGivenFundedProbability: 0.6,
        attemptPassProbability: 0.4,
        copyAccounts: 1,
        costPerAttempt: 140,
        estimates: {
            anyPayoutGivenFundedProbability: {
                standardError: 0.03,
                value: 0.6,
            },
            attemptPassProbability: { standardError: 0.025, value: 0.4 },
            costPerAttempt: { standardError: 5, value: 140 },
            expectedNetPerAttempt: { standardError: 10, value: 220 },
            expectedPayoutPerFundedAccount: { standardError: 40, value: 900 },
            payoutsPerFundedAccount: { standardError: 0.08, value: 1.2 },
        },
        expectedAttempts: 2,
        expectedLiveTransferCash: 0,
        expectedNetPerAttempt: 220,
        expectedPayoutPerFundedAccount: 900,
        fundedPayoutValues: Array.from({ length: FUNDED_TRIALS }, () => 900),
        netValues: Array.from({ length: TRIALS }, () => 0),
        payoutsPerFundedAccount: 1.2,
        ...overrides,
    };
}

describe('attemptEconomicsCardModel (F-V9, PT-61)', () => {
    it('builds the decomposition rows from typed fields only, with an SE or an n on every row', () => {
        const model = attemptEconomicsCardModel(
            TOOL_PAGES_TEXT,
            ENGINE_TEXT,
            sentinelOutputs(),
            63,
        );
        if (model.reason !== null) throw new Error('expected a value');
        expect(
            model.decomposition.map(({ label, valueText }) => ({
                label,
                valueText,
            })),
        ).toEqual([
            {
                label: 'Average cost per attempt',
                valueText: '$140\u{A0}±\u{A0}$5',
            },
            {
                label: 'Chance to pass the eval',
                valueText: '40%\u{A0}±\u{A0}2.5%',
            },
            {
                label: 'Chance of a payout once funded',
                valueText: '60%\u{A0}±\u{A0}3%',
            },
            {
                label: 'Payouts per account that pays out',
                valueText: '2 (90 funded accounts)',
            },
            {
                label: 'Average payout',
                valueText: '$750 (90 funded accounts)',
            },
            {
                label: 'Payouts of a funded account in 63 days',
                valueText: '$900\u{A0}±\u{A0}$40',
            },
            {
                label: 'Pass rate to break even',
                valueText: '16% (200 simulations)',
            },
            {
                label: 'Payouts once funded, for each $1 of cost',
                valueText: '$6.43 (200 simulations)',
            },
        ]);
    });

    it('scales the funded value standard error by the copy accounts like the funded value itself', () => {
        const model = attemptEconomicsCardModel(
            TOOL_PAGES_TEXT,
            ENGINE_TEXT,
            sentinelOutputs({ copyAccounts: 3, costPerAttempt: 420 }),
            63,
        );
        if (model.reason !== null) throw new Error('expected a value');
        const row = model.decomposition.find((candidate) =>
            candidate.label.startsWith('Payouts of a funded account'),
        );
        expect(row?.valueText).toBe('$2,700\u{A0}±\u{A0}$120');
    });

    it('falls back to n when the engine carries no standard error for a row', () => {
        const base = sentinelOutputs();
        const model = attemptEconomicsCardModel(
            TOOL_PAGES_TEXT,
            ENGINE_TEXT,
            sentinelOutputs({
                estimates: {
                    ...base.estimates,
                    anyPayoutGivenFundedProbability: {
                        standardError: null,
                        value: 0.6,
                    },
                    expectedPayoutPerFundedAccount: {
                        standardError: null,
                        value: 900,
                    },
                },
            }),
            63,
        );
        if (model.reason !== null) throw new Error('expected a value');
        const byLabel = new Map(
            model.decomposition.map((row) => [row.label, row.valueText]),
        );
        expect(byLabel.get('Chance of a payout once funded')).toBe(
            '60% (90 funded accounts)',
        );
        expect(byLabel.get('Payouts of a funded account in 63 days')).toBe(
            '$900 (90 funded accounts)',
        );
    });

    it('gives every decomposition row a standard error or an n', () => {
        const model = attemptEconomicsCardModel(
            TOOL_PAGES_TEXT,
            ENGINE_TEXT,
            sentinelOutputs(),
            63,
        );
        if (model.reason !== null) throw new Error('expected a value');
        for (const row of model.decomposition) {
            expect(row.valueText).toMatch(/\u{A0}±\u{A0}.+|\(\d+ .*\)/u);
        }
    });

    it('explains the breakeven pass rate with the shared KPI text', () => {
        const model = attemptEconomicsCardModel(
            TOOL_PAGES_TEXT,
            ENGINE_TEXT,
            sentinelOutputs(),
            63,
        );
        if (model.reason !== null) throw new Error('expected a value');
        const row = model.decomposition.find(
            (candidate) => candidate.label === 'Pass rate to break even',
        );
        expect(row?.infoText).toBe(
            kpiDescription(TOOL_PAGES_TEXT, 'breakevenPassRate'),
        );
    });

    it('leaves the breakeven and the ratio rows empty, not n/a text, when the funded value is zero or the attempt costs nothing', () => {
        const free = attemptEconomicsCardModel(
            TOOL_PAGES_TEXT,
            ENGINE_TEXT,
            sentinelOutputs({ costPerAttempt: 0 }),
            63,
        );
        if (free.reason !== null) throw new Error('expected a value');
        expect(
            free.decomposition.find(
                (row) =>
                    row.label === 'Payouts once funded, for each $1 of cost',
            )?.valueText,
        ).toBeNull();
        const worthless = attemptEconomicsCardModel(
            TOOL_PAGES_TEXT,
            ENGINE_TEXT,
            sentinelOutputs({ expectedPayoutPerFundedAccount: 0 }),
            63,
        );
        if (worthless.reason !== null) throw new Error('expected a value');
        expect(
            worthless.decomposition.find(
                (row) => row.label === 'Pass rate to break even',
            )?.valueText,
        ).toBeNull();
    });

    it('fills the formula text from typed numeric fields only (PD-32 style sentinels)', () => {
        const model = attemptEconomicsCardModel(
            TOOL_PAGES_TEXT,
            ENGINE_TEXT,
            sentinelOutputs(),
            63,
        );
        if (model.reason !== null) throw new Error('expected a value');
        expect(model.formula).toBe(
            'Expected per attempt = 40% chance to pass the eval × $900 of payouts − $140 of cost = $220\u{A0}±\u{A0}$10',
        );
    });

    it('adds the live transfer cash per attempt to the formula so its terms sum to the printed EV', () => {
        const model = attemptEconomicsCardModel(
            TOOL_PAGES_TEXT,
            ENGINE_TEXT,
            sentinelOutputs({
                expectedLiveTransferCash: 60,
                expectedNetPerAttempt: 250,
            }),
            63,
        );
        if (model.reason !== null) throw new Error('expected a value');
        expect(model.formula).toBe(
            'Expected per attempt = 40% chance to pass the eval × $900 of payouts + $30 from live − $140 of cost = $250\u{A0}±\u{A0}$10',
        );
    });

    it('prints the breakeven pass rate and the ratio rows with the live transfer cash folded in on a live-transfer run', () => {
        const model = attemptEconomicsCardModel(
            TOOL_PAGES_TEXT,
            ENGINE_TEXT,
            sentinelOutputs({
                expectedLiveTransferCash: 60,
                expectedNetPerAttempt: 250,
            }),
            63,
        );
        if (model.reason !== null) throw new Error('expected a value');
        const byLabel = new Map(
            model.decomposition.map((row) => [row.label, row]),
        );
        expect(
            byLabel.get('Pass rate to break even (with money from live)')
                ?.valueText,
        ).toBe('14% (200 simulations)');
        expect(
            byLabel.get('Pass rate to break even (with money from live)')
                ?.infoText,
        ).toBe(kpiDescription(TOOL_PAGES_TEXT, 'breakevenPassRate'));
        expect(
            byLabel.get(
                'Payouts once funded, for each $1 of cost (with money from live)',
            )?.valueText,
        ).toBe('$6.96 (200 simulations)');
        expect(byLabel.has('Pass rate to break even')).toBe(false);
        expect(byLabel.has('Payouts once funded, for each $1 of cost')).toBe(
            false,
        );
    });

    it('makes the breakeven pass rate the pass rate where the printed EV identity is zero on a live-transfer run', () => {
        const model = attemptEconomicsCardModel(
            TOOL_PAGES_TEXT,
            ENGINE_TEXT,
            sentinelOutputs({
                expectedLiveTransferCash: 60,
                expectedNetPerAttempt: 250,
            }),
            63,
        );
        if (model.reason !== null) throw new Error('expected a value');
        const { economics } = model;
        const breakeven = economics.breakevenPassRate.value ?? NaN;
        const evAtBreakeven =
            breakeven * economics.fundedValue +
            (breakeven / economics.passProbability) *
                economics.liveTransferCashPerAttempt -
            economics.attemptCost;
        expect(evAtBreakeven).toBeCloseTo(0, 9);
    });

    it('labels funded value / attempt cost per dollar of cost', () => {
        const model = attemptEconomicsCardModel(
            TOOL_PAGES_TEXT,
            ENGINE_TEXT,
            sentinelOutputs(),
            63,
        );
        if (model.reason !== null) throw new Error('expected a value');
        expect(
            fundedValueToAttemptCostLabel(
                ENGINE_TEXT,
                model.economics.fundedValueToAttemptCost.value?.ratio ?? NaN,
            ),
        ).toBe('$6.43 for each $1 of cost');
    });

    it('carries no funded value to attempt cost ratio when the attempt costs nothing', () => {
        const model = attemptEconomicsCardModel(
            TOOL_PAGES_TEXT,
            ENGINE_TEXT,
            sentinelOutputs({
                costPerAttempt: 0,
                estimates: {
                    ...sentinelOutputs().estimates,
                    costPerAttempt: { standardError: 0, value: 0 },
                },
            }),
            63,
        );
        if (model.reason !== null) throw new Error('expected a value');
        expect(model.economics.fundedValueToAttemptCost.value).toBeNull();
        expect(model.economics.fundedValueToAttemptCost.reason).toBe(
            EconomicsReason.ZeroAttemptCost,
        );
    });

    it('leaves payouts per paid funded empty, not n/a text, when P(payout | funded) is zero', () => {
        const model = attemptEconomicsCardModel(
            TOOL_PAGES_TEXT,
            ENGINE_TEXT,
            sentinelOutputs({
                anyPayoutGivenFundedProbability: 0,
                estimates: {
                    ...sentinelOutputs().estimates,
                    anyPayoutGivenFundedProbability: {
                        standardError: 0,
                        value: 0,
                    },
                },
            }),
            63,
        );
        if (model.reason !== null) throw new Error('expected a value');
        const row = model.decomposition.find(
            (candidate) =>
                candidate.label === 'Payouts per account that pays out',
        );
        expect(row?.valueText).toBeNull();
    });

    it('leaves average payout empty, not n/a text, when payouts per funded account is zero', () => {
        const model = attemptEconomicsCardModel(
            TOOL_PAGES_TEXT,
            ENGINE_TEXT,
            sentinelOutputs({
                estimates: {
                    ...sentinelOutputs().estimates,
                    payoutsPerFundedAccount: { standardError: 0, value: 0 },
                },
                payoutsPerFundedAccount: 0,
            }),
            63,
        );
        if (model.reason !== null) throw new Error('expected a value');
        const row = model.decomposition.find(
            (candidate) => candidate.label === 'Average payout',
        );
        expect(row?.valueText).toBeNull();
    });

    it('carries a reason instead of a value on invalid input', () => {
        const model = attemptEconomicsCardModel(
            TOOL_PAGES_TEXT,
            ENGINE_TEXT,
            sentinelOutputs({ copyAccounts: 0 }),
            63,
        );
        expect(model.reason).not.toBeNull();
        if (model.reason === null) throw new Error('expected a reason');
        expect(model.reason).toContain('a figure is missing or not possible');
    });

    it('reports the InvalidInput reason from the shared economics text, not a duplicated string', () => {
        const model = attemptEconomicsCardModel(
            TOOL_PAGES_TEXT,
            ENGINE_TEXT,
            sentinelOutputs({ copyAccounts: 0 }),
            63,
        );
        expect(model.reasonCode).toBe(EconomicsReason.InvalidInput);
    });
});

import { describe, expect, it } from 'vitest';

import { formatCurrency, formatPercent } from '~/lib/format';
import {
    DayStopRuleKind,
    FirmId,
    InstrumentSymbol,
    MffuVariant,
    type Plan,
    type PositionSizingConfig,
    resolvePositionSizing,
    type SimInputs,
    type SimOutputs,
    simulate,
} from '~/lib/prop-calculator';
import { findFirm } from '~/lib/prop-calculator/firms';
import {
    buildFundedCandidates,
    FUNDED_SORT_KEYS,
    type FundedCandidate,
    FundedCandidateBuildKind,
    fundedRowCells,
    fundedSortDescription,
    FundedSortKey,
    type FundedSweepRow,
    runFundedCandidateSweep,
    sortFundedResults,
    survivorCount,
} from '~/lib/prop-calculator/optimize';

import { ENGINE_TEXT } from '../../../../stubs/engineText';
import { flatLabel, labelText } from '../../../../stubs/fundedCandidateLabels';

const stopRule = { kind: DayStopRuleKind.DayGreen } as const;

function baseSimInputs(overrides: Partial<SimInputs> = {}): SimInputs {
    return {
        fundedHorizonDays: 252,
        maxEvalDays: 40,
        plan: rapidEodPlan(),
        rebuyLagDays: 0,
        riskPerTrade: 250,
        rrRatio: 2,
        seed: 42,
        tradesPerDay: 4,
        trials: 100,
        winrate: 0.4,
        ...overrides,
    };
}

function candidatesFor(
    positionSizing: null | PositionSizingConfig,
    lists: {
        flat?: number[];
        fundedLadder?: null | number[];
        percent?: number[];
    },
): FundedCandidate[] {
    const build = buildFundedCandidates({
        fundedLadder: null,
        plan: null,
        positionSizing,
        stopRule,
        ...lists,
    });
    if (build.kind !== FundedCandidateBuildKind.Built) {
        throw new Error(`refused: ${build.refusal.kind}`);
    }
    return build.candidates;
}

function rapidEodPlan(): Plan {
    const plan = findFirm(FirmId.Mffu)?.findPlan({
        accountSize: 50_000,
        firm: FirmId.Mffu,
        variant: MffuVariant.RapidEod,
    });
    if (!plan) throw new Error('MFF Rapid EOD 50K plan not found');
    return plan;
}

function row(dollars: number, expectedNet: number, expectedMonthlyNet: number) {
    return {
        candidate: { label: flatLabel(dollars), overrides: {} },
        out: { expectedMonthlyNet, expectedNet },
    };
}

describe('FundedSortKey and FUNDED_SORT_KEYS', () => {
    it('keeps the CLI sort values and lists monthly first', () => {
        expect(FundedSortKey.Cycle).toBe('cycle');
        expect(FundedSortKey.Monthly).toBe('monthly');
        expect(FUNDED_SORT_KEYS).toStrictEqual([
            FundedSortKey.Monthly,
            FundedSortKey.Cycle,
        ]);
    });
});

describe('sortFundedResults', () => {
    const rows = [row(100, 100, 900), row(200, 300, 100), row(300, 200, 500)];

    it('ranks cycle descending on the per-cycle expected net', () => {
        expect(
            sortFundedResults(rows, FundedSortKey.Cycle).map((entry) =>
                labelText(entry.candidate.label),
            ),
        ).toStrictEqual(['Fixed $200', 'Fixed $300', 'Fixed $100']);
    });

    it('ranks monthly descending on the credit-inclusive expectedMonthlyNet (T32)', () => {
        expect(
            sortFundedResults(rows, FundedSortKey.Monthly).map((entry) =>
                labelText(entry.candidate.label),
            ),
        ).toStrictEqual(['Fixed $100', 'Fixed $300', 'Fixed $200']);
    });

    it('returns a sorted copy and leaves its input in place', () => {
        const input = [...rows];
        const sorted = sortFundedResults(input, FundedSortKey.Cycle);
        expect(sorted).not.toBe(input);
        expect(
            input.map((entry) => labelText(entry.candidate.label)),
        ).toStrictEqual(['Fixed $100', 'Fixed $200', 'Fixed $300']);
    });

    it.each(FUNDED_SORT_KEYS)(
        'keeps tied rows in input order under %s',
        (sort) => {
            const tied = [
                row(400, 50, 50),
                row(100, 90, 90),
                row(300, 50, 50),
                row(200, 50, 50),
            ];
            expect(
                sortFundedResults(tied, sort).map((entry) =>
                    labelText(entry.candidate.label),
                ),
            ).toStrictEqual([
                'Fixed $100',
                'Fixed $400',
                'Fixed $300',
                'Fixed $200',
            ]);
        },
    );
});

describe('runFundedCandidateSweep', () => {
    const base = baseSimInputs({ trials: 30 });

    it.each(FUNDED_SORT_KEYS)(
        'simulates every candidate over the base inputs and ranks them by %s',
        (sort) => {
            const candidates = candidatesFor(null, {
                flat: [150, 250, 400],
                fundedLadder: [400, 600],
            });
            const expected: FundedSweepRow[] = sortFundedResults(
                candidates.map((candidate) => ({
                    candidate,
                    out: simulate({ ...base, ...candidate.overrides }),
                })),
                sort,
            );
            const rows = runFundedCandidateSweep(base, candidates, sort);
            expect(rows).toStrictEqual(expected);
            expect(rows).toHaveLength(candidates.length);
        },
    );

    it('trades a 250/250/250/250 ladder at an NQ 10 point stop exactly like flat $250 (T33)', () => {
        const nqAtTen = resolvePositionSizing(InstrumentSymbol.NQ, 10);
        const sized = baseSimInputs({
            dayStop: stopRule,
            instrument: InstrumentSymbol.NQ,
            stopPoints: 10,
            trials: 40,
        });
        const [ladder] = runFundedCandidateSweep(
            sized,
            candidatesFor(nqAtTen, {
                flat: [],
                fundedLadder: [250, 250, 250, 250],
                percent: [],
            }),
            FundedSortKey.Monthly,
        );
        const [flat] = runFundedCandidateSweep(
            sized,
            candidatesFor(nqAtTen, { flat: [250], percent: [] }),
            FundedSortKey.Monthly,
        );
        expect(ladder && labelText(ladder.candidate.label)).toBe(
            'Ladder 250/250/250/250 (1/1/1/1 NQ = $200/$200/$200/$200)',
        );
        expect(flat && labelText(flat.candidate.label)).toBe(
            'Fixed $250 (1 NQ = $200)',
        );
        expect(ladder?.out).toStrictEqual(flat?.out);
    });
});

describe('survivorCount', () => {
    it.each([
        [0.25, 400, 100],
        [0, 400, 0],
        [0.054, 2000, 108],
        [0.0025, 200, 1],
    ])(
        'rounds a funded survival probability of %d over %d trials to %d',
        (fundedSurvivalProbability, trials, expected) => {
            expect(survivorCount({ fundedSurvivalProbability }, trials)).toBe(
                expected,
            );
            expect(expected).toBe(
                Math.round(fundedSurvivalProbability * trials),
            );
        },
    );
});

describe('fundedRowCells', () => {
    it('formats the seven CLI columns from their own SimOutputs fields', () => {
        const out = {
            ...simulate(baseSimInputs({ trials: 5 })),
            expectedHorizonCredit: 4012.4,
            expectedMonthlyNet: 7129.2,
            expectedMonthlyRealizedNet: 2356.3,
            expectedNet: 1987.1,
            fundedBustProbability: 0.25,
            fundedSurvivalProbability: 0.054,
        } satisfies SimOutputs;
        expect(
            fundedRowCells(ENGINE_TEXT, 'flat $1000', out, 2000),
        ).toStrictEqual([
            'flat $1000',
            formatCurrency(1987.1),
            formatCurrency(4012.4),
            formatCurrency(7129.2),
            formatCurrency(2356.3),
            formatPercent(0.25),
            '108/2000',
        ]);
        expect(
            fundedRowCells(ENGINE_TEXT, 'flat $1000', out, 2000).slice(1),
        ).toStrictEqual([
            '$1,987',
            '$4,012',
            '$7,129',
            '$2,356',
            '25%',
            '108/2000',
        ]);
    });
});

const MONTHLY_TAIL =
    'when you buy a new account after each one (252 funded days, 0 days in between, 21 trading days in a month).';

describe('fundedSortDescription', () => {
    it('describes the cycle ranking with the eval cap and funded horizon', () => {
        expect(
            fundedSortDescription(
                ENGINE_TEXT,
                FundedSortKey.Cycle,
                baseSimInputs(),
            ),
        ).toBe(
            'Sorted by net per cycle: up to 40 eval days and 252 funded days.',
        );
    });

    it('describes the monthly ranking for one account slot', () => {
        expect(
            fundedSortDescription(
                ENGINE_TEXT,
                FundedSortKey.Monthly,
                baseSimInputs(),
            ),
        ).toBe(`Sorted by net per month for one account, ${MONTHLY_TAIL}`);
    });

    it('names the copy-traded slots when --copy-accounts is above one', () => {
        expect(
            fundedSortDescription(
                ENGINE_TEXT,
                FundedSortKey.Monthly,
                baseSimInputs({ copyAccounts: 3 }),
            ),
        ).toBe(
            `Sorted by net per month for 3 copied accounts together, ${MONTHLY_TAIL}`,
        );
    });

    it('states the configured rebuy lag, and 0 when the input omits it', () => {
        expect(
            fundedSortDescription(
                ENGINE_TEXT,
                FundedSortKey.Monthly,
                baseSimInputs({ rebuyLagDays: 3 }),
            ),
        ).toContain(
            'Sorted by net per month for one account, when you buy a new account after each one (252 funded days, 3 days in between, 21 trading days in a month).',
        );
        expect(
            fundedSortDescription(
                ENGINE_TEXT,
                FundedSortKey.Monthly,
                baseSimInputs({ rebuyLagDays: undefined }),
            ),
        ).toContain(
            'Sorted by net per month for one account, when you buy a new account after each one (252 funded days, 0 days in between, 21 trading days in a month).',
        );
    });
});

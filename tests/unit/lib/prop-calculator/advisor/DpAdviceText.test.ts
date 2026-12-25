import { readdirSync, readFileSync } from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';

import { englishMessages } from '~/lib/i18n/messages/en';
import { dollars, FundedDpModelGapKind } from '~/lib/prop-calculator';
import {
    DpAdviceGap,
    type DpAdviceGapEntry,
    DpGateFailureCode,
    DpSamplesUnavailableReason,
} from '~/lib/prop-calculator/advisor/DpAdviceRow';
import {
    dpAdviceGapText,
    dpGateFailureText,
    dpMoney,
    dpOwnGapText,
    fundedDpModelGapClause,
    isFundedDpModelGap,
} from '~/lib/prop-calculator/advisor/DpAdviceText';

import { ENGINE_TEXT } from '../../../../stubs/engineText';
import { moduleGraphFrom } from '../../../importSpecifiers';

const DP_GATE_FAILURE_TEXT =
    englishMessages.propEngine.advisor.dpAdvice.gateFailure;

const DP_SAMPLES_UNAVAILABLE_TEXT =
    englishMessages.propEngine.advisor.dpAdvice.samplesUnavailable;

const SOURCE_ROOT = path.join(process.cwd(), 'src');
const TEXT_MODULE = path.join(
    SOURCE_ROOT,
    'lib',
    'prop-calculator',
    'advisor',
    'DpAdviceText.ts',
);
const MESSAGES_FILE = path.join(
    SOURCE_ROOT,
    'lib',
    'i18n',
    'messages',
    'en',
    'propEngine',
    'advisor',
    'dpAdvice.ts',
);
const DP_PREFIX = `${path.join(SOURCE_ROOT, 'lib', 'prop-calculator', 'advisor', 'dp')}${path.sep}`;
const FORBIDDEN_FILES = new Set(
    [
        'AverageRewardSolver.ts',
        'FundedDpModelGaps.ts',
        'FundedStateValue.ts',
    ].map((file) =>
        path.join(SOURCE_ROOT, 'lib', 'prop-calculator', 'core', file),
    ),
);

const FUNDED_GAPS = [
    {
        kind: FundedDpModelGapKind.CalendarWeekInactivityIgnored,
        message: 'closes its funded phase for an empty calendar week',
    },
    {
        kind: FundedDpModelGapKind.FundedGridSaturationHigh,
        shareAtOrAboveTop: 0.025,
    },
    {
        kind: FundedDpModelGapKind.LifetimeDollarCapIgnored,
        maxLifetimePayoutDollars: dollars(100_000),
    },
    {
        fromPayoutIndex: 4,
        kind: FundedDpModelGapKind.PayoutCountTierBeyondRegimeCap,
        payoutRegimeCap: 3,
    },
    { kind: FundedDpModelGapKind.PayoutFloorReleaseUnvalidated },
    { kind: FundedDpModelGapKind.PayoutTriggeredLockPreLockOffsetSaturates },
] as const;

const OWN_GAPS = [
    { kind: DpAdviceGap.ConsistencyGridTruncates, lockedTopCents: 450_000 },
    { kind: DpAdviceGap.ContinuousRiskAssumed },
    { kind: DpAdviceGap.DayStopRuleNotModeled },
    {
        drawdownCents: 250_050,
        kind: DpAdviceGap.EvalGridMisaligned,
        stepCents: 10_000,
    },
    { kind: DpAdviceGap.StateAtGridTop },
] as const;

function filesContaining(fragment: string): string[] {
    return sourceFiles(SOURCE_ROOT).filter((file) =>
        readFileSync(file, 'utf8').includes(fragment),
    );
}

function sourceFiles(directory: string): string[] {
    return readdirSync(directory, { recursive: true, withFileTypes: true })
        .filter((entry) => entry.isFile() && /\.tsx?$/.test(entry.name))
        .map((entry) => path.join(entry.parentPath, entry.name));
}

describe('the DP text module is browser-safe (F-147)', () => {
    const graph = moduleGraphFrom(TEXT_MODULE, SOURCE_ROOT);

    it('never reaches the DP solver files', () => {
        expect(graph.files.filter((file) => FORBIDDEN_FILES.has(file))).toEqual(
            [],
        );
    });

    it('never reaches advisor/dp or a node: module', () => {
        expect(graph.files.some((file) => file.startsWith(DP_PREFIX))).toBe(
            false,
        );
        expect(graph.externalSpecifiers).toEqual([]);
    });
});

describe('the gate failure texts', () => {
    it('word every failure code once', () => {
        for (const code of Object.values(DpGateFailureCode)) {
            const text = ENGINE_TEXT.t(`advisor.dpAdvice.gateFailure.${code}`);
            expect(text.length, code).toBeGreaterThan(0);
        }
        expect(
            Object.keys(DP_GATE_FAILURE_TEXT).toSorted((a, b) =>
                a.localeCompare(b),
            ),
        ).toEqual(
            Object.values(DpGateFailureCode).toSorted((a, b) =>
                a.localeCompare(b),
            ),
        );
    });

    it('append the stored result text after a colon, and say nothing more without one', () => {
        expect(
            dpGateFailureText(ENGINE_TEXT, DpGateFailureCode.NoGateRun, null),
        ).toBe('this plan has not been checked');
        expect(
            dpGateFailureText(
                ENGINE_TEXT,
                DpGateFailureCode.BelowBestFlat,
                '0.99× the best fixed risk (credit-free)',
            ),
        ).toBe(
            'a fixed risk does better: 0.99× the best fixed risk (credit-free)',
        );
        expect(
            dpGateFailureText(
                ENGINE_TEXT,
                DpGateFailureCode.SolveNotConverged,
                'solve-cap-reached',
            ),
        ).toBe('the check was not finished: stopped too early');
    });
});

describe('the samples-unavailable texts', () => {
    it('word every reason', () => {
        expect(
            Object.keys(DP_SAMPLES_UNAVAILABLE_TEXT).toSorted((a, b) =>
                a.localeCompare(b),
            ),
        ).toEqual(
            Object.values(DpSamplesUnavailableReason).toSorted((a, b) =>
                a.localeCompare(b),
            ),
        );
    });
});

describe('the gap texts', () => {
    it.each([
        [
            OWN_GAPS[0],
            'balances with more than $4,500 above the drawdown limit count as $4,500',
        ],
        [OWN_GAPS[1], 'risks are not rounded to whole contracts'],
        [OWN_GAPS[2], 'your rule to stop for the day does not count'],
        [
            OWN_GAPS[3],
            'the eval drawdown of $2,500.50 does not divide evenly by $100',
        ],
        [OWN_GAPS[4], 'your balance is higher than was calculated'],
    ])('words the own gap %j', (gap, text) => {
        expect(dpOwnGapText(ENGINE_TEXT, gap)).toBe(text);
        expect(dpAdviceGapText(ENGINE_TEXT, gap)).toBe(text);
    });

    it('words every funded model gap as a clause, and the web sentence is that clause behind "This plan:"', () => {
        for (const gap of FUNDED_GAPS) {
            const clause = fundedDpModelGapClause(ENGINE_TEXT, gap);
            expect(clause.length, gap.kind).toBeGreaterThan(0);
            expect(dpAdviceGapText(ENGINE_TEXT, gap), gap.kind).toBe(
                `This plan: ${clause}.`,
            );
        }
        expect(fundedDpModelGapClause(ENGINE_TEXT, FUNDED_GAPS[1])).toContain(
            '2.5%',
        );
        expect(fundedDpModelGapClause(ENGINE_TEXT, FUNDED_GAPS[2])).toContain(
            '$100,000',
        );
        expect(fundedDpModelGapClause(ENGINE_TEXT, FUNDED_GAPS[3])).toContain(
            'the payout limit changes at payout 5, but only the first 3 payouts count',
        );
    });

    it('never points at a CLI output line, since the web shows the same text', () => {
        for (const gap of FUNDED_GAPS) {
            expect(
                fundedDpModelGapClause(ENGINE_TEXT, gap),
                gap.kind,
            ).not.toMatch(/\bbelow\b/);
        }
    });

    it('tells the own gaps from the funded gaps', () => {
        const all: readonly DpAdviceGapEntry[] = [...FUNDED_GAPS, ...OWN_GAPS];
        expect(all.filter((gap) => isFundedDpModelGap(gap))).toEqual(
            FUNDED_GAPS,
        );
    });

    it('formats cents as dollars with cents', () => {
        expect(dpMoney(ENGINE_TEXT, 250_050)).toBe('$2,500.50');
    });
});

describe('one copy of each DP text table (PT-30e)', () => {
    const fragments = [
        ...Object.values(DP_GATE_FAILURE_TEXT),
        ...Object.values(DP_SAMPLES_UNAVAILABLE_TEXT),
        'in total, which does not count here',
        'the payout limit changes at payout',
        'the drawdown limit only stays put after the first payout, which makes this result a bit too low',
        'after a payout the drawdown limit goes back to the start, which makes this result a bit too high',
        'of the funded days the balance is higher than was calculated',
    ];

    it.each(fragments.map((fragment) => [fragment]))(
        'defines %j in the English DP messages only',
        (fragment) => {
            expect(filesContaining(fragment)).toEqual([MESSAGES_FILE]);
        },
    );
});

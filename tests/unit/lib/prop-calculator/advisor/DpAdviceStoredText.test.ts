import { describe, expect, it } from 'vitest';

import {
    DpGateFailureCode,
    dpGateFailureText,
    DpGateMetric,
    type DpGateResult,
    DpGateResultKind,
    dpIneligibilityText,
    DpIneligibleKind,
    storedDpGaps,
    storedDpIneligibilityText,
    writtenDpGateResult,
    writtenDpIneligibility,
} from '~/lib/prop-calculator/advisor';
import { dpAdviceGapsSchema } from '~/lib/prop-calculator/advisor/DpAdviceRow';
import { readDpGateResult } from '~/lib/prop-calculator/advisor/DpAdviceStoredText';
import { dpAdviceGapText } from '~/lib/prop-calculator/advisor/DpAdviceText';
import { FundedDpModelGapKind } from '~/lib/prop-calculator/core';

import { DUTCH_ENGINE_TEXT, ENGINE_TEXT } from '../../../../stubs/engineText';

const GATE_RESULTS: Readonly<Record<DpGateResultKind, DpGateResult>> = {
    [DpGateResultKind.BelowFlat]: {
        kind: DpGateResultKind.BelowFlat,
        metric: DpGateMetric.CreditFree,
        ratio: 0.99,
    },
    [DpGateResultKind.BelowFlatAmounts]: {
        dp: -1234,
        flat: 12_500,
        kind: DpGateResultKind.BelowFlatAmounts,
        metric: DpGateMetric.CreditInclusive,
    },
    [DpGateResultKind.Cushion]: {
        dp: 1500,
        flat: 2000,
        kind: DpGateResultKind.Cushion,
    },
    [DpGateResultKind.ExitCode]: { code: 1, kind: DpGateResultKind.ExitCode },
    [DpGateResultKind.Iterations]: {
        count: 3,
        kind: DpGateResultKind.Iterations,
        minimum: 40,
    },
    [DpGateResultKind.SolveCapReached]: {
        kind: DpGateResultKind.SolveCapReached,
    },
    [DpGateResultKind.UnconvergedLevels]: {
        count: 1,
        kind: DpGateResultKind.UnconvergedLevels,
    },
};

const UNKNOWN_SENTENCE = 'a sentence no version of the solver has written';

describe('DP advice texts in the database', () => {
    it.each(Object.values(GATE_RESULTS))(
        'are the English sentence, read back without loss: $kind',
        (result) => {
            const stored = writtenDpGateResult(result);
            expect(readDpGateResult(stored)).toEqual(result);
        },
    );

    it('are shown in the language of the reader', () => {
        const stored = '0.99x best flat (credit-free)';
        expect(
            dpGateFailureText(
                ENGINE_TEXT,
                DpGateFailureCode.BelowBestFlat,
                stored,
            ),
        ).toBe(
            'a fixed risk does better: 0.99× the best fixed risk (paid out)',
        );
        expect(
            dpGateFailureText(
                DUTCH_ENGINE_TEXT,
                DpGateFailureCode.BelowBestFlat,
                stored,
            ),
        ).toBe(
            'een vast risico doet het beter: 0,99× het beste vaste risico (uitbetaald)',
        );
    });

    it.each(Object.values(DpIneligibleKind))(
        'translate a stored refusal: %s',
        (kind) => {
            const refusal = { kind, planLabel: 'Apex 50K: EOD' };
            const stored = writtenDpIneligibility(refusal);
            expect(storedDpIneligibilityText(ENGINE_TEXT, stored)).toBe(
                dpIneligibilityText(ENGINE_TEXT, refusal),
            );
            expect(storedDpIneligibilityText(DUTCH_ENGINE_TEXT, stored)).toBe(
                dpIneligibilityText(DUTCH_ENGINE_TEXT, refusal),
            );
        },
    );

    it('keep the calendar-week gap in the shape every version can parse', () => {
        const gap = {
            kind: FundedDpModelGapKind.CalendarWeekInactivityIgnored,
            sessionsPerWeek: 5,
        } as const;
        const stored = storedDpGaps([gap]);
        expect(stored).toEqual([
            {
                kind: gap.kind,
                message:
                    'closes its funded phase for an empty 5-session calendar week',
            },
        ]);
        const [read] = dpAdviceGapsSchema.parse(stored);
        if (read === undefined) throw new Error('expected a gap');
        expect(dpAdviceGapText(DUTCH_ENGINE_TEXT, read)).toBe(
            dpAdviceGapText(DUTCH_ENGINE_TEXT, gap),
        );
    });

    it('are shown as they were stored when the sentence is not known', () => {
        expect(
            storedDpIneligibilityText(DUTCH_ENGINE_TEXT, UNKNOWN_SENTENCE),
        ).toBe(UNKNOWN_SENTENCE);
        expect(
            dpGateFailureText(
                DUTCH_ENGINE_TEXT,
                DpGateFailureCode.BelowBestFlat,
                UNKNOWN_SENTENCE,
            ),
        ).toContain(UNKNOWN_SENTENCE);
        const [gap] = dpAdviceGapsSchema.parse([
            {
                kind: FundedDpModelGapKind.CalendarWeekInactivityIgnored,
                message: UNKNOWN_SENTENCE,
            },
        ]);
        if (gap === undefined) throw new Error('expected a gap');
        expect(dpAdviceGapText(ENGINE_TEXT, gap)).toBe(
            `This plan: ${UNKNOWN_SENTENCE}.`,
        );
    });
});

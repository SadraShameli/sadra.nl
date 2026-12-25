import { readFileSync } from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';

import {
    compoundStartDollarsOf,
    tradingEdgePlausibilityNote,
} from '~/app/[locale]/(dashboard)/profile/prop-calculator/_components/TradingInputs';
import { formatCurrency } from '~/lib/format';
import { DEFAULT_RULEBOOK } from '~/lib/prop-calculator/advisor';
import { fraction, TRADING_DAYS_PER_MONTH } from '~/lib/prop-calculator/core';
import {
    compoundedMultiple,
    kellyGrowthPerTrade,
} from '~/lib/prop-calculator/economics';

import { ENGINE_TEXT } from '../../../stubs/engineText';
import { EM_DASH } from '../../proseDashes';

const COMPONENTS_ROOT = path.join(
    process.cwd(),
    'src',
    'app',
    '[locale]',
    '(dashboard)',
    'profile',
    'prop-calculator',
    '_components',
);

function componentSource(): string {
    return readFileSync(
        path.join(COMPONENTS_ROOT, 'TradingInputs.tsx'),
        'utf8',
    );
}

describe('tradingEdgePlausibilityNote (F-V22)', () => {
    it('shows no note for the default 40% winrate at 1:2, a typical edge', () => {
        expect(
            tradingEdgePlausibilityNote(
                ENGINE_TEXT,
                DEFAULT_RULEBOOK.strategy.winrate,
                DEFAULT_RULEBOOK.strategy.rr,
            ),
        ).toBeNull();
    });

    it('flags an implausible edge, naming the level, the R value and both entered inputs', () => {
        const note = tradingEdgePlausibilityNote(ENGINE_TEXT, 0.9, 2);
        expect(note).not.toBeNull();
        expect(note).toContain('Too good to be true');
        expect(note).toContain('90%');
        expect(note).toContain('2:1');
        expect(note).toContain('+1.7R');
    });

    it('flags a strong edge between the typical and strong thresholds', () => {
        const note = tradingEdgePlausibilityNote(ENGINE_TEXT, 0.5, 2, {
            strongMaxExpectancyR: 0.6,
            typicalMaxExpectancyR: 0.3,
        });
        expect(note).toContain('Strong');
    });

    it('flags a no-edge system at or below breakeven', () => {
        const note = tradingEdgePlausibilityNote(ENGINE_TEXT, 0.3, 1);
        expect(note).toContain('You lose money');
    });

    it('names no internal ticket and no second source for a 90% edge at 1:2', () => {
        const note = tradingEdgePlausibilityNote(ENGINE_TEXT, 0.9, 2);
        expect(note).not.toContain('QV-20');
        expect(note).not.toContain('trading skill');
        expect(note).not.toContain('+0.26R');
    });

    it("adds the trading skill's +0.26R in plain words when the flagged edge is 40% at 1:2", () => {
        const note = tradingEdgePlausibilityNote(ENGINE_TEXT, 0.4, 2, {
            strongMaxExpectancyR: 0.15,
            typicalMaxExpectancyR: 0.1,
        });
        expect(note).toContain(
            '+0.2R per trade with a win rate of 40% and 2:1',
        );
        expect(note).toContain('With the standard rules it would be +0.26R.');
        expect(note).not.toContain('QV-20');
    });

    it('has no em dash', () => {
        const note = tradingEdgePlausibilityNote(ENGINE_TEXT, 0.9, 2);
        expect(note).not.toContain(EM_DASH);
    });

    it('is what TradingInputs renders next to the reward-to-risk slider', () => {
        const source = componentSource();
        const noteAt = source.indexOf(
            '<WarningNote>{plausibilityNote}</WarningNote>',
        );
        const rrSliderAt = source.indexOf('id="rr-ratio-label"');
        const tradesPerDayAt = source.indexOf('id="trades-per-day"');
        expect(noteAt).toBeGreaterThan(rrSliderAt);
        expect(noteAt).toBeLessThan(tradesPerDayAt);
        expect(source).toContain('const plausibilityNote = ');
        expect(source).toContain('tradingEdgePlausibilityNote(');
    });
});

describe('tradingEdgePlausibilityNote Kelly growth and pace (F-V22, PT-86)', () => {
    const growth = kellyGrowthPerTrade(fraction(0.7), 1).value ?? NaN;
    const multiple =
        compoundedMultiple(growth, 3 * TRADING_DAYS_PER_MONTH).value ?? NaN;

    it('shows the growth per trade, labelled information, for a 70% edge at 1:1', () => {
        const note = tradingEdgePlausibilityNote(ENGINE_TEXT, 0.7, 1);
        expect(note).toContain(
            `${(Math.expm1(growth) * 100).toFixed(2)}% per trade`,
        );
        expect(note).toContain('Kelly would grow your own money by');
        expect(note).not.toContain('compounds to');
    });

    it('shows the one-month multiple at the entered trades per day', () => {
        const note = tradingEdgePlausibilityNote(
            ENGINE_TEXT,
            0.7,
            1,
            DEFAULT_RULEBOOK.plausibility,
            { tradesPerDay: 3 },
        );
        expect(note).toContain('3 trades a day');
        expect(note).toContain(
            `with a win rate of 70% and 1:1 (normal is up to +0.3R, strong up to +0.35R). Kelly would grow your own money by 8.58% per trade; with 3 trades a day for 21 trading days it becomes ${multiple.toLocaleString('en-US', { maximumFractionDigits: 2 })}×`,
        );
    });

    it('shows the amount from a 5,000 start', () => {
        const note = tradingEdgePlausibilityNote(
            ENGINE_TEXT,
            0.7,
            1,
            DEFAULT_RULEBOOK.plausibility,
            { compoundStartDollars: 5000, tradesPerDay: 3 },
        );
        expect(note).toContain(formatCurrency(5000 * multiple));
    });

    it('says more than 1,000x and drops the amount once a month compounds past the cap', () => {
        const note = tradingEdgePlausibilityNote(
            ENGINE_TEXT,
            0.9,
            2,
            DEFAULT_RULEBOOK.plausibility,
            { compoundStartDollars: 5000, tradesPerDay: 4 },
        );
        expect(note).toContain(
            'with a win rate of 90% and 2:1 (normal is up to +0.3R, strong up to +0.35R). Kelly would grow your own money by 102.23% per trade; with 4 trades a day for 21 trading days it becomes more than 1,000×',
        );
        expect(note).not.toContain('would become');
        expect(note).not.toContain(formatCurrency(5000));
    });

    it('shows no note for a typical edge even with a pace and a start', () => {
        expect(
            tradingEdgePlausibilityNote(
                ENGINE_TEXT,
                DEFAULT_RULEBOOK.strategy.winrate,
                DEFAULT_RULEBOOK.strategy.rr,
                DEFAULT_RULEBOOK.plausibility,
                { compoundStartDollars: 5000, tradesPerDay: 4 },
            ),
        ).toBeNull();
    });

    it.each([
        ['', undefined],
        [' '.repeat(3), undefined],
        ['abc', undefined],
        ['0', undefined],
        ['-50', undefined],
        ['5000', 5000],
        ['5,000', 5000],
        ['17,5', undefined],
        [' 2500.5 ', 2500.5],
    ])('reads the compounding start %j as %s', (text, expected) => {
        expect(compoundStartDollarsOf(text)).toBe(expected);
    });

    it('keeps the compounding start card-local: an empty text field that is not stored', () => {
        const source = componentSource();
        expect(source).toContain("t('inputs.compoundingStart')");
        expect(source).toContain("useState('')");
        expect(source).toContain('tradesPerDay');
        expect(source).not.toContain('onCompoundStartChange');
    });
});

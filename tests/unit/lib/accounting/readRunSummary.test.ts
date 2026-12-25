import { describe, expect, it } from 'vitest';

import { readRunSummary } from '~/lib/accounting/runs/readRunSummary';

const SUMMARY = {
    bookingsCount: 3,
    missingBankCurrencies: ['USD'],
    skippedCurrency: 1,
    skippedNoBank: 0,
    totalEur: 42.5,
    unknownsCount: 2,
};

describe('readRunSummary', () => {
    it('hands back a complete summary', () => {
        expect(readRunSummary(SUMMARY)).toEqual(SUMMARY);
    });

    it('keeps the saved reason, so it can be shown in either language', () => {
        const summary = { ...SUMMARY, errorText: 'error-text:[]' };
        expect(readRunSummary(summary)).toEqual(summary);
    });

    it('keeps which sources failed and which were chosen', () => {
        const summary = {
            ...SUMMARY,
            failedSourceIds: ['wise'],
            sourceIds: ['wise'],
        };
        expect(readRunSummary(summary)).toEqual(summary);
    });

    it.each([
        ['null', null],
        ['empty', {}],
        ['older', { bookingsCount: 3 }],
        ['damaged', { ...SUMMARY, totalEur: 'a lot' }],
    ])('is null for a %s summary', (_name, stored) => {
        expect(readRunSummary(stored)).toBeNull();
    });
});

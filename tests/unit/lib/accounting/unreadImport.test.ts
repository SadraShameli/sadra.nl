import { describe, expect, it } from 'vitest';

import type { RunStatus, RunSummary } from '~/lib/accounting/runs/types';

import {
    type ImportRecord,
    unreadImports,
} from '~/lib/accounting/runs/unreadImport';

const CONNECTIONS = new Set(['csv', 'wise']);

const COMPLETE: RunSummary = {
    bookingsCount: 1,
    failedSourceIds: [],
    missingBankCurrencies: [],
    skippedCurrency: 0,
    skippedNoBank: 0,
    sourceIds: ['wise'],
    totalEur: 1,
    unknownsCount: 0,
};

const WISE_FAILED = { failedSourceIds: ['wise'] };

function importFrom(
    startDate: string,
    summary: Partial<RunSummary> = {},
    status: RunStatus = 'posted',
): ImportRecord {
    return {
        apiCredentialIds: ['wise'],
        startDate,
        status,
        summary: { ...COMPLETE, ...summary },
    };
}

function shownDates(...newestFirst: readonly ImportRecord[]): string[] {
    return unreadImports(newestFirst, CONNECTIONS).map(
        ({ startDate }) => startDate,
    );
}

describe('unreadImports', () => {
    it.each([
        ['unknown names', { unknownsCount: 3 }, { unknownNames: 3 }],
        ['a failed source', WISE_FAILED, { failedSources: 1 }],
        ['no bank account', { skippedNoBank: 2 }, { skippedNoBank: 2 }],
    ])('names an import with %s and its reason', (_name, summary, reason) => {
        expect(
            unreadImports([importFrom('2026-01-01', summary)], CONNECTIONS),
        ).toEqual([
            {
                failedSources: 0,
                skippedNoBank: 0,
                startDate: '2026-01-01',
                unknownNames: 0,
                ...reason,
            },
        ]);
    });

    it.each(['failed', 'planned', 'posting'] as const)(
        'leaves out an import that is %s, because it put nothing in the books',
        (status) => {
            const missed = { ...WISE_FAILED, unknownsCount: 1 };

            expect(
                shownDates(importFrom('2026-01-01', missed, status)),
            ).toEqual([]);
            expect(
                shownDates(importFrom('2026-01-01', missed, 'partial')),
            ).toHaveLength(1);
        },
    );

    it('does not let a name that never gets a rule hide a failed source', () => {
        expect(
            shownDates(
                importFrom('2026-12-02', WISE_FAILED),
                importFrom('2025-01-01', { unknownsCount: 1 }),
            ),
        ).toEqual(['2026-12-02', '2025-01-01']);
    });

    it('solves a failed source once it was read, whatever names were unknown', () => {
        expect(
            unreadImports(
                [
                    importFrom('2026-01-01', { unknownsCount: 4 }),
                    importFrom('2026-01-01', {
                        ...WISE_FAILED,
                        unknownsCount: 1,
                    }),
                ],
                CONNECTIONS,
            ),
        ).toEqual([
            {
                failedSources: 0,
                skippedNoBank: 0,
                startDate: '2026-01-01',
                unknownNames: 4,
            },
        ]);
    });

    it.each([
        ['failed again', '2026-01-01', WISE_FAILED],
        ['started later', '2026-01-02', {}],
        ['read another source', '2026-01-01', { sourceIds: ['csv'] }],
    ])('keeps a failed source when the next import %s', (_name, date, next) => {
        expect(
            shownDates(
                importFrom(date, next),
                importFrom('2026-01-01', WISE_FAILED),
            ),
        ).toContain('2026-01-01');
    });

    it.each([
        ['unknown names', { unknownsCount: 1 }],
        ['a missing bank account', { skippedNoBank: 1 }],
    ])('solves %s by a later import without them', (_name, missed) => {
        const first = importFrom('2026-01-01', missed);

        expect(shownDates(importFrom('2025-12-01'), first)).toEqual([]);
        expect(shownDates(importFrom('2026-02-01'), first)).toHaveLength(1);
        expect(shownDates(first, importFrom('2026-01-01'))).toHaveLength(1);
        expect(
            shownDates(importFrom('2026-01-01', { sourceIds: ['csv'] }), first),
        ).toHaveLength(1);
    });

    it('waits until a later import with bookings is posted', () => {
        const missed = importFrom('2026-01-01', WISE_FAILED);

        for (const status of ['failed', 'partial', 'planned'] as const) {
            expect(
                shownDates(importFrom('2026-01-01', {}, status), missed),
            ).toEqual(['2026-01-01']);
        }
        expect(
            shownDates(
                importFrom('2026-01-01', { bookingsCount: 0 }, 'planned'),
                missed,
            ),
        ).toEqual([]);
    });

    it('does not wait for a source whose connection is gone', () => {
        expect(
            shownDates(
                importFrom('2026-01-01', {
                    failedSourceIds: ['deleted'],
                    sourceIds: ['deleted', 'wise'],
                }),
            ),
        ).toEqual([]);
    });

    it('shows at most three, failed sources first, and the same gap once', () => {
        const unknown = { unknownsCount: 1 };

        expect(
            shownDates(
                importFrom('2026-05-01', unknown),
                importFrom('2026-05-01', unknown),
                importFrom('2026-04-01', unknown),
                importFrom('2026-03-01', unknown),
                importFrom('2026-02-01', {
                    failedSourceIds: ['csv'],
                    sourceIds: ['csv'],
                }),
            ),
        ).toEqual(['2026-02-01', '2026-05-01', '2026-04-01']);
    });

    it('skips a summary that cannot be read', () => {
        expect(
            shownDates({ ...importFrom('2026-01-01'), summary: null }),
        ).toEqual([]);
    });
});

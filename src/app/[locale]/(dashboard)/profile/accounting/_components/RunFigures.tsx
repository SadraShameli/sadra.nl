'use client';

import type { Booking } from '~/lib/accounting/core/types';

import { MissingValue } from '~/components/MissingValue';
import { StatStrip } from '~/components/StatStrip';
import { bookingTotals } from '~/lib/accounting/core/bookingTotals';
import { useText } from '~/lib/i18n/useText';

export interface RunFindings {
    readonly skipped: number;
    readonly unknownNames: number;
    readonly unknownTransactions?: number;
}

export function RunFigures({
    bookings,
    findings,
}: {
    readonly bookings: readonly Booking[];
    readonly findings: null | RunFindings;
}) {
    const { format, t } = useText('accounting.bookings.totals');
    const { inEur, outEur, resultEur } = bookingTotals(bookings);
    return (
        <StatStrip
            items={[
                {
                    id: 'bookings',
                    label: t('bookings'),
                    value: format.count(bookings.length),
                },
                { id: 'in', label: t('in'), value: format.euros(inEur) },
                { id: 'out', label: t('out'), value: format.euros(outEur) },
                {
                    id: 'result',
                    label: t('result'),
                    value: format.signedAmount(resultEur, 'EUR'),
                },
                {
                    caption:
                        findings?.unknownTransactions === undefined
                            ? undefined
                            : t('unknownTransactions', {
                                  count: findings.unknownTransactions,
                              }),
                    id: 'unknown',
                    label: t('unknown'),
                    value:
                        findings === null ? (
                            <MissingValue />
                        ) : (
                            format.count(findings.unknownNames)
                        ),
                },
                {
                    id: 'skipped',
                    label: t('skipped'),
                    value:
                        findings === null ? (
                            <MissingValue />
                        ) : (
                            format.count(findings.skipped)
                        ),
                },
            ]}
        />
    );
}

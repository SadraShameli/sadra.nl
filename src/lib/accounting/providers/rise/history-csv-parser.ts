import type { RawTransaction } from '~/lib/accounting/core/types';

import { currencyCodeSchema } from '~/lib/accounting/core/currency';
import { isoDateSchema } from '~/lib/accounting/core/date';
import { ExplainedError } from '~/lib/accounting/core/ExplainedError';
import { CsvTable } from '~/lib/accounting/providers/csv-table';
import { errorText } from '~/lib/i18n/ErrorText';

const COLUMNS = {
    amount: 'Amount',
    currency: 'Currency',
    date: 'Date',
    entity: 'Entity',
    externalId: 'External ID',
    invoiceTo: 'Invoice To',
    type: 'Type',
} as const;

const REQUIRED_COLUMNS = [
    COLUMNS.amount,
    COLUMNS.currency,
    COLUMNS.date,
    COLUMNS.entity,
    COLUMNS.type,
];

const PAYMENT_TYPE = 'Payment';

const MONTHS: ReadonlyMap<string, string> = new Map(
    [
        'Jan',
        'Feb',
        'Mar',
        'Apr',
        'May',
        'Jun',
        'Jul',
        'Aug',
        'Sep',
        'Oct',
        'Nov',
        'Dec',
    ].map((name, index) => [name, String(index + 1).padStart(2, '0')]),
);

const DATE_PATTERN = /^(?<month>[A-Z][a-z]{2}) (?<day>\d{2}), (?<year>\d{4})\b/;

const ADDRESS_START = /,\s*\d/;

const BYTE_ORDER_MARK = String.fromCodePoint(0xfe_ff);

export class RiseHistoryCsvParser {
    static isHistoryHeader(content: string): boolean {
        const header = (content.split(/\r?\n/, 1)[0] ?? '').replace(
            BYTE_ORDER_MARK,
            '',
        );
        const columns = new Set(
            header.split(',').map((c) => c.replaceAll('"', '')),
        );
        return columns.has(COLUMNS.type) && columns.has(COLUMNS.entity);
    }

    parse(content: string): RawTransaction[] {
        const rows = CsvTable.parse(content, 'Rise history', REQUIRED_COLUMNS);

        const txns: RawTransaction[] = [];
        for (const row of rows) {
            if (row[COLUMNS.type]?.trim() !== PAYMENT_TYPE) continue;

            const payer = payerOf(row);
            const amountRaw = row[COLUMNS.amount]?.trim() ?? '';
            const amount = Number(amountRaw);
            if (amountRaw === '' || !Number.isFinite(amount)) {
                throw new ExplainedError(
                    errorText('accounting.riseHistoryAmountUnreadable', {
                        amount: amountRaw,
                        payer,
                    }),
                );
            }
            if (amount <= 0) continue;

            const dateRaw = row[COLUMNS.date]?.trim() ?? '';
            const parts = DATE_PATTERN.exec(dateRaw)?.groups;
            const month = MONTHS.get(parts?.month ?? '');
            if (parts === undefined || month === undefined) {
                throw new ExplainedError(
                    errorText('accounting.riseHistoryDateUnreadable', {
                        date: dateRaw,
                        payer,
                    }),
                );
            }
            const date = isoDateSchema.parse(
                `${parts.year}-${month}-${parts.day}`,
            );

            const externalId = row[COLUMNS.externalId]?.trim() ?? '';
            txns.push({
                date,
                direction: 'IN',
                merchant: payer,
                sourceAmount: amount,
                sourceCurrency: currencyCodeSchema.parse(
                    row[COLUMNS.currency]?.trim(),
                ),
                sourceFee: 0,
                sourceFeeCurrency: null,
                sourceId: 'rise-csv',
                txnId: `rise:${externalId === '' ? `${date}:${amount.toFixed(2)}:${payer}` : externalId}`,
            });
        }
        return txns;
    }
}

function payerOf(row: Record<string, string>): string {
    const invoiceTo = row[COLUMNS.invoiceTo]?.trim() ?? '';
    if (invoiceTo === '') return row[COLUMNS.entity]?.trim() ?? '';
    const addressAt = invoiceTo.search(ADDRESS_START);
    return addressAt === -1 ? invoiceTo : invoiceTo.slice(0, addressAt).trim();
}

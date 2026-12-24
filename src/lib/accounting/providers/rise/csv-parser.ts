import type { RawTransaction } from '~/lib/accounting/core/types';

import { currencyCodeSchema } from '~/lib/accounting/core/currency';
import { isoDateSchema } from '~/lib/accounting/core/date';
import { ExplainedError } from '~/lib/accounting/core/ExplainedError';
import { CsvTable } from '~/lib/accounting/providers/csv-table';
import { RiseHistoryCsvParser } from '~/lib/accounting/providers/rise/history-csv-parser';
import { errorText } from '~/lib/i18n/ErrorText';

const COLUMNS = {
    amount: 'Amount',
    date: 'Date',
    description: 'Description',
} as const;

const BALANCE_CURRENCY = currencyCodeSchema.parse('USD');

const INCOMING_PATTERN =
    /^Paid from (?<payer>\S+)(?:\s+riseid:\s*\S+)?(?:\s+on tx:\s*(?<hash>0x[\da-fA-F]+))?/;

const DATE_PATTERN = /^(?<year>\d{4})\/(?<month>\d{2})\/(?<day>\d{2})\b/;

export class RiseCsvParser {
    private readonly history = new RiseHistoryCsvParser();

    parse(content: string): RawTransaction[] {
        if (RiseHistoryCsvParser.isHistoryHeader(content)) {
            return this.history.parse(content);
        }
        const rows = CsvTable.parse(content, 'Rise', Object.values(COLUMNS));

        const txns: RawTransaction[] = [];
        for (const row of rows) {
            const description = row[COLUMNS.description]?.trim() ?? '';
            const incoming = INCOMING_PATTERN.exec(description);
            const payer = incoming?.groups?.payer;
            if (payer === undefined) continue;

            const amountRaw = row[COLUMNS.amount]?.trim() ?? '';
            const amount = Number(amountRaw);
            if (amountRaw === '' || !Number.isFinite(amount) || amount <= 0) {
                throw new ExplainedError(
                    errorText('accounting.riseAmountUnreadable', {
                        amount: amountRaw,
                        payer,
                    }),
                );
            }
            const dateRaw = row[COLUMNS.date]?.trim() ?? '';
            const dateParts = DATE_PATTERN.exec(dateRaw)?.groups;
            if (dateParts === undefined) {
                throw new ExplainedError(
                    errorText('accounting.riseDateUnreadable', {
                        date: dateRaw,
                        payer,
                    }),
                );
            }

            const date = isoDateSchema.parse(
                `${dateParts.year}-${dateParts.month}-${dateParts.day}`,
            );
            txns.push({
                date,
                direction: 'IN',
                merchant: payer,
                sourceAmount: amount,
                sourceCurrency: BALANCE_CURRENCY,
                sourceFee: 0,
                sourceFeeCurrency: null,
                sourceId: 'rise-csv',
                txnId: `rise:${incoming?.groups?.hash ?? `${date}:${amount.toFixed(2)}:${payer}`}`,
            });
        }
        return txns;
    }
}

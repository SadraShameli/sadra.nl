import type { CurrencyCode, RawTransaction } from '~/lib/accounting/core/types';

import { currencyCodeSchema } from '~/lib/accounting/core/currency';
import { isoDateSchema } from '~/lib/accounting/core/date';
import { ExplainedError } from '~/lib/accounting/core/ExplainedError';
import { CsvTable } from '~/lib/accounting/providers/csv-table';
import { errorText } from '~/lib/i18n/ErrorText';

const COLUMNS = {
    amount: 'Total payment',
    bankAccount: 'Bank account',
    currency: 'Total payment currency',
    date: 'Payment date',
    status: 'Status',
} as const;

const PAID_STATUS = 'Paid';

const BANK_CURRENCY_PATTERN = /^([A-Z]{3})\s*\(/;

export class PlaneCsvParser {
    parse(content: string, payer: string | undefined): RawTransaction[] {
        const payerName = payer?.trim() ?? '';
        if (payerName === '') {
            throw new ExplainedError(errorText('accounting.payerMissing'));
        }

        const rows = CsvTable.parse(
            content,
            'Plane.com',
            Object.values(COLUMNS),
        );

        const txns: RawTransaction[] = [];
        for (const row of rows) {
            const status = row[COLUMNS.status]?.trim();
            if (status !== PAID_STATUS) continue;

            const dateRaw = row[COLUMNS.date]?.trim();
            const amountRaw = row[COLUMNS.amount]?.trim();
            const currencyRaw = row[COLUMNS.currency]?.trim();
            if (!dateRaw || !amountRaw || !currencyRaw) continue;

            const bankAccount = row[COLUMNS.bankAccount]?.trim() ?? '';
            const bankCurrency = bankCurrencyOf(bankAccount);

            txns.push({
                ...(bankCurrency !== undefined && { bankCurrency }),
                date: isoDateSchema.parse(dateRaw),
                direction: 'IN',
                merchant: payerName,
                sourceAmount: Number(amountRaw),
                sourceCurrency: currencyCodeSchema.parse(currencyRaw),
                sourceFee: 0,
                sourceFeeCurrency: null,
                sourceId: 'plane-csv',
                txnId: `plane:${dateRaw}:${bankAccount}:${currencyRaw}:${amountRaw}`,
            });
        }
        return txns;
    }
}

function bankCurrencyOf(bankAccount: string): CurrencyCode | undefined {
    const parsed = currencyCodeSchema.safeParse(
        BANK_CURRENCY_PATTERN.exec(bankAccount)?.[1],
    );
    return parsed.success ? parsed.data : undefined;
}

import type { DateBounds } from '~/lib/accounting/providers/date-filter';

import { type ISODate, IsoDate } from '~/lib/accounting/core/date';

const EARLIEST_PERIOD_DATE = IsoDate.parse('2000-01-01');
const LATEST_PERIOD_DATE = IsoDate.parse('2100-01-01');
const LONGEST_PERIOD_DAYS = 3650;
const ISO_DATE_SEPARATOR = '-';
const PERIOD_RANGE_SEPARATOR = '..';
const TERM_SEPARATOR = ',';
const KEY_SEPARATOR = ':';

enum InvoiceFilterKey {
    Period = 'period',
    State = 'state',
}

enum InvoiceState {
    All = 'all',
}

export class InvoiceFilter {
    static within({ from, to }: DateBounds): InvoiceFilter {
        if (from === undefined) return new InvoiceFilter(null);
        const furthest = IsoDate.addDays(from, LONGEST_PERIOD_DAYS);
        const until = to ?? furthest;
        const isDocumented =
            IsoDate.isSameOrAfter(from, EARLIEST_PERIOD_DATE) &&
            IsoDate.isSameOrAfter(LATEST_PERIOD_DATE, until) &&
            IsoDate.isSameOrAfter(furthest, until);
        return new InvoiceFilter(isDocumented ? { from, to: until } : null);
    }

    private constructor(private readonly period: null | Required<DateBounds>) {}

    private terms(): [InvoiceFilterKey, string][] {
        const state: [InvoiceFilterKey, string] = [
            InvoiceFilterKey.State,
            InvoiceState.All,
        ];
        if (this.period === null) return [state];
        const range = [this.period.from, this.period.to]
            .map((date: ISODate) => date.replaceAll(ISO_DATE_SEPARATOR, ''))
            .join(PERIOD_RANGE_SEPARATOR);
        return [[InvoiceFilterKey.Period, range], state];
    }

    toParams(): Record<string, string> {
        return {
            filter: this.terms()
                .map((term) => term.join(KEY_SEPARATOR))
                .join(TERM_SEPARATOR),
        };
    }
}

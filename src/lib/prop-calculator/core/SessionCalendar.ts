import { dayNumberOf, isWeekendDay, weekdaysInRange } from './lib/isoDate';

export interface MarketClosures {
    readonly dates: readonly string[];
    readonly source: string;
    readonly verifiedOn: null | string;
}

const CME_EQUITY_INDEX_CLOSURES: MarketClosures = {
    dates: ['2027-01-01'],
    source: 'https://www.cmegroup.com/trading-hours.html',
    verifiedOn: '2027-01-02',
};

export function lastSessionOnOrBefore(
    day: number,
    closures = CME_EQUITY_INDEX_CLOSURES,
): number {
    const closedDays = new Set(closedWeekdaysOf(closures));
    let candidate = day;
    while (isWeekendDay(candidate) || closedDays.has(candidate)) candidate -= 1;
    return candidate;
}

export function sessionsInRange(
    fromDay: number,
    toDayExclusive: number,
    closures = CME_EQUITY_INDEX_CLOSURES,
): number {
    const closed = closedWeekdaysOf(closures).filter(
        (day) => day >= fromDay && day < toDayExclusive,
    );
    return weekdaysInRange(fromDay, toDayExclusive) - closed.length;
}

function closedWeekdaysOf({ dates }: MarketClosures): readonly number[] {
    return [...new Set(dates)]
        .map((date) => dayNumberOf(date))
        .filter((day) => !isWeekendDay(day));
}

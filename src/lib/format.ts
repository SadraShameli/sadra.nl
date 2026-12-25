import { Locale } from '~/lib/i18n/Locale';
import { localeFormat } from '~/lib/i18n/LocaleFormat';

const ENGLISH = localeFormat(Locale.English);

export {
    type DeltaKind,
    simulatedShareError,
    unseenShareBound,
} from '~/lib/i18n/LocaleFormat';

export const NOT_APPLICABLE = ENGLISH.notApplicable;

export const {
    compactCurrency: formatCompactCurrency,
    conjunctionList: formatConjunctionList,
    count: formatCount,
    currency: formatCurrency,
    date: formatDisplayDate,
    dateRange: formatDisplayDateRange,
    dateTime: formatDisplayDateTime,
    dayMonth: formatDisplayDayMonth,
    dayMonthTime: formatDisplayDayMonthTime,
    days: formatDays,
    delta: formatDelta,
    exactPercent: formatExactPercent,
    finiteCurrency: formatFiniteCurrency,
    month: formatDisplayMonth,
    multiple: formatMultiple,
    number: formatNumber,
    optionalPercent: formatOptionalPercent,
    percent: formatPercent,
    r: formatR,
    ratio: formatRatio,
    simulatedShare: formatSimulatedShare,
    simulatedShareWithError: formatSimulatedShareWithError,
    streak: formatStreak,
    time: formatDisplayTime,
    timeWithSeconds: formatDisplayTimeWithSeconds,
    weekdayDate: formatDisplayWeekdayDate,
    wholeOrCentsCurrency: formatWholeOrCentsCurrency,
} = ENGLISH;

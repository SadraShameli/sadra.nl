import { formatISO, isValid, parseISO } from 'date-fns';
import { type DateRange } from 'react-day-picker';

const ISO_DATE = /^\d{4}-\d{2}-\d{2}$/u;

export function isIsoDateInRange(
    isoDate: string,
    range: DateRange | undefined,
): boolean {
    return (
        !range?.from ||
        (isoDate >= localIsoDate(range.from) &&
            (!range.to || isoDate <= localIsoDate(range.to)))
    );
}

export function localIsoDate(date: Date): string {
    return formatISO(date, { representation: 'date' });
}

export function parseLocalDate(
    isoDate: null | string | undefined,
): Date | undefined {
    if (!isoDate || !ISO_DATE.test(isoDate)) return undefined;
    const date = parseISO(isoDate);
    return isValid(date) ? date : undefined;
}

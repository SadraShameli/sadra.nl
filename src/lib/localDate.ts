import { formatISO } from 'date-fns';
import { type DateRange } from 'react-day-picker';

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

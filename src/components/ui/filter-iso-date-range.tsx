'use client';

import { format, parseISO } from 'date-fns';

import { type CalendarWeekStart } from '~/components/ui/calendar';
import { type DateSpan } from '~/components/ui/date-picker';
import { FilterDateRange } from '~/components/ui/filter-date-range';

const ISO_DATE_FORMAT = 'yyyy-MM-dd';

export type FilterIsoDateRangeProperties = {
    align?: 'center' | 'end' | 'start';
    calendarStart?: string;
    label: string;
    max?: string;
    min?: string;
    onChange: (range: IsoDateRange) => void;
    placeholder: string;
    span?: DateSpan;
    value: IsoDateRange;
    weekStartsOn?: CalendarWeekStart;
};

export type IsoDateRange = {
    from: null | string;
    to: null | string;
};

export function FilterIsoDateRange({
    align,
    calendarStart,
    label,
    max,
    min,
    onChange,
    placeholder,
    span,
    value,
    weekStartsOn,
}: FilterIsoDateRangeProperties) {
    return (
        <FilterDateRange
            align={align}
            calendarStart={
                calendarStart === undefined
                    ? undefined
                    : parseISO(calendarStart)
            }
            label={label}
            maxDate={max === undefined ? undefined : parseISO(max)}
            minDate={min === undefined ? undefined : parseISO(min)}
            onChange={(range) =>
                onChange({
                    from: range?.from
                        ? format(range.from, ISO_DATE_FORMAT)
                        : null,
                    to: range?.to ? format(range.to, ISO_DATE_FORMAT) : null,
                })
            }
            placeholder={placeholder}
            span={span}
            value={
                value.from === null && value.to === null
                    ? undefined
                    : {
                          from:
                              value.from === null
                                  ? undefined
                                  : parseISO(value.from),
                          to:
                              value.to === null
                                  ? undefined
                                  : parseISO(value.to),
                      }
            }
            weekStartsOn={weekStartsOn}
        />
    );
}

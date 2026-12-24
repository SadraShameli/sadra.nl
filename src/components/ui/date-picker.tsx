'use client';

import { CalendarIcon } from 'lucide-react';
import * as React from 'react';
import { type DateRange } from 'react-day-picker';

import { Button } from '~/components/ui/button';
import { Calendar } from '~/components/ui/calendar';
import { FIELD_SURFACE_CLASS } from '~/components/ui/field-surface';
import {
    Popover,
    PopoverContent,
    PopoverTrigger,
} from '~/components/ui/popover';
import { useIsClient } from '~/components/useIsClient';
import { type LocaleFormat } from '~/lib/i18n/LocaleFormat';
import { useText } from '~/lib/i18n/useText';
import { cn } from '~/lib/utilities';

interface DatePickerProperties {
    align?: 'center' | 'end' | 'start';
    'aria-describedby'?: string;
    'aria-invalid'?: boolean;
    className?: string;
    disabled?: boolean;
    id?: string;
    maxDate?: Date;
    minDate?: Date;
    onChange: (date: Date | undefined) => void;
    placeholder?: string;
    value: Date | undefined;
}

interface DateRangePickerProperties {
    align?: 'center' | 'end' | 'start';
    'aria-label'?: string;
    calendarStart?: Date;
    className?: string;
    disabled?: boolean;
    id?: string;
    maxDate?: Date;
    minDate?: Date;
    onChange: (range: DateRange | undefined) => void;
    placeholder?: string;
    value: DateRange | undefined;
}

export function DatePicker({
    align = 'start',
    'aria-describedby': ariaDescribedBy,
    'aria-invalid': ariaInvalid,
    className,
    disabled,
    id,
    maxDate,
    minDate,
    onChange,
    placeholder,
    value,
}: DatePickerProperties) {
    const disabledMatcher =
        minDate && maxDate
            ? [{ before: minDate }, { after: maxDate }]
            : minDate
              ? { before: minDate }
              : maxDate
                ? { after: maxDate }
                : undefined;
    const { format, t } = useText('common');
    const isClient = useIsClient();
    const [isOpen, setIsOpen] = React.useState(false);
    return (
        <Popover onOpenChange={setIsOpen} open={isOpen}>
            <PopoverTrigger asChild>
                <Button
                    aria-describedby={ariaDescribedBy}
                    aria-invalid={ariaInvalid}
                    className={cn(
                        FIELD_SURFACE_CLASS,
                        'justify-start gap-2 px-3 font-normal has-[>svg]:px-3',
                        !value && 'text-muted-foreground',
                        className,
                    )}
                    disabled={disabled}
                    id={id}
                    type="button"
                    variant={null}
                >
                    <CalendarIcon className="size-4 text-muted-foreground" />
                    {value ? (
                        isClient && format.date(value)
                    ) : (
                        <span>{placeholder ?? t('datePicker.pickDate')}</span>
                    )}
                </Button>
            </PopoverTrigger>
            <PopoverContent align={align} className="w-auto p-0">
                <Calendar
                    defaultMonth={value}
                    disabled={disabledMatcher}
                    mode="single"
                    onSelect={(date) => {
                        onChange(date);
                        setIsOpen(false);
                    }}
                    selected={value}
                />
            </PopoverContent>
        </Popover>
    );
}

export function DateRangePicker({
    align = 'start',
    'aria-label': ariaLabel,
    calendarStart,
    className,
    disabled,
    id,
    maxDate,
    minDate,
    onChange,
    placeholder,
    value,
}: DateRangePickerProperties) {
    const { format, t } = useText('common');
    const isClient = useIsClient();
    const disabledMatcher =
        minDate && maxDate
            ? [{ before: minDate }, { after: maxDate }]
            : minDate
              ? { before: minDate }
              : maxDate
                ? { after: maxDate }
                : undefined;
    return (
        <Popover>
            <PopoverTrigger asChild>
                <Button
                    aria-label={ariaLabel}
                    className={cn(
                        FIELD_SURFACE_CLASS,
                        'justify-start gap-2 px-3 font-normal has-[>svg]:px-3',
                        !value?.from && 'text-muted-foreground',
                        className,
                    )}
                    disabled={disabled}
                    id={id}
                    type="button"
                    variant={null}
                >
                    <CalendarIcon className="size-4 text-muted-foreground" />
                    {value?.from ? (
                        isClient && formatRange(format, value.from, value.to)
                    ) : (
                        <span>{placeholder ?? t('datePicker.pickRange')}</span>
                    )}
                </Button>
            </PopoverTrigger>
            <PopoverContent align={align} className="w-auto p-0">
                <Calendar
                    captionLayout={
                        calendarStart === undefined ? 'label' : 'dropdown'
                    }
                    defaultMonth={value?.from ?? calendarStart}
                    disabled={disabledMatcher}
                    endMonth={calendarStart === undefined ? undefined : maxDate}
                    mode="range"
                    numberOfMonths={2}
                    onSelect={onChange}
                    selected={value}
                    startMonth={
                        calendarStart === undefined ? undefined : minDate
                    }
                />
            </PopoverContent>
        </Popover>
    );
}

function formatRange(
    format: LocaleFormat,
    from: Date,
    to: Date | undefined,
): string {
    return to ? format.dateRange(from, to) : format.date(from);
}

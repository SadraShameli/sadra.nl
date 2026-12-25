'use client';

import {
    FILTER_CHOICE_HEIGHT_CLASS,
    FILTER_CHOICE_TEXT_CLASS,
    FILTER_CONTROL_CLASS,
} from '~/components/ui/filter-control';
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '~/components/ui/select';
import { cn } from '~/lib/utilities';

export type ToolbarSelectOption = {
    disabled?: boolean;
    label: React.ReactNode;
    value: string;
};

export type ToolbarSelectProperties = {
    className?: string;
    disabled?: boolean;
    id?: string;
    label: string;
    onValueChange: (value: string) => void;
    options: readonly ToolbarSelectOption[];
    placeholder?: string;
    value: string;
};

export function ToolbarSelect({
    className,
    disabled,
    id,
    label,
    onValueChange,
    options,
    placeholder,
    value,
}: ToolbarSelectProperties) {
    const shown = options.find((option) => option.value === value)?.label;
    return (
        <Select disabled={disabled} onValueChange={onValueChange} value={value}>
            <SelectTrigger
                aria-label={label}
                className={cn(
                    FILTER_CONTROL_CLASS,
                    FILTER_CHOICE_HEIGHT_CLASS,
                    'w-auto max-w-full shrink-0 gap-2',
                    className,
                )}
                id={id}
                title={typeof shown === 'string' ? shown : undefined}
            >
                <span className={FILTER_CHOICE_TEXT_CLASS}>
                    <SelectValue placeholder={placeholder}>{shown}</SelectValue>
                </span>
            </SelectTrigger>
            <SelectContent>
                {options.map((option) => (
                    <SelectItem
                        disabled={option.disabled}
                        key={option.value}
                        value={option.value}
                    >
                        {option.label}
                    </SelectItem>
                ))}
            </SelectContent>
        </Select>
    );
}

'use client';

import { ChevronDown } from 'lucide-react';

import { Button } from '~/components/ui/button';
import {
    DropdownMenu,
    DropdownMenuCheckboxItem,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuSeparator,
    DropdownMenuTrigger,
} from '~/components/ui/dropdown-menu';
import { FILTER_CONTROL_CLASS } from '~/components/ui/filter-control';
import { cn } from '~/lib/utilities';

export interface FilterMultiSelectOption<T extends string> {
    readonly label: string;
    readonly value: T;
}

const SCREEN_MARGIN_PX = 16;

export function FilterMultiSelect<T extends string>({
    bulkLabels,
    className,
    countText,
    disabled,
    id,
    label,
    onChange,
    options,
    placeholder,
    selected,
}: {
    readonly bulkLabels?: { readonly all: string; readonly none: string };
    readonly className?: string;
    readonly countText?: (count: number) => string;
    readonly disabled?: boolean;
    readonly id?: string;
    readonly label: string;
    readonly onChange: (selected: T[]) => void;
    readonly options: readonly FilterMultiSelectOption<T>[];
    readonly placeholder: string;
    readonly selected: readonly string[];
}) {
    const summary = summaryOf(label, placeholder, options, selected, countText);
    const toggle = (value: T, isChecked: boolean) =>
        onChange(
            options
                .filter((option) =>
                    option.value === value
                        ? isChecked
                        : selected.includes(option.value),
                )
                .map((option) => option.value),
        );

    return (
        <DropdownMenu>
            <DropdownMenuTrigger asChild>
                <Button
                    aria-description={summary}
                    aria-label={label}
                    className={cn(
                        FILTER_CONTROL_CLASS,
                        'size-auto min-h-10 max-w-64 shrink-0 gap-1.5 px-4 py-1.5 font-normal md:size-auto md:min-h-9',
                        className,
                    )}
                    disabled={disabled}
                    id={id}
                    type="button"
                    variant="outline"
                >
                    <span
                        className="min-w-0 max-md:wrap-anywhere md:truncate"
                        title={summary}
                    >
                        {summary}
                    </span>
                    <ChevronDown
                        aria-hidden
                        className="size-4 shrink-0 text-muted-foreground"
                    />
                </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent
                align="start"
                className="max-w-[calc(100vw-2rem)]"
                collisionPadding={SCREEN_MARGIN_PX}
            >
                {bulkLabels !== undefined && (
                    <>
                        <DropdownMenuItem
                            className="pl-8"
                            onSelect={(event) => {
                                event.preventDefault();
                                onChange(options.map(({ value }) => value));
                            }}
                        >
                            {bulkLabels.all}
                        </DropdownMenuItem>
                        <DropdownMenuItem
                            className="pl-8"
                            onSelect={(event) => {
                                event.preventDefault();
                                onChange([]);
                            }}
                        >
                            {bulkLabels.none}
                        </DropdownMenuItem>
                        <DropdownMenuSeparator />
                    </>
                )}
                {options.map((option) => (
                    <DropdownMenuCheckboxItem
                        checked={selected.includes(option.value)}
                        key={option.value}
                        onCheckedChange={(isChecked) =>
                            toggle(option.value, isChecked)
                        }
                        onSelect={(event) => event.preventDefault()}
                    >
                        {option.label}
                    </DropdownMenuCheckboxItem>
                ))}
            </DropdownMenuContent>
        </DropdownMenu>
    );
}

function summaryOf<T extends string>(
    label: string,
    placeholder: string,
    options: readonly FilterMultiSelectOption<T>[],
    selected: readonly string[],
    countText?: (count: number) => string,
): string {
    const chosen = options.filter((option) => selected.includes(option.value));
    const [first, ...rest] = chosen;
    if (first === undefined) return placeholder;
    if (countText !== undefined) return countText(chosen.length);
    return rest.length === 0
        ? `${label}: ${first.label}`
        : `${label} (${String(chosen.length)})`;
}

'use client';

import { Check, ChevronsUpDown } from 'lucide-react';
import { type Ref, useState } from 'react';

import { Button } from '~/components/ui/button';
import {
    Command,
    CommandEmpty,
    CommandGroup,
    CommandInput,
    CommandItem,
    CommandList,
} from '~/components/ui/command';
import { FIELD_SURFACE_CLASS } from '~/components/ui/field-surface';
import {
    Popover,
    PopoverContent,
    PopoverTrigger,
} from '~/components/ui/popover';
import { cn } from '~/lib/utilities';

export interface SearchComboboxField {
    readonly className?: string;
    readonly describedBy?: string;
    readonly id?: string;
    readonly isInvalid?: boolean;
    readonly label?: string;
    readonly note?: string;
    readonly ref?: Ref<HTMLButtonElement>;
}

export interface SearchComboboxOption {
    readonly id: string;
    readonly label: string;
}

export function SearchCombobox<TOption extends SearchComboboxOption>({
    className,
    describedBy,
    emptyText,
    id,
    isInvalid = false,
    label,
    note,
    onChange,
    options,
    placeholder,
    ref,
    searchText,
    value,
}: SearchComboboxField & {
    readonly emptyText: string;
    readonly onChange: (option: TOption) => void;
    readonly options: readonly TOption[];
    readonly placeholder: string;
    readonly searchText: string;
    readonly value: null | SearchComboboxOption;
}) {
    const [isOpen, setIsOpen] = useState(false);
    const chosen = options.find((option) => option.id === value?.id);
    return (
        <Popover onOpenChange={setIsOpen} open={isOpen}>
            <PopoverTrigger asChild>
                <Button
                    aria-describedby={describedBy}
                    aria-invalid={isInvalid}
                    aria-label={
                        label === undefined
                            ? undefined
                            : `${label}: ${value?.label ?? placeholder}`
                    }
                    className={cn(
                        FIELD_SURFACE_CLASS,
                        'h-auto min-h-10 w-full min-w-0 shrink justify-between gap-2 px-3 py-1.5 text-left font-normal whitespace-normal md:min-h-9',
                        value === null &&
                            'text-muted-foreground/90 dark:text-muted-foreground/60',
                        className,
                    )}
                    disabled={options.length === 0}
                    id={id}
                    ref={ref}
                    type="button"
                    variant={null}
                >
                    <span className="min-w-0 flex-1 wrap-anywhere">
                        {value?.label ?? placeholder}
                    </span>
                    <ChevronsUpDown className="size-4 opacity-50" />
                </Button>
            </PopoverTrigger>
            <PopoverContent
                align="start"
                className="w-(--radix-popover-trigger-width) min-w-72 p-0"
            >
                <Command defaultValue={chosen?.label}>
                    <CommandInput placeholder={searchText} />
                    <CommandList>
                        <CommandEmpty>{emptyText}</CommandEmpty>
                        <CommandGroup>
                            {options.map((option) => (
                                <CommandItem
                                    data-checked={option.id === value?.id}
                                    key={option.id}
                                    onSelect={() => {
                                        onChange(option);
                                        setIsOpen(false);
                                    }}
                                    ref={
                                        option.id === value?.id
                                            ? centerInList
                                            : undefined
                                    }
                                    value={option.label}
                                >
                                    <span className="min-w-0 flex-1">
                                        {option.label}
                                    </span>
                                    {option.id === value?.id && (
                                        <Check aria-hidden />
                                    )}
                                </CommandItem>
                            ))}
                        </CommandGroup>
                    </CommandList>
                    {note !== undefined && (
                        <p className="m-0 border-t border-border/60 px-3 py-2 text-xs text-ink-muted">
                            {note}
                        </p>
                    )}
                </Command>
            </PopoverContent>
        </Popover>
    );
}

function centerInList(item: HTMLElement | null): void {
    const list = item?.closest('[data-slot="command-list"]');
    if (!item || !list) return;
    const shown = list.getBoundingClientRect();
    const place = item.getBoundingClientRect();
    list.scrollTop += place.top - shown.top - (shown.height - place.height) / 2;
}

'use client';

import { ChevronsUpDown } from 'lucide-react';
import { useState } from 'react';

import type { LedgerReference } from '~/lib/accounting/core/types';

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

export function LedgerCombobox({
    id,
    onChange,
    options,
    placeholder = 'Select ledger…',
    value,
}: {
    id?: string;
    onChange: (ledger: LedgerReference) => void;
    options: LedgerReference[];
    placeholder?: string;
    value: LedgerReference | null;
}) {
    const [open, setOpen] = useState(false);
    return (
        <Popover onOpenChange={setOpen} open={open}>
            <PopoverTrigger asChild>
                <Button
                    className={cn(
                        FIELD_SURFACE_CLASS,
                        'h-auto min-h-9 w-full min-w-0 shrink justify-between gap-2 px-3 py-1.5 text-left font-normal whitespace-normal',
                        !value && 'text-muted-foreground',
                    )}
                    disabled={options.length === 0}
                    id={id}
                    type="button"
                    variant={null}
                >
                    <span className="min-w-0 wrap-anywhere">
                        {value ? value.label : placeholder}
                    </span>
                    <ChevronsUpDown className="size-4 opacity-50" />
                </Button>
            </PopoverTrigger>
            <PopoverContent
                align="start"
                className="w-(--radix-popover-trigger-width) min-w-60 p-0"
            >
                <Command>
                    <CommandInput placeholder="Search ledgers…" />
                    <CommandList>
                        <CommandEmpty>No ledger found.</CommandEmpty>
                        <CommandGroup>
                            {options.map((opt) => (
                                <CommandItem
                                    key={opt.id}
                                    onSelect={() => {
                                        onChange(opt);
                                        setOpen(false);
                                    }}
                                    value={opt.label}
                                >
                                    {opt.label}
                                </CommandItem>
                            ))}
                        </CommandGroup>
                    </CommandList>
                </Command>
            </PopoverContent>
        </Popover>
    );
}

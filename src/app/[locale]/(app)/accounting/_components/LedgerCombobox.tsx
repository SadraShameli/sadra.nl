'use client';

import { ChevronsUpDown } from 'lucide-react';
import { useTranslations } from 'next-intl';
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
import {
    Popover,
    PopoverContent,
    PopoverTrigger,
} from '~/components/ui/popover';

export function LedgerCombobox({
    onChange,
    options,
    value,
}: {
    onChange: (ledger: LedgerReference) => void;
    options: LedgerReference[];
    value: LedgerReference | null;
}) {
    const t = useTranslations('accounting.labels.ledgerPicker');
    const [open, setOpen] = useState(false);
    return (
        <Popover onOpenChange={setOpen} open={open}>
            <PopoverTrigger asChild>
                <Button
                    className="h-8 w-48 justify-between text-xs font-normal"
                    disabled={options.length === 0}
                    type="button"
                    variant="outline"
                >
                    <span className="truncate">
                        {value ? value.label : t('placeholder')}
                    </span>
                    <ChevronsUpDown className="size-3 opacity-50" />
                </Button>
            </PopoverTrigger>
            <PopoverContent align="start" className="w-72 p-0">
                <Command>
                    <CommandInput placeholder={t('search')} />
                    <CommandList>
                        <CommandEmpty>{t('empty')}</CommandEmpty>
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

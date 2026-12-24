'use client';

import { useTranslations } from 'next-intl';
import { useEffect, useRef } from 'react';

import { BlockableLink } from '~/components/NavigationBlocker';
import {
    CommandDialog,
    CommandEmpty,
    CommandGroup,
    CommandInput,
    CommandItem,
    CommandList,
} from '~/components/ui/command';

import { type DashboardGroup, type DashboardItem } from './navigationItems';

const PALETTE_KEY = 'k';

export function DashboardCommandPalette({
    groups,
    isOpen,
    onOpenChange,
}: {
    readonly groups: readonly DashboardGroup[];
    readonly isOpen: boolean;
    readonly onOpenChange: (isOpen: boolean) => void;
}) {
    const t = useTranslations('profile');
    useEffect(() => {
        const openOnShortcut = (event: KeyboardEvent) => {
            if (
                event.key.toLowerCase() !== PALETTE_KEY ||
                !(event.metaKey || event.ctrlKey)
            )
                return;
            event.preventDefault();
            onOpenChange(!isOpen);
        };
        window.addEventListener('keydown', openOnShortcut);
        return () => window.removeEventListener('keydown', openOnShortcut);
    }, [isOpen, onOpenChange]);

    return (
        <CommandDialog
            description={t('search.description')}
            onOpenChange={onOpenChange}
            open={isOpen}
            title={t('search.title')}
        >
            <CommandInput placeholder={t('search.placeholder')} />
            <CommandList>
                <CommandEmpty>{t('search.empty')}</CommandEmpty>
                {groups.map((group) => (
                    <CommandGroup
                        heading={t(`navigation.groups.${group.id}`)}
                        key={group.id}
                    >
                        {group.items.map((entry) => (
                            <PaletteItem
                                entry={entry}
                                key={entry.href}
                                onChoose={() => onOpenChange(false)}
                            />
                        ))}
                    </CommandGroup>
                ))}
            </CommandList>
        </CommandDialog>
    );
}

function PaletteItem({
    entry,
    onChoose,
}: {
    readonly entry: DashboardItem;
    readonly onChoose: () => void;
}) {
    const t = useTranslations('profile.navigation.items');
    const item = useRef<HTMLDivElement>(null);
    const label = t(entry.label);
    return (
        <CommandItem
            onSelect={() => {
                item.current?.querySelector('a')?.click();
                onChoose();
            }}
            ref={item}
            value={label}
        >
            <entry.icon aria-hidden />
            <BlockableLink
                className="pointer-events-none flex-1"
                href={entry.href}
                onClick={(event) => event.stopPropagation()}
                tabIndex={-1}
            >
                {label}
            </BlockableLink>
        </CommandItem>
    );
}

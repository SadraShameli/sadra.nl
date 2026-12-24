'use client';

import { useTranslations } from 'next-intl';
import { useEffect, useRef } from 'react';

import { subnavHref } from '~/app/[locale]/(app)/_components/routeSubnavLinks';
import { BlockableLink } from '~/components/NavigationBlocker';
import {
    CommandDialog,
    CommandEmpty,
    CommandGroup,
    CommandInput,
    CommandItem,
    CommandList,
} from '~/components/ui/command';

import { useCalculatorQuery } from './calculatorQuery';
import {
    type DashboardGroup,
    type DashboardItem,
    type DashboardPageLink,
} from './navigationItems';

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
    const query = useCalculatorQuery();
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
                        {group.items.flatMap((entry) => [
                            <PaletteItem
                                entry={entry}
                                key={entry.href}
                                onChoose={() => onOpenChange(false)}
                            />,
                            ...entry
                                .pages(query)
                                .filter((page) => page.href !== entry.href)
                                .map((page) => (
                                    <PaletteItem
                                        entry={entry}
                                        key={page.href}
                                        onChoose={() => onOpenChange(false)}
                                        page={page}
                                    />
                                )),
                        ])}
                    </CommandGroup>
                ))}
            </CommandList>
        </CommandDialog>
    );
}

function PaletteItem({
    entry,
    onChoose,
    page,
}: {
    readonly entry: DashboardItem;
    readonly onChoose: () => void;
    readonly page?: DashboardPageLink;
}) {
    const navigation = useTranslations('navigation');
    const t = useTranslations('profile.navigation.items');
    const item = useRef<HTMLDivElement>(null);
    const tool = t(entry.label);
    const label =
        page === undefined ? tool : `${tool} / ${navigation(page.labelKey)}`;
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
                href={page === undefined ? entry.href : subnavHref(page, '')}
                onClick={(event) => event.stopPropagation()}
                tabIndex={-1}
            >
                {label}
            </BlockableLink>
        </CommandItem>
    );
}

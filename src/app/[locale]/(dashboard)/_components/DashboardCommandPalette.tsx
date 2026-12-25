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
import { paletteScore } from './paletteScore';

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
            filter={paletteScore}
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
                        {group.items.flatMap((entry) =>
                            palettePages(entry, query).map((page) => (
                                <PaletteItem
                                    entry={entry}
                                    key={page?.href ?? entry.href}
                                    onChoose={() => onOpenChange(false)}
                                    page={page}
                                />
                            )),
                        )}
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
    readonly page: DashboardPageLink | null;
}) {
    const navigation = useTranslations('navigation');
    const t = useTranslations('profile.navigation.items');
    const item = useRef<HTMLDivElement>(null);
    const tool = t(entry.label);
    const name = page === null ? tool : navigation(page.labelKey);
    return (
        <CommandItem
            keywords={[name, tool]}
            onSelect={() => {
                item.current?.querySelector('a')?.click();
                onChoose();
            }}
            ref={item}
            value={page?.href ?? entry.href}
        >
            <entry.icon aria-hidden className="text-ink-muted" />
            <BlockableLink
                className="pointer-events-none flex min-w-0 flex-1 items-baseline gap-2"
                href={page === null ? entry.href : subnavHref(page, '')}
                onClick={(event) => event.stopPropagation()}
                tabIndex={-1}
            >
                <span className="truncate">{name}</span>
                {page !== null && (
                    <span className="shrink-0 text-xs text-ink-muted">
                        {tool}
                    </span>
                )}
            </BlockableLink>
        </CommandItem>
    );
}

function palettePages(
    entry: DashboardItem,
    query: string,
): readonly (DashboardPageLink | null)[] {
    const pages = entry.pages(query);
    return pages.some((page) => page.href === entry.href)
        ? pages
        : [null, ...pages];
}

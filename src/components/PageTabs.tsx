'use client';

import { useSearchParams } from 'next/navigation';
import {
    type KeyboardEvent,
    type MouseEvent,
    type ReactNode,
    useDeferredValue,
    useState,
} from 'react';

import { PageTransition } from '~/components/PageTransition';
import { TabsStrip } from '~/components/TabsStrip';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '~/components/ui/tabs';
import { cn } from '~/lib/utilities';

export type PageTab<TValue extends string> = {
    content: ReactNode;
    label: string;
    value: TValue;
};

interface ChosenTab<TValue extends string> {
    readonly search: string;
    readonly value: TValue;
}

export function PageTabs<TValue extends string>({
    className,
    defaultValue,
    keepsOpenedTabs = false,
    onValueChange,
    searchParameter,
    tabs,
    value: controlledValue,
}: {
    className?: string;
    defaultValue: TValue;
    keepsOpenedTabs?: boolean;
    onValueChange?: (value: TValue) => void;
    searchParameter?: string;
    tabs: readonly PageTab<TValue>[];
    value?: TValue;
}) {
    const [uncontrolledValue, setUncontrolledValue] =
        useState<TValue>(defaultValue);
    const value = controlledValue ?? uncontrolledValue;
    const shownValue = useDeferredValue(value);
    const [opened, setOpened] = useState<ReadonlySet<TValue>>(
        () => new Set([value]),
    );
    const searchOf = (tab: TValue, search: string) =>
        searchParameter === undefined
            ? search
            : searchWith(search, searchParameter, tab, defaultValue);
    const selectTab = (next: string) => {
        const tab = tabs.find((candidate) => candidate.value === next);
        if (tab === undefined || tab.value === value) return;
        setUncontrolledValue(tab.value);
        setOpened((current) => new Set([...current, tab.value]));
        onValueChange?.(tab.value);
        if (searchParameter !== undefined) {
            window.history.replaceState(
                null,
                '',
                searchOf(tab.value, window.location.search),
            );
        }
    };

    return (
        <Tabs
            activationMode="manual"
            className={cn('flex min-w-0 flex-col gap-4', className)}
            onValueChange={selectTab}
            value={value}
        >
            <TabsStrip activeKey={value}>
                <TabsList className="w-max justify-start">
                    {tabs.map((tab) => (
                        <TabsTrigger
                            asChild={searchParameter !== undefined}
                            key={tab.value}
                            value={tab.value}
                        >
                            {searchParameter === undefined ? (
                                tab.label
                            ) : (
                                <a
                                    draggable={false}
                                    href={searchOf(tab.value, '')}
                                    onClick={stayOnPage}
                                    onKeyDown={(event) => {
                                        if (!isSpace(event)) return;
                                        event.preventDefault();
                                        selectTab(tab.value);
                                    }}
                                >
                                    {tab.label}
                                </a>
                            )}
                        </TabsTrigger>
                    ))}
                </TabsList>
            </TabsStrip>
            {tabs.map((tab) => {
                const isShown = tab.value === shownValue;
                const isMounted =
                    isShown || (keepsOpenedTabs && opened.has(tab.value));
                return (
                    <TabsContent
                        aria-busy={
                            (isShown && shownValue !== value) || undefined
                        }
                        className="mt-0 min-w-0 transition-opacity aria-busy:opacity-50"
                        forceMount
                        hidden={!isShown}
                        key={tab.value}
                        value={tab.value}
                    >
                        {isMounted && (
                            <PageTransition>{tab.content}</PageTransition>
                        )}
                    </TabsContent>
                );
            })}
        </Tabs>
    );
}

export function UrlPageTabs<TValue extends string>({
    className,
    defaultValue,
    keepsOpenedTabs,
    searchParameter,
    tabs,
}: {
    className?: string;
    defaultValue: TValue;
    keepsOpenedTabs?: boolean;
    searchParameter: string;
    tabs: readonly PageTab<TValue>[];
}) {
    const searchParameters = useSearchParams();
    const search = searchParameters.toString();
    const requested = searchParameters.get(searchParameter);
    const [chosen, setChosen] = useState<ChosenTab<TValue> | null>(null);
    const addressed =
        tabs.find((tab) => tab.value === requested)?.value ?? defaultValue;
    return (
        <PageTabs
            className={className}
            defaultValue={defaultValue}
            keepsOpenedTabs={keepsOpenedTabs}
            onValueChange={(value) => {
                setChosen({ search, value });
            }}
            searchParameter={searchParameter}
            tabs={tabs}
            value={chosen?.search === search ? chosen.value : addressed}
        />
    );
}

function isSpace(event: KeyboardEvent): boolean {
    return event.key === ' ';
}

function searchWith<TValue extends string>(
    search: string,
    parameter: string,
    value: TValue,
    defaultValue: TValue,
): string {
    const query = new URLSearchParams(search);
    if (value === defaultValue) query.delete(parameter);
    else query.set(parameter, value);
    return `?${query.toString()}`;
}

function stayOnPage(event: MouseEvent): void {
    const opensElsewhere =
        event.metaKey || event.ctrlKey || event.shiftKey || event.altKey;
    if (!opensElsewhere) event.preventDefault();
}

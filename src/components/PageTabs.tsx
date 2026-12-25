'use client';

import { useSearchParams } from 'next/navigation';
import {
    type KeyboardEvent,
    type MouseEvent,
    type ReactNode,
    useDeferredValue,
    useState,
    useSyncExternalStore,
} from 'react';

import { PageTransition } from '~/components/PageTransition';
import { showAskedTab } from '~/components/showAskedTab';
import { TabsStrip } from '~/components/TabsStrip';
import { Card, CardContent } from '~/components/ui/card';
import { Skeleton } from '~/components/ui/skeleton';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '~/components/ui/tabs';
import { useIsClient } from '~/components/useIsClient';
import { cn } from '~/lib/utilities';

export type PageTab<TValue extends string> = {
    content: ReactNode;
    label: string;
    value: TValue;
};

interface AddressedTabsProperties<TValue extends string> {
    readonly className?: string;
    readonly defaultValue: TValue;
    readonly keepsOpenedTabs?: boolean;
    readonly searchParameter: string;
    readonly tabs: readonly PageTab<TValue>[];
}

interface ChosenTab<TValue extends string> {
    readonly search: string;
    readonly value: TValue;
}

export function PageTabs<TValue extends string>({
    className,
    defaultValue,
    isCorrectedBeforePaint = false,
    keepsOpenedTabs = false,
    onValueChange,
    searchParameter,
    tabs,
    value: controlledValue,
}: {
    className?: string;
    defaultValue: TValue;
    isCorrectedBeforePaint?: boolean;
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
                            data-tab={tab.value}
                            key={tab.value}
                            suppressHydrationWarning={isCorrectedBeforePaint}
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
                    isShown ||
                    isCorrectedBeforePaint ||
                    (keepsOpenedTabs && opened.has(tab.value));
                return (
                    <TabsContent
                        aria-busy={
                            (isShown && shownValue !== value) || undefined
                        }
                        className="mt-0 min-w-0 transition-opacity aria-busy:opacity-50"
                        data-tab-panel={tab.value}
                        forceMount
                        hidden={!isShown}
                        key={tab.value}
                        suppressHydrationWarning={isCorrectedBeforePaint}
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

export function PendingUrlPageTabs<TValue extends string>(
    properties: AddressedTabsProperties<TValue>,
) {
    const isClient = useIsClient();
    const [isFromServer] = useState(!isClient);
    return isFromServer ? (
        <CorrectedPageTabs {...properties} />
    ) : (
        <UrlPageTabs {...properties} />
    );
}

export function UrlPageTabs<TValue extends string>({
    className,
    defaultValue,
    keepsOpenedTabs,
    searchParameter,
    tabs,
}: AddressedTabsProperties<TValue>) {
    const searchParameters = useSearchParams();
    const search = searchParameters.toString();
    const requested = searchParameters.get(searchParameter);
    const [chosen, setChosen] = useState<ChosenTab<TValue> | null>(null);
    if (chosen !== null && chosen.search !== search) setChosen(null);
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

function CorrectedPageTabs<TValue extends string>({
    className,
    defaultValue,
    searchParameter,
    tabs,
}: AddressedTabsProperties<TValue>) {
    const search = useSyncExternalStore(
        subscribeToNothing,
        () => window.location.search,
        () => '',
    );
    const requested = new URLSearchParams(search).get(searchParameter);
    const value =
        tabs.find((tab) => tab.value === requested)?.value ?? defaultValue;
    return (
        <>
            <PageTabs
                className={className}
                defaultValue={defaultValue}
                isCorrectedBeforePaint
                searchParameter={searchParameter}
                tabs={tabs.map((tab) =>
                    tab.value === defaultValue
                        ? tab
                        : { ...tab, content: <UnknownTabContent /> },
                )}
                value={value}
            />
            <script
                dangerouslySetInnerHTML={{
                    __html: `(${showAskedTab.toString()})(${JSON.stringify(searchParameter)})`,
                }}
                suppressHydrationWarning
            />
        </>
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

function stopNothing(): void {
    return;
}

function subscribeToNothing(): () => void {
    return stopNothing;
}

function UnknownTabContent() {
    return (
        <Card>
            <CardContent className="flex min-h-80 flex-col gap-4">
                <Skeleton className="h-5 w-40 max-w-full" />
                <Skeleton className="h-4 w-full" />
                <Skeleton className="h-4 w-4/5" />
                <Skeleton className="h-4 w-3/5" />
            </CardContent>
        </Card>
    );
}

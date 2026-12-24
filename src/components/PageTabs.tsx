'use client';

import { useSearchParams } from 'next/navigation';
import {
    type ReactNode,
    startTransition,
    useOptimistic,
    useRef,
    useState,
} from 'react';

import { PageTransition } from '~/components/PageTransition';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '~/components/ui/tabs';
import {
    scrollStripFadeClass,
    useScrollStrip,
} from '~/components/useScrollStrip';
import { useRouter } from '~/lib/i18n/navigation';
import { cn } from '~/lib/utilities';

const ACTIVE_TAB_SELECTOR = '[role="tab"][data-state="active"]';

export enum PageTabsVariant {
    Pill = 'pill',
    Underlined = 'underlined',
}

interface PageTabsStyle {
    readonly clickedTrigger?: string;
    readonly frame?: string;
    readonly list: string;
    readonly listVariant: 'default' | 'line';
    readonly root: string;
    readonly strip?: string;
    readonly trigger?: string;
}

const VARIANT_STYLE: Readonly<Record<PageTabsVariant, PageTabsStyle>> = {
    [PageTabsVariant.Pill]: {
        list: 'inline-flex w-max justify-start',
        listVariant: 'default',
        root: 'gap-4',
        strip: '-mx-1 px-1 pb-1',
    },
    [PageTabsVariant.Underlined]: {
        clickedTrigger: 'focus-visible:ring-0',
        frame: 'border-b border-line',
        list: 'inline-flex w-max justify-start gap-0',
        listVariant: 'line',
        root: 'gap-3.5',
        trigger: cn(
            'h-10.5 px-2.75 py-0 text-ink-muted hover:text-ink focus-visible:ring-offset-0 focus-visible:ring-inset',
            'data-[state=active]:font-semibold data-[state=active]:text-ink data-[state=active]:shadow-none',
            'after:bg-camel group-data-[orientation=horizontal]/tabs:after:inset-x-1.25 group-data-[orientation=horizontal]/tabs:after:bottom-0',
        ),
    },
};

export type PageTab<TValue extends string> = {
    content: ReactNode;
    label: string;
    value: TValue;
};

export function PageTabs<TValue extends string>({
    className,
    defaultValue,
    onValueChange,
    tabs,
    value: controlledValue,
    variant = PageTabsVariant.Pill,
}: {
    className?: string;
    defaultValue: TValue;
    onValueChange?: (value: TValue) => void;
    tabs: readonly PageTab<TValue>[];
    value?: TValue;
    variant?: PageTabsVariant;
}) {
    const style = VARIANT_STYLE[variant];
    const [uncontrolledValue, setUncontrolledValue] =
        useState<TValue>(defaultValue);
    const value = controlledValue ?? uncontrolledValue;
    const [isPointerFocus, setIsPointerFocus] = useState(false);
    const stripReference = useRef<HTMLDivElement>(null);
    const edges = useScrollStrip(stripReference, {
        activeKey: value,
        activeSelector: ACTIVE_TAB_SELECTOR,
    });
    const selectTab = (next: string) => {
        const tab = tabs.find((candidate) => candidate.value === next);
        if (tab === undefined) return;
        startTransition(() => {
            setUncontrolledValue(tab.value);
            onValueChange?.(tab.value);
        });
    };

    return (
        <Tabs
            activationMode="manual"
            className={cn('flex min-w-0 flex-col', style.root, className)}
            onValueChange={selectTab}
            value={value}
        >
            <div className={style.frame}>
                <div
                    className={cn(
                        'relative max-w-full scrollbar-none overflow-x-auto',
                        style.strip,
                        scrollStripFadeClass(edges),
                    )}
                    ref={stripReference}
                >
                    <TabsList
                        className={style.list}
                        onBlur={(event) => {
                            if (
                                !event.currentTarget.contains(
                                    event.relatedTarget,
                                )
                            )
                                setIsPointerFocus(false);
                        }}
                        onKeyDown={() => {
                            setIsPointerFocus(false);
                        }}
                        onPointerDown={() => {
                            setIsPointerFocus(true);
                        }}
                        variant={style.listVariant}
                    >
                        {tabs.map((tab) => (
                            <TabsTrigger
                                className={cn(
                                    style.trigger,
                                    isPointerFocus && style.clickedTrigger,
                                )}
                                key={tab.value}
                                value={tab.value}
                            >
                                {tab.label}
                            </TabsTrigger>
                        ))}
                    </TabsList>
                </div>
            </div>
            {tabs.map((tab) => (
                <TabsContent
                    className="mt-0 min-w-0"
                    key={tab.value}
                    value={tab.value}
                >
                    <PageTransition>{tab.content}</PageTransition>
                </TabsContent>
            ))}
        </Tabs>
    );
}

export function UrlPageTabs<TValue extends string>({
    className,
    defaultValue,
    searchParameter,
    tabs,
    variant,
}: {
    className?: string;
    defaultValue: TValue;
    searchParameter: string;
    tabs: readonly PageTab<TValue>[];
    variant?: PageTabsVariant;
}) {
    const router = useRouter();
    const searchParameters = useSearchParams();
    const requested = searchParameters.get(searchParameter);
    const [value, setPendingValue] = useOptimistic<TValue>(
        tabs.find((tab) => tab.value === requested)?.value ?? defaultValue,
    );
    return (
        <PageTabs
            className={className}
            defaultValue={defaultValue}
            onValueChange={(next) => {
                setPendingValue(next);
                const query = new URLSearchParams(searchParameters.toString());
                if (next === defaultValue) query.delete(searchParameter);
                else query.set(searchParameter, next);
                const search = query.toString();
                router.replace(`?${search}`, { scroll: false });
            }}
            tabs={tabs}
            value={value}
            variant={variant}
        />
    );
}

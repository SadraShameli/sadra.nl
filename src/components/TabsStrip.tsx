'use client';

import { ChevronLeft, ChevronRight, type LucideIcon } from 'lucide-react';
import { type ReactNode, useRef } from 'react';

import { Button } from '~/components/ui/button';
import {
    scrollStripFadeClass,
    useScrollStrip,
} from '~/components/useScrollStrip';
import { cn } from '~/lib/utilities';

const ACTIVE_TAB_SELECTOR = '[role="tab"][data-state="active"]';

const SCROLLED_SHARE = 0.7;

export function TabsStrip({
    activeKey,
    children,
    className,
}: {
    readonly activeKey?: string;
    readonly children: ReactNode;
    readonly className?: string;
}) {
    const strip = useRef<HTMLDivElement>(null);
    const edges = useScrollStrip(strip, {
        activeKey,
        activeSelector: ACTIVE_TAB_SELECTOR,
    });
    const scroll = (direction: -1 | 1) => {
        const width = strip.current?.clientWidth ?? 0;
        strip.current?.scrollBy({
            behavior: 'smooth',
            left: direction * width * SCROLLED_SHARE,
        });
    };
    return (
        <div className={cn('relative min-w-0 max-w-full', className)}>
            <div
                className={cn(
                    '-mx-1 max-w-[calc(100%+0.5rem)] scrollbar-none overflow-x-auto p-1 ',
                    scrollStripFadeClass(edges),
                )}
                data-slot="tabs-strip"
                ref={strip}
            >
                {children}
            </div>
            {edges.hasMoreLeft && (
                <StripArrow
                    className="left-0"
                    icon={ChevronLeft}
                    onClick={() => scroll(-1)}
                />
            )}
            {edges.hasMoreRight && (
                <StripArrow
                    className="right-0"
                    icon={ChevronRight}
                    onClick={() => scroll(1)}
                />
            )}
        </div>
    );
}

function StripArrow({
    className,
    icon: Icon,
    onClick,
}: {
    readonly className: string;
    readonly icon: LucideIcon;
    readonly onClick: () => void;
}) {
    return (
        <Button
            aria-hidden
            className={cn(
                'absolute top-1/2 z-10 size-8 -translate-y-1/2 border border-line bg-card text-ink-muted before:absolute before:-inset-1 hover:text-ink',
                className,
            )}
            onClick={onClick}
            size="icon-sm"
            tabIndex={-1}
            type="button"
            variant="ghost"
        >
            <Icon aria-hidden />
        </Button>
    );
}

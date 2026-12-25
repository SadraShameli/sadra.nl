'use client';

import { Info } from 'lucide-react';
import { useTranslations } from 'next-intl';
import * as React from 'react';

import { Button } from '~/components/ui/button';
import {
    Popover,
    PopoverContent,
    PopoverTrigger,
} from '~/components/ui/popover';
import { cn } from '~/lib/utilities';

export enum InfoPopoverWidth {
    Default = 'default',
    Wide = 'wide',
}

const WIDTH_CLASS: Record<InfoPopoverWidth, string> = {
    [InfoPopoverWidth.Default]: 'w-80',
    [InfoPopoverWidth.Wide]: 'w-xl',
};

type InfoSide = 'right' | 'top';

const WIDTH_PX: Record<InfoPopoverWidth, number> = {
    [InfoPopoverWidth.Default]: 320,
    [InfoPopoverWidth.Wide]: 576,
};

const EDGE_SPACE_PX = 24;

interface InfoPopoverProperties {
    children: React.ReactNode;
    className?: string;
    title: string;
    width?: InfoPopoverWidth;
}

export default function InfoPopover({
    children,
    className,
    title,
    width = InfoPopoverWidth.Default,
}: InfoPopoverProperties) {
    const t = useTranslations('common.info');
    const trigger = React.useRef<HTMLButtonElement>(null);
    const [side, setSide] = React.useState<InfoSide>('right');
    return (
        <Popover
            onOpenChange={(isOpen) => {
                if (isOpen && trigger.current !== null)
                    setSide(sideOf(trigger.current, WIDTH_PX[width]));
            }}
        >
            <PopoverTrigger asChild>
                <Button
                    aria-label={t('about', { title })}
                    className={cn(
                        'relative size-4 rounded-full p-0 text-muted-foreground',
                        'before:absolute before:top-1/2 before:left-1/2 before:size-8 before:-translate-1/2 pointer-coarse:before:size-11',
                        className,
                    )}
                    ref={trigger}
                    size="icon-xs"
                    type="button"
                    variant="ghost"
                >
                    <Info className="size-3.5" />
                </Button>
            </PopoverTrigger>
            <PopoverContent
                align="start"
                className={cn(
                    WIDTH_CLASS[width],
                    'max-h-(--radix-popover-content-available-height) max-w-[calc(100vw-2rem)] overflow-y-auto',
                )}
                side={side}
                sideOffset={8}
            >
                <div className="flex flex-col gap-2">
                    <div className="text-sm font-semibold">{title}</div>
                    <div className="text-sm/relaxed wrap-break-word text-muted-foreground [&_p:not([class*='text-'])]:text-sm">
                        {children}
                    </div>
                </div>
            </PopoverContent>
        </Popover>
    );
}

function sideOf(trigger: HTMLElement, widthPx: number): InfoSide {
    const { right } = trigger.getBoundingClientRect();
    return right + widthPx + EDGE_SPACE_PX <= window.innerWidth
        ? 'right'
        : 'top';
}

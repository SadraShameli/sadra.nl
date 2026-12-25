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

export const INFO_ROOM_CLASS = 'pr-5.5';

const GAP_PX = 8;
const ROOM_ABOVE_PX = 220;
const FIELD_SELECTOR = '[data-slot="field"]';

interface InfoPlace {
    readonly gapPx: number;
    readonly side: 'bottom' | 'top';
}

const ABOVE: InfoPlace = { gapPx: GAP_PX, side: 'top' };

interface InfoPopoverProperties {
    children: React.ReactNode;
    className?: string;
    isAfterText?: boolean;
    title: string;
    width?: InfoPopoverWidth;
}

export default function InfoPopover({
    children,
    className,
    isAfterText = false,
    title,
    width = InfoPopoverWidth.Default,
}: InfoPopoverProperties) {
    const t = useTranslations('common.info');
    const trigger = React.useRef<HTMLButtonElement>(null);
    const [place, setPlace] = React.useState(ABOVE);
    return (
        <Popover
            onOpenChange={(isOpen) => {
                if (isOpen && trigger.current !== null)
                    setPlace(placeOf(trigger.current));
            }}
        >
            <PopoverTrigger asChild>
                <Button
                    aria-label={t('about', { title })}
                    className={cn(
                        'relative size-4 rounded-full p-0 text-muted-foreground',
                        'before:absolute before:top-1/2 before:left-1/2 before:size-8 before:-translate-1/2 pointer-coarse:before:size-11',
                        isAfterText && '-ml-4 align-[-0.15em]',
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
                side={place.side}
                sideOffset={place.gapPx}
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

function placeOf(trigger: HTMLElement): InfoPlace {
    const { bottom, top } = trigger.getBoundingClientRect();
    if (top >= ROOM_ABOVE_PX) return ABOVE;
    const field = trigger.closest(FIELD_SELECTOR);
    const under = field?.getBoundingClientRect().bottom ?? bottom;
    return { gapPx: under - bottom + GAP_PX, side: 'bottom' };
}

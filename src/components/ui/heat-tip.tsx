'use client';

import { type ReactNode, useState } from 'react';

import {
    Tooltip,
    TooltipContent,
    TooltipTrigger,
} from '~/components/ui/tooltip';

export function HeatTip({
    children,
    side = 'top',
    text,
}: {
    readonly children: ReactNode;
    readonly side?: 'bottom' | 'top';
    readonly text: ReactNode;
}) {
    const [isOpen, setIsOpen] = useState(false);
    return (
        <Tooltip onOpenChange={setIsOpen} open={isOpen}>
            <TooltipTrigger
                asChild
                onClick={(event) => {
                    event.preventDefault();
                    setIsOpen(true);
                }}
                onPointerDown={(event) => {
                    event.preventDefault();
                }}
            >
                {children}
            </TooltipTrigger>
            <TooltipContent className="text-xs whitespace-pre-line" side={side}>
                {text}
            </TooltipContent>
        </Tooltip>
    );
}

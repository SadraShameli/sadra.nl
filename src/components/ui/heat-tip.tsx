'use client';

import { type ReactNode, useState } from 'react';

import {
    Tooltip,
    TooltipContent,
    TooltipTrigger,
} from '~/components/ui/tooltip';

export function HeatTip({
    children,
    text,
}: {
    readonly children: ReactNode;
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
            <TooltipContent className="text-xs whitespace-pre-line" side="top">
                {text}
            </TooltipContent>
        </Tooltip>
    );
}

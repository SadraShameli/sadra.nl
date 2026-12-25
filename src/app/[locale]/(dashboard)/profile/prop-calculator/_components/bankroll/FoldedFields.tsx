'use client';

import { ChevronDown } from 'lucide-react';
import { type ReactNode, useState } from 'react';

import { Button } from '~/components/ui/button';
import {
    Collapsible,
    CollapsibleContent,
    CollapsibleTrigger,
} from '~/components/ui/collapsible';

export function FoldedFields({
    children,
    isInitiallyOpen = false,
    isKeptOpen = false,
    label,
}: {
    readonly children: ReactNode;
    readonly isInitiallyOpen?: boolean;
    readonly isKeptOpen?: boolean;
    readonly label: string;
}) {
    const [isOpen, setIsOpen] = useState(isInitiallyOpen);
    return (
        <Collapsible onOpenChange={setIsOpen} open={isOpen || isKeptOpen}>
            <CollapsibleTrigger asChild>
                <Button
                    className="group/fold"
                    size="sm"
                    type="button"
                    variant="outline"
                >
                    {label}
                    <ChevronDown
                        aria-hidden
                        className="transition-transform group-data-[state=open]/fold:rotate-180"
                    />
                </Button>
            </CollapsibleTrigger>
            <CollapsibleContent className="pt-4">{children}</CollapsibleContent>
        </Collapsible>
    );
}

'use client';

import { ChevronDown } from 'lucide-react';
import { type ReactNode } from 'react';

import { Button } from '~/components/ui/button';
import {
    Collapsible,
    CollapsibleContent,
    CollapsibleTrigger,
} from '~/components/ui/collapsible';

export function FoldedFields({
    children,
    isInitiallyOpen = false,
    label,
}: {
    readonly children: ReactNode;
    readonly isInitiallyOpen?: boolean;
    readonly label: string;
}) {
    return (
        <Collapsible defaultOpen={isInitiallyOpen}>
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

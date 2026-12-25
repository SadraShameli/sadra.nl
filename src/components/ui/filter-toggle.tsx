'use client';

import { Check } from 'lucide-react';

import { FILTER_CONTROL_CLASS } from '~/components/ui/filter-control';
import { Toggle } from '~/components/ui/toggle';
import { cn } from '~/lib/utilities';

export type FilterToggleProperties = {
    isPressed: boolean;
    label: string;
    onPressedChange: (isPressed: boolean) => void;
};

export function FilterToggle({
    isPressed,
    label,
    onPressedChange,
}: FilterToggleProperties) {
    return (
        <Toggle
            className={cn(
                FILTER_CONTROL_CLASS,
                'w-auto gap-1 px-2 font-normal',
            )}
            onPressedChange={onPressedChange}
            pressed={isPressed}
            variant="outline"
        >
            <Check aria-hidden className={cn(!isPressed && 'invisible')} />
            {label}
            <span aria-hidden className="size-4 shrink-0" />
        </Toggle>
    );
}

'use client';

import { ToggleGroup, ToggleGroupItem } from '~/components/ui/toggle-group';
import { cn } from '~/lib/utilities';

interface SegmentedOption<TValue extends string> {
    readonly ariaLabel?: string;
    readonly isDisabled?: boolean;
    readonly label: string;
    readonly value: TValue;
}

export function SegmentedSwitch<TValue extends string>({
    className,
    isDisabled = false,
    isFullWidth = false,
    label,
    onValueChange,
    options,
    value,
}: {
    readonly className?: string;
    readonly isDisabled?: boolean;
    readonly isFullWidth?: boolean;
    readonly label: string;
    readonly onValueChange: (value: TValue) => void;
    readonly options: readonly SegmentedOption<TValue>[];
    readonly value: null | TValue;
}) {
    return (
        <ToggleGroup
            aria-label={label}
            className={cn(
                'app-dashboard__segmented max-w-full',
                isFullWidth && 'w-full',
                className,
            )}
            disabled={isDisabled}
            onValueChange={(next) => {
                const option = options.find(
                    (candidate) => candidate.value === next,
                );
                if (option !== undefined) onValueChange(option.value);
            }}
            spacing={0}
            type="single"
            value={value ?? ''}
            variant="outline"
        >
            {options.map((option) => (
                <ToggleGroupItem
                    aria-label={option.ariaLabel}
                    className={cn(
                        'h-9 border-line-hover px-3 text-ink-muted hover:text-ink max-md:h-10',
                        isFullWidth && 'min-w-0 flex-1',
                    )}
                    disabled={option.isDisabled}
                    key={option.value}
                    value={option.value}
                >
                    {option.label}
                </ToggleGroupItem>
            ))}
        </ToggleGroup>
    );
}

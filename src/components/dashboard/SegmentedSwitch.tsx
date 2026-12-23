'use client';

import { ToggleGroup, ToggleGroupItem } from '~/components/ui/toggle-group';

interface SegmentedOption<TValue extends string> {
    readonly label: string;
    readonly value: TValue;
}

export function SegmentedSwitch<TValue extends string>({
    label,
    onValueChange,
    options,
    value,
}: {
    readonly label: string;
    readonly onValueChange: (value: TValue) => void;
    readonly options: readonly SegmentedOption<TValue>[];
    readonly value: TValue;
}) {
    return (
        <ToggleGroup
            aria-label={label}
            className="gap-0.5 rounded-full border border-line-faint bg-surface-sunken p-0.75"
            onValueChange={(next) => {
                const option = options.find(
                    (candidate) => candidate.value === next,
                );
                if (option !== undefined) onValueChange(option.value);
            }}
            type="single"
            value={value}
        >
            {options.map((option) => (
                <ToggleGroupItem
                    className="h-6.5 min-w-0 rounded-full px-2.75 type-dashboard-detail! text-ink-muted hover:bg-transparent hover:text-ink data-[state=on]:selected-pill data-[state=on]:shadow-none"
                    key={option.value}
                    value={option.value}
                >
                    {option.label}
                </ToggleGroupItem>
            ))}
        </ToggleGroup>
    );
}

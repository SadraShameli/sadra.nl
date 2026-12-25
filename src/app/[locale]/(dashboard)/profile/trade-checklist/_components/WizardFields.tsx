'use client';

import { type ReactNode, useId } from 'react';

import { CheckboxCard } from '~/components/ToggleCard';
import {
    FieldDescription,
    FieldError,
    FieldLegend,
    FieldSet,
} from '~/components/ui/field';
import { ToggleGroup, ToggleGroupItem } from '~/components/ui/toggle-group';
import { cn } from '~/lib/utilities';

const OPTION_GAP = 2;

const CHOICE_CARD_CLASS =
    'h-auto min-h-10 w-full flex-col justify-center gap-0.5 rounded-md px-2 py-2.5 text-center whitespace-normal hyphens-auto wrap-anywhere md:h-auto';

export interface ChoiceOption<T extends string> {
    hint?: ReactNode;
    label: ReactNode;
    value: T;
}

export function ChoiceCards<T extends string>({
    className,
    error,
    legend,
    onClear,
    onValueChange,
    options,
    value,
}: {
    className?: string;
    error?: { readonly message?: string };
    legend: string;
    onClear?: () => void;
    onValueChange: (value: T) => void;
    options: readonly ChoiceOption<T>[];
    value: null | T;
}) {
    return (
        <FieldSet className="min-w-0 gap-3">
            <FieldLegend variant="label">{legend}</FieldLegend>
            <ToggleGroup
                aria-label={legend}
                className={cn(
                    'grid w-full grid-cols-2 items-stretch',
                    className,
                )}
                onValueChange={(selected) => {
                    const option = options.find((o) => o.value === selected);
                    if (option) onValueChange(option.value);
                    else if (onClear) onClear();
                }}
                spacing={OPTION_GAP}
                type="single"
                value={value ?? ''}
                variant="outline"
            >
                {options.map((option) => (
                    <ToggleGroupItem
                        aria-invalid={error !== undefined}
                        className={CHOICE_CARD_CLASS}
                        key={option.value}
                        value={option.value}
                    >
                        <span className="text-sm">{option.label}</span>
                        {option.hint !== undefined && (
                            <span className="text-xs font-normal text-ink-muted">
                                {option.hint}
                            </span>
                        )}
                    </ToggleGroupItem>
                ))}
            </ToggleGroup>
            <FieldError errors={[error]} />
        </FieldSet>
    );
}

export function MultiChoiceCards<T extends string>({
    className,
    description,
    legend,
    onValueChange,
    options,
    value,
}: {
    className?: string;
    description?: ReactNode;
    legend: ReactNode;
    onValueChange: (value: T[]) => void;
    options: readonly ChoiceOption<T>[];
    value: readonly T[];
}) {
    const idPrefix = useId();
    return (
        <FieldSet className="min-w-0 gap-3">
            <FieldLegend variant="label">{legend}</FieldLegend>
            {description !== undefined && (
                <FieldDescription className="-mt-2">
                    {description}
                </FieldDescription>
            )}
            <div className={cn('grid grid-cols-2 gap-2', className)}>
                {options.map((option, index) => (
                    <CheckboxCard
                        checked={value.includes(option.value)}
                        description={option.hint}
                        id={`${idPrefix}-${String(index)}`}
                        key={option.value}
                        label={option.label}
                        onCheckedChange={(isChecked) =>
                            onValueChange(
                                options
                                    .filter((candidate) =>
                                        candidate.value === option.value
                                            ? isChecked
                                            : value.includes(candidate.value),
                                    )
                                    .map((candidate) => candidate.value),
                            )
                        }
                    />
                ))}
            </div>
        </FieldSet>
    );
}

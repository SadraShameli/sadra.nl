'use client';

import { type ReactNode } from 'react';

import { Checkbox } from '~/components/ui/checkbox';
import {
    Field,
    FieldContent,
    FieldDescription,
    FieldLabel,
    FieldTitle,
} from '~/components/ui/field';
import { Switch } from '~/components/ui/switch';
import { cn } from '~/lib/utilities';

interface ToggleCardProperties {
    readonly 'aria-describedby'?: string;
    readonly 'aria-invalid'?: boolean;
    readonly checked: boolean;
    readonly className?: string;
    readonly description?: ReactNode;
    readonly descriptionId?: string;
    readonly disabled?: boolean;
    readonly id: string;
    readonly label: ReactNode;
    readonly onCheckedChange: (isChecked: boolean) => void;
}

export function CheckboxCard(properties: ToggleCardProperties) {
    return (
        <ToggleCard
            {...properties}
            control={
                <Checkbox
                    aria-describedby={properties['aria-describedby']}
                    aria-invalid={properties['aria-invalid']}
                    checked={properties.checked}
                    disabled={properties.disabled}
                    id={properties.id}
                    onCheckedChange={(state) =>
                        properties.onCheckedChange(state === true)
                    }
                />
            }
        />
    );
}

export function SwitchCard(properties: ToggleCardProperties) {
    return (
        <ToggleCard
            {...properties}
            control={
                <Switch
                    aria-describedby={properties['aria-describedby']}
                    aria-invalid={properties['aria-invalid']}
                    checked={properties.checked}
                    disabled={properties.disabled}
                    id={properties.id}
                    onCheckedChange={properties.onCheckedChange}
                />
            }
            titleClassName="min-h-6"
        />
    );
}

function ToggleCard({
    className,
    control,
    description,
    descriptionId,
    disabled = false,
    id,
    label,
    titleClassName,
}: Pick<
    ToggleCardProperties,
    'className' | 'description' | 'descriptionId' | 'disabled' | 'id' | 'label'
> & {
    readonly control: ReactNode;
    readonly titleClassName?: string;
}) {
    return (
        <FieldLabel
            className={cn(
                'border-line has-data-[state=checked]:border-line has-data-[state=checked]:bg-transparent transition-colors dark:has-data-[state=checked]:bg-transparent select-none *:data-[slot=field]:px-4 *:data-[slot=field]:py-3',
                disabled
                    ? 'cursor-not-allowed'
                    : 'cursor-pointer hover:border-ink-muted/40',
                className,
            )}
            htmlFor={id}
        >
            <Field
                className={cn(
                    description === undefined &&
                        'has-[>[data-slot=field-content]]:items-center',
                )}
                data-disabled={disabled}
                orientation="horizontal"
            >
                {control}
                <FieldContent>
                    <FieldTitle className={titleClassName}>{label}</FieldTitle>
                    {description !== undefined && (
                        <FieldDescription id={descriptionId}>
                            {description}
                        </FieldDescription>
                    )}
                </FieldContent>
            </Field>
        </FieldLabel>
    );
}

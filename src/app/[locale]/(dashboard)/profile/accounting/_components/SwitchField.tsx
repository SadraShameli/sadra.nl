import { type ReactNode, useId } from 'react';

import {
    Field,
    FieldContent,
    FieldDescription,
    FieldLabel,
} from '~/components/ui/field';
import { Switch } from '~/components/ui/switch';

export function SwitchField({
    checked,
    description,
    isDisabled = false,
    label,
    onCheckedChange,
}: {
    readonly checked: boolean;
    readonly description?: ReactNode;
    readonly isDisabled?: boolean;
    readonly label: string;
    readonly onCheckedChange: (isChecked: boolean) => void;
}) {
    const id = useId();
    const hintId = useId();
    return (
        <Field data-disabled={isDisabled} orientation="horizontal">
            <Switch
                aria-describedby={
                    description === undefined ? undefined : hintId
                }
                checked={checked}
                disabled={isDisabled}
                id={id}
                onCheckedChange={onCheckedChange}
            />
            <FieldContent>
                <FieldLabel
                    className="min-h-6 items-center has-data-[state=checked]:bg-transparent"
                    htmlFor={id}
                >
                    {label}
                </FieldLabel>
                {description !== undefined && (
                    <FieldDescription id={hintId}>
                        {description}
                    </FieldDescription>
                )}
            </FieldContent>
        </Field>
    );
}

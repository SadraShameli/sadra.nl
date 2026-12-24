import { useId } from 'react';

import { ToggleGroup, ToggleGroupItem } from '~/components/ui/toggle-group';

import { AccountMenuRow } from './AccountMenuRow';

interface AccountMenuChoiceProperties<Value extends string> {
    readonly label: string;
    readonly onChoose: (value: Value) => void;
    readonly options: readonly AccountMenuOption<Value>[];
    readonly value: Value;
}

interface AccountMenuOption<Value extends string> {
    readonly label: string;
    readonly lang?: string;
    readonly value: Value;
}

export function AccountMenuChoice<Value extends string>({
    label,
    onChoose,
    options,
    value,
}: AccountMenuChoiceProperties<Value>) {
    const labelId = useId();
    return (
        <AccountMenuRow label={label} labelId={labelId}>
            <ToggleGroup
                aria-labelledby={labelId}
                className="rounded-full border border-line p-0.5"
                onValueChange={(next) => {
                    const chosen = options.find(
                        (option) => option.value === next,
                    );
                    if (chosen !== undefined) onChoose(chosen.value);
                }}
                size="sm"
                spacing={0}
                type="single"
                value={value}
                variant="bare"
            >
                {options.map((option) => (
                    <ToggleGroupItem
                        className="h-8 data-[spacing=0]:rounded-full data-[spacing=0]:first:rounded-l-full data-[spacing=0]:last:rounded-r-full data-[state=on]:bg-accent data-[state=on]:text-accent-foreground"
                        key={option.value}
                        lang={option.lang}
                        value={option.value}
                    >
                        {option.label}
                    </ToggleGroupItem>
                ))}
            </ToggleGroup>
        </AccountMenuRow>
    );
}

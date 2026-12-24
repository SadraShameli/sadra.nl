import { useId } from 'react';

import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '~/components/ui/select';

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
    const valueId = useId();
    return (
        <AccountMenuRow label={label} labelId={labelId}>
            <Select
                onValueChange={(next) => {
                    const chosen = options.find(
                        (option) => option.value === next,
                    );
                    if (chosen !== undefined) onChoose(chosen.value);
                }}
                value={value}
            >
                <SelectTrigger
                    aria-labelledby={`${labelId} ${valueId}`}
                    className="w-36 rounded-full border-line bg-transparent px-3.5 dark:border-line dark:bg-transparent"
                >
                    <span id={valueId}>
                        <SelectValue />
                    </span>
                </SelectTrigger>
                <SelectContent align="end" className="rounded-xl">
                    {options.map((option) => (
                        <SelectItem
                            className="min-h-9 rounded-lg"
                            key={option.value}
                            lang={option.lang}
                            value={option.value}
                        >
                            {option.label}
                        </SelectItem>
                    ))}
                </SelectContent>
            </Select>
        </AccountMenuRow>
    );
}

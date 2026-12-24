import { useId } from 'react';

import {
    DropdownMenuRadioGroup,
    DropdownMenuRadioSegment,
} from '~/components/ui/dropdown-menu';

import { AccountMenuRow } from './AccountMenuRow';

interface AccountMenuChoiceProperties<Value extends string> {
    readonly label: string;
    readonly onChoose: (value: Value) => void;
    readonly options: readonly AccountMenuOption<Value>[];
    readonly staysOpen?: boolean;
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
    staysOpen = false,
    value,
}: AccountMenuChoiceProperties<Value>) {
    const labelId = useId();
    return (
        <AccountMenuRow label={label} labelId={labelId}>
            <DropdownMenuRadioGroup
                aria-labelledby={labelId}
                className="flex rounded-full border border-line p-0.5"
                value={value}
            >
                {options.map((option) => (
                    <DropdownMenuRadioSegment
                        key={option.value}
                        lang={option.lang}
                        onSelect={(event) => {
                            if (staysOpen) event.preventDefault();
                            onChoose(option.value);
                        }}
                        value={option.value}
                    >
                        {option.label}
                    </DropdownMenuRadioSegment>
                ))}
            </DropdownMenuRadioGroup>
        </AccountMenuRow>
    );
}

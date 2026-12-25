import { NumberInput } from '~/components/TypedNumberInput';

interface PercentInputProperties {
    describedBy?: string;
    id: string;
    isDisabled?: boolean;
    isInvalid?: boolean;
    onChange: (percent: number) => void;
    value: number;
}

export function PercentInput({
    describedBy,
    id,
    isDisabled = false,
    isInvalid = false,
    onChange,
    value,
}: PercentInputProperties) {
    return (
        <div className="relative min-w-24 flex-1">
            <NumberInput
                aria-describedby={describedBy}
                aria-invalid={isInvalid}
                className="pr-7"
                disabled={isDisabled}
                emptyValue={0}
                id={id}
                onChange={onChange}
                value={value}
            />
            <span className="pointer-events-none absolute inset-y-0 right-3 flex items-center text-xs text-muted-foreground">
                %
            </span>
        </div>
    );
}

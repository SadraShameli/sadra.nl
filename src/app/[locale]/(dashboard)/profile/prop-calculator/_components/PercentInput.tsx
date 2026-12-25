import { Input } from '~/components/ui/input';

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
            <Input
                aria-describedby={describedBy}
                aria-invalid={isInvalid}
                className="pr-7"
                disabled={isDisabled}
                id={id}
                max={100}
                min={0}
                onChange={(event) => onChange(Number(event.target.value))}
                step={1}
                type="number"
                value={value === 0 || Number.isNaN(value) ? '' : value}
            />
            <span className="pointer-events-none absolute inset-y-0 right-3 flex items-center text-xs text-muted-foreground">
                %
            </span>
        </div>
    );
}

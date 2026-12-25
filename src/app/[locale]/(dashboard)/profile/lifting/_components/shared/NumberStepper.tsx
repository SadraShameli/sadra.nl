'use client';

import { Minus, Plus } from 'lucide-react';
import { useLocale } from 'next-intl';
import { type FocusEvent, useEffect, useRef } from 'react';

import { useIsPagePending } from '~/components/PendingPage';
import { TypedNumberInput } from '~/components/TypedNumberInput';
import { Button } from '~/components/ui/button';
import { type Locale } from '~/lib/i18n/Locale';
import { typedNumberValue } from '~/lib/i18n/typedNumber';
import { useText } from '~/lib/i18n/useText';

interface NumberStepperProperties {
    readonly describedBy?: string;
    readonly id: string;
    readonly isInvalid?: boolean;
    readonly label: string;
    readonly onChange: (next: string) => void;
    readonly step: number;
    readonly value: string;
}

const HOLD_DELAY_MS = 400;
const HOLD_REPEAT_MS = 180;
const STEPS_BEFORE_DOUBLE_SPEED = 10;
const FRACTION_DIGITS = 2;

const STEP_BUTTON_CLASS =
    'h-full w-10 shrink-0 md:w-9 rounded-none p-0 text-muted-foreground focus-visible:-outline-offset-2! hover:text-foreground has-[>svg]:px-0';

export function NumberStepper({
    describedBy,
    id,
    isInvalid = false,
    label,
    onChange,
    step,
    value,
}: NumberStepperProperties) {
    const { t } = useText('lifting');
    const locale = useLocale();
    const isPending = useIsPagePending();
    const hold = useRef<ReturnType<typeof setTimeout>>(undefined);
    const latest = useRef({ onChange, value });

    useEffect(() => {
        latest.current = { onChange, value };
    }, [onChange, value]);

    useEffect(() => () => clearTimeout(hold.current), []);

    const apply = (change: number) => {
        const next = stepped(locale, latest.current.value, change);
        latest.current.value = next;
        latest.current.onChange(next);
    };
    const release = () => clearTimeout(hold.current);
    const startHold = (change: number) => {
        apply(change);
        let steps = 0;
        const repeat = () => {
            if (change < 0 && numberOf(locale, latest.current.value) <= 0)
                return;
            steps++;
            apply(steps > STEPS_BEFORE_DOUBLE_SPEED ? change * 2 : change);
            hold.current = setTimeout(repeat, HOLD_REPEAT_MS);
        };
        hold.current = setTimeout(repeat, HOLD_DELAY_MS);
    };
    const holdProperties = (change: number) => ({
        className: STEP_BUTTON_CLASS,
        onClick: (event: React.MouseEvent) => {
            if (event.detail === 0) apply(change);
        },
        onPointerCancel: release,
        onPointerDown: () => startHold(change),
        onPointerLeave: release,
        onPointerUp: release,
        type: 'button' as const,
        variant: 'ghost' as const,
    });

    return (
        <div
            className="flex h-10 items-stretch overflow-hidden rounded-md border border-line-hover md:h-9"
            data-slot="number-stepper"
        >
            <Button
                aria-label={t('log.decrease', { label })}
                disabled={!isPending && numberOf(locale, value) <= 0}
                {...holdProperties(-step)}
            >
                <Minus />
            </Button>
            <TypedNumberInput
                aria-describedby={describedBy}
                aria-invalid={isInvalid || undefined}
                autoComplete="off"
                className="h-full min-w-0 flex-1 rounded-none border-0 bg-transparent px-0 text-center font-semibold tabular-nums shadow-none focus-visible:-outline-offset-2!"
                id={id}
                inputMode="decimal"
                onChange={onChange}
                onFocus={selectAll}
                value={isPending ? '' : value}
            />
            <Button
                aria-label={t('log.increase', { label })}
                {...holdProperties(step)}
            >
                <Plus />
            </Button>
        </div>
    );
}

function numberOf(locale: Locale, value: string): number {
    const number = Number(value);
    return Number.isNaN(number) ? typedNumberValue(locale, value) : number;
}

function selectAll({ currentTarget }: FocusEvent<HTMLInputElement>): void {
    currentTarget.select();
}

function stepped(locale: Locale, value: string, change: number): string {
    const number = numberOf(locale, value);
    if (!Number.isFinite(number)) return value;
    const next = Math.max(0, number + change);
    return String(Number(next.toFixed(FRACTION_DIGITS)));
}

'use client';

import { Minus, Plus } from 'lucide-react';
import { useCallback, useEffect, useRef } from 'react';

import { useIsPagePending } from '~/components/PendingPage';
import { Button } from '~/components/ui/button';
import { SkeletonText } from '~/components/ui/skeleton';
import { useText } from '~/lib/i18n/useText';
import { cn } from '~/lib/utilities';

interface NumberStepperProperties {
    className?: string;
    decimals?: number;
    label?: string;
    longPressMultiplier?: number;
    max?: number;
    min?: number;
    onChange: (next: number) => void;
    step?: number;
    suffix?: string;
    value: number;
}

const LONG_PRESS_MS = 350;
const REPEAT_MS = 90;

export function NumberStepper({
    className,
    decimals = 1,
    label,
    longPressMultiplier = 5,
    max = 9999,
    min = 0,
    onChange,
    step = 1,
    suffix,
    value,
}: NumberStepperProperties) {
    const { format, t } = useText('lifting');
    const isPending = useIsPagePending();
    const timeoutReference = useRef<null | ReturnType<typeof setTimeout>>(null);
    const intervalReference = useRef<null | ReturnType<typeof setInterval>>(
        null,
    );
    const valueReference = useRef(value);

    useEffect(() => {
        valueReference.current = value;
    }, [value]);

    const clamp = useCallback(
        (n: number): number => {
            if (Number.isNaN(n)) return min;
            const rounded = Number(n.toFixed(decimals + 4));
            return Math.max(min, Math.min(max, rounded));
        },
        [min, max, decimals],
    );

    const apply = useCallback(
        (direction: -1 | 1, magnitude = 1) => {
            const next = clamp(
                valueReference.current + direction * step * magnitude,
            );
            valueReference.current = next;
            onChange(next);
        },
        [clamp, onChange, step],
    );

    const applyReference = useRef(apply);

    useEffect(() => {
        applyReference.current = apply;
    }, [apply]);

    const startHold = (direction: -1 | 1) => {
        apply(direction, 1);
        timeoutReference.current = setTimeout(() => {
            intervalReference.current = setInterval(() => {
                applyReference.current(direction, longPressMultiplier);
            }, REPEAT_MS);
        }, LONG_PRESS_MS);
    };

    const clearHold = () => {
        if (timeoutReference.current) clearTimeout(timeoutReference.current);
        if (intervalReference.current) clearInterval(intervalReference.current);
        timeoutReference.current = null;
        intervalReference.current = null;
    };

    useEffect(() => clearHold, []);

    const display = format.decimal(value, decimals, decimals);

    return (
        <div className={cn('flex flex-col gap-1', className)}>
            {label && (
                <span className="type-micro text-muted-foreground">
                    {label}
                </span>
            )}
            <div className="flex items-stretch overflow-hidden rounded-lg border border-border bg-card">
                <Button
                    aria-label={t('log.decrease', { label: label ?? '' })}
                    className="size-9 shrink-0 rounded-none p-0 text-muted-foreground hover:text-foreground"
                    onPointerCancel={clearHold}
                    onPointerDown={() => startHold(-1)}
                    onPointerLeave={clearHold}
                    onPointerUp={clearHold}
                    type="button"
                    variant="ghost"
                >
                    <Minus className="size-4" />
                </Button>
                <div className="flex min-w-0 flex-1 items-center justify-center gap-1 border-x border-border/60 px-3 font-semibold tabular-nums">
                    <span className="text-lg text-foreground">
                        {isPending ? (
                            <SkeletonText className="w-10" />
                        ) : (
                            display
                        )}
                    </span>
                    {suffix && (
                        <span className="text-xs text-muted-foreground">
                            {suffix}
                        </span>
                    )}
                </div>
                <Button
                    aria-label={t('log.increase', { label: label ?? '' })}
                    className="size-9 shrink-0 rounded-none p-0 text-muted-foreground hover:text-foreground"
                    onPointerCancel={clearHold}
                    onPointerDown={() => startHold(1)}
                    onPointerLeave={clearHold}
                    onPointerUp={clearHold}
                    type="button"
                    variant="ghost"
                >
                    <Plus className="size-4" />
                </Button>
            </div>
        </div>
    );
}

'use client';

import { OTPInput, OTPInputContext } from 'input-otp';
import * as React from 'react';

import { cn } from '~/lib/utilities';

function InputOTP({
    className,
    containerClassName,
    ...properties
}: React.ComponentProps<typeof OTPInput> & {
    containerClassName?: string;
}) {
    return (
        <OTPInput
            className={cn('disabled:cursor-not-allowed', className)}
            containerClassName={cn(
                'flex items-center gap-2 has-disabled:opacity-50',
                containerClassName,
            )}
            data-slot="input-otp"
            {...properties}
        />
    );
}

function InputOTPGroup({
    className,
    ...properties
}: React.ComponentProps<'div'>) {
    return (
        <div
            className={cn('flex items-center', className)}
            data-slot="input-otp-group"
            {...properties}
        />
    );
}

function InputOTPSlot({
    className,
    index,
    ...properties
}: React.ComponentProps<'div'> & {
    index: number;
}) {
    const { slots } = React.useContext(OTPInputContext);
    const { char, hasFakeCaret, isActive } = slots[index] ?? {};

    return (
        <div
            className={cn(
                'relative flex size-10 items-center justify-center border-y border-r border-line-hover text-base shadow-xs transition-all outline-none first:rounded-l-md first:border-l last:rounded-r-md aria-invalid:border-destructive data-[active=true]:z-10 data-[active=true]:border-ring data-[active=true]:ring-[3px] data-[active=true]:ring-ring/50 md:size-9 md:text-sm dark:bg-ground',
                className,
            )}
            data-active={isActive}
            data-slot="input-otp-slot"
            {...properties}
        >
            {char}
            {hasFakeCaret && (
                <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
                    <div className="h-4 w-px animate-caret-blink bg-foreground duration-1000" />
                </div>
            )}
        </div>
    );
}

export { InputOTP, InputOTPGroup, InputOTPSlot };

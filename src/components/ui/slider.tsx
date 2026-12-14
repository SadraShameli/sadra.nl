'use client';

import type * as React from 'react';

import * as SliderPrimitive from '@radix-ui/react-slider';

import { cn } from '~/lib/utilities';

function Slider({
    'aria-label': ariaLabel,
    'aria-labelledby': ariaLabelledBy,
    'aria-valuetext': ariaValueText,
    className,
    defaultValue,
    max = 100,
    min = 0,
    value,
    ...properties
}: React.ComponentProps<typeof SliderPrimitive.Root>) {
    const count = value?.length ?? defaultValue?.length ?? 1;
    return (
        <SliderPrimitive.Root
            className={cn(
                'relative flex w-full touch-none items-center select-none data-disabled:opacity-50 data-[orientation=vertical]:h-full data-[orientation=vertical]:min-h-44 data-[orientation=vertical]:w-auto data-[orientation=vertical]:flex-col',
                className,
            )}
            data-slot="slider"
            defaultValue={defaultValue}
            max={max}
            min={min}
            value={value}
            {...properties}
        >
            <SliderPrimitive.Track
                className={cn(
                    'relative grow overflow-hidden rounded-full bg-line data-[orientation=horizontal]:h-1.5 data-[orientation=horizontal]:w-full data-[orientation=vertical]:h-full data-[orientation=vertical]:w-1.5',
                )}
                data-slot="slider-track"
            >
                <SliderPrimitive.Range
                    className={cn(
                        'absolute bg-primary data-[orientation=horizontal]:h-full data-[orientation=vertical]:w-full',
                    )}
                    data-slot="slider-range"
                />
            </SliderPrimitive.Track>
            {Array.from({ length: count }, (_, index) => (
                <SliderPrimitive.Thumb
                    aria-label={ariaLabel}
                    aria-labelledby={ariaLabelledBy}
                    aria-valuetext={ariaValueText}
                    className="block size-5 shrink-0 rounded-full border border-primary bg-muted shadow-sm ring-ring/50 transition-[color,box-shadow] hover:ring-4 focus-visible:ring-4 focus-visible:outline-hidden disabled:pointer-events-none disabled:opacity-50"
                    data-slot="slider-thumb"
                    key={index}
                />
            ))}
        </SliderPrimitive.Root>
    );
}

export { Slider };

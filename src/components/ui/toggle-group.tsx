'use client';

import * as ToggleGroupPrimitive from '@radix-ui/react-toggle-group';
import { type VariantProps } from 'class-variance-authority';
import * as React from 'react';

import { toggleVariants } from '~/components/ui/toggle';
import { cn } from '~/lib/utilities';

const ToggleGroupContext = React.createContext<
    VariantProps<typeof toggleVariants> & {
        spacing?: number;
    }
>({
    size: 'default',
    spacing: 0,
    variant: 'default',
});

function ToggleGroup({
    children,
    className,
    size,
    spacing = 1,
    style,
    variant,
    ...properties
}: React.ComponentProps<typeof ToggleGroupPrimitive.Root> &
    VariantProps<typeof toggleVariants> & {
        spacing?: number;
    }) {
    return (
        <ToggleGroupPrimitive.Root
            className={cn(
                'group/toggle-group flex w-fit items-center justify-center rounded-md data-[spacing=0]:data-[variant=outline]:shadow-xs',
                className,
            )}
            data-size={size}
            data-slot="toggle-group"
            data-spacing={spacing}
            data-variant={variant}
            style={{
                gap: `calc(var(--spacing) * ${String(spacing)})`,
                ...style,
            }}
            {...properties}
        >
            <ToggleGroupContext.Provider value={{ size, spacing, variant }}>
                {children}
            </ToggleGroupContext.Provider>
        </ToggleGroupPrimitive.Root>
    );
}

function ToggleGroupItem({
    children,
    className,
    size,
    variant,
    ...properties
}: React.ComponentProps<typeof ToggleGroupPrimitive.Item> &
    VariantProps<typeof toggleVariants>) {
    const context = React.useContext(ToggleGroupContext);

    return (
        <ToggleGroupPrimitive.Item
            className={cn(
                toggleVariants({
                    size: context.size ?? size,
                    variant: context.variant ?? variant,
                }),
                'w-auto min-w-0 shrink-0 px-3 focus:z-10 focus-visible:z-10',
                'data-[spacing=0]:rounded-none data-[spacing=0]:shadow-none data-[spacing=0]:first:rounded-l-md data-[spacing=0]:last:rounded-r-md data-[spacing=0]:data-[variant=outline]:border-l-0 data-[spacing=0]:data-[variant=outline]:first:border-l',
                className,
            )}
            data-size={context.size ?? size}
            data-slot="toggle-group-item"
            data-spacing={context.spacing}
            data-variant={context.variant ?? variant}
            {...properties}
        >
            {children}
        </ToggleGroupPrimitive.Item>
    );
}

export { ToggleGroup, ToggleGroupItem };

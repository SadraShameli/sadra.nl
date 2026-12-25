'use client';

import { cva, type VariantProps } from 'class-variance-authority';
import * as React from 'react';

import { type TitleTag } from '~/components/ui/title-tag';
import { cn } from '~/lib/utilities';

const alertVariants = cva(
    'relative w-full rounded-lg border p-4 [&>svg~*:not([data-slot=button])]:pl-6.5 [&>svg]:absolute [&>svg]:left-4 [&>svg]:top-4 [&>svg]:size-4 [&>svg]:text-foreground [&>svg:has(+[data-slot=alert-description])]:top-4.5 max-md:has-[>svg]:*:data-[slot=button]:mt-3 max-md:has-[>svg]:*:data-[slot=button]:ml-6.5 md:has-[>svg]:has-[>[data-slot=button]]:pr-40 md:has-[>svg]:*:data-[slot=button]:absolute md:has-[>svg]:*:data-[slot=button]:top-1/2 md:has-[>svg]:*:data-[slot=button]:right-4 md:has-[>svg]:*:data-[slot=button]:m-0 md:has-[>svg]:*:data-[slot=button]:-translate-y-1/2',
    {
        defaultVariants: {
            variant: 'default',
        },
        variants: {
            variant: {
                default: 'bg-background text-foreground',
                destructive:
                    'border-destructive/40 bg-background text-foreground [&>svg]:text-destructive',
            },
        },
    },
);

type AlertProperties = React.HTMLAttributes<HTMLDivElement> &
    VariantProps<typeof alertVariants>;

type AlertTitleProperties = React.HTMLAttributes<HTMLHeadingElement> & {
    as?: TitleTag;
};

type AlertVariant = NonNullable<AlertProperties['variant']>;

const VARIANT_ROLE: Readonly<Record<AlertVariant, React.AriaRole>> = {
    default: 'status',
    destructive: 'alert',
};

const Alert = React.forwardRef<HTMLDivElement, AlertProperties>(
    ({ className, role, variant, ...properties }, reference) => (
        <div
            className={cn(alertVariants({ variant }), className)}
            data-slot="alert"
            ref={reference}
            role={role ?? VARIANT_ROLE[variant ?? 'default']}
            {...properties}
        />
    ),
);
Alert.displayName = 'Alert';

const AlertTitle = React.forwardRef<HTMLHeadingElement, AlertTitleProperties>(
    ({ as: Tag = 'div', children, className, ...properties }, reference) => (
        <Tag
            className={cn(
                'mb-1 min-h-4 leading-none font-medium tracking-tight',
                className,
            )}
            data-slot="alert-title"
            ref={reference}
            {...properties}
        >
            {children}
        </Tag>
    ),
);
AlertTitle.displayName = 'AlertTitle';

const AlertDescription = React.forwardRef<
    HTMLDivElement,
    React.HTMLAttributes<HTMLDivElement>
>(({ className, ...properties }, reference) => (
    <div
        className={cn(
            'grid justify-items-start gap-1 text-sm [&_p]:leading-relaxed',
            className,
        )}
        data-slot="alert-description"
        ref={reference}
        {...properties}
    />
));
AlertDescription.displayName = 'AlertDescription';

export { Alert, AlertDescription, AlertTitle };

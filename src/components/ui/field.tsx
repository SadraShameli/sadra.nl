'use client';

import { cva, type VariantProps } from 'class-variance-authority';
import { useTranslations } from 'next-intl';
import * as React from 'react';

import { Label } from '~/components/ui/label';
import { Separator } from '~/components/ui/separator';
import { sentenceOf } from '~/lib/i18n/sentenceOf';
import { useErrorText } from '~/lib/i18n/useText';
import { cn } from '~/lib/utilities';

const fieldVariants = cva(
    'group/field flex w-full gap-2 data-[invalid=true]:text-destructive',
    {
        defaultVariants: {
            orientation: 'vertical',
        },
        variants: {
            orientation: {
                horizontal: [
                    'flex-row items-center',
                    '*:data-[slot=field-label]:flex-auto',
                    'has-[>[data-slot=field-content]]:items-start has-[>[data-slot=field-content]]:[&>[role=checkbox],[role=radio]]:mt-px',
                ],
                responsive: [
                    'flex-col @md/field-group:flex-row @md/field-group:items-center *:w-full @md/field-group:*:w-auto [&>.sr-only]:w-auto',
                    '@md/field-group:*:data-[slot=field-label]:flex-auto',
                    '@md/field-group:has-[>[data-slot=field-content]]:items-start @md/field-group:has-[>[data-slot=field-content]]:[&>[role=checkbox],[role=radio]]:mt-px',
                ],
                vertical: ['flex-col *:w-full [&>.sr-only]:w-auto'],
            },
        },
    },
);

function Field({
    className,
    orientation = 'vertical',
    ...properties
}: React.ComponentProps<'div'> & VariantProps<typeof fieldVariants>) {
    return (
        <div
            className={cn(fieldVariants({ orientation }), className)}
            data-orientation={orientation}
            data-slot="field"
            role="group"
            {...properties}
        />
    );
}

function FieldContent({
    className,
    ...properties
}: React.ComponentProps<'div'>) {
    return (
        <div
            className={cn(
                'group/field-content flex flex-1 flex-col gap-1.5 leading-snug',
                className,
            )}
            data-slot="field-content"
            {...properties}
        />
    );
}

function FieldDescription({
    className,
    ...properties
}: React.ComponentProps<'p'>) {
    return (
        <p
            className={cn(
                'text-sm/normal font-normal text-muted-foreground group-has-data-[orientation=horizontal]/field:text-balance',
                'last:mt-0 nth-last-2:-mt-1 [[data-variant=legend]+&]:-mt-1.5',
                '[&>a]:underline [&>a]:underline-offset-4 [&>a:hover]:text-primary',
                className,
            )}
            data-slot="field-description"
            {...properties}
        />
    );
}

function FieldError({
    children,
    className,
    errors,
    ...properties
}: React.ComponentProps<'div'> & {
    errors?: readonly (undefined | { message?: string })[];
}) {
    const translate = useErrorText();
    const content = React.useMemo(() => {
        if (typeof children === 'string')
            return sentenceOf(translate(children));
        if (children) return children;
        const messages = [
            ...new Set(
                (errors ?? [])
                    .map((error) => error?.message)
                    .filter((message) => message !== undefined)
                    .map((message) => sentenceOf(translate(message))),
            ),
        ];
        if (messages.length <= 1) return messages.at(0);
        return (
            <ul className="ml-4 flex list-disc flex-col gap-1">
                {messages.map((message) => (
                    <li key={message}>{message}</li>
                ))}
            </ul>
        );
    }, [children, errors, translate]);

    if (!content) return null;

    return (
        <div
            className={cn('text-sm font-normal text-destructive', className)}
            data-slot="field-error"
            role="alert"
            {...properties}
        >
            {content}
        </div>
    );
}

function FieldGroup({ className, ...properties }: React.ComponentProps<'div'>) {
    return (
        <div
            className={cn(
                'group/field-group @container/field-group flex w-full flex-col gap-7 data-[slot=checkbox-group]:gap-3 *:data-[slot=field-group]:gap-4',
                className,
            )}
            data-slot="field-group"
            {...properties}
        />
    );
}

function FieldLabel({
    children,
    className,
    isOptional = false,
    ...properties
}: React.ComponentProps<typeof Label> & { isOptional?: boolean }) {
    return (
        <Label
            className={cn(
                'group/field-label peer/field-label flex w-fit gap-2 leading-snug group-data-[disabled=true]/field:opacity-50',
                'has-[>[data-slot=field]]:w-full has-[>[data-slot=field]]:flex-col has-[>[data-slot=field]]:rounded-md has-[>[data-slot=field]]:border *:data-[slot=field]:p-4',
                'has-data-[state=checked]:border-primary has-data-[state=checked]:bg-primary/5 dark:has-data-[state=checked]:bg-primary/10',
                className,
            )}
            data-slot="field-label"
            {...properties}
        >
            {isOptional ? (
                <span>
                    {children} <OptionalMark />
                </span>
            ) : (
                children
            )}
        </Label>
    );
}

function FieldLegend({
    className,
    variant = 'legend',
    ...properties
}: React.ComponentProps<'legend'> & { variant?: 'label' | 'legend' }) {
    return (
        <legend
            className={cn(
                'mb-3 font-medium',
                'data-[variant=legend]:text-base',
                'data-[variant=label]:text-sm',
                className,
            )}
            data-slot="field-legend"
            data-variant={variant}
            {...properties}
        />
    );
}

const FIELD_ROW_COLUMNS = {
    2: 'md:grid-cols-2',
    3: 'md:grid-cols-3',
    4: 'md:grid-cols-4',
} as const;

function FieldRow({
    className,
    columns = 2,
    isPairedOnPhone = false,
    ...properties
}: React.ComponentProps<'div'> & {
    columns?: keyof typeof FIELD_ROW_COLUMNS;
    isPairedOnPhone?: boolean;
}) {
    return (
        <div
            className={cn(
                '-mb-4 grid gap-x-4',
                isPairedOnPhone
                    ? 'grid-cols-2 max-md:[&>[data-slot=field]:last-child:nth-child(odd)]:col-span-2'
                    : 'grid-cols-1',
                FIELD_ROW_COLUMNS[columns],
                '*:data-[slot=field]:row-span-4 *:data-[slot=field]:grid *:data-[slot=field]:min-w-0 *:data-[slot=field]:grid-rows-subgrid *:data-[slot=field]:gap-y-0 *:data-[slot=field]:pb-4',
                '[&>[data-slot=field]>*:first-child]:self-end [&>[data-slot=field]>*:not(:first-child)]:self-start [&>[data-slot=field]>*:not(:last-child,:has(+select:last-child))]:mb-2',
                className,
            )}
            data-slot="field-row"
            {...properties}
        />
    );
}

function FieldSeparator({
    children,
    className,
    ...properties
}: React.ComponentProps<'div'> & {
    children?: React.ReactNode;
}) {
    return (
        <div
            className={cn(
                'relative -my-2 h-5 text-sm group-data-[variant=outline]/field-group:-mb-2',
                className,
            )}
            data-content={Boolean(children)}
            data-slot="field-separator"
            {...properties}
        >
            <Separator className="absolute inset-0 top-1/2" />
            {children && (
                <span
                    className="relative mx-auto block w-fit bg-background px-2 text-muted-foreground"
                    data-slot="field-separator-content"
                >
                    {children}
                </span>
            )}
        </div>
    );
}

function FieldSet({
    className,
    ...properties
}: React.ComponentProps<'fieldset'>) {
    return (
        <fieldset
            className={cn(
                'flex flex-col gap-6',
                'has-[>[data-slot=checkbox-group]]:gap-3 has-[>[data-slot=radio-group]]:gap-3',
                className,
            )}
            data-slot="field-set"
            {...properties}
        />
    );
}

function FieldTitle({ className, ...properties }: React.ComponentProps<'div'>) {
    return (
        <div
            className={cn(
                'flex w-fit items-center gap-2 text-sm/snug font-medium group-data-[disabled=true]/field:opacity-50',
                className,
            )}
            data-slot="field-label"
            {...properties}
        />
    );
}

function OptionalMark() {
    const t = useTranslations('common.field');
    return (
        <span className="text-xs font-normal whitespace-nowrap text-muted-foreground">
            {t('optional')}
        </span>
    );
}

export {
    Field,
    FieldContent,
    FieldDescription,
    FieldError,
    FieldGroup,
    FieldLabel,
    FieldLegend,
    FieldRow,
    FieldSeparator,
    FieldSet,
    FieldTitle,
    OptionalMark,
};

'use client';

import { useTranslations } from 'next-intl';
import { type ReactNode, useEffect } from 'react';
import {
    type FieldValues,
    type UseFormReturn,
    useFormState,
} from 'react-hook-form';

import { EditDialogContent } from '~/components/EditDialogContent';
import { focusFirstField } from '~/components/focusFirstField';
import { Button } from '~/components/ui/button';
import {
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
} from '~/components/ui/dialog';

export function FormDialog<
    TFieldValues extends FieldValues,
    TTransformedValues,
>({
    children,
    className,
    description,
    form,
    onCancel,
    onSubmit,
    pending,
    pendingLabel,
    submitDisabled = false,
    submitLabel,
    title,
}: {
    children: ReactNode;
    className?: string;
    description?: string;
    form: UseFormReturn<TFieldValues, unknown, TTransformedValues>;
    onCancel: () => void;
    onSubmit: (values: TTransformedValues) => unknown;
    pending: boolean;
    pendingLabel?: string;
    submitDisabled?: boolean;
    submitLabel: string;
    title: string;
}) {
    const t = useTranslations('common.actions');
    const { isDirty } = useFormState({ control: form.control });
    return (
        <EditDialogContent
            className={className}
            isDirty={isDirty}
            isSaving={pending}
            onDiscard={() => {
                form.reset();
                onCancel();
            }}
            onOpenAutoFocus={focusFirstField}
        >
            <ForgetOnClose reset={form.reset} />
            <form
                className="flex flex-col gap-5"
                noValidate
                onSubmit={form.handleSubmit(onSubmit)}
            >
                <DialogHeader>
                    <DialogTitle>{title}</DialogTitle>
                    {description !== undefined && (
                        <DialogDescription>{description}</DialogDescription>
                    )}
                </DialogHeader>
                <div
                    className="flex flex-col gap-4"
                    data-slot="form-dialog-fields"
                >
                    {children}
                </div>
                <DialogFooter>
                    <Button
                        disabled={pending}
                        onClick={onCancel}
                        type="button"
                        variant="outline"
                    >
                        {t('cancel')}
                    </Button>
                    <Button disabled={pending || submitDisabled} type="submit">
                        {pending ? (pendingLabel ?? t('saving')) : submitLabel}
                    </Button>
                </DialogFooter>
            </form>
        </EditDialogContent>
    );
}

function ForgetOnClose({ reset }: { readonly reset: () => void }) {
    useEffect(() => () => reset(), [reset]);
    return null;
}

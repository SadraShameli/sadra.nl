'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import { z } from 'zod';

import { copyGroupNameError } from '~/app/[locale]/(dashboard)/profile/prop-calculator/accounts/_components/copyGroups/copyGroupRows';
import { FormDialog } from '~/components/FormDialog';
import { FormTextField } from '~/components/FormFields';
import { Dialog } from '~/components/ui/dialog';
import { errorMessage } from '~/lib/errorMessage';
import { useText } from '~/lib/i18n/useText';

const groupNameFormSchema = z
    .object({ name: z.string() })
    .superRefine(({ name }, context) => {
        const message = copyGroupNameError(name);
        if (message === null) return;
        context.addIssue({ code: 'custom', message, path: ['name'] });
    });

export function GroupNameDialog({
    initialName = '',
    isOpen,
    isOutdated,
    onOpenChange,
    onSave,
    submitLabel,
    title,
}: {
    readonly initialName?: string;
    readonly isOpen: boolean;
    readonly isOutdated: boolean;
    readonly onOpenChange: (isOpen: boolean) => void;
    readonly onSave: (name: string) => Promise<unknown>;
    readonly submitLabel: string;
    readonly title: string;
}) {
    const { t } = useText('propAccountPages.copyGroups');
    const form = useForm({
        defaultValues: { name: initialName },
        resolver: zodResolver(groupNameFormSchema),
        values: { name: initialName },
    });
    return (
        <Dialog onOpenChange={onOpenChange} open={isOpen}>
            <FormDialog
                form={form}
                onCancel={() => {
                    onOpenChange(false);
                }}
                onSubmit={async ({ name }) => {
                    try {
                        await onSave(name.trim());
                        onOpenChange(false);
                    } catch (error) {
                        form.setError('name', { message: errorMessage(error) });
                    }
                }}
                pending={form.formState.isSubmitting}
                submitDisabled={isOutdated}
                submitLabel={submitLabel}
                title={title}
            >
                <FormTextField
                    control={form.control}
                    label={t('name')}
                    name="name"
                />
            </FormDialog>
        </Dialog>
    );
}

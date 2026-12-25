'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import { toast } from 'sonner';
import { z } from 'zod';

import { FormDialog } from '~/components/FormDialog';
import { FormSelectField } from '~/components/FormFields';
import { Dialog } from '~/components/ui/dialog';
import { errorMessage } from '~/lib/errorMessage';

export interface AssignOption {
    readonly label: string;
    readonly value: string;
}

export function AssignAccountDialog({
    isOpen,
    isOutdated,
    label,
    onAssign,
    onOpenChange,
    options,
    placeholder,
    submitLabel,
    title,
}: {
    readonly isOpen: boolean;
    readonly isOutdated: boolean;
    readonly label: string;
    readonly onAssign: (chosenId: string) => Promise<unknown>;
    readonly onOpenChange: (isOpen: boolean) => void;
    readonly options: readonly AssignOption[];
    readonly placeholder: string;
    readonly submitLabel: string;
    readonly title: string;
}) {
    const isOffered = (id: string) =>
        options.some((option) => option.value === id);
    const chosenId = z.string().refine(isOffered, { error: `${placeholder}.` });
    const chosenSchema = z.object({ chosenId });
    const form = useForm({
        defaultValues: { chosenId: '' },
        resolver: zodResolver(chosenSchema),
    });
    return (
        <Dialog onOpenChange={onOpenChange} open={isOpen}>
            <FormDialog
                form={form}
                onCancel={() => {
                    onOpenChange(false);
                }}
                onSubmit={async (values) => {
                    try {
                        await onAssign(values.chosenId);
                        onOpenChange(false);
                    } catch (error) {
                        toast.error(errorMessage(error));
                    }
                }}
                pending={form.formState.isSubmitting}
                submitDisabled={isOutdated}
                submitLabel={submitLabel}
                title={title}
            >
                <FormSelectField
                    control={form.control}
                    keyOf={(value) => value}
                    label={label}
                    name="chosenId"
                    options={options}
                    placeholder={placeholder}
                />
            </FormDialog>
        </Dialog>
    );
}

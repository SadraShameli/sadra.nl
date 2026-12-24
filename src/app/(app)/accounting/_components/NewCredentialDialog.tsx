'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import { useMutation } from '@tanstack/react-query';
import { AlertCircle, Plus } from 'lucide-react';
import { useMemo, useState } from 'react';
import { useForm, useFormState, useWatch } from 'react-hook-form';
import { toast } from 'sonner';
import { type z } from 'zod';

import { EditDialogContent } from '~/components/EditDialogContent';
import { Alert, AlertDescription } from '~/components/ui/alert';
import { Button } from '~/components/ui/button';
import {
    Dialog,
    DialogFooter,
    DialogHeader,
    DialogTitle,
    DialogTrigger,
} from '~/components/ui/dialog';
import {
    type CredentialDescriptor,
    CredentialRegistry,
} from '~/lib/accounting/credentials/index';
import {
    type CredentialCreateInput,
    credentialCreateSchema,
} from '~/lib/schemas/accounting';
import { useTRPC } from '~/trpc/react';

import { CredentialFormFields, defaultMetaFor } from './CredentialFormFields';
import { DialogMode, dialogSubmitLabels } from './dialogSubmitLabels';
import { useRefreshCredentials } from './useRefreshCredentials';

const CREATE_LABELS = dialogSubmitLabels(DialogMode.Create);

export function NewCredentialDialog() {
    const [open, setOpen] = useState(false);
    const [first] = CredentialRegistry.instance.list();

    if (!first) {
        return (
            <Button disabled>
                <Plus className="size-4" /> Add credential
            </Button>
        );
    }

    return (
        <Dialog onOpenChange={setOpen} open={open}>
            <DialogTrigger asChild>
                <Button>
                    <Plus className="size-4" /> Add credential
                </Button>
            </DialogTrigger>
            {open && (
                <NewCredentialForm
                    initialDescriptor={first}
                    onClose={() => setOpen(false)}
                />
            )}
        </Dialog>
    );
}

function NewCredentialForm({
    initialDescriptor,
    onClose,
}: {
    readonly initialDescriptor: CredentialDescriptor;
    readonly onClose: () => void;
}) {
    const api = useTRPC();
    const descriptors = useMemo(() => CredentialRegistry.instance.list(), []);
    const onCreated = useRefreshCredentials();
    const creationMutation = useMutation(
        api.accounting.credentials.create.mutationOptions({ gcTime: 0 }),
    );
    const form = useForm<
        z.input<typeof credentialCreateSchema>,
        unknown,
        CredentialCreateInput
    >({
        defaultValues: {
            kind: initialDescriptor.id,
            label: '',
            meta: defaultMetaFor(initialDescriptor),
            secret: '',
        },
        resolver: zodResolver(credentialCreateSchema),
    });

    const { errors, isDirty, isSubmitted } = useFormState({
        control: form.control,
    });
    const kind = useWatch({ control: form.control, name: 'kind' });
    const label = useWatch({ control: form.control, name: 'label' });
    const secret = useWatch({ control: form.control, name: 'secret' });
    const meta = useWatch({ control: form.control, name: 'meta' }) ?? {};
    const descriptor =
        descriptors.find((d) => d.id === kind) ?? initialDescriptor;

    const onSubmit = form.handleSubmit(async (values) => {
        try {
            await creationMutation.mutateAsync({
                kind: values.kind,
                label: values.label.trim(),
                meta: values.meta,
                secret: values.secret?.trim(),
            });
            toast.success('Credential added');
            onClose();
            await onCreated();
        } catch (error) {
            toast.error(
                error instanceof Error
                    ? error.message
                    : 'Could not save credential',
            );
        }
    });

    return (
        <EditDialogContent
            isDirty={isDirty}
            isSaving={creationMutation.isPending}
            onDiscard={onClose}
        >
            <DialogHeader>
                <DialogTitle>New credential</DialogTitle>
            </DialogHeader>

            <form className="flex flex-col gap-4" onSubmit={onSubmit}>
                <CredentialFormFields
                    descriptor={descriptor}
                    descriptors={descriptors}
                    errors={errors}
                    kindEditable
                    label={label}
                    meta={meta}
                    onKindChange={(id) => {
                        const next = descriptors.find((d) => d.id === id);
                        form.setValue('kind', id, {
                            shouldDirty: true,
                            shouldValidate: true,
                        });
                        form.setValue(
                            'meta',
                            next ? defaultMetaFor(next) : {},
                            { shouldDirty: true },
                        );
                        form.clearErrors('meta');
                    }}
                    onLabelChange={(v) =>
                        form.setValue('label', v, {
                            shouldDirty: true,
                            shouldValidate: true,
                        })
                    }
                    onMetaChange={(v) =>
                        form.setValue('meta', v, {
                            shouldDirty: true,
                            shouldValidate: isSubmitted,
                        })
                    }
                    onSecretChange={(v) =>
                        form.setValue('secret', v, {
                            shouldDirty: true,
                            shouldValidate: true,
                        })
                    }
                    secret={secret ?? ''}
                    secretRequired={descriptor.requiresSecret !== false}
                />

                {creationMutation.error && (
                    <Alert variant="destructive">
                        <AlertCircle className="size-4" />
                        <AlertDescription>
                            {creationMutation.error.message}
                        </AlertDescription>
                    </Alert>
                )}

                <DialogFooter>
                    <Button
                        disabled={creationMutation.isPending}
                        onClick={onClose}
                        type="button"
                        variant="ghost"
                    >
                        Cancel
                    </Button>
                    <Button disabled={creationMutation.isPending} type="submit">
                        {creationMutation.isPending
                            ? CREATE_LABELS.pendingLabel
                            : CREATE_LABELS.submitLabel}
                    </Button>
                </DialogFooter>
            </form>
        </EditDialogContent>
    );
}

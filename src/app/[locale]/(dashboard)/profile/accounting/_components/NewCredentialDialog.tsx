'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import { useMutation } from '@tanstack/react-query';
import { AlertCircle, Plus } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { useMemo, useState } from 'react';
import { useForm, useFormState, useWatch } from 'react-hook-form';
import { toast } from 'sonner';
import { type z } from 'zod';

import { FormDialog } from '~/components/FormDialog';
import { Alert, AlertDescription } from '~/components/ui/alert';
import { Button } from '~/components/ui/button';
import { Dialog, DialogTrigger } from '~/components/ui/dialog';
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
import { DialogMode, useDialogSubmitLabels } from './dialogSubmitLabels';
import { useRefreshCredentials } from './useRefreshCredentials';

export function NewCredentialDialog() {
    const t = useTranslations('accounting.connections.form');
    const [open, setOpen] = useState(false);
    const [first] = CredentialRegistry.instance.list();

    if (!first) {
        return (
            <Button disabled>
                <Plus /> {t('add')}
            </Button>
        );
    }

    return (
        <Dialog onOpenChange={setOpen} open={open}>
            <DialogTrigger asChild>
                <Button>
                    <Plus /> {t('add')}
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
    const t = useTranslations('accounting.connections.form');
    const { pendingLabel } = useDialogSubmitLabels(DialogMode.Create);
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

    const { errors, isSubmitted } = useFormState({
        control: form.control,
    });
    const kind = useWatch({ control: form.control, name: 'kind' });
    const label = useWatch({ control: form.control, name: 'label' });
    const secret = useWatch({ control: form.control, name: 'secret' });
    const meta = useWatch({ control: form.control, name: 'meta' }) ?? {};
    const descriptor =
        descriptors.find((d) => d.id === kind) ?? initialDescriptor;

    const save = async (values: CredentialCreateInput) => {
        try {
            await creationMutation.mutateAsync({
                kind: values.kind,
                label: values.label.trim(),
                meta: values.meta,
                secret: values.secret?.trim(),
            });
        } catch {
            return;
        }
        toast.success(t('created'));
        onClose();
        await onCreated();
    };

    return (
        <FormDialog
            form={form}
            onCancel={onClose}
            onSubmit={save}
            pending={creationMutation.isPending}
            pendingLabel={pendingLabel}
            submitLabel={t('add')}
            title={t('add')}
        >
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
                    form.setValue('meta', next ? defaultMetaFor(next) : {}, {
                        shouldDirty: true,
                    });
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
            />

            {creationMutation.error && (
                <Alert variant="destructive">
                    <AlertCircle className="size-4" />
                    <AlertDescription>
                        {creationMutation.error.message}
                    </AlertDescription>
                </Alert>
            )}
        </FormDialog>
    );
}

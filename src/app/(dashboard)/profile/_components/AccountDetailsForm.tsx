'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import { useQueryClient } from '@tanstack/react-query';
import { useRouter } from 'next/navigation';
import { useId, useState, useTransition } from 'react';
import { Controller, useForm } from 'react-hook-form';
import { toast } from 'sonner';

import { ProfileFormFooter } from '~/app/(dashboard)/profile/_components/ProfileFormFooter';
import { SettingsSection } from '~/components/dashboard';
import { useBlockNavigationWhile } from '~/components/NavigationBlocker';
import { Button } from '~/components/ui/button';
import {
    Field,
    FieldDescription,
    FieldError,
    FieldGroup,
    FieldLabel,
} from '~/components/ui/field';
import { Input } from '~/components/ui/input';
import { authClient } from '~/lib/auth/client';
import {
    type UpdateAccountInput,
    updateAccountInputSchema,
} from '~/lib/schemas/auth';
import { routes } from '~/lib/site/routes';
import { useTRPC } from '~/trpc/react';

const EMPTY_PASSWORDS = { confirm: '', current: '', password: '' } as const;
const PASSWORD_FIELDS = ['confirm', 'current', 'password'] as const;

export function AccountDetailsForm({
    currentName,
    email,
    hasPassword,
}: {
    readonly currentName: string;
    readonly email: null | string;
    readonly hasPassword: boolean;
}) {
    const router = useRouter();
    const api = useTRPC();
    const queryClient = useQueryClient();
    const formId = useId();
    const [pending, startTransition] = useTransition();
    const [saved, setSaved] = useState({
        email: email ?? '',
        name: currentName.trim(),
    });
    const form = useForm<UpdateAccountInput>({
        defaultValues: {
            ...EMPTY_PASSWORDS,
            email: email ?? '',
            name: currentName,
        },
        mode: 'onTouched',
        resolver: zodResolver(updateAccountInputSchema),
    });

    useBlockNavigationWhile(form.formState.isDirty);
    const savePassword = async (data: UpdateAccountInput) => {
        const { error } = await authClient.changePassword({
            currentPassword: data.current,
            newPassword: data.password,
            revokeOtherSessions: true,
        });
        if (error) return error.message ?? 'Current password is incorrect.';
        for (const field of PASSWORD_FIELDS) {
            form.resetField(field, { defaultValue: '' });
        }
        await queryClient.invalidateQueries(
            api.user.sessions.list.pathFilter(),
        );
        return null;
    };

    const saveName = async ({ name }: UpdateAccountInput) => {
        const { error } = await authClient.updateUser({ name });
        if (error) return error.message ?? 'Could not save name.';
        setSaved((current) => ({ ...current, name }));
        form.resetField('name', { defaultValue: name });
        return null;
    };

    const requestEmail = async ({ email: newEmail }: UpdateAccountInput) => {
        const { error } = await authClient.changeEmail({
            callbackURL: routes.profile.account,
            newEmail,
        });
        if (error) return error.message ?? 'Could not update email.';
        setSaved((current) => ({ ...current, email: newEmail }));
        form.resetField('email', { defaultValue: newEmail });
        toast.info(
            'Approval link sent to your current address. Approve it there, then verify the new one.',
        );
        return null;
    };

    const save = (data: UpdateAccountInput) => {
        const changes = [
            {
                isChanged: data.password !== '',
                label: 'password',
                run: savePassword,
            },
            {
                isChanged: data.name !== saved.name,
                label: 'name',
                run: saveName,
            },
            {
                isChanged: data.email !== saved.email,
                label: 'email',
                run: requestEmail,
            },
        ].filter(({ isChanged }) => isChanged);
        if (changes.length === 0) {
            toast.info('No changes to save.');
            return;
        }
        startTransition(async () => {
            const done: string[] = [];
            for (const { label, run } of changes) {
                const failure = await run(data);
                if (failure !== null) {
                    if (done.length === 0) {
                        toast.error(failure);
                        return;
                    }
                    toast.error(failure, {
                        description: savedText(done),
                    });
                    router.refresh();
                    return;
                }
                done.push(label);
            }
            toast.success('Profile saved.');
            form.reset({ ...data, ...EMPTY_PASSWORDS });
            router.refresh();
        });
    };

    const sendSetPasswordEmail = () => {
        if (!email) return;
        startTransition(async () => {
            const result = await authClient.requestPasswordReset({
                email,
                redirectTo: routes.auth.resetPassword,
            });
            if (result.error) {
                toast.error(
                    result.error.message ?? 'Could not send the email.',
                );
                return;
            }
            toast.success('Check your inbox for the password set-up link.');
        });
    };

    return (
        <form
            className="app-profile__account-form"
            method="post"
            onSubmit={form.handleSubmit(save)}
        >
            <SettingsSection
                description="A new email address has to be approved from your current one."
                title="Profile"
            >
                <FieldGroup className="grid gap-4.5 md:grid-cols-2">
                    <Controller
                        control={form.control}
                        name="name"
                        render={({ field, fieldState }) => (
                            <Field data-invalid={fieldState.invalid}>
                                <FieldLabel htmlFor={`${formId}-name`}>
                                    Display name
                                </FieldLabel>
                                <Input
                                    aria-invalid={fieldState.invalid}
                                    autoComplete="name"
                                    id={`${formId}-name`}
                                    placeholder="Your name"
                                    {...field}
                                />
                                <FieldError errors={[fieldState.error]} />
                            </Field>
                        )}
                    />
                    <Controller
                        control={form.control}
                        name="email"
                        render={({ field, fieldState }) => (
                            <Field data-invalid={fieldState.invalid}>
                                <FieldLabel htmlFor={`${formId}-email`}>
                                    Email
                                </FieldLabel>
                                <Input
                                    aria-invalid={fieldState.invalid}
                                    autoComplete="email"
                                    id={`${formId}-email`}
                                    placeholder="your@email.com"
                                    type="email"
                                    {...field}
                                />
                                <FieldError errors={[fieldState.error]} />
                            </Field>
                        )}
                    />
                </FieldGroup>
            </SettingsSection>
            <SettingsSection
                description={
                    hasPassword
                        ? 'Changing it signs out your other sessions.'
                        : undefined
                }
                title="Password"
            >
                <div className="flex flex-col gap-4.5">
                    {hasPassword ? (
                        <FieldGroup className="grid gap-4.5 md:grid-cols-3">
                            <PasswordField
                                control={form.control}
                                formId={formId}
                                label="Current password"
                                name="current"
                            />
                            <PasswordField
                                control={form.control}
                                formId={formId}
                                label="New password"
                                name="password"
                            />
                            <PasswordField
                                control={form.control}
                                formId={formId}
                                label="Confirm new password"
                                name="confirm"
                            />
                        </FieldGroup>
                    ) : (
                        <FieldDescription>
                            {email ? (
                                <>
                                    You don&apos;t have a password yet.{' '}
                                    <Button
                                        className="h-auto p-0 align-baseline"
                                        disabled={pending}
                                        onClick={sendSetPasswordEmail}
                                        type="button"
                                        variant="link"
                                    >
                                        Email me a set-password link
                                    </Button>
                                </>
                            ) : (
                                'Add an email address before setting a password.'
                            )}
                        </FieldDescription>
                    )}
                    <ProfileFormFooter
                        isDirty={form.formState.isDirty}
                        isPending={pending}
                        onCancel={() => form.reset()}
                    />
                </div>
            </SettingsSection>
        </form>
    );
}

function PasswordField({
    control,
    formId,
    label,
    name,
}: {
    readonly control: ReturnType<typeof useForm<UpdateAccountInput>>['control'];
    readonly formId: string;
    readonly label: string;
    readonly name: 'confirm' | 'current' | 'password';
}) {
    return (
        <Controller
            control={control}
            name={name}
            render={({ field, fieldState }) => (
                <Field data-invalid={fieldState.invalid}>
                    <FieldLabel htmlFor={`${formId}-${name}`}>
                        {label}
                    </FieldLabel>
                    <Input
                        aria-invalid={fieldState.invalid}
                        autoComplete={
                            name === 'current'
                                ? 'current-password'
                                : 'new-password'
                        }
                        id={`${formId}-${name}`}
                        placeholder="••••••••"
                        type="password"
                        {...field}
                    />
                    <FieldError errors={[fieldState.error]} />
                </Field>
            )}
        />
    );
}

function savedText(parts: readonly string[]): string {
    return `Your ${parts.join(' and ')} ${parts.length === 1 ? 'was' : 'were'} saved.`;
}

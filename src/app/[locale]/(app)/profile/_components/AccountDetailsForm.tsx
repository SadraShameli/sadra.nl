'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import { useQueryClient } from '@tanstack/react-query';
import { useTranslations } from 'next-intl';
import { useId, useTransition } from 'react';
import { Controller, useForm } from 'react-hook-form';
import { toast } from 'sonner';

import { ProfileFormFooter } from '~/app/[locale]/(app)/profile/_components/ProfileFormFooter';
import { Button } from '~/components/ui/button';
import {
    Field,
    FieldDescription,
    FieldError,
    FieldGroup,
    FieldLabel,
    FieldLegend,
    FieldSet,
} from '~/components/ui/field';
import { Input } from '~/components/ui/input';
import { authClient } from '~/lib/auth/client';
import { useAuthErrorText } from '~/lib/auth/useAuthErrorText';
import { useRouter } from '~/lib/i18n/navigation';
import {
    type UpdateAccountInput,
    updateAccountInputSchema,
} from '~/lib/schemas/auth';
import { routes } from '~/lib/site/routes';
import { useTRPC } from '~/trpc/react';

const EMPTY_PASSWORDS = { confirm: '', current: '', password: '' } as const;

export function AccountDetailsForm({
    currentName,
    email,
    hasPassword,
}: {
    readonly currentName: string;
    readonly email: null | string;
    readonly hasPassword: boolean;
}) {
    const t = useTranslations('profile.account');
    const authErrorText = useAuthErrorText();
    const router = useRouter();
    const api = useTRPC();
    const queryClient = useQueryClient();
    const formId = useId();
    const [pending, startTransition] = useTransition();
    const form = useForm<UpdateAccountInput>({
        defaultValues: {
            ...EMPTY_PASSWORDS,
            email: email ?? '',
            name: currentName,
        },
        mode: 'onTouched',
        resolver: zodResolver(updateAccountInputSchema),
    });

    const save = (data: UpdateAccountInput) => {
        const isNameChanged = data.name !== currentName.trim();
        const isEmailChanged = data.email !== (email ?? '');
        const isPasswordChanged = data.password !== '';
        if (!isNameChanged && !isEmailChanged && !isPasswordChanged) {
            toast.info(t('noChanges'));
            return;
        }
        startTransition(async () => {
            if (isNameChanged) {
                const result = await authClient.updateUser({ name: data.name });
                if (result.error) {
                    toast.error(authErrorText(result.error, t('nameFailed')));
                    return;
                }
            }
            if (isEmailChanged) {
                const result = await authClient.changeEmail({
                    callbackURL: routes.profile,
                    newEmail: data.email,
                });
                if (result.error) {
                    toast.error(authErrorText(result.error, t('emailFailed')));
                    return;
                }
                toast.info(t('approvalSent'));
            }
            if (isPasswordChanged) {
                const result = await authClient.changePassword({
                    currentPassword: data.current,
                    newPassword: data.password,
                    revokeOtherSessions: true,
                });
                if (result.error) {
                    toast.error(
                        authErrorText(result.error, t('passwordFailed')),
                    );
                    return;
                }
                await queryClient.invalidateQueries(
                    api.user.sessions.list.pathFilter(),
                );
            }
            toast.success(t('saved'));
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
                    authErrorText(result.error, t('setPasswordFailed')),
                );
                return;
            }
            toast.success(t('setPasswordSent'));
        });
    };

    return (
        <form
            className="app-profile__account-form flex flex-col gap-8"
            method="post"
            onSubmit={form.handleSubmit(save)}
        >
            <FieldGroup className="grid gap-5 md:grid-cols-2">
                <Controller
                    control={form.control}
                    name="name"
                    render={({ field, fieldState }) => (
                        <Field data-invalid={fieldState.invalid}>
                            <FieldLabel htmlFor={`${formId}-name`}>
                                {t('displayName')}
                            </FieldLabel>
                            <Input
                                aria-invalid={fieldState.invalid}
                                autoComplete="name"
                                id={`${formId}-name`}
                                placeholder={t('displayNamePlaceholder')}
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
                                {t('email')}
                            </FieldLabel>
                            <Input
                                aria-invalid={fieldState.invalid}
                                autoComplete="email"
                                id={`${formId}-email`}
                                placeholder={t('emailPlaceholder')}
                                type="email"
                                {...field}
                            />
                            <FieldError errors={[fieldState.error]} />
                        </Field>
                    )}
                />
            </FieldGroup>

            <FieldSet>
                <FieldLegend variant="label">{t('password')}</FieldLegend>
                {hasPassword ? (
                    <FieldGroup className="grid gap-5 md:grid-cols-3">
                        <PasswordField
                            control={form.control}
                            formId={formId}
                            label={t('currentPassword')}
                            name="current"
                        />
                        <PasswordField
                            control={form.control}
                            formId={formId}
                            label={t('newPassword')}
                            name="password"
                        />
                        <PasswordField
                            control={form.control}
                            formId={formId}
                            label={t('confirmPassword')}
                            name="confirm"
                        />
                    </FieldGroup>
                ) : (
                    <FieldDescription>
                        {email ? (
                            <>
                                {t('noPassword')}{' '}
                                <Button
                                    className="h-auto p-0 align-baseline"
                                    disabled={pending}
                                    onClick={sendSetPasswordEmail}
                                    type="button"
                                    variant="link"
                                >
                                    {t('setPassword')}
                                </Button>
                            </>
                        ) : (
                            t('addEmailFirst')
                        )}
                    </FieldDescription>
                )}
            </FieldSet>

            <ProfileFormFooter
                isDirty={form.formState.isDirty}
                isPending={pending}
                onCancel={() => form.reset()}
            />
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

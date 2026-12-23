'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import { useTranslations } from 'next-intl';
import { useId, useState, useTransition } from 'react';
import { Controller, useForm } from 'react-hook-form';

import { Alert, AlertDescription } from '~/components/ui/alert';
import { Button } from '~/components/ui/button';
import { Field, FieldError, FieldLabel } from '~/components/ui/field';
import { Input } from '~/components/ui/input';
import { authClient } from '~/lib/auth/client';
import { useAuthErrorText } from '~/lib/auth/useAuthErrorText';
import { useRouter } from '~/lib/i18n/navigation';
import {
    type ResetPasswordInput,
    resetPasswordInputSchema,
} from '~/lib/schemas/auth';
import { routes, withQuery } from '~/lib/site/routes';

export function ResetPasswordForm({ token }: { token: string }) {
    const router = useRouter();
    const t = useTranslations('auth');
    const authErrorText = useAuthErrorText();
    const [pending, startTransition] = useTransition();
    const [topError, setTopError] = useState<null | string>(null);
    const form = useForm<ResetPasswordInput>({
        defaultValues: { confirm: '', password: '', token },
        mode: 'onTouched',
        resolver: zodResolver(resetPasswordInputSchema),
    });
    const formId = useId();

    const onSubmit = (data: ResetPasswordInput) => {
        setTopError(null);
        startTransition(async () => {
            const result = await authClient.resetPassword({
                newPassword: data.password,
                token: data.token,
            });
            if (result.error) {
                setTopError(
                    authErrorText(result.error, t('resetPassword.failed')),
                );
                return;
            }
            router.push(withQuery(routes.auth.login, { success: 'reset' }));
        });
    };

    return (
        <form
            className={`app-auth__reset-form flex flex-col gap-3`}
            method="post"
            onSubmit={form.handleSubmit(onSubmit)}
        >
            {topError && (
                <Alert variant="destructive">
                    <AlertDescription>{topError}</AlertDescription>
                </Alert>
            )}
            <Controller
                control={form.control}
                name="password"
                render={({ field, fieldState }) => (
                    <Field data-invalid={fieldState.invalid}>
                        <FieldLabel htmlFor={`${formId}-password`}>
                            {t('fields.newPassword')}
                        </FieldLabel>
                        <Input
                            aria-invalid={fieldState.invalid}
                            autoComplete="new-password"
                            id={`${formId}-password`}
                            placeholder="••••••••"
                            type="password"
                            {...field}
                        />
                        <FieldError errors={[fieldState.error]} />
                    </Field>
                )}
            />
            <Controller
                control={form.control}
                name="confirm"
                render={({ field, fieldState }) => (
                    <Field data-invalid={fieldState.invalid}>
                        <FieldLabel htmlFor={`${formId}-confirm`}>
                            {t('fields.confirmPassword')}
                        </FieldLabel>
                        <Input
                            aria-invalid={fieldState.invalid}
                            autoComplete="new-password"
                            id={`${formId}-confirm`}
                            placeholder="••••••••"
                            type="password"
                            {...field}
                        />
                        <FieldError errors={[fieldState.error]} />
                    </Field>
                )}
            />
            <Button className="mt-7 w-full" disabled={pending} type="submit">
                {t(
                    pending
                        ? 'resetPassword.submitting'
                        : 'resetPassword.submit',
                )}
            </Button>
        </form>
    );
}

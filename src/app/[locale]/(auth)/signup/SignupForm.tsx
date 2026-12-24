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
import { EmailLink } from '~/lib/auth/EmailLink';
import { useAuthErrorText } from '~/lib/auth/useAuthErrorText';
import { useRouter } from '~/lib/i18n/navigation';
import { useMailLinkPath } from '~/lib/i18n/useMailLinkPath';
import { type SignupInput, signupInputSchema } from '~/lib/schemas/auth';
import { currentCallbackUrl } from '~/lib/site/privateRoutes';
import { routes, withQuery } from '~/lib/site/routes';

export function SignupForm() {
    const router = useRouter();
    const mailLinkPath = useMailLinkPath();
    const t = useTranslations('auth');
    const authErrorText = useAuthErrorText();
    const [pending, startTransition] = useTransition();
    const [topError, setTopError] = useState<null | string>(null);

    const form = useForm<SignupInput>({
        defaultValues: {
            confirm: '',
            email: '',
            name: '',
            password: '',
        },
        mode: 'onTouched',
        resolver: zodResolver(signupInputSchema),
    });
    const formId = useId();

    const onSubmit = (data: SignupInput) => {
        setTopError(null);
        const callbackUrl = currentCallbackUrl();
        startTransition(async () => {
            const result = await authClient.signUp.email({
                callbackURL: mailLinkPath(callbackUrl),
                email: data.email,
                name: data.name,
                password: data.password,
            });
            if (result.error) {
                setTopError(authErrorText(result.error, t('signup.failed')));
                return;
            }
            router.push(
                withQuery(routes.auth.verifyRequest, {
                    link: EmailLink.Verification,
                }),
            );
        });
    };

    return (
        <form
            className={`app-auth__signup-form flex flex-col gap-3`}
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
                name="name"
                render={({ field, fieldState }) => (
                    <Field data-invalid={fieldState.invalid}>
                        <FieldLabel htmlFor={`${formId}-name`}>
                            {t('fields.name')}
                        </FieldLabel>
                        <Input
                            aria-invalid={fieldState.invalid}
                            autoComplete="name"
                            id={`${formId}-name`}
                            placeholder={t('fields.namePlaceholder')}
                            type="text"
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
                            {t('fields.email')}
                        </FieldLabel>
                        <Input
                            aria-invalid={fieldState.invalid}
                            autoComplete="email"
                            id={`${formId}-email`}
                            placeholder={t('fields.emailPlaceholder')}
                            type="email"
                            {...field}
                        />
                        <FieldError errors={[fieldState.error]} />
                    </Field>
                )}
            />
            <Controller
                control={form.control}
                name="password"
                render={({ field, fieldState }) => (
                    <Field data-invalid={fieldState.invalid}>
                        <FieldLabel htmlFor={`${formId}-password`}>
                            {t('fields.password')}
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
                {t(pending ? 'signup.submitting' : 'signup.submit')}
            </Button>
        </form>
    );
}

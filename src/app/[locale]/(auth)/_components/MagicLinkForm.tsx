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
import { type MagicLinkInput, magicLinkInputSchema } from '~/lib/schemas/auth';
import { currentCallbackUrl } from '~/lib/site/privateRoutes';
import { routes, withQuery } from '~/lib/site/routes';

export function MagicLinkForm() {
    const router = useRouter();
    const mailLinkPath = useMailLinkPath();
    const t = useTranslations('auth');
    const authErrorText = useAuthErrorText();
    const [pending, startTransition] = useTransition();
    const [topError, setTopError] = useState<null | string>(null);

    const form = useForm<MagicLinkInput>({
        defaultValues: { email: '' },
        mode: 'onTouched',
        resolver: zodResolver(magicLinkInputSchema),
    });
    const formId = useId();

    const onSubmit = (data: MagicLinkInput) => {
        setTopError(null);
        const callbackUrl = currentCallbackUrl();
        startTransition(async () => {
            const result = await authClient.signIn.magicLink({
                callbackURL: mailLinkPath(callbackUrl),
                email: data.email,
                errorCallbackURL: mailLinkPath(routes.auth.error),
            });
            if (result.error) {
                setTopError(authErrorText(result.error, t('magicLink.failed')));
                return;
            }
            router.push(
                withQuery(routes.auth.verifyRequest, {
                    link: EmailLink.SignIn,
                }),
            );
        });
    };

    return (
        <form
            className={`app-auth__magic-link-form flex flex-col gap-3`}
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
            <Button className="mt-5 w-full" disabled={pending} type="submit">
                {t(pending ? 'magicLink.submitting' : 'magicLink.submit')}
            </Button>
        </form>
    );
}

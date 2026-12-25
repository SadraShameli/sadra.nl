'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import { Mail } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { type ReactNode, useState } from 'react';
import { useForm, useWatch } from 'react-hook-form';

import { AuthCard } from '~/app/[locale]/(auth)/_components/AuthCard';
import { AuthLink } from '~/app/[locale]/(auth)/_components/AuthLink';
import { leaveSignedIn } from '~/app/[locale]/(auth)/_components/leaveSignedIn';
import { OAuthButtons } from '~/app/[locale]/(auth)/_components/OAuthButtons';
import { type OAuthProvider } from '~/app/[locale]/(auth)/_components/OAuthProvider';
import { OrDivider } from '~/app/[locale]/(auth)/_components/OrDivider';
import { SubmitButton } from '~/app/[locale]/(auth)/_components/SubmitButton';
import { useAuthAttempt } from '~/app/[locale]/(auth)/_components/useAuthAttempt';
import { FormPasswordField, FormTextField } from '~/components/FormFields';
import { ObjectCardNotice } from '~/components/ObjectCardNotice';
import { Padlock } from '~/components/objects';
import { Button } from '~/components/ui/button';
import { useOnLeave } from '~/components/useOnLeave';
import { useTypedFieldChecks } from '~/components/useTypedFieldChecks';
import { authClient } from '~/lib/auth/client';
import { useAuthErrorText } from '~/lib/auth/useAuthErrorText';
import { type LoginInput, loginInputSchema } from '~/lib/schemas/auth';
import { routes } from '~/lib/site/routes';

import { UnverifiedNotice } from './UnverifiedNotice';

const UNVERIFIED_EMAIL_CODE = 'EMAIL_NOT_VERIFIED';

export function LoginForm({
    lead,
    notice,
    providers,
    wayBack,
}: {
    readonly lead?: ReactNode;
    readonly notice?: ReactNode;
    readonly providers: readonly OAuthProvider[];
    readonly wayBack?: ReactNode;
}) {
    const t = useTranslations('auth');
    const authErrorText = useAuthErrorText();
    const attempt = useAuthAttempt();
    const [isOpen, setIsOpen] = useState(false);
    const [unverifiedEmail, setUnverifiedEmail] = useState<null | string>(null);
    const form = useForm<LoginInput>({
        defaultValues: { email: '', password: '' },
        resolver: zodResolver(loginInputSchema),
    });
    const { control } = form;
    const password = useWatch({
        control,
        name: 'password',
    });
    const typedFieldChecks = useTypedFieldChecks(form);
    useOnLeave(() => {
        form.resetField('password');
        attempt.reset();
        setIsOpen(false);
        setUnverifiedEmail(null);
    });

    const signIn = (data: LoginInput) => {
        setUnverifiedEmail(null);
        attempt.run(async () => {
            const { error } = await authClient.signIn.email({
                email: data.email,
                password: data.password,
            });
            if (error?.code === UNVERIFIED_EMAIL_CODE) {
                setUnverifiedEmail(data.email);
                attempt.refuse(null);
                return null;
            }
            if (error) return authErrorText(error, t('login.failed'));
            setIsOpen(true);
            await leaveSignedIn();
            return null;
        });
    };

    return (
        <AuthCard
            footer={
                <>
                    <span>
                        {t.rich('login.noAccount', {
                            link: (chunks) => (
                                <AuthLink href={routes.auth.signup}>
                                    {chunks}
                                </AuthLink>
                            ),
                        })}
                    </span>
                    <span className="basis-full empty:hidden">{wayBack}</span>
                </>
            }
            heading="login"
            object={
                <Padlock
                    isOpen={isOpen}
                    refusals={attempt.refusals}
                    turns={password.length}
                />
            }
            refusals={attempt.refusals}
        >
            <p className="object-card__lead">{lead ?? t('login.lead')}</p>
            <form
                className="app-auth__form"
                method="post"
                noValidate
                onSubmit={form.handleSubmit(signIn, () => attempt.refuse(null))}
                {...typedFieldChecks}
            >
                <FormTextField
                    autoComplete="email"
                    control={control}
                    label={t('fields.email')}
                    name="email"
                    placeholder={t('fields.emailPlaceholder')}
                    type="email"
                />
                <FormPasswordField
                    autoComplete="current-password"
                    control={control}
                    label={t('fields.password')}
                    name="password"
                />
                <div className="app-auth__aside">
                    <AuthLink href={routes.auth.forgotPassword}>
                        {t('login.forgotPassword')}
                    </AuthLink>
                </div>
                {unverifiedEmail === null ? null : (
                    <UnverifiedNotice
                        email={unverifiedEmail}
                        onFailure={attempt.refuse}
                        onSend={attempt.reset}
                    />
                )}
                {attempt.refusals === 0 ? notice : null}
                <ObjectCardNotice>{attempt.failure}</ObjectCardNotice>
                <SubmitButton
                    isPending={attempt.isPending || isOpen}
                    label={t('login.submit')}
                    pendingLabel={t('login.submitting')}
                />
            </form>
            <OrDivider />
            <div className="app-auth__ways">
                <Button asChild variant="outline">
                    <AuthLink href={routes.auth.emailLink}>
                        <Mail aria-hidden />
                        {t('emailLink.title')}
                    </AuthLink>
                </Button>
                <OAuthButtons
                    onFailure={attempt.refuse}
                    onStart={() => {
                        attempt.reset();
                        setUnverifiedEmail(null);
                    }}
                    providers={providers}
                />
            </div>
        </AuthCard>
    );
}

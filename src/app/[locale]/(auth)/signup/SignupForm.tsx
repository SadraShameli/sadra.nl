'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import { useTranslations } from 'next-intl';
import { type ReactNode } from 'react';
import { useForm, useWatch } from 'react-hook-form';

import { AuthCard } from '~/app/[locale]/(auth)/_components/AuthCard';
import { AuthLink } from '~/app/[locale]/(auth)/_components/AuthLink';
import { withCurrentCallbackUrl } from '~/app/[locale]/(auth)/_components/callbackLinks';
import { OAuthButtons } from '~/app/[locale]/(auth)/_components/OAuthButtons';
import { type OAuthProvider } from '~/app/[locale]/(auth)/_components/OAuthProvider';
import { OrDivider } from '~/app/[locale]/(auth)/_components/OrDivider';
import { PasswordRules } from '~/app/[locale]/(auth)/_components/PasswordRules';
import { savePendingEmail } from '~/app/[locale]/(auth)/_components/pendingEmail';
import { SubmitButton } from '~/app/[locale]/(auth)/_components/SubmitButton';
import { useAuthAttempt } from '~/app/[locale]/(auth)/_components/useAuthAttempt';
import { FormPasswordField, FormTextField } from '~/components/FormFields';
import { ObjectCardNotice } from '~/components/ObjectCardNotice';
import { MemberCard } from '~/components/objects';
import { useOnLeave } from '~/components/useOnLeave';
import { authClient } from '~/lib/auth/client';
import { EmailLink } from '~/lib/auth/EmailLink';
import { useAuthErrorText } from '~/lib/auth/useAuthErrorText';
import { useRouter } from '~/lib/i18n/navigation';
import { useMailLinkPath } from '~/lib/i18n/useMailLinkPath';
import { type SignupInput, signupInputSchema } from '~/lib/schemas/auth';
import { currentCallbackUrl } from '~/lib/site/privateRoutes';
import { routes } from '~/lib/site/routes';

const EXISTING_USER_CODE = 'USER_ALREADY_EXISTS';

export function SignupForm({
    notice,
    providers,
}: {
    readonly notice?: ReactNode;
    readonly providers: readonly OAuthProvider[];
}) {
    const t = useTranslations('auth');
    const authErrorText = useAuthErrorText();
    const mailLinkPath = useMailLinkPath();
    const router = useRouter();
    const attempt = useAuthAttempt();
    const form = useForm<SignupInput>({
        defaultValues: { confirm: '', email: '', name: '', password: '' },
        mode: 'onTouched',
        resolver: zodResolver(signupInputSchema),
    });
    const { control, formState } = form;
    const [name, email, password] = useWatch({
        control,
        name: ['name', 'email', 'password'],
    });
    useOnLeave(() => {
        form.resetField('password');
        form.resetField('confirm');
        attempt.reset();
    });

    const signUp = (data: SignupInput) =>
        attempt.run(async () => {
            const { error } = await authClient.signUp.email({
                callbackURL: mailLinkPath(currentCallbackUrl()),
                email: data.email,
                name: data.name,
                password: data.password,
            });
            if (error?.code?.startsWith(EXISTING_USER_CODE)) {
                form.setError(
                    'email',
                    { message: t('signup.taken') },
                    { shouldFocus: true },
                );
                attempt.refuse(null);
                return null;
            }
            if (error) return authErrorText(error, t('signup.failed'));
            savePendingEmail({
                email: data.email,
                link: EmailLink.Verification,
                sentAt: Date.now(),
            });
            router.push(
                withCurrentCallbackUrl(routes.auth.verifyRequest, {
                    link: EmailLink.Verification,
                }),
            );
            return null;
        });

    return (
        <AuthCard
            footer={
                <>
                    {t.rich('signup.haveAccount', {
                        link: (chunks) => (
                            <AuthLink href={routes.auth.login}>
                                {chunks}
                            </AuthLink>
                        ),
                    })}
                </>
            }
            heading="signup"
            object={
                <MemberCard
                    email={email}
                    name={name}
                    refusals={attempt.refusals}
                />
            }
            refusals={attempt.refusals}
        >
            {notice}
            <ObjectCardNotice>{attempt.failure}</ObjectCardNotice>
            {providers.length === 0 ? null : (
                <>
                    <OAuthButtons providers={providers} />
                    <OrDivider />
                </>
            )}
            <form
                className="app-auth__form"
                method="post"
                noValidate
                onSubmit={form.handleSubmit(signUp, () => attempt.refuse(null))}
            >
                <FormTextField
                    autoComplete="name"
                    control={control}
                    label={t('fields.name')}
                    name="name"
                    placeholder={t('fields.namePlaceholder')}
                />
                <FormTextField
                    autoComplete="email"
                    control={control}
                    label={t('fields.email')}
                    name="email"
                    placeholder={t('fields.emailPlaceholder')}
                    type="email"
                />
                <FormPasswordField
                    autoComplete="new-password"
                    control={control}
                    label={t('fields.password')}
                    name="password"
                />
                {password !== '' || formState.errors.password ? (
                    <PasswordRules password={password} />
                ) : null}
                <FormPasswordField
                    autoComplete="new-password"
                    control={control}
                    label={t('fields.confirmPassword')}
                    name="confirm"
                />
                <SubmitButton
                    isPending={attempt.isPending}
                    label={t('signup.submit')}
                    pendingLabel={t('signup.submitting')}
                />
            </form>
        </AuthCard>
    );
}

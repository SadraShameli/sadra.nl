'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import { useRouter } from 'next/navigation';
import { type ReactNode } from 'react';
import { useForm, useWatch } from 'react-hook-form';

import { AuthCard } from '~/app/(auth)/_components/AuthCard';
import { AuthLink } from '~/app/(auth)/_components/AuthLink';
import { withCurrentCallbackUrl } from '~/app/(auth)/_components/callbackLinks';
import { OAuthButtons } from '~/app/(auth)/_components/OAuthButtons';
import { type OAuthProvider } from '~/app/(auth)/_components/OAuthProvider';
import { OrDivider } from '~/app/(auth)/_components/OrDivider';
import { PasswordRules } from '~/app/(auth)/_components/PasswordRules';
import { savePendingEmail } from '~/app/(auth)/_components/pendingEmail';
import { SubmitButton } from '~/app/(auth)/_components/SubmitButton';
import { useAuthAttempt } from '~/app/(auth)/_components/useAuthAttempt';
import { FormPasswordField, FormTextField } from '~/components/FormFields';
import { ObjectCardNotice } from '~/components/ObjectCardNotice';
import { MemberCard } from '~/components/objects';
import { useOnLeave } from '~/components/useOnLeave';
import { authClient } from '~/lib/auth/client';
import { EmailLink } from '~/lib/auth/EmailLink';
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
                callbackURL: currentCallbackUrl(),
                email: data.email,
                name: data.name,
                password: data.password,
            });
            if (error?.code?.startsWith(EXISTING_USER_CODE)) {
                form.setError(
                    'email',
                    { message: 'An account with that email already exists.' },
                    { shouldFocus: true },
                );
                attempt.refuse(null);
                return null;
            }
            if (error) return error.message ?? 'Could not create account.';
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
                    Already have an account?{' '}
                    <AuthLink href={routes.auth.login}>Sign in</AuthLink>
                </>
            }
            heading={{ before: 'Create', emphasis: 'account.' }}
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
                    label="Name"
                    name="name"
                    placeholder="Your name"
                />
                <FormTextField
                    autoComplete="email"
                    control={control}
                    label="Email"
                    name="email"
                    placeholder="you@example.com"
                    type="email"
                />
                <FormPasswordField
                    autoComplete="new-password"
                    control={control}
                    label="Password"
                    name="password"
                />
                {password !== '' || formState.errors.password ? (
                    <PasswordRules password={password} />
                ) : null}
                <FormPasswordField
                    autoComplete="new-password"
                    control={control}
                    label="Confirm password"
                    name="confirm"
                />
                <SubmitButton
                    isPending={attempt.isPending}
                    label="Create account"
                    pendingLabel="Creating account…"
                />
            </form>
        </AuthCard>
    );
}

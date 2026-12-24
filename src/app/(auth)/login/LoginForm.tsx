'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import { Mail } from 'lucide-react';
import { type ReactNode, useState } from 'react';
import { useForm, useWatch } from 'react-hook-form';

import { AuthCard } from '~/app/(auth)/_components/AuthCard';
import { AuthLink } from '~/app/(auth)/_components/AuthLink';
import { leaveSignedIn } from '~/app/(auth)/_components/leaveSignedIn';
import { OAuthButtons } from '~/app/(auth)/_components/OAuthButtons';
import { type OAuthProvider } from '~/app/(auth)/_components/OAuthProvider';
import { OrDivider } from '~/app/(auth)/_components/OrDivider';
import { SubmitButton } from '~/app/(auth)/_components/SubmitButton';
import { useAuthAttempt } from '~/app/(auth)/_components/useAuthAttempt';
import { FormPasswordField, FormTextField } from '~/components/FormFields';
import { ObjectCardNotice } from '~/components/ObjectCardNotice';
import { Padlock } from '~/components/objects';
import { Button } from '~/components/ui/button';
import { useOnLeave } from '~/components/useOnLeave';
import { authClient } from '~/lib/auth/client';
import { type LoginInput, loginInputSchema } from '~/lib/schemas/auth';
import { routes } from '~/lib/site/routes';

import { UnverifiedNotice } from './UnverifiedNotice';

const UNVERIFIED_EMAIL_CODE = 'EMAIL_NOT_VERIFIED';

export function LoginForm({
    notice,
    providers,
}: {
    readonly notice?: ReactNode;
    readonly providers: readonly OAuthProvider[];
}) {
    const attempt = useAuthAttempt();
    const [isOpen, setIsOpen] = useState(false);
    const [unverifiedEmail, setUnverifiedEmail] = useState<null | string>(null);
    const form = useForm<LoginInput>({
        defaultValues: { email: '', password: '' },
        mode: 'onTouched',
        resolver: zodResolver(loginInputSchema),
    });
    const { control } = form;
    const password = useWatch({
        control,
        name: 'password',
    });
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
            if (error) return error.message ?? 'Invalid email or password.';
            setIsOpen(true);
            await leaveSignedIn();
            return null;
        });
    };

    return (
        <AuthCard
            footer={
                <>
                    No account?{' '}
                    <AuthLink href={routes.auth.signup}>Sign up</AuthLink>
                </>
            }
            heading={{ before: 'Sign', emphasis: 'in.' }}
            object={
                <Padlock
                    isOpen={isOpen}
                    refusals={attempt.refusals}
                    turns={password.length}
                />
            }
            refusals={attempt.refusals}
        >
            {notice}
            <ObjectCardNotice>{attempt.failure}</ObjectCardNotice>
            {unverifiedEmail === null ? null : (
                <UnverifiedNotice
                    email={unverifiedEmail}
                    onFailure={attempt.refuse}
                    onSend={attempt.reset}
                />
            )}
            <form
                className="app-auth__form"
                method="post"
                noValidate
                onSubmit={form.handleSubmit(signIn, () => attempt.refuse(null))}
            >
                <FormTextField
                    autoComplete="email"
                    control={control}
                    label="Email"
                    name="email"
                    placeholder="you@example.com"
                    type="email"
                />
                <FormPasswordField
                    autoComplete="current-password"
                    control={control}
                    label="Password"
                    name="password"
                />
                <div className="app-auth__aside">
                    <AuthLink href={routes.auth.forgotPassword}>
                        Forgot password?
                    </AuthLink>
                </div>
                <SubmitButton
                    isPending={attempt.isPending || isOpen}
                    label="Sign in"
                    pendingLabel="Signing in…"
                />
            </form>
            <OrDivider />
            <div className="app-auth__ways">
                <Button asChild variant="outline">
                    <AuthLink href={routes.auth.emailLink}>
                        <Mail aria-hidden />
                        Email me a sign-in link
                    </AuthLink>
                </Button>
                <OAuthButtons providers={providers} />
            </div>
        </AuthCard>
    );
}

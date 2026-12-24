'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import { useRouter } from 'next/navigation';
import { useForm, useWatch } from 'react-hook-form';

import { AuthCard } from '~/app/(auth)/_components/AuthCard';
import { withCurrentCallbackUrl } from '~/app/(auth)/_components/callbackLinks';
import { PasswordRules } from '~/app/(auth)/_components/PasswordRules';
import { SubmitButton } from '~/app/(auth)/_components/SubmitButton';
import { useAuthAttempt } from '~/app/(auth)/_components/useAuthAttempt';
import { FormPasswordField } from '~/components/FormFields';
import { ObjectCardNotice } from '~/components/ObjectCardNotice';
import { CutKey } from '~/components/objects';
import { useOnLeave } from '~/components/useOnLeave';
import { authClient } from '~/lib/auth/client';
import { PASSWORD_LENGTH } from '~/lib/auth/passwordLength';
import {
    type ResetPasswordInput,
    resetPasswordInputSchema,
} from '~/lib/schemas/auth';
import { routes } from '~/lib/site/routes';

import { RequestNewLink } from './RequestNewLink';

const INVALID_TOKEN_CODE = 'INVALID_TOKEN';

export function ResetPasswordForm({
    onExpired,
    token,
}: {
    readonly onExpired: () => void;
    readonly token: string | undefined;
}) {
    const router = useRouter();
    const attempt = useAuthAttempt();
    const form = useForm<ResetPasswordInput>({
        defaultValues: { confirm: '', password: '', token: '' },
        mode: 'onTouched',
        resolver: zodResolver(resetPasswordInputSchema),
        values:
            token === undefined
                ? undefined
                : { confirm: '', password: '', token },
    });
    const { control } = form;
    const password = useWatch({ control, name: 'password' });
    useOnLeave(() => {
        form.reset();
        attempt.reset();
    });

    const reset = (data: ResetPasswordInput) =>
        attempt.run(async () => {
            const { error } = await authClient.resetPassword({
                newPassword: data.password,
                token: data.token,
            });
            if (error?.code === INVALID_TOKEN_CODE) {
                onExpired();
                return null;
            }
            if (error) return error.message ?? 'Could not reset password.';
            router.push(
                withCurrentCallbackUrl(routes.auth.login, { success: 'reset' }),
            );
            return null;
        });

    return (
        <AuthCard
            heading={{ before: 'Set new', emphasis: 'password.' }}
            object={
                <CutKey
                    cuts={Math.min(PASSWORD_LENGTH.min, password.length)}
                    refusals={attempt.refusals}
                />
            }
            refusals={attempt.refusals}
        >
            {token === undefined ? (
                <>
                    <p className="object-card__lead">
                        Open this page with the link in your email to set a new
                        password. If that link no longer works, request a new
                        one.
                    </p>
                    <RequestNewLink />
                </>
            ) : (
                <>
                    {' '}
                    <ObjectCardNotice>{attempt.failure}</ObjectCardNotice>
                    <form
                        className="app-auth__form"
                        method="post"
                        noValidate
                        onSubmit={form.handleSubmit(reset, () =>
                            attempt.refuse(null),
                        )}
                    >
                        <FormPasswordField
                            autoComplete="new-password"
                            control={control}
                            label="New password"
                            name="password"
                        />
                        <PasswordRules password={password} />
                        <FormPasswordField
                            autoComplete="new-password"
                            control={control}
                            label="Confirm password"
                            name="confirm"
                        />
                        <SubmitButton
                            isPending={attempt.isPending}
                            label="Reset password"
                            pendingLabel="Resetting…"
                        />
                    </form>
                </>
            )}
        </AuthCard>
    );
}

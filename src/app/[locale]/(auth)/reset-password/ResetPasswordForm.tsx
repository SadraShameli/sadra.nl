'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import { useTranslations } from 'next-intl';
import { useForm, useWatch } from 'react-hook-form';

import { AuthCard } from '~/app/[locale]/(auth)/_components/AuthCard';
import { withCurrentCallbackUrl } from '~/app/[locale]/(auth)/_components/callbackLinks';
import { PasswordRules } from '~/app/[locale]/(auth)/_components/PasswordRules';
import { SubmitButton } from '~/app/[locale]/(auth)/_components/SubmitButton';
import { useAuthAttempt } from '~/app/[locale]/(auth)/_components/useAuthAttempt';
import { FormPasswordField } from '~/components/FormFields';
import { ObjectCardNotice } from '~/components/ObjectCardNotice';
import { CutKey } from '~/components/objects';
import { useOnLeave } from '~/components/useOnLeave';
import { authClient } from '~/lib/auth/client';
import { PASSWORD_LENGTH } from '~/lib/auth/passwordLength';
import { useAuthErrorText } from '~/lib/auth/useAuthErrorText';
import { useRouter } from '~/lib/i18n/navigation';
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
    const t = useTranslations('auth');
    const authErrorText = useAuthErrorText();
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
            if (error) {
                return authErrorText(error, t('resetPassword.failed'));
            }
            router.push(
                withCurrentCallbackUrl(routes.auth.login, { success: 'reset' }),
            );
            return null;
        });

    return (
        <AuthCard
            heading="resetPassword"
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
                        {t('resetPassword.openFromEmail')}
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
                            label={t('fields.newPassword')}
                            name="password"
                        />
                        <PasswordRules password={password} />
                        <FormPasswordField
                            autoComplete="new-password"
                            control={control}
                            label={t('fields.confirmPassword')}
                            name="confirm"
                        />
                        <SubmitButton
                            isPending={attempt.isPending}
                            label={t('resetPassword.submit')}
                            pendingLabel={t('resetPassword.submitting')}
                        />
                    </form>
                </>
            )}
        </AuthCard>
    );
}

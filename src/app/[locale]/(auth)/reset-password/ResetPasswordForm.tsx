'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import { useTranslations } from 'next-intl';
import { useForm, useWatch } from 'react-hook-form';

import { AuthCard } from '~/app/[locale]/(auth)/_components/AuthCard';
import { BackToLogin } from '~/app/[locale]/(auth)/_components/BackToLogin';
import { withCurrentCallbackUrl } from '~/app/[locale]/(auth)/_components/callbackLinks';
import { PasswordRules } from '~/app/[locale]/(auth)/_components/PasswordRules';
import { SubmitButton } from '~/app/[locale]/(auth)/_components/SubmitButton';
import { useAuthAttempt } from '~/app/[locale]/(auth)/_components/useAuthAttempt';
import { useConfirmRecheck } from '~/app/[locale]/(auth)/_components/useConfirmRecheck';
import { FormPasswordField } from '~/components/FormFields';
import { ObjectCardNotice } from '~/components/ObjectCardNotice';
import { CutKey } from '~/components/objects';
import { useOnLeave } from '~/components/useOnLeave';
import { useTypedFieldChecks } from '~/components/useTypedFieldChecks';
import { authClient } from '~/lib/auth/client';
import { PASSWORD_LENGTH } from '~/lib/auth/passwordLength';
import { useAuthErrorText } from '~/lib/auth/useAuthErrorText';
import { useRouter } from '~/lib/i18n/navigation';
import {
    isListedPasswordError,
    type ResetPasswordInput,
    resetPasswordInputSchema,
} from '~/lib/schemas/auth';
import { routes } from '~/lib/site/routes';

const INVALID_TOKEN_CODE = 'INVALID_TOKEN';
const READY_CUTS = 4;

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
        resetOptions: { keepDirtyValues: true },
        resolver: zodResolver(resetPasswordInputSchema),
        values:
            token === undefined
                ? undefined
                : { confirm: '', password: '', token },
    });
    const { control } = form;
    const password = useWatch({ control, name: 'password' });
    useConfirmRecheck(password, () => {
        if (form.getFieldState('confirm').invalid) void form.trigger('confirm');
    });
    const typedFieldChecks = useTypedFieldChecks(form);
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
            footer={<BackToLogin />}
            heading="resetPassword"
            object={
                <CutKey cuts={keyCuts(password)} refusals={attempt.refusals} />
            }
            refusals={attempt.refusals}
        >
            <form
                className="app-auth__form"
                method="post"
                noValidate
                onSubmit={form.handleSubmit(reset, () => attempt.refuse(null))}
                {...typedFieldChecks}
            >
                <FormPasswordField
                    autoComplete="new-password"
                    control={control}
                    label={t('fields.newPassword')}
                    name="password"
                    requirements={{
                        covers: isListedPasswordError,
                        list: <PasswordRules password={password} />,
                    }}
                />
                <FormPasswordField
                    autoComplete="new-password"
                    control={control}
                    label={t('fields.confirmPassword')}
                    name="confirm"
                />
                <ObjectCardNotice>{attempt.failure}</ObjectCardNotice>
                <SubmitButton
                    isDisabled={token === undefined}
                    isPending={attempt.isPending}
                    label={t('resetPassword.submit')}
                    pendingLabel={t('resetPassword.submitting')}
                />
            </form>
        </AuthCard>
    );
}

function keyCuts(password: string): number {
    const typedShare = Math.min(1, password.length / PASSWORD_LENGTH.min);
    return (
        READY_CUTS + Math.round(typedShare * (PASSWORD_LENGTH.min - READY_CUTS))
    );
}

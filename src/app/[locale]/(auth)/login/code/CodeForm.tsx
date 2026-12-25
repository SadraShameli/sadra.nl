'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import { REGEXP_ONLY_DIGITS } from 'input-otp';
import { useTranslations } from 'next-intl';
import { useEffect, useId, useRef, useState } from 'react';
import { Controller, useForm, useWatch } from 'react-hook-form';

import { AuthCard } from '~/app/[locale]/(auth)/_components/AuthCard';
import { AuthLink } from '~/app/[locale]/(auth)/_components/AuthLink';
import { withCurrentCallbackUrl } from '~/app/[locale]/(auth)/_components/callbackLinks';
import { leaveSignedIn } from '~/app/[locale]/(auth)/_components/leaveSignedIn';
import {
    type PendingLink,
    usePendingEmail,
} from '~/app/[locale]/(auth)/_components/pendingEmail';
import { ResendButton } from '~/app/[locale]/(auth)/_components/ResendButton';
import { SentAddress } from '~/app/[locale]/(auth)/_components/SentAddress';
import { SubmitButton } from '~/app/[locale]/(auth)/_components/SubmitButton';
import { useAuthAttempt } from '~/app/[locale]/(auth)/_components/useAuthAttempt';
import { ObjectCardNotice } from '~/components/ObjectCardNotice';
import { CodeLock } from '~/components/objects';
import { Field, FieldError, FieldLabel } from '~/components/ui/field';
import {
    InputOTP,
    InputOTPGroup,
    InputOTPSlot,
} from '~/components/ui/input-otp';
import { useOnLeave } from '~/components/useOnLeave';
import {
    EMAIL_CODE_LENGTH,
    emailCodeLifetimeText,
    EmailLink,
} from '~/lib/auth/EmailLink';
import { useRouter } from '~/lib/i18n/navigation';
import { useLocaleFormat } from '~/lib/i18n/useText';
import { type EmailCodeInput, emailCodeInputSchema } from '~/lib/schemas/auth';
import { routes } from '~/lib/site/routes';

import { useSubmitEmailCode } from './useSubmitEmailCode';

const CODE_LINKS: readonly PendingLink[] = [
    EmailLink.SignIn,
    EmailLink.Verification,
];

export function CodeForm() {
    const t = useTranslations('auth');
    const format = useLocaleFormat();
    const router = useRouter();
    const submitEmailCode = useSubmitEmailCode();
    const pendingEmail = usePendingEmail(CODE_LINKS);
    const attempt = useAuthAttempt();
    const [isOpen, setIsOpen] = useState(false);
    const isSubmitting = useRef(false);
    const id = useId();
    const form = useForm<EmailCodeInput>({
        defaultValues: { code: '' },
        mode: 'onSubmit',
        resolver: zodResolver(emailCodeInputSchema),
    });
    const code = useWatch({ control: form.control, name: 'code' });
    const isMissingEmail = pendingEmail === null;

    useEffect(() => {
        if (isMissingEmail) {
            router.replace(withCurrentCallbackUrl(routes.auth.emailLink));
        }
    }, [isMissingEmail, router]);

    useOnLeave(() => {
        form.reset();
        attempt.reset();
        setIsOpen(false);
        isSubmitting.current = false;
    });

    if (!pendingEmail) return null;

    const check = ({ code: otp }: EmailCodeInput) => {
        if (isSubmitting.current) return;
        isSubmitting.current = true;
        attempt.run(async () => {
            const failure = await submitEmailCode(pendingEmail, otp);
            if (failure === null) {
                setIsOpen(true);
                await leaveSignedIn();
                return null;
            }
            isSubmitting.current = false;
            form.setValue('code', '');
            form.setFocus('code');
            return failure;
        });
    };
    const submit = form.handleSubmit(check, () => attempt.refuse(null));
    const isBusy = attempt.isPending || isOpen;
    return (
        <AuthCard
            footer={
                <AuthLink href={otherEmailRoute(pendingEmail.link)}>
                    {t('code.otherEmail')}
                </AuthLink>
            }
            heading="code"
            object={
                <CodeLock
                    code={code}
                    isOpen={isOpen}
                    refusals={attempt.refusals}
                />
            }
            refusals={attempt.refusals}
        >
            <p className="object-card__lead">
                {t.rich('code.lead', {
                    digits: EMAIL_CODE_LENGTH,
                    email: () => <SentAddress email={pendingEmail.email} />,
                    lifetime: emailCodeLifetimeText(format),
                })}
            </p>
            <form
                className="app-auth__form"
                method="post"
                noValidate
                onSubmit={submit}
            >
                <Controller
                    control={form.control}
                    name="code"
                    render={({ field, fieldState }) => {
                        const isInvalid =
                            fieldState.invalid || attempt.failure !== null;
                        return (
                            <Field data-invalid={isInvalid}>
                                <FieldLabel className="sr-only" htmlFor={id}>
                                    {t('code.label', {
                                        digits: EMAIL_CODE_LENGTH,
                                    })}
                                </FieldLabel>
                                <InputOTP
                                    aria-describedby={
                                        fieldState.invalid
                                            ? `${id}-error`
                                            : undefined
                                    }
                                    aria-invalid={isInvalid}
                                    autoComplete="one-time-code"
                                    containerClassName="app-auth__code"
                                    id={id}
                                    inputMode="numeric"
                                    maxLength={EMAIL_CODE_LENGTH}
                                    name={field.name}
                                    onBlur={field.onBlur}
                                    onChange={field.onChange}
                                    onComplete={() => void submit()}
                                    pasteTransformer={digitsOf}
                                    pattern={REGEXP_ONLY_DIGITS}
                                    readOnly={isBusy}
                                    ref={field.ref}
                                    value={field.value}
                                >
                                    <InputOTPGroup>
                                        {Array.from(
                                            { length: EMAIL_CODE_LENGTH },
                                            (_, index) => (
                                                <InputOTPSlot
                                                    aria-invalid={isInvalid}
                                                    index={index}
                                                    key={index}
                                                />
                                            ),
                                        )}
                                    </InputOTPGroup>
                                </InputOTP>
                                <FieldError
                                    errors={[fieldState.error]}
                                    id={`${id}-error`}
                                />
                            </Field>
                        );
                    }}
                />
                <ObjectCardNotice>{attempt.failure}</ObjectCardNotice>
                <SubmitButton
                    isPending={isBusy}
                    label={t('code.submit')}
                    pendingLabel={t('code.submitting')}
                />
                <ResendButton
                    onFailure={attempt.refuse}
                    onSend={attempt.reset}
                    pendingEmail={pendingEmail}
                />
            </form>
        </AuthCard>
    );
}

function digitsOf(pasted: string): string {
    return pasted.replaceAll(/\D/gu, '');
}

function otherEmailRoute(link: PendingLink) {
    return link === EmailLink.Verification
        ? routes.auth.signup
        : routes.auth.emailLink;
}

import { type LocaleFormat } from '~/lib/i18n/LocaleFormat';
import { type TextContext } from '~/lib/i18n/Translator';

export enum EmailLink {
    AccountDeletion = 'account-deletion',
    EmailChange = 'email-change',
    PasswordReset = 'password-reset',
    SignIn = 'sign-in',
    Verification = 'verification',
}

export const EMAIL_CODE_LENGTH = 6;
export const EMAIL_CODE_LIFETIME_SECONDS = 5 * 60;

const VERIFICATION_LIFETIME_SECONDS = 60 * 60;

export const EMAIL_LINK_LIFETIME_SECONDS: Record<EmailLink, number> = {
    [EmailLink.AccountDeletion]: 60 * 60,
    [EmailLink.EmailChange]: VERIFICATION_LIFETIME_SECONDS,
    [EmailLink.PasswordReset]: 60 * 60,
    [EmailLink.SignIn]: 5 * 60,
    [EmailLink.Verification]: VERIFICATION_LIFETIME_SECONDS,
};

export function emailCodeLifetimeText({ duration }: LocaleFormat): string {
    return duration(EMAIL_CODE_LIFETIME_SECONDS);
}

export function emailLinkLifetimeText(
    { duration }: LocaleFormat,
    link: EmailLink,
): string {
    return duration(EMAIL_LINK_LIFETIME_SECONDS[link]);
}

export function emailLinkSentText(
    { format, t }: TextContext<'common'>,
    link: EmailLink.AccountDeletion,
): string {
    return t(`emailLink.sent.${link}`, {
        lifetime: emailLinkLifetimeText(format, link),
    });
}

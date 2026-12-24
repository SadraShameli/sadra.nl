import { type LocaleFormat } from '~/lib/i18n/LocaleFormat';
import { type TextContext } from '~/lib/i18n/Translator';

export enum EmailLink {
    AccountDeletion = 'account-deletion',
    SignIn = 'sign-in',
    Verification = 'verification',
}

export const EMAIL_LINK_LIFETIME_SECONDS: Record<EmailLink, number> = {
    [EmailLink.AccountDeletion]: 60 * 60,
    [EmailLink.SignIn]: 5 * 60,
    [EmailLink.Verification]: 60 * 60,
};

export function emailLinkLifetimeText(
    { duration }: LocaleFormat,
    link: EmailLink,
): string {
    return duration(EMAIL_LINK_LIFETIME_SECONDS[link]);
}

export function emailLinkSentText(
    { format, t }: TextContext<'common'>,
    link: EmailLink,
): string {
    return t(`emailLink.sent.${link}`, {
        lifetime: emailLinkLifetimeText(format, link),
    });
}

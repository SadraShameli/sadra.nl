import { formatDuration, intervalToDuration } from 'date-fns';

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

const EMAIL_LINK_NAME: Record<EmailLink, string> = {
    [EmailLink.AccountDeletion]: 'an account deletion link',
    [EmailLink.EmailChange]: 'an email change link',
    [EmailLink.PasswordReset]: 'a password reset link',
    [EmailLink.SignIn]: 'a sign-in link',
    [EmailLink.Verification]: 'a verification link',
};

export function emailCodeLifetimeText(): string {
    return lifetimeText(EMAIL_CODE_LIFETIME_SECONDS);
}

export function emailLinkLifetimeText(link: EmailLink): string {
    return lifetimeText(EMAIL_LINK_LIFETIME_SECONDS[link]);
}

export function emailLinkSentText(link: EmailLink): string {
    return `We've sent you ${EMAIL_LINK_NAME[link]}. Click it to continue. The link expires in ${emailLinkLifetimeText(link)}.`;
}

function lifetimeText(seconds: number): string {
    return formatDuration(
        intervalToDuration({ end: seconds * 1000, start: 0 }),
    );
}

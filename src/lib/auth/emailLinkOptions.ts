import type { BetterAuthOptions } from 'better-auth';
import type { magicLink } from 'better-auth/plugins';

import type { CodeEmailLink } from '~/lib/auth/mailProofs';

import { isEmailChangeToken } from '~/lib/auth/emailChangeToken';
import { EMAIL_LINK_LIFETIME_SECONDS, EmailLink } from '~/lib/auth/EmailLink';

export interface SignUpProof {
    readonly at: Date;
    readonly code: string;
}

type EmailCodeIssuer = (
    link: CodeEmailLink,
    email: string,
    token: string,
) => Promise<string>;

type SignInEmailSender = (
    to: string,
    url: string,
    code: string,
    request: Request | undefined,
) => Promise<void>;

type VerificationEmailSender = (
    to: string,
    url: string,
    signUp: null | SignUpProof,
    request: Request | undefined,
) => Promise<void>;

export function authEmailVerificationOptions(
    issueCode: EmailCodeIssuer,
    send: VerificationEmailSender,
) {
    return {
        autoSignInAfterVerification: true,
        expiresIn: EMAIL_LINK_LIFETIME_SECONDS[EmailLink.Verification],
        sendOnSignUp: true,
        sendVerificationEmail: async ({ token, url, user }, request) => {
            const signUp = isEmailChangeToken(token)
                ? null
                : {
                      at: user.createdAt,
                      code: await issueCode(
                          EmailLink.Verification,
                          user.email,
                          token,
                      ),
                  };
            await send(user.email, url, signUp, request);
        },
    } satisfies BetterAuthOptions['emailVerification'];
}

export function authMagicLinkOptions(
    issueCode: EmailCodeIssuer,
    send: SignInEmailSender,
) {
    return {
        expiresIn: EMAIL_LINK_LIFETIME_SECONDS[EmailLink.SignIn],
        sendMagicLink: async ({ email, token, url }, context) => {
            const code = await issueCode(EmailLink.SignIn, email, token);
            await send(email, url, code, context?.request);
        },
    } satisfies Parameters<typeof magicLink>[0];
}

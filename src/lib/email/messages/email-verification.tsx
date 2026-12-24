import type { ReactElement } from 'react';

import { Button, Heading, Link, Text } from 'react-email';

import type { SignUpProof } from '~/lib/auth/emailLinkOptions';

import { EmailLink, emailLinkLifetimeText } from '~/lib/auth/EmailLink';
import { EmailKind } from '~/lib/email/EmailKind';
import { EmailMessage } from '~/lib/email/message';
import { BaseEmail } from '~/lib/email/templates/base';
import { EmailCode } from '~/lib/email/templates/EmailCode';
import { routes } from '~/lib/site/routes';
import { SITE_NAME } from '~/lib/site/siteName';
import { getPublicSiteOrigin } from '~/lib/site/url';

const SIGN_UP_TIME_FORMAT = new Intl.DateTimeFormat('en-GB', {
    dateStyle: 'long',
    timeStyle: 'short',
    timeZone: 'UTC',
});

export class EmailVerificationEmail extends EmailMessage {
    readonly kind = EmailKind.EmailVerification;
    readonly subject = 'Verify your email';
    readonly to: string;

    constructor(
        to: string,
        private readonly url: string,
        private readonly signUp: null | SignUpProof,
    ) {
        super();
        this.to = to;
    }

    protected content(): ReactElement {
        return (
            <EmailVerificationTemplate
                email={this.to}
                signUp={this.signUp}
                url={this.url}
            />
        );
    }
}

function EmailVerificationTemplate({
    email,
    signUp,
    url,
}: {
    email: string;
    signUp: null | SignUpProof;
    url: string;
}) {
    return (
        <BaseEmail preview={`Verify your email address for ${SITE_NAME}`}>
            <Heading className="m-0 mb-4 font-serif text-3xl font-medium text-ink">
                Verify your email
            </Heading>
            {signUp !== null && (
                <Text className="mt-0 mb-4 text-sm/6 text-ink-soft">
                    {`An account for ${email} was created on ${SITE_NAME} on ${SIGN_UP_TIME_FORMAT.format(signUp.at)} UTC.`}
                </Text>
            )}
            <Text className="mt-0 mb-6 text-sm/6 text-ink-soft">
                {`${signUp === null ? 'Click' : 'If that was you, click'} the button below to verify your email address. This link expires in ${emailLinkLifetimeText(EmailLink.Verification)}.`}
            </Text>
            <Button
                className="block rounded-full selected-pill px-6 py-3 text-center text-sm font-semibold no-underline"
                href={url}
            >
                Verify email
            </Button>
            {signUp === null ? (
                <Text className="mt-5 mb-0 text-xs text-ink-muted">
                    If you didn't request this, you can safely ignore this
                    email.
                </Text>
            ) : (
                <>
                    <EmailCode
                        code={signUp.code}
                        purpose="verify your email address"
                    />
                    <NotMeNotice />
                </>
            )}
        </BaseEmail>
    );
}

function NotMeNotice() {
    return (
        <Text className="mt-5 mb-0 text-sm/6 text-ink-soft">
            {
                "Wasn't you? Don't use the link or the code: whoever created the account could then sign in with your address. You can ignore this email. To use the account yourself, "
            }
            <Link
                className="text-ink underline"
                href={`${getPublicSiteOrigin()}${routes.auth.emailLink}`}
            >
                ask for a sign-in link
            </Link>
            {' instead, which removes their access.'}
        </Text>
    );
}

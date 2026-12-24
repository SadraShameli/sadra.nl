import type { ReactElement } from 'react';

import { Button, Heading, Text } from 'react-email';

import { EmailLink, emailLinkLifetimeText } from '~/lib/auth/EmailLink';
import { EmailKind } from '~/lib/email/EmailKind';
import { EmailMessage } from '~/lib/email/message';
import { BaseEmail } from '~/lib/email/templates/base';
import { SITE_NAME } from '~/lib/site/siteName';

export class PasswordResetEmail extends EmailMessage {
    readonly kind = EmailKind.PasswordReset;
    readonly subject = 'Reset your password';
    readonly to: string;

    constructor(
        to: string,
        private readonly url: string,
    ) {
        super();
        this.to = to;
    }

    protected content(): ReactElement {
        return <PasswordResetTemplate url={this.url} />;
    }
}

function PasswordResetTemplate({ url }: { url: string }) {
    return (
        <BaseEmail preview={`Reset your password on ${SITE_NAME}`}>
            <Heading className="m-0 mb-4 font-serif text-3xl font-medium text-ink">
                Reset your password
            </Heading>
            <Text className="mt-0 mb-6 text-sm/6 text-ink-soft">
                {`Click the button below to reset your password. This link expires in ${emailLinkLifetimeText(EmailLink.PasswordReset)}.`}
            </Text>
            <Button
                className="block rounded-full selected-pill px-6 py-3 text-center text-sm font-semibold no-underline"
                href={url}
            >
                Reset password
            </Button>
            <Text className="mt-5 mb-0 text-xs text-ink-muted">
                If you didn't request this, you can safely ignore this email.
            </Text>
        </BaseEmail>
    );
}

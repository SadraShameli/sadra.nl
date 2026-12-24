import type { ReactElement } from 'react';

import { Heading, Text } from 'react-email';

import { EmailLink, emailLinkLifetimeText } from '~/lib/auth/EmailLink';
import { EmailKind } from '~/lib/email/EmailKind';
import { EmailMessage } from '~/lib/email/message';
import { BaseEmail } from '~/lib/email/templates/base';
import { EmailButton } from '~/lib/email/templates/EmailButton';
import { EmailCode } from '~/lib/email/templates/EmailCode';
import { SITE_NAME } from '~/lib/site/siteName';

export class MagicLinkEmail extends EmailMessage {
    readonly kind = EmailKind.MagicLink;
    readonly subject = `Sign in to ${SITE_NAME}`;
    readonly to: string;

    constructor(
        to: string,
        private readonly url: string,
        private readonly code: string,
    ) {
        super();
        this.to = to;
    }

    protected content(): ReactElement {
        return <MagicLinkTemplate code={this.code} url={this.url} />;
    }
}

function MagicLinkTemplate({ code, url }: { code: string; url: string }) {
    return (
        <BaseEmail preview={`Your sign-in link for ${SITE_NAME}`}>
            <Heading className="m-0 mb-4 font-serif text-3xl font-medium text-ink">
                Sign in to {SITE_NAME}
            </Heading>
            <Text className="mt-0 mb-6 text-sm/6 text-ink-soft">
                {`Click the button below to sign in. This link expires in ${emailLinkLifetimeText(EmailLink.SignIn)}.`}
            </Text>
            <EmailButton href={url}>Sign in</EmailButton>
            <EmailCode code={code} purpose="sign in" />
            <Text className="mt-5 mb-0 text-xs text-ink-muted">
                If you didn't request this, you can safely ignore this email.
            </Text>
        </BaseEmail>
    );
}

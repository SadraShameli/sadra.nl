import type { ReactElement } from 'react';

import { Button, Heading, Text } from 'react-email';

import { EmailLink, emailLinkLifetimeText } from '~/lib/auth/EmailLink';
import { EmailMessage } from '~/lib/email/message';
import { BaseEmail } from '~/lib/email/templates/base';
import { type TextContext } from '~/lib/i18n/Translator';
import { SITE_NAME } from '~/lib/site/siteName';

export class EmailVerificationEmail extends EmailMessage {
    readonly subject: string;
    readonly to: string;

    constructor(
        private readonly text: TextContext<'email'>,
        to: string,
        private readonly url: string,
    ) {
        super();
        this.subject = text.t('verification.subject');
        this.to = to;
    }

    protected content(): ReactElement {
        return <EmailVerificationTemplate text={this.text} url={this.url} />;
    }
}

function EmailVerificationTemplate({
    text,
    url,
}: {
    text: TextContext<'email'>;
    url: string;
}) {
    const { format, t } = text;
    return (
        <BaseEmail
            preview={t('verification.preview', { site: SITE_NAME })}
            text={text}
        >
            <Heading className="m-0 mb-4 font-serif text-3xl font-medium text-ink">
                {t('verification.subject')}
            </Heading>
            <Text className="mt-0 mb-6 text-sm/6 text-ink-soft">
                {t('verification.body', {
                    lifetime: emailLinkLifetimeText(
                        format,
                        EmailLink.Verification,
                    ),
                })}
            </Text>
            <Button
                className="block rounded-full selected-pill px-6 py-3 text-center text-sm font-semibold no-underline"
                href={url}
            >
                {t('verification.button')}
            </Button>
            <Text className="mt-5 mb-0 text-xs text-ink-muted">
                {t('layout.ignore')}
            </Text>
        </BaseEmail>
    );
}

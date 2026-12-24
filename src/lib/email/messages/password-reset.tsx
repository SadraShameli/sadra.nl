import type { ReactElement } from 'react';

import { Heading, Text } from 'react-email';

import { EmailLink, emailLinkLifetimeText } from '~/lib/auth/EmailLink';
import { EmailKind } from '~/lib/email/EmailKind';
import { EmailMessage } from '~/lib/email/message';
import { BaseEmail } from '~/lib/email/templates/base';
import { EmailButton } from '~/lib/email/templates/EmailButton';
import { type TextContext } from '~/lib/i18n/Translator';
import { SITE_NAME } from '~/lib/site/siteName';

export class PasswordResetEmail extends EmailMessage {
    readonly kind = EmailKind.PasswordReset;
    readonly subject: string;
    readonly to: string;

    constructor(
        private readonly text: TextContext<'email'>,
        to: string,
        private readonly url: string,
    ) {
        super();
        this.subject = text.t('passwordReset.subject');
        this.to = to;
    }

    protected content(): ReactElement {
        return <PasswordResetTemplate text={this.text} url={this.url} />;
    }
}

function PasswordResetTemplate({
    text,
    url,
}: {
    text: TextContext<'email'>;
    url: string;
}) {
    const { format, t } = text;
    return (
        <BaseEmail
            preview={t('passwordReset.preview', { site: SITE_NAME })}
            text={text}
        >
            <Heading className="m-0 mb-4 font-serif text-3xl font-medium text-ink">
                {t('passwordReset.subject')}
            </Heading>
            <Text className="mt-0 mb-6 text-sm/6 text-ink-soft">
                {t('passwordReset.body', {
                    lifetime: emailLinkLifetimeText(
                        format,
                        EmailLink.PasswordReset,
                    ),
                })}
            </Text>
            <EmailButton href={url}>{t('passwordReset.button')}</EmailButton>
            <Text className="mt-5 mb-0 text-xs text-ink-muted">
                {t('layout.ignore')}
            </Text>
        </BaseEmail>
    );
}

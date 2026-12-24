import type { ReactElement } from 'react';

import { Heading, Text } from 'react-email';

import { EmailLink, emailLinkLifetimeText } from '~/lib/auth/EmailLink';
import { EmailKind } from '~/lib/email/EmailKind';
import { EmailMessage } from '~/lib/email/message';
import { BaseEmail } from '~/lib/email/templates/base';
import { EmailButton } from '~/lib/email/templates/EmailButton';
import { type TextContext } from '~/lib/i18n/Translator';
import { SITE_NAME } from '~/lib/site/siteName';

export class AccountDeletionEmail extends EmailMessage {
    readonly kind = EmailKind.AccountDeletion;
    readonly subject: string;
    readonly to: string;

    constructor(
        private readonly text: TextContext<'email'>,
        to: string,
        private readonly url: string,
    ) {
        super();
        this.subject = text.t('accountDeletion.subject', { site: SITE_NAME });
        this.to = to;
    }

    protected content(): ReactElement {
        return <AccountDeletionTemplate text={this.text} url={this.url} />;
    }
}

function AccountDeletionTemplate({
    text,
    url,
}: {
    text: TextContext<'email'>;
    url: string;
}) {
    const { format, t } = text;
    return (
        <BaseEmail
            preview={t('accountDeletion.subject', { site: SITE_NAME })}
            text={text}
        >
            <Heading className="m-0 mb-4 font-serif text-3xl font-medium text-ink">
                {t('accountDeletion.title')}
            </Heading>
            <Text className="mt-0 mb-6 text-sm/6 text-ink-soft">
                {t('accountDeletion.body', {
                    lifetime: emailLinkLifetimeText(
                        format,
                        EmailLink.AccountDeletion,
                    ),
                })}
            </Text>
            <EmailButton href={url} isDestructive>
                {t('accountDeletion.button')}
            </EmailButton>
            <Text className="mt-5 mb-0 text-xs text-ink-muted">
                {t('accountDeletion.ignore')}
            </Text>
        </BaseEmail>
    );
}

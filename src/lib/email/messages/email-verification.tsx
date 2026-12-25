import type { ReactElement } from 'react';

import { Heading, Link, Text } from 'react-email';

import type { SignUpProof } from '~/lib/auth/emailLinkOptions';

import { EmailLink, emailLinkLifetimeText } from '~/lib/auth/EmailLink';
import { EmailKind } from '~/lib/email/EmailKind';
import { EmailMessage } from '~/lib/email/message';
import { BaseEmail } from '~/lib/email/templates/base';
import { EmailButton } from '~/lib/email/templates/EmailButton';
import { EmailCode } from '~/lib/email/templates/EmailCode';
import { explicitLocalePath } from '~/lib/i18n/localePath';
import { type TextContext } from '~/lib/i18n/Translator';
import { routes } from '~/lib/site/routes';
import { SITE_NAME } from '~/lib/site/siteName';
import { getPublicSiteOrigin } from '~/lib/site/url';

export class EmailVerificationEmail extends EmailMessage {
    readonly kind = EmailKind.EmailVerification;
    readonly subject: string;
    readonly to: string;

    constructor(
        private readonly text: TextContext<'email'>,
        to: string,
        private readonly url: string,
        private readonly signUp: null | SignUpProof,
    ) {
        super();
        this.subject = text.t('verification.subject');
        this.to = to;
    }

    protected content(): ReactElement {
        return (
            <EmailVerificationTemplate
                email={this.to}
                signUp={this.signUp}
                text={this.text}
                url={this.url}
            />
        );
    }
}

function EmailVerificationTemplate({
    email,
    signUp,
    text,
    url,
}: {
    email: string;
    signUp: null | SignUpProof;
    text: TextContext<'email'>;
    url: string;
}) {
    const { format, t } = text;
    return (
        <BaseEmail
            preview={t('verification.preview', { site: SITE_NAME })}
            text={text}
        >
            <Heading className="m-0 mb-4 font-serif text-3xl font-normal text-ink">
                {t('verification.subject')}
            </Heading>
            {signUp !== null && (
                <Text className="mt-0 mb-4 text-sm/6 text-ink-soft">
                    {t('verification.signUpNotice', {
                        email,
                        site: SITE_NAME,
                        time: format.longUtcDateTime(signUp.at),
                    })}
                </Text>
            )}
            <Text className="mt-0 mb-6 text-sm/6 text-ink-soft">
                {t(
                    signUp === null
                        ? 'verification.body'
                        : 'verification.signUpBody',
                    {
                        lifetime: emailLinkLifetimeText(
                            format,
                            EmailLink.Verification,
                        ),
                    },
                )}
            </Text>
            <EmailButton href={url}>{t('verification.button')}</EmailButton>
            {signUp === null ? (
                <Text className="mt-5 mb-0 text-xs text-ink-muted">
                    {t('layout.ignore')}
                </Text>
            ) : (
                <>
                    <EmailCode
                        code={signUp.code}
                        prompt={t('verification.codePrompt')}
                        text={text}
                    />
                    <NotMeNotice text={text} />
                </>
            )}
        </BaseEmail>
    );
}

function NotMeNotice({ text }: { text: TextContext<'email'> }) {
    const { format, t } = text;
    const path = explicitLocalePath(routes.auth.emailLink, format.locale);
    return (
        <Text className="mt-5 mb-0 text-sm/6 text-ink-soft">
            {t.rich('verification.notMe', {
                link: (chunks) => (
                    <Link
                        className="text-ink underline"
                        href={`${getPublicSiteOrigin()}${path}`}
                    >
                        {chunks}
                    </Link>
                ),
            })}
        </Text>
    );
}

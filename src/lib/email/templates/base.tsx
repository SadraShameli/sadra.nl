import type { ReactNode } from 'react';

import {
    Body,
    Container,
    Head,
    Html,
    Link,
    Preview,
    Section,
    Tailwind,
    Text,
} from 'react-email';

import { type TextContext } from '~/lib/i18n/Translator';
import { SITE_NAME } from '~/lib/site/siteName';
import { getPublicSiteOrigin } from '~/lib/site/url';

import { EMAIL_COLORS, EMAIL_FONT_FAMILIES } from './EmailPalette';

const EMAIL_TAILWIND_CONFIG = {
    theme: {
        extend: {
            colors: EMAIL_COLORS,
            fontFamily: {
                sans: [...EMAIL_FONT_FAMILIES.sans],
                serif: [...EMAIL_FONT_FAMILIES.serif],
            },
        },
    },
};

interface BaseEmailProperties {
    children: ReactNode;
    notificationSettingsUrl?: string;
    preview: string;
    text: TextContext<'email'>;
}

export function BaseEmail({
    children,
    notificationSettingsUrl,
    preview,
    text,
}: BaseEmailProperties) {
    const year = new Date().getFullYear();
    const siteOrigin = getPublicSiteOrigin();

    return (
        <Html lang={text.format.locale}>
            <Head />
            <Preview>{preview}</Preview>
            <Tailwind config={EMAIL_TAILWIND_CONFIG}>
                <Body className="m-0 bg-ground font-sans text-ink">
                    <Container className="mx-auto max-w-140 px-4 py-10">
                        <Section className="rounded-t-xl border border-b-0 border-solid border-line bg-surface px-9 pt-8 pb-2">
                            <Link
                                className="font-serif text-2xl font-normal text-ink no-underline"
                                href={siteOrigin}
                            >
                                {SITE_NAME}
                            </Link>
                        </Section>
                        <Section className="rounded-b-xl border border-t-0 border-solid border-line bg-surface px-9 pt-6 pb-10">
                            {children}
                        </Section>
                        <Text className="m-0 mt-6 text-center text-xs text-ink-muted">
                            {'© '}
                            {year}
                            {' Sadra Shameli'}
                        </Text>
                        <Text className="m-0 mt-1 text-center text-xs text-ink-muted">
                            <Link
                                className="text-ink-muted underline"
                                href={siteOrigin}
                            >
                                {SITE_NAME}
                            </Link>
                        </Text>
                        {notificationSettingsUrl === undefined ? null : (
                            <Text className="m-0 mt-1 text-center text-xs text-ink-muted">
                                <Link
                                    className="text-ink-muted underline"
                                    href={notificationSettingsUrl}
                                >
                                    {text.t('layout.manageNotifications')}
                                </Link>
                            </Text>
                        )}
                    </Container>
                </Body>
            </Tailwind>
        </Html>
    );
}

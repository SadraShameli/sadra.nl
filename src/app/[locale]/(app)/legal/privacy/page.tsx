import { type Metadata } from 'next';
import { type ReactNode } from 'react';

import { IconList } from '~/app/[locale]/(app)/legal/_components/IconList';
import { LegalDocument } from '~/app/[locale]/(app)/legal/_components/LegalDocument';
import { LegalSection } from '~/app/[locale]/(app)/legal/_components/LegalSection';
import { UnbrokenText } from '~/app/[locale]/(app)/legal/_components/UnbrokenText';
import { Vault } from '~/components/objects';
import { EmailLink, emailLinkLifetimeText } from '~/lib/auth/EmailLink';
import { Link } from '~/lib/i18n/navigation';
import { serverText } from '~/lib/i18n/serverText';
import { buildPublicPageMetadata } from '~/lib/site/metadata';
import { routes } from '~/lib/site/routes';
import { SITE_NAME } from '~/lib/site/siteName';

import { COLLECTED_DATA } from './collectedData';

const UPDATED_ON = '2026-12-25';

export async function generateMetadata(): Promise<Metadata> {
    const { format, t } = await serverText('site.privacy');
    return buildPublicPageMetadata({
        canonical: routes.legal.privacy,
        description: t('metaDescription', { site: SITE_NAME }),
        locale: format.locale,
        title: t('title'),
    });
}

export default async function PrivacyPage() {
    const { format, t } = await serverText('site.privacy');
    const menu = await serverText('navigation.menu');
    return (
        <LegalDocument
            heading={{
                before: t('heading.before'),
                emphasis: t('heading.emphasis'),
            }}
            lead={t('updated', { date: format.date(UPDATED_ON) })}
            object={<Vault />}
            related={{ href: routes.legal.terms, label: menu.t('termsOfUse') }}
        >
            <LegalSection title={t('collect.title')}>
                <IconList
                    items={COLLECTED_DATA.map(({ icon, id }) => ({
                        icon,
                        name: t(`collect.${id}.name`),
                        text: t(`collect.${id}.text`),
                    }))}
                />
            </LegalSection>

            <LegalSection title={t('notCollected.title')}>
                <p>
                    <UnbrokenText text={t('notCollected.body')} />
                </p>
            </LegalSection>

            <LegalSection title={t('storage.title')}>
                <p>
                    <UnbrokenText text={t('storage.body')} />
                </p>
            </LegalSection>

            <LegalSection title={t('recipients.title')}>
                <p>
                    <UnbrokenText text={t('recipients.body')} />
                </p>
                <p>
                    <UnbrokenText text={t('recipients.spotify')} />
                </p>
            </LegalSection>

            <LegalSection title={t('retention.title')}>
                <p>
                    <UnbrokenText
                        text={t('retention.body', {
                            otherLinks: emailLinkLifetimeText(
                                format,
                                EmailLink.PasswordReset,
                            ),
                            signInLink: emailLinkLifetimeText(
                                format,
                                EmailLink.SignIn,
                            ),
                        })}
                    />
                </p>
            </LegalSection>

            <LegalSection title={t('rights.title')}>
                <p>
                    <UnbrokenText text={t('rights.body')} />
                </p>
                <p>
                    <UnbrokenText text={t('rights.notRemoved')} />
                </p>
            </LegalSection>

            <LegalSection title={t('dataLocation.title')}>
                <p>
                    <UnbrokenText text={t('dataLocation.body')} />
                </p>
            </LegalSection>

            <LegalSection title={t('contact.title')}>
                <p>{t.rich('contact.body', { link: contactLink })}</p>
            </LegalSection>
        </LegalDocument>
    );
}

function contactLink(chunks: ReactNode) {
    return <Link href={routes.contact}>{chunks}</Link>;
}

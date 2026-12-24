import { type Metadata } from 'next';
import Link from 'next/link';

import { CoinList } from '~/app/(app)/legal/_components/CoinList';
import { LegalDocument } from '~/app/(app)/legal/_components/LegalDocument';
import { LegalSection } from '~/app/(app)/legal/_components/LegalSection';
import { Vault } from '~/components/objects';
import { EmailLink, emailLinkLifetimeText } from '~/lib/auth/EmailLink';
import { formatDisplayDate } from '~/lib/format';
import { buildPublicPageMetadata } from '~/lib/site/metadata';
import { routes } from '~/lib/site/routes';
import { SITE_NAME } from '~/lib/site/siteName';

import { COLLECTED_DATA } from './collectedData';

export const metadata: Metadata = buildPublicPageMetadata({
    canonical: routes.legal.privacy,
    description: `How ${SITE_NAME} handles personal data.`,
    title: 'Privacy policy',
});

const UPDATED_ON = '2026-12-24';

export default function PrivacyPage() {
    return (
        <LegalDocument
            heading={{ before: 'Privacy', emphasis: 'policy.' }}
            lead={`Last updated: ${formatDisplayDate(UPDATED_ON)}`}
            object={<Vault />}
            related={{ href: routes.legal.terms, label: 'Terms of use' }}
        >
            <LegalSection title="What we collect">
                <CoinList items={COLLECTED_DATA} />
            </LegalSection>

            <LegalSection title="What we don't collect">
                <p>
                    No cross-site advertising trackers. No fingerprinting
                    scripts of our own. No sale of personal data.
                </p>
            </LegalSection>

            <LegalSection title="Cookies and browser storage">
                <p>
                    Signing in sets cookies that keep you signed in and protect
                    the sign-in itself. Your browser also remembers your colour
                    theme, menu layout, recent tools and saved scenarios. Until
                    you close the tab, it keeps your last calculation and the
                    email address you asked a link for.
                </p>
            </LegalSection>

            <LegalSection title="Who receives data">
                <p>
                    Vercel hosts the site and measures visits, Neon hosts the
                    database, and Sentry receives error reports. Lettermint
                    sends our emails, and Resend takes over when Lettermint
                    fails. Google or GitHub is involved only if you sign in with
                    it.
                </p>
                <p>
                    The homepage has a Spotify player. It loads from Spotify
                    when you scroll towards it, so Spotify sees your IP address
                    and browser even if you don&apos;t press play.
                </p>
            </LegalSection>

            <LegalSection title="How long it lasts">
                <p>
                    A session lasts 30 days and is extended while you use the
                    site. A sign-in link works for{' '}
                    {emailLinkLifetimeText(EmailLink.SignIn)}; links to verify
                    your email, reset your password or delete your account work
                    for {emailLinkLifetimeText(EmailLink.PasswordReset)}. What
                    you save in your account stays until you delete it.
                </p>
            </LegalSection>

            <LegalSection title="Your rights (GDPR)">
                <p>
                    You can request a copy of your data or its deletion at any
                    time through the contact page. Account deletion is also
                    available from your profile page; that action is permanent
                    and removes your account, sessions, trading journal, prop
                    accounts and lifting log.
                </p>
                <p>
                    Emails already sent, unused sign-in links, error reports,
                    server logs and request counts are not removed by it.
                </p>
            </LegalSection>

            <LegalSection title="Data location">
                <p>
                    The application is hosted on Vercel. The database is
                    provisioned on Neon, hosted in the EU (Frankfurt).
                </p>
            </LegalSection>

            <LegalSection title="Contact">
                <p>
                    Questions about this policy: reach out via the{' '}
                    <Link href={routes.contact}>contact page</Link>.
                </p>
            </LegalSection>
        </LegalDocument>
    );
}

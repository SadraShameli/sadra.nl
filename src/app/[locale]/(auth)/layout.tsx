import { type Metadata } from 'next';

import { MAIN_CONTENT_ID } from '~/app/[locale]/(app)/_components/mainContent';
import { SiteHeader } from '~/app/[locale]/(app)/_components/SiteHeader';
import { NavigationBlockerProvider } from '~/components/NavigationBlocker';
import { ScopedMessages } from '~/components/ScopedMessages';
import { requireKnownLocale } from '~/lib/i18n/requireKnownLocale';
import { serverText } from '~/lib/i18n/serverText';

import { AuthStage } from './_components/AuthStage';

export const metadata: Metadata = {
    robots: { follow: true, index: false },
};

export default async function AuthLayout({
    children,
}: LayoutProps<'/[locale]'>) {
    await requireKnownLocale();
    const { t } = await serverText('navigation.page');
    return (
        <NavigationBlockerProvider>
            <AuthStage>
                <a className="skip-link" href={`#${MAIN_CONTENT_ID}`}>
                    {t('skipToContent')}
                </a>
                <SiteHeader />
                <div
                    className="flex flex-1 flex-col outline-none"
                    id={MAIN_CONTENT_ID}
                    tabIndex={-1}
                >
                    <ScopedMessages namespaces={['auth']}>
                        {children}
                    </ScopedMessages>
                </div>
            </AuthStage>
        </NavigationBlockerProvider>
    );
}

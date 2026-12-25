import { type Metadata } from 'next';

import { LanguagePicker } from '~/app/[locale]/(app)/_components/LanguagePicker';
import { MAIN_CONTENT_ID } from '~/app/[locale]/(app)/_components/mainContent';
import { ColorModeToggle } from '~/components/ColorModeToggle';
import { NavigationBlockerProvider } from '~/components/NavigationBlocker';
import { ScopedMessages } from '~/components/ScopedMessages';
import { Link } from '~/lib/i18n/navigation';
import { requireKnownLocale } from '~/lib/i18n/requireKnownLocale';
import { serverText } from '~/lib/i18n/serverText';
import { routes } from '~/lib/site/routes';
import { SITE_NAME } from '~/lib/site/siteName';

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
                <header className="app-auth__header">
                    <Link className="app-auth__brand" href={routes.home}>
                        {SITE_NAME}
                    </Link>
                    <div className="-mr-3.25 flex items-center">
                        <LanguagePicker className="pr-0! pl-2 md:pl-2" />
                        <ColorModeToggle />
                    </div>
                </header>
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

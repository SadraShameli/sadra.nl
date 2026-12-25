import { MAIN_CONTENT_ID } from '~/app/[locale]/(app)/_components/mainContent';
import { NavigationBlockerProvider } from '~/components/NavigationBlocker';
import { ScopedMessages } from '~/components/ScopedMessages';
import { requireKnownLocale } from '~/lib/i18n/requireKnownLocale';
import { serverText } from '~/lib/i18n/serverText';

import { DashboardFrame } from './_components/DashboardFrame';
import { DashboardNavigation } from './_components/DashboardNavigation';
import { DashboardTopbar } from './_components/DashboardTopbar';
import { readDashboardUser } from './_components/readDashboardUser';

export default async function DashboardLayout({
    children,
}: LayoutProps<'/[locale]'>) {
    await requireKnownLocale();
    const { t } = await serverText('navigation.page');
    return (
        <ScopedMessages namespaces={['profile']}>
            <NavigationBlockerProvider>
                <a className="skip-link" href={`#${MAIN_CONTENT_ID}`}>
                    {t('skipToContent')}
                </a>
                <DashboardFrame>
                    <DashboardNavigation user={readDashboardUser()} />
                    <div className="flex min-w-0 flex-1 flex-col bg-ground lg:overflow-hidden print:overflow-visible!">
                        <DashboardTopbar />
                        <main
                            className="relative min-h-0 min-w-0 flex-1 px-4 pt-6 outline-none lg:overflow-y-auto lg:px-6 print:overflow-visible! print:p-0!"
                            id={MAIN_CONTENT_ID}
                            tabIndex={-1}
                        >
                            <div className="mx-auto w-full max-w-328 pb-8 has-data-[slot=save-bar]:pb-0 print:pb-0!">
                                {children}
                            </div>
                        </main>
                    </div>
                </DashboardFrame>
            </NavigationBlockerProvider>
        </ScopedMessages>
    );
}

import { and, eq, isNotNull, ne } from 'drizzle-orm';
import { type Metadata } from 'next';
import { type ReactNode, Suspense } from 'react';

import { FlashToast } from '~/components/FlashToast';
import { PageHeader } from '~/components/PageHeader';
import { PageTransition } from '~/components/PageTransition';
import { PanelSubheading } from '~/components/PanelSubheading';
import { ScopedMessages } from '~/components/ScopedMessages';
import { ToolPanel } from '~/components/ToolPanel';
import { Alert, AlertDescription } from '~/components/ui/alert';
import { Card } from '~/components/ui/card';
import { requireSessionUser } from '~/lib/auth/guards';
import { isAdminOrAbove, resolveRole } from '~/lib/auth/roles';
import { type ScopedNamespace } from '~/lib/i18n/messageScope';
import { serverText } from '~/lib/i18n/serverText';
import { type MessageKey } from '~/lib/i18n/Translator';
import { profileSearchSchema } from '~/lib/schemas/url';
import { routes } from '~/lib/site/routes';
import { loadTradingPlans } from '~/lib/trading/loadTradingPlans';
import { cn } from '~/lib/utilities';
import { account, db } from '~/server/db';
import { caller, HydrateClient, prefetch, trpc } from '~/trpc/server';

import { AccountDetailsForm } from './_components/AccountDetailsForm';
import {
    AccountManagement,
    LiftingHub,
    SensorHubTab,
    TradingPlanTab,
} from './_components/DeferredProfileTabs';
import { DeleteAccountDialog } from './_components/DeleteAccountDialog';
import { ProfileNav } from './_components/ProfileNav';
import { ProfileSkeleton } from './_components/ProfileSkeleton';
import {
    normalizeProfileTab,
    type ProfileTabValue,
} from './_components/profileTabs';
import { SessionsList } from './_components/SessionsList';

const TAB_NAMESPACES: Readonly<
    Record<ProfileTabValue, readonly ScopedNamespace[]>
> = {
    account: ['profile'],
    lifting: ['lifting', 'profile'],
    'sensor-hub': ['profile', 'sensorHub'],
    trading: ['profile', 'tradeChecklist'],
    users: ['profile'],
};

const SUCCESSES: Readonly<
    Partial<Record<string, MessageKey<'profile.page.successes'>>>
> = {
    email: 'email',
    name: 'name',
    password: 'password',
};

const FAILURES: Readonly<
    Partial<Record<string, MessageKey<'profile.page.failures'>>>
> = {
    email_taken: 'email_taken',
    pw_fail: 'pw_fail',
    pw_wrong: 'pw_wrong',
};

export async function generateMetadata(): Promise<Metadata> {
    const { t } = await serverText('profile.page');
    return {
        description: t('metaDescription'),
        robots: { follow: false, index: false },
        title: t('profile'),
    };
}

export default function ProfilePage({
    searchParams,
}: PageProps<'/[locale]/profile'>) {
    return (
        <main
            className={cn(
                'app-profile',
                'container mx-auto px-4 py-10 lg:py-16',
            )}
        >
            <div className="grid grid-cols-1 gap-4 md:grid-cols-[240px_minmax(0,1fr)] md:items-start md:gap-6">
                <Suspense fallback={<ProfileSkeleton />}>
                    <ProfileContent searchParams={searchParams} />
                </Suspense>
            </div>
        </main>
    );
}

async function hasPasswordCredential(userId: string): Promise<boolean> {
    const credentialFilter = and(
        eq(account.userId, userId),
        eq(account.providerId, 'credential'),
        isNotNull(account.password),
        ne(account.password, ''),
    );
    const [credential] = await db
        .select({ id: account.id })
        .from(account)
        .where(credentialFilter)
        .limit(1);
    return credential !== undefined;
}

async function ProfileContent({
    searchParams,
}: Pick<PageProps<'/[locale]/profile'>, 'searchParams'>) {
    const user = await requireSessionUser(routes.auth.login);
    const { t } = await serverText('profile');

    const rawParameters = await searchParams;
    const { error, success } = profileSearchSchema.parse(rawParameters);

    const { email, name } = user;
    const role = resolveRole(email, user.role);
    const isAdmin = isAdminOrAbove(role);
    const failure = error === undefined ? undefined : FAILURES[error];
    const confirmation = success === undefined ? undefined : SUCCESSES[success];
    const activeTab = normalizeProfileTab(rawParameters.tab, isAdmin);

    let content: ReactNode;
    switch (activeTab) {
        case 'account': {
            const [hasPassword] = await Promise.all([
                hasPasswordCredential(user.id),
                prefetch(
                    trpc.user.sessions.list.queryOptions({ userId: user.id }),
                ),
            ]);
            content = (
                <>
                    <ToolPanel
                        contentClassName="gap-4"
                        title={t('page.profile')}
                    >
                        {failure !== undefined && (
                            <Alert variant="destructive">
                                <AlertDescription>
                                    {t(`page.failures.${failure}`)}
                                </AlertDescription>
                            </Alert>
                        )}
                        {confirmation !== undefined && (
                            <FlashToast
                                message={t(`page.successes.${confirmation}`)}
                            />
                        )}
                        <AccountDetailsForm
                            currentName={name}
                            email={email}
                            hasPassword={hasPassword}
                        />
                    </ToolPanel>

                    <ToolPanel title={t('page.sessions')}>
                        <SessionsList userId={user.id} />
                    </ToolPanel>

                    <ToolPanel title={t('page.dangerZone')}>
                        <div className="flex flex-col items-start gap-4 md:flex-row md:items-center md:justify-between">
                            <div>
                                <PanelSubheading>
                                    {t('account.deletion.title')}
                                </PanelSubheading>
                                <p className="mt-0.5 text-xs text-muted-foreground">
                                    {t('account.deletion.description')}
                                </p>
                            </div>
                            <DeleteAccountDialog />
                        </div>
                    </ToolPanel>
                </>
            );

            break;
        }
        case 'lifting': {
            const liftingSettings = await caller.lifting.settings.get();
            content = <LiftingHub initialSettings={liftingSettings} />;
            break;
        }
        case 'sensor-hub': {
            if (isAdmin) {
                await Promise.all([
                    prefetch(trpc.device.listAdmin.queryOptions()),
                    prefetch(trpc.location.listAdmin.queryOptions()),
                    prefetch(trpc.sensor.listAdmin.queryOptions()),
                    prefetch(trpc.user.notification.getMyPrefs.queryOptions()),
                ]);
                content = <SensorHubTab />;
            }
            break;
        }
        case 'trading': {
            const plans = await loadTradingPlans(user.id);
            content = <TradingPlanTab plans={plans} />;
            break;
        }
        case 'users': {
            if (isAdmin) content = <AccountManagement callerRole={role} />;
            break;
        }
    }

    return (
        <HydrateClient>
            <Card className="min-w-0 p-0 md:sticky md:top-24">
                <aside className="py-4 md:py-6">
                    <ProfileNav
                        activeTab={activeTab}
                        email={email}
                        isAdmin={isAdmin}
                        name={name}
                    />
                </aside>
            </Card>

            <Card className="min-w-0 p-0">
                <PageTransition transitionKey={activeTab}>
                    <section className="flex min-w-0 flex-col gap-6 p-4 md:p-8">
                        <PageHeader
                            className="mb-0"
                            title={t(`page.tabs.${activeTab}`)}
                        />
                        <div className="flex min-w-0 flex-col gap-6">
                            <ScopedMessages
                                namespaces={TAB_NAMESPACES[activeTab]}
                            >
                                {content}
                            </ScopedMessages>
                        </div>
                    </section>
                </PageTransition>
            </Card>
        </HydrateClient>
    );
}

import { and, eq, isNotNull, ne } from 'drizzle-orm';
import { type Metadata } from 'next';
import { Suspense } from 'react';

import { AccountDetailsForm } from '~/app/[locale]/(dashboard)/profile/_components/AccountDetailsForm';
import { DashboardPageSkeleton } from '~/app/[locale]/(dashboard)/profile/_components/DashboardPageSkeleton';
import { DeleteAccountDialog } from '~/app/[locale]/(dashboard)/profile/_components/DeleteAccountDialog';
import { SessionsList } from '~/app/[locale]/(dashboard)/profile/_components/SessionsList';
import { DashboardPage, SettingsSection } from '~/components/dashboard';
import { FlashToast } from '~/components/FlashToast';
import { PanelSubheading } from '~/components/PanelSubheading';
import { Alert, AlertDescription } from '~/components/ui/alert';
import { requireSessionUser } from '~/lib/auth/guards';
import { serverText } from '~/lib/i18n/serverText';
import { type MessageKey } from '~/lib/i18n/Translator';
import { profileSearchSchema } from '~/lib/schemas/url';
import { account, db } from '~/server/db';
import { HydrateClient, prefetch, trpc } from '~/trpc/server';

export async function generateMetadata(): Promise<Metadata> {
    const { t } = await serverText('profile.pages.account');
    return { title: t('title') };
}

const SUCCESSES: Readonly<
    Partial<Record<string, MessageKey<'profile.account.successes'>>>
> = {
    email: 'email',
    name: 'name',
    password: 'password',
};

const FAILURES: Readonly<
    Partial<Record<string, MessageKey<'profile.account.failures'>>>
> = {
    email_taken: 'email_taken',
    pw_fail: 'pw_fail',
    pw_wrong: 'pw_wrong',
};

export default async function AccountPage({
    searchParams,
}: PageProps<'/[locale]/profile/account'>) {
    const { t } = await serverText('profile.pages.account');
    return (
        <DashboardPage description={t('description')} title={t('title')}>
            <Suspense fallback={<DashboardPageSkeleton />}>
                <AccountContent searchParams={searchParams} />
            </Suspense>
        </DashboardPage>
    );
}

async function AccountContent({
    searchParams,
}: Pick<PageProps<'/[locale]/profile/account'>, 'searchParams'>) {
    const user = await requireSessionUser();
    const { t } = await serverText('profile.account');
    const { error, success } = profileSearchSchema.parse(await searchParams);
    const [hasPassword] = await Promise.all([
        hasPasswordCredential(user.id),
        prefetch(trpc.user.sessions.list.queryOptions({ userId: user.id })),
    ]);
    const failure = error === undefined ? undefined : FAILURES[error];
    const confirmation = success === undefined ? undefined : SUCCESSES[success];
    return (
        <HydrateClient>
            {failure !== undefined && (
                <Alert className="mb-6" variant="destructive">
                    <AlertDescription>
                        {t(`failures.${failure}`)}
                    </AlertDescription>
                </Alert>
            )}
            {confirmation !== undefined && (
                <FlashToast message={t(`successes.${confirmation}`)} />
            )}
            <AccountDetailsForm
                currentName={user.name}
                email={user.email}
                hasPassword={hasPassword}
            />
            <SettingsSection
                description={t('sessionsHint')}
                title={t('sessions')}
            >
                <SessionsList userId={user.id} />
            </SettingsSection>
            <SettingsSection title={t('dangerZone')}>
                <div className="flex flex-wrap items-center justify-between gap-3">
                    <div>
                        <PanelSubheading>{t('deletion.title')}</PanelSubheading>
                        <p className="m-0 type-dashboard-detail text-ink-muted">
                            {t('deletion.description')}
                        </p>
                    </div>
                    <DeleteAccountDialog />
                </div>
            </SettingsSection>
        </HydrateClient>
    );
}

async function hasPasswordCredential(userId: string): Promise<boolean> {
    const [credential] = await db
        .select({ id: account.id })
        .from(account)
        .where(
            and(
                eq(account.userId, userId),
                eq(account.providerId, 'credential'),
                isNotNull(account.password),
                ne(account.password, ''),
            ),
        )
        .limit(1);
    return credential !== undefined;
}

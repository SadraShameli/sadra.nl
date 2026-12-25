import { and, eq, isNotNull, ne } from 'drizzle-orm';
import { type Metadata } from 'next';
import { Suspense } from 'react';

import {
    pageMetadata,
    readPageName,
} from '~/app/[locale]/(dashboard)/_components/readPageName';
import { AccountScreen } from '~/app/[locale]/(dashboard)/profile/_components/AccountScreen';
import { DashboardPage } from '~/components/dashboard';
import { FlashToast } from '~/components/FlashToast';
import { PendingPage } from '~/components/PendingPage';
import { Alert, AlertDescription } from '~/components/ui/alert';
import { requireSessionUser } from '~/lib/auth/guards';
import { serverText } from '~/lib/i18n/serverText';
import { type MessageKey } from '~/lib/i18n/Translator';
import { profileSearchSchema } from '~/lib/schemas/url';
import { routes } from '~/lib/site/routes';
import { account, db } from '~/server/db';
import { HydrateClient, prefetch, trpc } from '~/trpc/server';

export function generateMetadata(): Promise<Metadata> {
    return pageMetadata(routes.profile.account);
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
        <DashboardPage
            description={t('description')}
            title={await readPageName(routes.profile.account)}
        >
            <Suspense
                fallback={
                    <PendingPage>
                        <AccountScreen
                            currentName=""
                            email={null}
                            hasPassword
                            userId=""
                        />
                    </PendingPage>
                }
            >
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
            <AccountScreen
                currentName={user.name}
                email={user.email}
                hasPassword={hasPassword}
                userId={user.id}
            />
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

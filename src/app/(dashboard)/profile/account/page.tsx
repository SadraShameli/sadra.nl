import { and, eq, isNotNull, ne } from 'drizzle-orm';
import { type Metadata } from 'next';
import { Suspense } from 'react';

import { AccountDetailsForm } from '~/app/(dashboard)/profile/_components/AccountDetailsForm';
import { DashboardPageSkeleton } from '~/app/(dashboard)/profile/_components/DashboardPageSkeleton';
import { DeleteAccountDialog } from '~/app/(dashboard)/profile/_components/DeleteAccountDialog';
import { SessionsList } from '~/app/(dashboard)/profile/_components/SessionsList';
import { DashboardPage, SettingsSection } from '~/components/dashboard';
import { FlashToast } from '~/components/FlashToast';
import { PanelSubheading } from '~/components/PanelSubheading';
import { Alert, AlertDescription } from '~/components/ui/alert';
import { requireSessionUser } from '~/lib/auth/guards';
import { profileSearchSchema } from '~/lib/schemas/url';
import { account, db } from '~/server/db';
import { HydrateClient, prefetch, trpc } from '~/trpc/server';

export const metadata: Metadata = { title: 'Account' };

const SUCCESS_MESSAGES: Record<string, string> = {
    email: 'Email updated successfully.',
    name: 'Name updated successfully.',
    password: 'Password changed successfully.',
};

const ERROR_MESSAGES: Record<string, string> = {
    email_taken: 'That email is already in use by another account.',
    pw_fail: 'Could not update password.',
    pw_wrong: 'Current password is incorrect.',
};

export default function AccountPage({
    searchParams,
}: PageProps<'/profile/account'>) {
    return (
        <DashboardPage
            description="Your details, password and signed-in devices"
            title="Account"
        >
            <Suspense fallback={<DashboardPageSkeleton />}>
                <AccountContent searchParams={searchParams} />
            </Suspense>
        </DashboardPage>
    );
}

async function AccountContent({
    searchParams,
}: Pick<PageProps<'/profile/account'>, 'searchParams'>) {
    const user = await requireSessionUser();
    const { error, success } = profileSearchSchema.parse(await searchParams);
    const [hasPassword] = await Promise.all([
        hasPasswordCredential(user.id),
        prefetch(trpc.user.sessions.list.queryOptions({ userId: user.id })),
    ]);
    return (
        <HydrateClient>
            {error !== undefined && ERROR_MESSAGES[error] !== undefined && (
                <Alert className="mb-6" variant="destructive">
                    <AlertDescription>{ERROR_MESSAGES[error]}</AlertDescription>
                </Alert>
            )}
            {success !== undefined &&
                SUCCESS_MESSAGES[success] !== undefined && (
                    <FlashToast message={SUCCESS_MESSAGES[success]} />
                )}
            <AccountDetailsForm
                currentName={user.name}
                email={user.email}
                hasPassword={hasPassword}
            />
            <SettingsSection
                description="Every device signed in to your account."
                title="Active sessions"
            >
                <SessionsList userId={user.id} />
            </SettingsSection>
            <SettingsSection title="Danger zone">
                <div className="flex flex-wrap items-center justify-between gap-3">
                    <div>
                        <PanelSubheading>Delete account</PanelSubheading>
                        <p className="m-0 type-dashboard-detail text-ink-muted">
                            Permanently remove your account and all data.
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

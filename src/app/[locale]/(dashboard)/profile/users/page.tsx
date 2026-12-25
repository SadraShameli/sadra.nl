import { type Metadata } from 'next';
import { Suspense } from 'react';

import {
    pageMetadata,
    readPageName,
} from '~/app/[locale]/(dashboard)/_components/readPageName';
import { AccountManagement } from '~/app/[locale]/(dashboard)/profile/_components/AccountManagement';
import { ActionPlaceholder } from '~/app/[locale]/(dashboard)/profile/_components/ActionPlaceholder';
import { DashboardPage } from '~/components/dashboard';
import { PendingPage } from '~/components/PendingPage';
import { requireAdminUser } from '~/lib/auth/guards';
import { resolveRole, ROLE } from '~/lib/auth/roles';
import { serverText } from '~/lib/i18n/serverText';
import { routes } from '~/lib/site/routes';

export function generateMetadata(): Promise<Metadata> {
    return pageMetadata(routes.profile.users);
}

export default async function UsersPage() {
    const { t } = await serverText('profile.pages.users');
    const users = await serverText('profile.users');
    return (
        <DashboardPage
            actions={
                <ActionPlaceholder isShown={false} label={users.t('new')} />
            }
            description={t('description')}
            title={await readPageName(routes.profile.users)}
        >
            <Suspense
                fallback={
                    <PendingPage>
                        <AccountManagement callerRole={ROLE.USER} />
                    </PendingPage>
                }
            >
                <UsersContent />
            </Suspense>
        </DashboardPage>
    );
}

async function UsersContent() {
    const user = await requireAdminUser();
    return (
        <AccountManagement callerRole={resolveRole(user.email, user.role)} />
    );
}

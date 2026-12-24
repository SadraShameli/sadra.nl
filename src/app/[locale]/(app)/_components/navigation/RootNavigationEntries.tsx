import { isRoot } from '~/lib/auth/roles';
import { readSession } from '~/lib/auth/session';

import { NavMenuEntry } from './NavMenuEntry';
import { ACCOUNTING_NAV_ENTRY, RESUME_NAV_ENTRY } from './siteNavigation';

export async function RootAccountingEntry() {
    const session = await readSession();
    return isRoot(session?.user.role) ? (
        <NavMenuEntry entry={ACCOUNTING_NAV_ENTRY} />
    ) : null;
}

export async function RootResumeEntry() {
    const session = await readSession();
    return isRoot(session?.user.role) ? (
        <NavMenuEntry entry={RESUME_NAV_ENTRY} />
    ) : null;
}

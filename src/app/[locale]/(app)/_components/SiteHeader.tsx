import { Suspense } from 'react';

import { AccountMenu } from './AccountMenu';
import Navbar from './Navbar';
import { RootAccountingEntry } from './navigation/RootNavigationEntries';
import { NavMenuId } from './navigation/siteNavigation';
import { SessionAccountMenu } from './SessionAccountMenu';

export function SiteHeader() {
    return (
        <Navbar
            accountMenu={
                <Suspense fallback={<AccountMenu signedIn={false} />}>
                    <SessionAccountMenu />
                </Suspense>
            }
            menuExtras={{
                [NavMenuId.Tools]: (
                    <Suspense fallback={null}>
                        <RootAccountingEntry />
                    </Suspense>
                ),
            }}
        />
    );
}

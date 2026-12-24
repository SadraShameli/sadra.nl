import { type ReactNode, Suspense } from 'react';

import { AccountMenu } from './AccountMenu';
import Footer from './Footer';
import { MAIN_CONTENT_ID } from './mainContent';
import Navbar from './Navbar';
import {
    RootAccountingProduct,
    RootResumeGroup,
} from './navigation/RootNavigationGroups';
import { NavMenuId } from './navigation/siteNavigation';
import { SessionAccountMenu } from './SessionAccountMenu';

export function SiteChrome({ children }: { readonly children: ReactNode }) {
    return (
        <>
            <Navbar
                accountMenu={
                    <Suspense fallback={<AccountMenu signedIn={false} />}>
                        <SessionAccountMenu />
                    </Suspense>
                }
                menuExtras={{
                    [NavMenuId.Portfolio]: (
                        <Suspense fallback={null}>
                            <RootResumeGroup />
                        </Suspense>
                    ),
                    [NavMenuId.Tools]: (
                        <Suspense fallback={null}>
                            <RootAccountingProduct />
                        </Suspense>
                    ),
                }}
            />
            <div className="flex flex-1 flex-col" id={MAIN_CONTENT_ID}>
                {children}
            </div>
            <Footer />
        </>
    );
}

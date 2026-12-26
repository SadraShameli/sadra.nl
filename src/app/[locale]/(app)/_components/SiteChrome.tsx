import { type ReactNode } from 'react';

import Footer from './Footer';
import { MAIN_CONTENT_ID } from './mainContent';
import { SiteHeader } from './SiteHeader';

export function SiteChrome({ children }: { readonly children: ReactNode }) {
    return (
        <>
            <SiteHeader />
            <div className="flex flex-1 flex-col" id={MAIN_CONTENT_ID}>
                {children}
            </div>
            <Footer />
        </>
    );
}

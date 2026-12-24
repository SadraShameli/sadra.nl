import { type Metadata } from 'next';
import Link from 'next/link';

import { MAIN_CONTENT_ID } from '~/app/(app)/_components/mainContent';
import { ColorModeToggle } from '~/components/ColorModeToggle';
import { routes } from '~/lib/site/routes';
import { SITE_NAME } from '~/lib/site/siteName';

import { AuthStage } from './_components/AuthStage';

export const metadata: Metadata = {
    robots: { follow: true, index: false },
};

export default function AuthLayout({ children }: LayoutProps<'/'>) {
    return (
        <AuthStage>
            <a className="skip-link" href={`#${MAIN_CONTENT_ID}`}>
                Skip to content
            </a>
            <header className="app-auth__header">
                <Link className="app-auth__brand" href={routes.home}>
                    {SITE_NAME}
                </Link>
                <ColorModeToggle />
            </header>
            <div
                className="flex flex-1 flex-col outline-none"
                id={MAIN_CONTENT_ID}
                tabIndex={-1}
            >
                {children}
            </div>
        </AuthStage>
    );
}

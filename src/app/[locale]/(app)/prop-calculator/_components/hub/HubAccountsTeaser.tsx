'use client';

import { lazy, Suspense } from 'react';

import { StatusRow, StatusTone } from '~/components/StatusRow';
import { Button } from '~/components/ui/button';
import { useSession } from '~/lib/auth/client';
import { Link } from '~/lib/i18n/navigation';
import { loginRedirectFor } from '~/lib/site/privateRoutes';
import { routes } from '~/lib/site/routes';

import { TeaserFrame, TeaserSkeleton } from './TeaserFrame';

const SignedInTeaser = lazy(() => import('./SignedInTeaser'));

export function HubAccountsTeaser() {
    const session = useSession();
    if (session.isPending) return <TeaserSkeleton />;
    if (session.error !== null) {
        return (
            <TeaserFrame>
                <StatusRow
                    title="Could not check whether you are signed in, so your account totals are not shown."
                    tone={StatusTone.Warn}
                />
                <Button
                    className="self-start"
                    onClick={() => void session.refetch()}
                    size="sm"
                    variant="outline"
                >
                    Try again
                </Button>
            </TeaserFrame>
        );
    }
    return session.data?.user.id === undefined ? (
        <SignInCallToAction />
    ) : (
        <Suspense fallback={<TeaserSkeleton />}>
            <SignedInTeaser userId={session.data.user.id} />
        </Suspense>
    );
}

function SignInCallToAction() {
    return (
        <TeaserFrame>
            <p className="text-sm text-muted-foreground">
                Sign in to track your prop accounts: spend, payouts received and
                net, balances, alerts and sizing advice per account.
            </p>
            <Button asChild className="self-start" size="sm">
                <Link
                    href={loginRedirectFor(
                        routes.propCalculator.accounts.index,
                    )}
                >
                    Sign in
                </Link>
            </Button>
        </TeaserFrame>
    );
}

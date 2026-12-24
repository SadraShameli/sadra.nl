'use client';

import { useTranslations } from 'next-intl';
import { lazy, Suspense } from 'react';

import { StatusRow, StatusTone } from '~/components/StatusRow';
import { Button } from '~/components/ui/button';
import { useSession } from '~/lib/auth/client';
import { Link } from '~/lib/i18n/navigation';
import { loginRedirectFor } from '~/lib/site/privateRoutes';
import { routes } from '~/lib/site/routes';

import { PendingTeaser } from './AccountTotals';
import { TeaserFrame } from './TeaserFrame';

const SignedInTeaser = lazy(() => import('./SignedInTeaser'));

export function HubAccountsTeaser() {
    const common = useTranslations('common.actions');
    const t = useTranslations('propToolPages.hub.accounts');
    const session = useSession();
    if (session.isPending) return <PendingTeaser />;
    if (session.error !== null) {
        return (
            <TeaserFrame>
                <StatusRow title={t('sessionFailure')} tone={StatusTone.Warn} />
                <Button
                    className="self-start"
                    onClick={() => void session.refetch()}
                    size="sm"
                    variant="outline"
                >
                    {common('tryAgain')}
                </Button>
            </TeaserFrame>
        );
    }
    return session.data?.user.id === undefined ? (
        <SignInCallToAction />
    ) : (
        <Suspense fallback={<PendingTeaser />}>
            <SignedInTeaser userId={session.data.user.id} />
        </Suspense>
    );
}

function SignInCallToAction() {
    const t = useTranslations('propToolPages.hub.accounts');
    return (
        <TeaserFrame>
            <p className="text-sm text-muted-foreground">{t('signInLead')}</p>
            <Button asChild className="self-start" size="sm">
                <Link
                    href={loginRedirectFor(
                        routes.propCalculator.accounts.index,
                    )}
                >
                    {t('signIn')}
                </Link>
            </Button>
        </TeaserFrame>
    );
}

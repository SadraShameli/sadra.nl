'use client';

import { Banknote, ListChecks, ShieldAlert } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { lazy, Suspense } from 'react';

import { type SetupChecklistCardModel } from '~/app/[locale]/(dashboard)/profile/prop-calculator/accounts/_components/overview/overviewModel';
import { StatusRow, StatusTone } from '~/components/StatusRow';
import { Button } from '~/components/ui/button';
import { useSession } from '~/lib/auth/client';
import { Link } from '~/lib/i18n/navigation';
import { loginRedirectFor } from '~/lib/site/privateRoutes';
import { routes } from '~/lib/site/routes';

import { PendingTeaser } from './AccountTotals';
import { TeaserFrame } from './TeaserFrame';

const VISITOR_REASONS = [
    { icon: Banknote, id: 'money' },
    { icon: ShieldAlert, id: 'alerts' },
    { icon: ListChecks, id: 'next' },
] as const;

const SignedInTeaser = lazy(() => import('./SignedInTeaser'));

export function HubAccountsTeaser({
    onSetupChange,
}: {
    readonly onSetupChange: (setup: null | SetupChecklistCardModel) => void;
}) {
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
            <SignedInTeaser
                onSetupChange={onSetupChange}
                userId={session.data.user.id}
            />
        </Suspense>
    );
}

function SignInButton({ className }: { readonly className: string }) {
    const t = useTranslations('propToolPages.hub.accounts');
    return (
        <Button asChild className={className} size="sm">
            <Link href={loginRedirectFor(routes.propCalculator.accounts.index)}>
                {t('signIn')}
            </Link>
        </Button>
    );
}

function SignInCallToAction() {
    const t = useTranslations('propToolPages.hub.accounts');
    return (
        <TeaserFrame
            action={<SignInButton className="max-md:hidden" />}
            contentClassName="min-h-68 justify-between md:justify-start"
        >
            <div className="flex flex-col gap-4">
                <p className="m-0 text-sm text-ink-muted">{t('signInLead')}</p>
                <ul className="m-0 grid list-none gap-x-6 gap-y-4 p-0 text-sm text-ink md:grid-cols-3">
                    {VISITOR_REASONS.map(({ icon: Icon, id }) => (
                        <li className="flex items-start gap-2.5" key={id}>
                            <Icon
                                aria-hidden
                                className="mt-0.5 size-4 shrink-0"
                            />
                            {t(`visitor.${id}`)}
                        </li>
                    ))}
                </ul>
            </div>
            <SignInButton className="md:hidden" />
        </TeaserFrame>
    );
}

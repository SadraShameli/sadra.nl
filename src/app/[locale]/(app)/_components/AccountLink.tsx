'use client';

import { LogIn, UserRound } from 'lucide-react';
import { useTranslations } from 'next-intl';

import { Button } from '~/components/ui/button';
import { Link } from '~/lib/i18n/navigation';
import { routes } from '~/lib/site/routes';

import { useIntentPrefetch } from './useIntentPrefetch';

export function AccountLink({ signedIn }: { signedIn: boolean }) {
    const t = useTranslations('navigation');
    const prefetch = useIntentPrefetch();
    const label = t(signedIn ? 'account.profile' : 'account.logIn');
    const Icon = signedIn ? UserRound : LogIn;
    return (
        <Button
            asChild
            className="app-shell__account-link"
            size="icon-tap"
            variant="capsule"
        >
            <Link
                aria-label={label}
                href={signedIn ? routes.profile.index : routes.auth.login}
                title={label}
                {...prefetch}
            >
                <Icon aria-hidden strokeWidth={1.6} />
            </Link>
        </Button>
    );
}

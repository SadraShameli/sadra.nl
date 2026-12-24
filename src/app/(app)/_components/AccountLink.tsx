'use client';

import { LogIn, UserRound } from 'lucide-react';

import { BlockableLink } from '~/components/NavigationBlocker';
import { Button } from '~/components/ui/button';
import { routes } from '~/lib/site/routes';

import { useIntentPrefetch } from './useIntentPrefetch';

export function AccountLink({ signedIn }: { signedIn: boolean }) {
    const prefetch = useIntentPrefetch();
    const label = signedIn ? 'Profile' : 'Log in';
    const Icon = signedIn ? UserRound : LogIn;
    return (
        <Button
            asChild
            className="app-shell__account-link"
            size="icon-tap"
            variant="capsule"
        >
            <BlockableLink
                aria-label={label}
                href={signedIn ? routes.profile.index : routes.auth.login}
                title={label}
                {...prefetch}
            >
                <Icon aria-hidden strokeWidth={1.6} />
            </BlockableLink>
        </Button>
    );
}

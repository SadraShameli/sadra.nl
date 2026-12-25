'use client';

import { useTranslations } from 'next-intl';

import { BlockableLink } from '~/components/NavigationBlocker';
import { Button } from '~/components/ui/button';
import { routes } from '~/lib/site/routes';

export function VisitorButtons({
    onChoose,
}: {
    readonly onChoose?: () => void;
}) {
    const t = useTranslations('navigation.account');
    return (
        <div className="grid w-full grid-cols-2 gap-2">
            <Button asChild variant="outline">
                <BlockableLink href={routes.auth.signup} onClick={onChoose}>
                    {t('signUp')}
                </BlockableLink>
            </Button>
            <Button asChild>
                <BlockableLink href={routes.auth.login} onClick={onChoose}>
                    {t('logIn')}
                </BlockableLink>
            </Button>
        </div>
    );
}

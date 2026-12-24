import { PlugZap } from 'lucide-react';
import { useTranslations } from 'next-intl';

import { Button } from '~/components/ui/button';
import {
    EmptyState,
    EmptyStatePanel,
    type EmptyStateSize,
} from '~/components/ui/empty-state';
import { type CredentialRole } from '~/lib/accounting/credentials/index';
import { Link } from '~/lib/i18n/navigation';
import { routes } from '~/lib/site/routes';

export function NoConnectionPanel({ role }: { readonly role: CredentialRole }) {
    return <EmptyStatePanel {...useNoConnectionProperties(role)} />;
}

export function NoConnectionState({
    role,
    size,
}: {
    readonly role: CredentialRole;
    readonly size?: EmptyStateSize;
}) {
    return <EmptyState {...useNoConnectionProperties(role)} size={size} />;
}

function useNoConnectionProperties(role: CredentialRole) {
    const t = useTranslations('accounting.connections.missing');
    return {
        action: (
            <Button asChild variant="outline">
                <Link href={routes.accounting.connections}>{t('open')}</Link>
            </Button>
        ),
        description: t(`description.${role}`),
        icon: PlugZap,
        title: t(`title.${role}`),
    };
}

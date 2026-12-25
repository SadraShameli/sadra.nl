import { KeyRound, PlugZap } from 'lucide-react';
import { useTranslations } from 'next-intl';

import { Button } from '~/components/ui/button';
import { EmptyStatePanel } from '~/components/ui/empty-state';
import { type CredentialRole } from '~/lib/accounting/credentials/index';
import { Link } from '~/lib/i18n/navigation';
import { routes } from '~/lib/site/routes';

export function NoConnectionPanel({ role }: { readonly role: CredentialRole }) {
    const t = useTranslations('accounting.connections.missing');
    return (
        <EmptyStatePanel
            action={
                <Button asChild>
                    <Link href={routes.accounting.connections}>
                        <KeyRound />
                        {t('open')}
                    </Link>
                </Button>
            }
            description={t(`description.${role}`)}
            icon={PlugZap}
            title={t(`title.${role}`)}
        />
    );
}

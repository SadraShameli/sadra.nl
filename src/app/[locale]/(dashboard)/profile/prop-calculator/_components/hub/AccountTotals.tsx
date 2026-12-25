import { ArrowRight } from 'lucide-react';
import { useTranslations } from 'next-intl';

import { ValueOrMissing } from '~/app/[locale]/(dashboard)/profile/prop-calculator/_components/ValueOrMissing';
import { StatStrip } from '~/components/StatStrip';
import { Button } from '~/components/ui/button';
import { Link } from '~/lib/i18n/navigation';
import { routes } from '~/lib/site/routes';

import { TeaserFrame } from './TeaserFrame';

export interface AccountTotalTexts {
    readonly activeAccounts: string;
    readonly alertCount: null | string;
    readonly net: string;
    readonly payouts: string;
    readonly spend: string;
}

export function AccountTotals({
    totals,
}: {
    readonly totals: AccountTotalTexts | null;
}) {
    const t = useTranslations('propToolPages.hub.accounts');
    const toolsT = useTranslations('propTools');
    return (
        <StatStrip
            isLoading={totals === null}
            items={[
                { id: 'spend', label: t('spend'), value: totals?.spend },
                {
                    id: 'payouts-received',
                    label: t('payoutsReceived'),
                    value: totals?.payouts,
                },
                { id: 'net', label: t('net'), value: totals?.net },
                {
                    id: 'active-accounts',
                    label: t('activeAccounts'),
                    value: totals?.activeAccounts,
                },
                {
                    id: 'alerts',
                    label: t('alerts'),
                    value: (
                        <ValueOrMissing
                            reason={toolsT('missingReason.workspaceAlerts')}
                            value={totals?.alertCount ?? null}
                        />
                    ),
                },
            ]}
        />
    );
}

export function OpenAccountsButton() {
    const t = useTranslations('propToolPages.hub.accounts');
    return (
        <Button asChild size="sm" variant="outline">
            <Link href={routes.propCalculator.accounts.index}>
                {t('open')}
                <ArrowRight aria-hidden />
            </Link>
        </Button>
    );
}

export function PendingTeaser() {
    return (
        <TeaserFrame action={<OpenAccountsButton />}>
            <AccountTotals totals={null} />
        </TeaserFrame>
    );
}

import { sentenceOf } from '~/app/[locale]/(dashboard)/profile/prop-calculator/accounts/_components/sentenceText';
import { useText } from '~/lib/i18n/useText';

interface LeftOutAccount {
    readonly account: string;
    readonly key: string;
    readonly reason: string;
}

export function LeftOutAccounts({
    accounts,
}: {
    readonly accounts: readonly LeftOutAccount[];
}) {
    const { t } = useText('propOverview');
    if (accounts.length === 0) return null;
    return (
        <ul
            aria-label={t('shared.leftOut')}
            className="flex flex-col gap-1 text-xs text-muted-foreground"
        >
            {accounts.map(({ account, key, reason }) => (
                <li key={key}>
                    <span className="font-medium text-ink">{account}</span>:{' '}
                    {sentenceOf(reason)}
                </li>
            ))}
        </ul>
    );
}

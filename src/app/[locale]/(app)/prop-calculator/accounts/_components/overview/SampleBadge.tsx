import { Badge } from '~/components/ui/badge';
import { useText } from '~/lib/i18n/useText';
import { type SampleLevel } from '~/lib/prop-accounts/core';

export function SampleBadge({ level }: { readonly level: null | SampleLevel }) {
    const { t } = useText('propAccounts');
    if (level === null) return null;
    return (
        <Badge asChild>
            <span>{t(`sampleLevel.${level}`)}</span>
        </Badge>
    );
}

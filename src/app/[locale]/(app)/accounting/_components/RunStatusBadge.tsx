import { useTranslations } from 'next-intl';

import { Badge } from '~/components/ui/badge';
import { type RunStatus } from '~/lib/accounting/runs/types';

export function RunStatusBadge({
    isInterrupted,
    status,
}: {
    isInterrupted: boolean;
    status: RunStatus;
}) {
    const t = useTranslations('accounting.labels');
    return (
        <Badge>
            {t(isInterrupted ? 'runInterrupted' : `runStatus.${status}`)}
        </Badge>
    );
}

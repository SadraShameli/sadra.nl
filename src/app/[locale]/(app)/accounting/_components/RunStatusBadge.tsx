import { useTranslations } from 'next-intl';

import { Badge } from '~/components/ui/badge';
import { type RunStatus } from '~/lib/accounting/runs/types';

export function RunStatusBadge({ status }: { status: RunStatus }) {
    const t = useTranslations('accounting.labels.runStatus');
    return <Badge>{t(status)}</Badge>;
}

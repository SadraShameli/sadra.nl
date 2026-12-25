import { useTranslations } from 'next-intl';

import { StatusBadge, StatusBadgeTone } from '~/components/dashboard';
import {
    INTERRUPTED_STATUS,
    type RunListStatus,
    type RunStatus,
} from '~/lib/accounting/runs/types';

const STATUS_TONE: Readonly<Record<RunListStatus, StatusBadgeTone>> = {
    failed: StatusBadgeTone.Failed,
    interrupted: StatusBadgeTone.Attention,
    partial: StatusBadgeTone.Attention,
    planned: StatusBadgeTone.Quiet,
    posted: StatusBadgeTone.Neutral,
    posting: StatusBadgeTone.Quiet,
};

export function RunStatusBadge({
    isInterrupted,
    status,
}: {
    isInterrupted: boolean;
    status: RunStatus;
}) {
    const t = useTranslations('accounting.labels.runStatus');
    const shown = isInterrupted ? INTERRUPTED_STATUS : status;
    return <StatusBadge tone={STATUS_TONE[shown]}>{t(shown)}</StatusBadge>;
}

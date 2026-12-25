import { useTranslations } from 'next-intl';

import { StatusBadge, StatusBadgeTone } from '~/components/dashboard';
import {
    INTERRUPTED_STATUS,
    type RunListStatus,
    type RunStatus,
} from '~/lib/accounting/runs/types';

const UNCONFIRMED_STATUS = 'unconfirmed';

interface ShownRun {
    readonly isInterrupted: boolean;
    readonly isUnconfirmed: boolean;
    readonly status: RunStatus;
}

type ShownRunStatus = RunListStatus | typeof UNCONFIRMED_STATUS;

const STATUS_TONE: Readonly<Record<ShownRunStatus, StatusBadgeTone>> = {
    failed: StatusBadgeTone.Failed,
    interrupted: StatusBadgeTone.Attention,
    partial: StatusBadgeTone.Attention,
    planned: StatusBadgeTone.Quiet,
    posted: StatusBadgeTone.Neutral,
    posting: StatusBadgeTone.Quiet,
    unconfirmed: StatusBadgeTone.Attention,
};

export function RunStatusBadge(run: ShownRun) {
    const t = useTranslations('accounting.labels.runStatus');
    const shown = shownStatusOf(run);
    return <StatusBadge tone={STATUS_TONE[shown]}>{t(shown)}</StatusBadge>;
}

export function shownStatusOf({
    isInterrupted,
    isUnconfirmed,
    status,
}: ShownRun): ShownRunStatus {
    if (isInterrupted) return INTERRUPTED_STATUS;
    const isPostedInPart = status === 'partial' || status === 'posted';
    return isUnconfirmed && !isPostedInPart ? UNCONFIRMED_STATUS : status;
}

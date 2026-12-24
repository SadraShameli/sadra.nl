'use client';

import { StatusRow, StatusTone } from '~/components/StatusRow';
import { useText } from '~/lib/i18n/useText';
import { type TradingPlanRow } from '~/lib/trading/types';

export function DefaultedPlanNotice({
    plan,
}: {
    readonly plan: TradingPlanRow;
}) {
    const { format, t } = useText('common.defaultedPlan');
    if (plan.defaultedSections === undefined) return null;
    const sections = plan.defaultedSections.map((key) => t(`sections.${key}`));
    return (
        <StatusRow
            detail={t('detail', { sections: format.conjunctionList(sections) })}
            title={t('title', { name: plan.name })}
            tone={StatusTone.Warn}
        />
    );
}

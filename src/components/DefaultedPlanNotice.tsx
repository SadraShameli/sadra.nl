import { StatusRow, StatusTone } from '~/components/StatusRow';
import { formatConjunctionList } from '~/lib/format';
import {
    type TradingPlanConfig,
    type TradingPlanRow,
} from '~/lib/trading/types';

const SECTION_LABEL: Readonly<Record<keyof TradingPlanConfig, string>> = {
    knockouts: 'knockout rules',
    risk: 'risk settings',
    setup: 'setup rules',
    weights: 'scoring weights',
    windows: 'time windows',
};

export function DefaultedPlanNotice({
    plan,
}: {
    readonly plan: TradingPlanRow;
}) {
    if (plan.defaultedSections === undefined) return null;
    const sections = plan.defaultedSections.map((key) => SECTION_LABEL[key]);
    return (
        <StatusRow
            detail={`The default ${formatConjunctionList(sections)} are used instead. Check the plan and save it to repair it.`}
            title={`Part of the plan "${plan.name}" could not be read`}
            tone={StatusTone.Warn}
        />
    );
}

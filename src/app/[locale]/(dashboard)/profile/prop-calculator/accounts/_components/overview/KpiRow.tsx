import {
    isMissingFigure,
    isPendingFigure,
} from '~/app/[locale]/(dashboard)/profile/prop-calculator/accounts/_components/figureValues';
import { sentenceOf } from '~/app/[locale]/(dashboard)/profile/prop-calculator/accounts/_components/sentenceText';
import { MissingValue } from '~/components/MissingValue';
import { useIsPagePending } from '~/components/PendingPage';
import { StatStrip } from '~/components/StatStrip';

import { KpiState, type OverviewKpi, OverviewKpiKind } from './overviewModel';

const KPIS_WITHOUT_A_USUAL_VALUE: ReadonlySet<OverviewKpiKind> = new Set([
    OverviewKpiKind.FollowedRecommendations,
    OverviewKpiKind.WorstDay,
]);

export function KpiRow({ kpis }: { readonly kpis: readonly OverviewKpi[] }) {
    const isPending = useIsPagePending();
    return (
        <StatStrip
            items={kpis
                .filter(
                    (kpi) =>
                        kpi.state === KpiState.Failed ||
                        (isPending
                            ? !KPIS_WITHOUT_A_USUAL_VALUE.has(kpi.kind)
                            : !isMissingFigure(kpi.value)),
                )
                .map((kpi) => {
                    const isFailed = kpi.state === KpiState.Failed;
                    const isLoading = isPendingFigure(kpi.value);
                    return {
                        caption: isFailed
                            ? undefined
                            : (kpi.detail ?? undefined),
                        id: kpi.kind,
                        info: kpi.note ?? undefined,
                        isLoading,
                        label: kpi.label,
                        value: isFailed ? (
                            <MissingValue
                                reason={
                                    kpi.detail === null
                                        ? undefined
                                        : sentenceOf(kpi.detail)
                                }
                            />
                        ) : (
                            kpi.value
                        ),
                    };
                })}
        />
    );
}

import {
    isMissingFigure,
    isPendingFigure,
} from '~/app/[locale]/(dashboard)/profile/prop-calculator/accounts/_components/figureValues';
import { PendingText } from '~/app/[locale]/(dashboard)/profile/prop-calculator/accounts/_components/PendingText';
import { sentenceOf } from '~/app/[locale]/(dashboard)/profile/prop-calculator/accounts/_components/sentenceText';
import { MissingValue } from '~/components/MissingValue';
import { useIsPagePending } from '~/components/PendingPage';
import { StatStrip } from '~/components/StatStrip';

import { KpiState, type OverviewKpi, OverviewKpiKind } from './overviewModel';

const KPIS_WITHOUT_A_USUAL_VALUE: ReadonlySet<OverviewKpiKind> = new Set([
    OverviewKpiKind.WorstDay,
]);

const PENDING_DETAIL_CHARACTERS: Readonly<
    Partial<Record<OverviewKpiKind, number>>
> = {
    [OverviewKpiKind.AveragePayout]: 38,
    [OverviewKpiKind.ExpectedNet]: 180,
    [OverviewKpiKind.FollowedRecommendations]: 135,
    [OverviewKpiKind.Net]: 28,
    [OverviewKpiKind.PayoutMultiple]: 33,
    [OverviewKpiKind.RealizedNetPerSlot]: 60,
    [OverviewKpiKind.Roi]: 28,
    [OverviewKpiKind.TotalFunding]: 110,
};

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
                    const pendingCharacters =
                        PENDING_DETAIL_CHARACTERS[kpi.kind];
                    return {
                        caption: isFailed
                            ? undefined
                            : (kpi.detail ??
                              (pendingCharacters !== undefined &&
                              (isPending || isLoading)
                                  ? ''
                                  : undefined)),
                        id: kpi.kind,
                        info: kpi.note ?? undefined,
                        isLoading,
                        label: kpi.label,
                        pendingCaption:
                            pendingCharacters === undefined ? undefined : (
                                <PendingText characters={pendingCharacters} />
                            ),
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

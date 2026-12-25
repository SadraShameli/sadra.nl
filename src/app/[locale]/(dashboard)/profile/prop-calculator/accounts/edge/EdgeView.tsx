'use client';

import { useQuery } from '@tanstack/react-query';
import { ListChecks } from 'lucide-react';
import { type ReactNode, useState } from 'react';

import { defaultCalculatorState } from '~/app/[locale]/(dashboard)/profile/prop-calculator/_components/calculatorReducer';
import { pageEncodeOptions } from '~/app/[locale]/(dashboard)/profile/prop-calculator/_components/calculatorUrlSync';
import { encodeState } from '~/app/[locale]/(dashboard)/profile/prop-calculator/_components/urlState';
import { SampleBadge } from '~/app/[locale]/(dashboard)/profile/prop-calculator/accounts/_components/overview/SampleBadge';
import { PendingBadge } from '~/app/[locale]/(dashboard)/profile/prop-calculator/accounts/_components/PendingBadge';
import { PendingSentence } from '~/app/[locale]/(dashboard)/profile/prop-calculator/accounts/_components/PendingSentence';
import { QueryErrorNotice } from '~/app/[locale]/(dashboard)/profile/prop-calculator/accounts/_components/QueryErrorNotice';
import { FilterToolbar } from '~/components/FilterToolbar';
import { MissingValue } from '~/components/MissingValue';
import { StaleDataNotice } from '~/components/StaleDataNotice';
import { StatStrip } from '~/components/StatStrip';
import { StatusRow, StatusTone } from '~/components/StatusRow';
import { Thing, THING_ICON } from '~/components/thingIcons';
import { ToolPanel } from '~/components/ToolPanel';
import { Badge } from '~/components/ui/badge';
import { Button } from '~/components/ui/button';
import { ClearFiltersButton } from '~/components/ui/clear-filters-button';
import { EmptyStatePanel } from '~/components/ui/empty-state';
import { FieldError } from '~/components/ui/field';
import { FilterIsoDateRange } from '~/components/ui/filter-iso-date-range';
import InfoPopover from '~/components/ui/info-popover';
import { SkeletonText } from '~/components/ui/skeleton';
import { type LocaleFormat } from '~/lib/i18n/LocaleFormat';
import { Link } from '~/lib/i18n/navigation';
import { type TextContext } from '~/lib/i18n/Translator';
import { useText } from '~/lib/i18n/useText';
import {
    MAX_ACCOUNT_DATE_YEAR,
    MIN_ACCOUNT_DATE_YEAR,
    sampleAdequacy,
    SampleKind,
    SampleLevel,
} from '~/lib/prop-accounts';
import {
    checkEdgeRange,
    DRIFT_STANDARD_ERRORS,
    EdgeDrift,
    type EdgeMetric,
    type EdgeRange,
    MAX_EDGE_TRADES,
    type MeasuredRewardToRisk,
    MIN_EXPECTED_WINS_AND_LOSSES,
} from '~/lib/prop-accounts/edge';
import {
    DEFAULT_RULEBOOK,
    type SampleThresholds,
} from '~/lib/prop-calculator/advisor';
import { NINETY_FIVE_PERCENT_Z } from '~/lib/prop-calculator/stats';
import { CALCULATOR_SCALAR_BOUNDS } from '~/lib/schemas/url';
import { type PathWithQuery, routes } from '~/lib/site/routes';
import { cn } from '~/lib/utilities';
import { type RouterOutputs, useTRPC } from '~/trpc/react';

type EdgeReport = RouterOutputs['propAccounts']['edge']['summary'];

interface IntervalText {
    readonly lower: string;
    readonly upper: string;
}

const FEW_TRADES_DRIFTS: ReadonlySet<EdgeDrift> = new Set([
    EdgeDrift.NoTrades,
    EdgeDrift.TooFewTrades,
]);

const EARLIEST_DATE = `${String(MIN_ACCOUNT_DATE_YEAR)}-01-01`;
const LATEST_DATE = `${String(MAX_ACCOUNT_DATE_YEAR)}-12-31`;

export function EdgeView() {
    const { t } = useText('propAccountPages.edge');
    const api = useTRPC();
    const [from, setFrom] = useState('');
    const [to, setTo] = useState('');
    const range = edgeRange(from, to);
    const rangeCheck = checkEdgeRange(range);
    const hasRange = from !== '' || to !== '';
    const summaryQuery = useQuery(
        api.propAccounts.edge.summary.queryOptions(range, {
            enabled: rangeCheck.isValid,
        }),
    );
    const rulebookQuery = useQuery(
        api.propAccounts.rulebook.get.queryOptions(),
    );
    const sampleThresholds =
        rulebookQuery.data?.samples ?? DEFAULT_RULEBOOK.samples;

    const isJournalEmpty =
        !hasRange && summaryQuery.data?.summary.sampleSize === 0;

    return (
        <div className="app-prop-accounts__edge-view flex flex-col gap-6">
            {!isJournalEmpty && (
                <div className="flex flex-col gap-2">
                    <div className="flex flex-col gap-x-4 gap-y-3 md:flex-row-reverse md:items-center md:justify-between">
                        <FilterToolbar
                            className="md:flex-row-reverse"
                            label={t('filters.label')}
                        >
                            <FilterIsoDateRange
                                label={t('filters.days')}
                                max={LATEST_DATE}
                                min={EARLIEST_DATE}
                                onChange={(next) => {
                                    setFrom(next.from ?? '');
                                    setTo(next.to ?? '');
                                }}
                                placeholder={t('filters.daysPlaceholder')}
                                value={{
                                    from: from === '' ? null : from,
                                    to: to === '' ? null : to,
                                }}
                            />
                            <ClearFiltersButton
                                active={hasRange}
                                onReset={() => {
                                    setFrom('');
                                    setTo('');
                                }}
                            />
                        </FilterToolbar>
                        <SampleLine
                            isLevelPending={rulebookQuery.isPending}
                            sampleSize={
                                summaryQuery.data?.summary.sampleSize ?? null
                            }
                            thresholds={sampleThresholds}
                        />
                    </div>
                    {[...rangeCheck.issues].map(([field, issue]) => (
                        <FieldError key={field}>{issue}</FieldError>
                    ))}
                </div>
            )}
            {rangeCheck.isValid && summaryQuery.isPending && (
                <PendingEdgeResult />
            )}
            <StaleDataNotice queries={[summaryQuery]} subject="journal edge" />
            {summaryQuery.isError && summaryQuery.data === undefined && (
                <QueryErrorNotice
                    query={summaryQuery}
                    title={t('loadFailed')}
                />
            )}
            {summaryQuery.data !== undefined && (
                <EdgeResult
                    hasRange={hasRange}
                    isSampleTold={
                        !rulebookQuery.isPending &&
                        sampleAdequacy(
                            SampleKind.Trades,
                            summaryQuery.data.summary.sampleSize,
                            sampleThresholds,
                        ) === SampleLevel.Low
                    }
                    report={summaryQuery.data}
                />
            )}
        </div>
    );
}

function EdgeMetricPanel({
    description,
    format,
    formatError,
    interval = null,
    isSampleTold,
    metric,
    title,
}: {
    readonly description: ReactNode;
    readonly format: (value: number) => string;
    readonly formatError: (value: number) => string;
    readonly interval?: IntervalText | null;
    readonly isSampleTold: boolean;
    readonly metric: EdgeMetric;
    readonly title: string;
}) {
    const { t } = useText('propAccountPages.edge');
    return (
        <ToolPanel
            actions={
                <span
                    className={cn(
                        'flex items-center gap-2',
                        isSampleTold &&
                            FEW_TRADES_DRIFTS.has(metric.drift) &&
                            'invisible',
                    )}
                >
                    <Badge>{t(`drift.${metric.drift}`)}</Badge>
                    <InfoPopover title={t('driftInfo.title')}>
                        <p>
                            {t('driftInfo.flagged', {
                                standardErrors: String(DRIFT_STANDARD_ERRORS),
                            })}
                        </p>
                        <p>
                            {t('driftInfo.minimum', {
                                minimum: String(MIN_EXPECTED_WINS_AND_LOSSES),
                            })}
                        </p>
                        <p>{t('readOnly')}</p>
                    </InfoPopover>
                </span>
            }
            description={description}
            title={title}
        >
            <StatStrip
                items={[
                    {
                        caption:
                            metric.standardError === null
                                ? undefined
                                : t('metric.standardError', {
                                      error: formatError(metric.standardError),
                                      hasInterval: String(interval !== null),
                                      lower: interval?.lower ?? '',
                                      upper: interval?.upper ?? '',
                                  }),
                        id: 'observed',
                        label: t('metric.observed'),
                        value:
                            metric.observed === null ? (
                                <MissingValue reason={t('metric.noObserved')} />
                            ) : (
                                format(metric.observed)
                            ),
                    },
                    {
                        id: 'assumed',
                        label: t('metric.assumed'),
                        value: format(metric.assumed),
                    },
                ]}
            />
        </ToolPanel>
    );
}

function edgeRange(from: string, to: string): EdgeRange {
    return {
        ...(from !== '' && { from }),
        ...(to !== '' && { to }),
    };
}

function EdgeResult({
    hasRange,
    isSampleTold,
    report,
}: {
    readonly hasRange: boolean;
    readonly isSampleTold: boolean;
    readonly report: EdgeReport;
}) {
    const text = useText('propAccountPages.edge');
    const { format, t } = text;
    const { summary, truncated } = report;
    const measuredRewardToRisk = measuredRewardToRiskWithinCalculatorBounds(
        summary.measuredRewardToRisk,
    );
    const edgeRewardToRisk =
        measuredRewardToRisk?.value ?? summary.rewardToRisk;
    const truncationNotice = truncated && (
        <StatusRow
            detail={t('truncatedDetail', { limit: String(MAX_EDGE_TRADES) })}
            title={t('truncatedTitle')}
            tone={StatusTone.Warn}
        />
    );
    if (summary.sampleSize === 0) {
        return (
            <div className="flex flex-col gap-6">
                {truncationNotice}
                {hasRange ? (
                    <EmptyStatePanel
                        description={t('emptyRange.description')}
                        icon={THING_ICON[Thing.Trade]}
                        title={t('emptyRange.title')}
                    />
                ) : (
                    <EmptyStatePanel
                        action={
                            <Button asChild>
                                <Link href={routes.tradeChecklist.index}>
                                    <ListChecks />
                                    {t('runChecklist')}
                                </Link>
                            </Button>
                        }
                        description={t('emptyDescription')}
                        icon={THING_ICON[Thing.Trade]}
                        title={t('emptyTitle')}
                    />
                )}
            </div>
        );
    }
    return (
        <div className="flex flex-col gap-6">
            {truncationNotice}
            <div className="grid gap-6 md:grid-cols-2">
                <EdgeMetricPanel
                    description={t('winRate.description')}
                    format={(value) => format.percent(value)}
                    formatError={(value) => format.percent(value)}
                    interval={
                        summary.winRateInterval === null
                            ? null
                            : {
                                  lower: format.percent(
                                      summary.winRateInterval.lower,
                                  ),
                                  upper: format.percent(
                                      summary.winRateInterval.upper,
                                  ),
                              }
                    }
                    isSampleTold={isSampleTold}
                    metric={summary.winRate}
                    title={t('winRate.title')}
                />
                <EdgeMetricPanel
                    description={t('expectancy.description')}
                    format={(value) => evenR(format, value)}
                    formatError={(value) => `${format.fixed(value, 2)}R`}
                    interval={expectancyIntervalOf(format, summary.expectancyR)}
                    isSampleTold={isSampleTold}
                    metric={summary.expectancyR}
                    title={t('expectancy.title')}
                />
            </div>
            {summary.winRate.observed === null ? null : (
                <div className="flex flex-col gap-1">
                    <Button asChild className="self-start" variant="outline">
                        <Link
                            href={measuredEdgeCalculatorHref(
                                summary.winRate.observed,
                                edgeRewardToRisk,
                            )}
                        >
                            {t('tryMeasured')}
                        </Link>
                    </Button>
                    <p className="text-xs text-muted-foreground">
                        {measuredEdgeCaption(
                            text,
                            summary.rewardToRisk,
                            measuredRewardToRisk,
                        )}
                    </p>
                </div>
            )}
        </div>
    );
}

function evenR(format: LocaleFormat, value: number): string {
    const amount = format.fixed(value, 2);
    return `${value > 0 && amount !== format.fixed(0, 2) ? '+' : ''}${amount}R`;
}

function expectancyIntervalOf(
    format: LocaleFormat,
    { observed, standardError }: EdgeMetric,
): IntervalText | null {
    if (observed === null || standardError === null) return null;
    const margin = NINETY_FIVE_PERCENT_Z * standardError;
    return {
        lower: evenR(format, observed - margin),
        upper: evenR(format, observed + margin),
    };
}

function measuredEdgeCalculatorHref(
    winrate: number,
    rewardToRisk: number,
): PathWithQuery<typeof routes.propCalculator.index> {
    const hub = routes.propCalculator.index;
    const query = encodeState(
        { ...defaultCalculatorState(), rrRatio: rewardToRisk, winrate },
        pageEncodeOptions(hub),
    ).toString();
    return `${hub}?${query}` as const;
}

function measuredEdgeCaption(
    { format, t }: TextContext<'propAccountPages.edge'>,
    rewardToRisk: number,
    measuredRewardToRisk: MeasuredRewardToRisk | null,
): string {
    return measuredRewardToRisk === null
        ? t('carriesWinRate', { rr: format.exact(rewardToRisk) })
        : t('carriesMeasured', {
              rr: format.number(measuredRewardToRisk.value, 2),
              sampleSize: String(measuredRewardToRisk.sampleSize),
          });
}

function measuredRewardToRiskWithinCalculatorBounds(
    measuredRewardToRisk: MeasuredRewardToRisk | null,
): MeasuredRewardToRisk | null {
    if (measuredRewardToRisk === null) return null;
    const { max, min } = CALCULATOR_SCALAR_BOUNDS.rr;
    return measuredRewardToRisk.value >= min &&
        measuredRewardToRisk.value <= max
        ? measuredRewardToRisk
        : null;
}

function PendingEdgeMetricPanel({
    description,
    title,
}: {
    readonly description: ReactNode;
    readonly title: string;
}) {
    const { t } = useText('propAccountPages.edge');
    return (
        <ToolPanel
            actions={<PendingBadge className="w-32" />}
            description={description}
            title={title}
        >
            <StatStrip
                isLoading
                items={[
                    {
                        caption: '',
                        id: 'observed',
                        label: t('metric.observed'),
                        value: null,
                    },
                    {
                        id: 'assumed',
                        label: t('metric.assumed'),
                        value: null,
                    },
                ]}
            />
        </ToolPanel>
    );
}

function PendingEdgeResult() {
    const { t } = useText('propAccountPages.edge');
    return (
        <div aria-busy="true" className="flex flex-col gap-6">
            <div className="grid gap-6 md:grid-cols-2">
                <PendingEdgeMetricPanel
                    description={t('winRate.description')}
                    title={t('winRate.title')}
                />
                <PendingEdgeMetricPanel
                    description={t('expectancy.description')}
                    title={t('expectancy.title')}
                />
            </div>
            <div className="flex flex-col gap-1">
                <Button
                    className="self-start"
                    disabled
                    type="button"
                    variant="outline"
                >
                    {t('tryMeasured')}
                </Button>
                <p className="text-xs text-muted-foreground">
                    <PendingSentence
                        className="w-6"
                        write={(rr) => t('carriesWinRate', { rr })}
                    />
                </p>
            </div>
        </div>
    );
}

function SampleLine({
    isLevelPending,
    sampleSize,
    thresholds,
}: {
    readonly isLevelPending: boolean;
    readonly sampleSize: null | number;
    readonly thresholds: SampleThresholds;
}) {
    const { t } = useText('propAccountPages.edge');
    return (
        <div className="flex flex-wrap items-center gap-2 text-sm text-ink-muted">
            <p className="m-0">
                {t.rich('basis', {
                    count: sampleSize ?? 2,
                    sampleSize: String(sampleSize ?? ''),
                    strong: (chunks) =>
                        sampleSize === null ? (
                            <SkeletonText className="w-6" />
                        ) : (
                            <span className="font-semibold text-ink tabular-nums">
                                {chunks}
                            </span>
                        ),
                })}
            </p>
            {sampleSize === null || isLevelPending ? (
                <PendingBadge className="w-24" />
            ) : (
                <SampleBadge
                    level={sampleAdequacy(
                        SampleKind.Trades,
                        sampleSize,
                        thresholds,
                    )}
                />
            )}
        </div>
    );
}

'use client';

import { useQuery } from '@tanstack/react-query';
import { NotebookPen } from 'lucide-react';
import { type ReactNode, useState } from 'react';

import { defaultCalculatorState } from '~/app/[locale]/(dashboard)/profile/prop-calculator/_components/calculatorReducer';
import { pageEncodeOptions } from '~/app/[locale]/(dashboard)/profile/prop-calculator/_components/calculatorUrlSync';
import { encodeState } from '~/app/[locale]/(dashboard)/profile/prop-calculator/_components/urlState';
import { SampleBadge } from '~/app/[locale]/(dashboard)/profile/prop-calculator/accounts/_components/overview/SampleBadge';
import { PendingBadge } from '~/app/[locale]/(dashboard)/profile/prop-calculator/accounts/_components/PendingBadge';
import { PendingSentence } from '~/app/[locale]/(dashboard)/profile/prop-calculator/accounts/_components/PendingSentence';
import { QueryErrorNotice } from '~/app/[locale]/(dashboard)/profile/prop-calculator/accounts/_components/QueryErrorNotice';
import { FilterToolbar } from '~/components/FilterToolbar';
import { InfoNote } from '~/components/InfoNote';
import { MissingValue } from '~/components/MissingValue';
import { StaleDataNotice } from '~/components/StaleDataNotice';
import { StatStrip } from '~/components/StatStrip';
import { StatusRow, StatusTone } from '~/components/StatusRow';
import { ToolPanel } from '~/components/ToolPanel';
import { ToolSectionHeading } from '~/components/ToolSectionHeading';
import { Badge } from '~/components/ui/badge';
import { Button } from '~/components/ui/button';
import { ClearFiltersButton } from '~/components/ui/clear-filters-button';
import { EmptyStatePanel } from '~/components/ui/empty-state';
import { FieldError } from '~/components/ui/field';
import { FilterIsoDateRange } from '~/components/ui/filter-iso-date-range';
import { SkeletonText } from '~/components/ui/skeleton';
import { Link } from '~/lib/i18n/navigation';
import { type TextContext } from '~/lib/i18n/Translator';
import { useText } from '~/lib/i18n/useText';
import {
    MAX_ACCOUNT_DATE_YEAR,
    MIN_ACCOUNT_DATE_YEAR,
    sampleAdequacy,
    SampleKind,
} from '~/lib/prop-accounts';
import {
    checkEdgeRange,
    DRIFT_STANDARD_ERRORS,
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
import { type WilsonInterval } from '~/lib/prop-calculator/stats';
import { CALCULATOR_SCALAR_BOUNDS } from '~/lib/schemas/url';
import { type PathWithQuery, routes } from '~/lib/site/routes';
import { type RouterOutputs, useTRPC } from '~/trpc/react';

type EdgeReport = RouterOutputs['propAccounts']['edge']['summary'];

const EARLIEST_DATE = `${String(MIN_ACCOUNT_DATE_YEAR)}-01-01`;
const LATEST_DATE = `${String(MAX_ACCOUNT_DATE_YEAR)}-12-31`;

export function EdgeView() {
    const { t } = useText('propAccountPages.edge');
    const api = useTRPC();
    const [from, setFrom] = useState('');
    const [to, setTo] = useState('');
    const range = edgeRange(from, to);
    const rangeCheck = checkEdgeRange(range);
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

    return (
        <section
            aria-labelledby="prop-accounts-edge-heading"
            className="app-prop-accounts__edge-view flex flex-col gap-6"
        >
            <ToolSectionHeading
                className="sr-only"
                id="prop-accounts-edge-heading"
            >
                {t('title')}
            </ToolSectionHeading>
            <div className="flex flex-col gap-2">
                <FilterToolbar label={t('filters.label')}>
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
                        active={from !== '' || to !== ''}
                        onReset={() => {
                            setFrom('');
                            setTo('');
                        }}
                    />
                </FilterToolbar>
                <InfoNote
                    info={
                        <>
                            <p>
                                {t('driftInfo.flagged', {
                                    standardErrors: String(
                                        DRIFT_STANDARD_ERRORS,
                                    ),
                                })}
                            </p>
                            <p>
                                {t('driftInfo.minimum', {
                                    minimum: String(
                                        MIN_EXPECTED_WINS_AND_LOSSES,
                                    ),
                                })}
                            </p>
                        </>
                    }
                    infoTitle={t('driftInfo.title')}
                >
                    {t('readOnly')}
                </InfoNote>
                {[...rangeCheck.issues].map(([field, issue]) => (
                    <FieldError
                        className="text-xs first-letter:uppercase"
                        key={field}
                    >
                        {issue}
                    </FieldError>
                ))}
            </div>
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
                    report={summaryQuery.data}
                    sampleThresholds={sampleThresholds}
                />
            )}
        </section>
    );
}

function EdgeMetricPanel({
    description,
    format,
    formatError,
    intervalText = null,
    metric,
    title,
}: {
    readonly description: ReactNode;
    readonly format: (value: number) => string;
    readonly formatError: (value: number) => string;
    readonly intervalText?: null | string;
    readonly metric: EdgeMetric;
    readonly title: string;
}) {
    const { t } = useText('propAccountPages.edge');
    const captionLines = [
        {
            id: 'standard-error',
            text:
                metric.standardError === null
                    ? null
                    : t('metric.standardError', {
                          error: formatError(metric.standardError),
                      }),
        },
        { id: 'interval', text: intervalText },
    ].filter(({ text }) => text !== null);
    return (
        <ToolPanel
            actions={<Badge>{t(`drift.${metric.drift}`)}</Badge>}
            description={description}
            title={title}
            titleAs="h3"
        >
            <StatStrip
                items={[
                    {
                        caption:
                            captionLines.length === 0
                                ? undefined
                                : captionLines.map(({ id, text }) => (
                                      <span className="block" key={id}>
                                          {text}
                                      </span>
                                  )),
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
    report,
    sampleThresholds,
}: {
    readonly report: EdgeReport;
    readonly sampleThresholds: SampleThresholds;
}) {
    const text = useText('propAccountPages.edge');
    const { format, t } = text;
    const { summary, truncated } = report;
    const measuredRewardToRisk = measuredRewardToRiskWithinCalculatorBounds(
        summary.measuredRewardToRisk,
    );
    const edgeRewardToRisk =
        measuredRewardToRisk?.value ?? summary.rewardToRisk;
    const sampleLevel = sampleAdequacy(
        SampleKind.Trades,
        summary.sampleSize,
        sampleThresholds,
    );
    const truncationNotice = truncated && (
        <StatusRow
            detail={t('truncatedDetail', { limit: String(MAX_EDGE_TRADES) })}
            title={t('truncatedTitle')}
            tone={StatusTone.Warn}
        />
    );
    if (summary.sampleSize === 0) {
        return (
            <div className="flex flex-col gap-4">
                {truncationNotice}
                <EmptyStatePanel
                    action={
                        <Button asChild variant="outline">
                            <Link href={routes.tradeChecklist.journal}>
                                {t('openJournal')}
                            </Link>
                        </Button>
                    }
                    description={t('emptyDescription')}
                    icon={NotebookPen}
                    title={t('emptyTitle')}
                />
            </div>
        );
    }
    return (
        <div className="flex flex-col gap-4">
            {truncationNotice}
            <div className="flex flex-wrap items-center gap-2 text-sm text-muted-foreground">
                <p>
                    {t.rich('basis', {
                        count: summary.sampleSize,
                        sampleSize: String(summary.sampleSize),
                        strong: (chunks) => (
                            <span className="font-semibold text-foreground tabular-nums">
                                {chunks}
                            </span>
                        ),
                    })}
                </p>
                <SampleBadge level={sampleLevel} />
            </div>
            <div className="grid gap-4 md:grid-cols-2">
                <EdgeMetricPanel
                    description={t('winRate.description')}
                    format={(value) => format.percent(value)}
                    formatError={(value) => format.percent(value)}
                    intervalText={winRateIntervalText(
                        text,
                        summary.winRateInterval,
                        summary.sampleSize,
                    )}
                    metric={summary.winRate}
                    title={t('winRate.title')}
                />
                <EdgeMetricPanel
                    description={t('expectancy.description', {
                        rr: format.exact(summary.rewardToRisk),
                    })}
                    format={(value) => format.r(value)}
                    formatError={(value) => `${format.number(value, 2)}R`}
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
    className,
    description,
    title,
}: {
    readonly className?: string;
    readonly description: ReactNode;
    readonly title: string;
}) {
    const { t } = useText('propAccountPages.edge');
    return (
        <ToolPanel
            actions={<PendingBadge className="w-16" />}
            description={description}
            title={title}
            titleAs="h3"
        >
            <StatStrip
                className={className}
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
        <div aria-busy="true" className="flex flex-col gap-4">
            <div className="flex flex-wrap items-center gap-2 text-sm text-muted-foreground">
                <p>
                    {t.rich('basis', {
                        count: 2,
                        sampleSize: '',
                        strong: () => <SkeletonText className="w-6" />,
                    })}
                </p>
                <PendingBadge className="w-24" />
            </div>
            <div className="grid gap-4 md:grid-cols-2">
                <PendingEdgeMetricPanel
                    className="pb-4"
                    description={t('winRate.description')}
                    title={t('winRate.title')}
                />
                <PendingEdgeMetricPanel
                    description={
                        <PendingSentence
                            className="w-6"
                            write={(rr) => t('expectancy.description', { rr })}
                        />
                    }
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

function winRateIntervalText(
    { format, t }: TextContext<'propAccountPages.edge'>,
    interval: null | WilsonInterval,
    sampleSize: number,
): null | string {
    return interval === null
        ? null
        : t('metric.interval', {
              lower: format.percent(interval.lower),
              sampleSize: String(sampleSize),
              upper: format.percent(interval.upper),
          });
}

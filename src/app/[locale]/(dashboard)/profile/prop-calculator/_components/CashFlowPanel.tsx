'use client';

import { type ComponentProps, lazy, type ReactNode, useState } from 'react';

import { PendingSentence } from '~/app/[locale]/(dashboard)/profile/prop-calculator/accounts/_components/PendingSentence';
import { ChartSize } from '~/components/ChartSkeleton';
import { FilterToolbar } from '~/components/FilterToolbar';
import { InfoNote } from '~/components/InfoNote';
import { NearViewport } from '~/components/NearViewport';
import { PanelSubheading } from '~/components/PanelSubheading';
import { SampledText } from '~/components/SampledText';
import { knownCaption, StatStrip } from '~/components/StatStrip';
import { StatusRow, StatusTone } from '~/components/StatusRow';
import { ToolPanel } from '~/components/ToolPanel';
import { Field, FieldLabel } from '~/components/ui/field';
import { Input } from '~/components/ui/input';
import { ToggleGroup, ToggleGroupItem } from '~/components/ui/toggle-group';
import { useText } from '~/lib/i18n/useText';
import { type SimInputs, TRADING_DAYS_PER_YEAR } from '~/lib/prop-calculator';
import { projectionAssumptionsText } from '~/lib/prop-calculator/portfolioTimeline';
import { median } from '~/lib/prop-calculator/stats';

import { cashFlowRoiOnSpend } from './cashFlowRoi';
import { PlotPlaceholder } from './charts/PlotPlaceholder';
import { clampInt } from './clamp';
import FunnelWhatIfSection from './FunnelWhatIfSection';
import { panelDescription } from './kpiDescriptions';
import { SimulationFailureNotice } from './SimulationFailureNotice';
import {
    CASH_FLOW_MAX_TRADES_PER_DAY,
    useCashFlowSimulation,
} from './useCashFlowSimulation';
import { ValueOrMissing } from './ValueOrMissing';

const BreakevenMonthHistogramView = lazy(
    () => import('./charts/BreakevenMonthHistogramView'),
);
const CashFlowBandChartView = lazy(
    () => import('./charts/CashFlowBandChartView'),
);
const CashFlowPaybackChartView = lazy(
    () => import('./charts/CashFlowPaybackChartView'),
);

enum CashFlowHorizon {
    OneYear = 'one-year',
    SixMonths = 'six-months',
    ThreeYears = 'three-years',
    TwoYears = 'two-years',
}

interface CashFlowPanelProperties {
    baseInputs: SimInputs;
    firmDisplayName: string;
    maxAccounts: number;
}

const HORIZON_OPTIONS = [
    { days: TRADING_DAYS_PER_YEAR / 2, id: CashFlowHorizon.SixMonths },
    { days: TRADING_DAYS_PER_YEAR, id: CashFlowHorizon.OneYear },
    { days: TRADING_DAYS_PER_YEAR * 2, id: CashFlowHorizon.TwoYears },
    { days: TRADING_DAYS_PER_YEAR * 3, id: CashFlowHorizon.ThreeYears },
] as const;

const NEAR_PX = 240;
const DEFAULT_ACCOUNTS = 5;
const MAX_ACCOUNTS = 10;
const MIN_ACCOUNTS = 1;
const DEFAULT_TRIALS = 150;
const MAX_TRIALS = 300;
const MIN_TRIALS = 25;

export default function CashFlowPanel({
    baseInputs,
    firmDisplayName,
    maxAccounts,
}: CashFlowPanelProperties) {
    const { format, t } = useText('propTools');
    const pagesText = useText('propToolPages');
    const engineText = useText('propEngine');
    const chartText = useText('propToolPages.chart');
    const {
        commissionPerRoundTrip,
        dayStop,
        discounts,
        evalDayPolicy,
        instrument,
        maxEvalDays,
        minRetainedCushion,
        payoutRequestSize,
        plan,
        riskPerTrade,
        rrRatio,
        rungSizing,
        seed,
        stopPoints,
        tradesPerDay,
        winrate,
    } = baseInputs;
    const [horizonIndex, setHorizonIndex] = useState(1);
    const [accounts, setAccounts] = useState(DEFAULT_ACCOUNTS);
    const [trials, setTrials] = useState(DEFAULT_TRIALS);

    const horizon = HORIZON_OPTIONS[horizonIndex] ?? HORIZON_OPTIONS[0];
    const accountCap = Math.min(MAX_ACCOUNTS, maxAccounts);
    const effectiveAccounts = clampInt(
        accounts,
        MIN_ACCOUNTS,
        accountCap,
        MIN_ACCOUNTS,
    );

    const {
        effectiveTradesPerDay,
        error,
        isTradesPerDayCapped,
        pending,
        result,
    } = useCashFlowSimulation({
        accounts: effectiveAccounts,
        commissionPerRoundTrip,
        dayBudget: horizon.days,
        dayStop,
        discounts,
        evalDayPolicy,
        instrument,
        maxEvalDays,
        minRetainedCushion,
        payoutRequestSize,
        plan,
        riskPerTrade,
        rrRatio,
        rungSizing,
        seed,
        stopPoints,
        tradesPerDay,
        trials,
        winrate,
    });

    const finalNet50 = result?.netP50.at(-1) ?? 0;
    const finalNet10 = result?.netP10.at(-1) ?? 0;
    const finalNet90 = result?.netP90.at(-1) ?? 0;
    const finalSpend50 = result?.spendP50.at(-1) ?? 0;
    const pFinalNetNegative = result?.pFinalNetNegative ?? 0;
    const pEverBreakEven = result?.pEverCashflowPositive ?? 0;
    const medianBreakEvenMonth =
        result && result.breakEvenMonthValues.length > 0
            ? median(result.breakEvenMonthValues)
            : null;
    const footnote = (simulatedAccounts: string) =>
        t('cashFlow.footnote', {
            accounts: simulatedAccounts,
            trades: String(effectiveTradesPerDay),
            trials: String(trials),
        });
    const roiOnSpend = cashFlowRoiOnSpend(format, finalNet50, finalSpend50);

    return (
        <ToolPanel
            className="app-prop-calculator__cash-flow"
            description={t('cashFlow.description')}
            info={panelDescription(pagesText, 'cashFlow')}
            isComputing={pending}
            title={t('cashFlow.title')}
            titleAs="h3"
        >
            <FilterToolbar label={t('cashFlow.options')}>
                <div className="app-prop-calculator__cash-flow-horizon -mx-1 max-w-full overflow-x-auto px-1 pb-1">
                    <ToggleGroup
                        aria-label={t('cashFlow.horizon')}
                        className="w-max justify-start"
                        onValueChange={(value: string) => {
                            const index = HORIZON_OPTIONS.findIndex(
                                ({ id }: { readonly id: string }) =>
                                    id === value,
                            );
                            if (index !== -1) setHorizonIndex(index);
                        }}
                        size="sm"
                        type="single"
                        value={horizon.id}
                        variant="outline"
                    >
                        {HORIZON_OPTIONS.map((option) => (
                            <ToggleGroupItem
                                className="shrink-0 whitespace-nowrap"
                                key={option.id}
                                value={option.id}
                            >
                                {t(`cashFlow.horizonOption.${option.id}`)}
                            </ToggleGroupItem>
                        ))}
                    </ToggleGroup>
                </div>
                <Field className="w-auto" orientation="horizontal">
                    <FieldLabel htmlFor="cash-flow-accounts">
                        {t('cashFlow.accounts', { max: String(accountCap) })}
                    </FieldLabel>
                    <Input
                        className="w-24"
                        id="cash-flow-accounts"
                        max={accountCap}
                        min={MIN_ACCOUNTS}
                        onChange={(event) =>
                            setAccounts(
                                clampInt(
                                    Number(event.target.value),
                                    MIN_ACCOUNTS,
                                    accountCap,
                                    MIN_ACCOUNTS,
                                ),
                            )
                        }
                        step={1}
                        type="number"
                        value={effectiveAccounts}
                    />
                </Field>
                <Field className="w-auto" orientation="horizontal">
                    <FieldLabel htmlFor="cash-flow-trials">
                        {t('cashFlow.trials')}
                    </FieldLabel>
                    <Input
                        className="w-24"
                        id="cash-flow-trials"
                        max={MAX_TRIALS}
                        min={MIN_TRIALS}
                        onChange={(event) =>
                            setTrials(
                                clampInt(
                                    Number(event.target.value),
                                    MIN_TRIALS,
                                    MAX_TRIALS,
                                    MIN_TRIALS,
                                ),
                            )
                        }
                        step={25}
                        type="number"
                        value={trials}
                    />
                </Field>
            </FilterToolbar>

            {maxAccounts < MAX_ACCOUNTS && (
                <InfoNote>
                    {t('cashFlow.accountsAllowed', {
                        firm: firmDisplayName,
                        max: maxAccounts,
                    })}
                </InfoNote>
            )}

            {isTradesPerDayCapped && (
                <StatusRow
                    detail={t('cashFlow.cappedDetail')}
                    title={t('cashFlow.cappedTitle', {
                        cap: String(CASH_FLOW_MAX_TRADES_PER_DAY),
                        setting: String(tradesPerDay),
                    })}
                    tone={StatusTone.Warn}
                />
            )}

            {error === null ? (
                <StatStrip
                    isLoading={result === null}
                    items={[
                        {
                            ...knownCaption(
                                t('cashFlow.through', {
                                    horizon: t(
                                        `cashFlow.horizonOption.${horizon.id}`,
                                    ),
                                }),
                            ),
                            id: 'median-final-net',
                            label: t('cashFlow.medianFinalNet'),
                            value: format.compactCurrency(finalNet50),
                        },
                        {
                            ...knownCaption(t('cashFlow.p10Caption')),
                            id: 'p10-final-net',
                            label: t('cashFlow.p10'),
                            value: format.compactCurrency(finalNet10),
                        },
                        {
                            ...knownCaption(t('cashFlow.netNegativeCaption')),
                            id: 'p-final-net-negative',
                            label: t('cashFlow.netNegative'),
                            value: format.simulatedShare(
                                pFinalNetNegative,
                                result?.trials ?? null,
                            ),
                        },
                        {
                            ...knownCaption(t('cashFlow.p90Caption')),
                            id: 'p90-final-net',
                            label: t('cashFlow.p90'),
                            value: format.compactCurrency(finalNet90),
                        },
                        {
                            ...knownCaption(
                                t('cashFlow.medianBreakEvenCaption'),
                            ),
                            id: 'median-break-even',
                            label: t('cashFlow.medianBreakEven'),
                            value: (
                                <ValueOrMissing
                                    reason={t('cashFlow.noBreakEven')}
                                    value={
                                        medianBreakEvenMonth === null
                                            ? null
                                            : t('cashFlow.months', {
                                                  months: format.fixed(
                                                      medianBreakEvenMonth,
                                                      1,
                                                  ),
                                              })
                                    }
                                />
                            ),
                        },
                        {
                            ...knownCaption(t('cashFlow.everBreakEvenCaption')),
                            id: 'p-ever-break-even',
                            label: t('cashFlow.everBreakEven'),
                            value: format.simulatedShare(
                                pEverBreakEven,
                                result?.trials ?? null,
                            ),
                        },
                        {
                            ...knownCaption(t('cashFlow.roiOnSpendCaption')),
                            id: 'roi-on-spend',
                            label: t('cashFlow.roiOnSpend'),
                            value: (
                                <ValueOrMissing
                                    reason={t('missingReason.noCostRoi')}
                                    value={roiOnSpend}
                                />
                            ),
                        },
                    ]}
                />
            ) : null}

            {error === null ? (
                <>
                    <p className="text-xs text-muted-foreground">
                        {result === null ? (
                            <SampledText>
                                {projectionAssumptionsText(engineText, {
                                    evaluation: null,
                                    funded: {
                                        rewardRisk: rrRatio,
                                        risks: [riskPerTrade],
                                        tradesPerDay: effectiveTradesPerDay,
                                    },
                                    horizonDays: horizon.days,
                                    winrate,
                                })}
                            </SampledText>
                        ) : (
                            projectionAssumptionsText(
                                engineText,
                                result.assumptions,
                            )
                        )}
                    </p>
                    <CashFlowPlot
                        size={ChartSize.Tall}
                        xAxisLabel={chartText.t('axis.months')}
                    >
                        {result && <CashFlowBandChartView result={result} />}
                    </CashFlowPlot>
                    <p className="text-xs text-muted-foreground">
                        {result === null ? (
                            <PendingSentence
                                className="w-6"
                                write={(gap) => footnote(gap)}
                            />
                        ) : (
                            footnote(String(result.accountsSimulated))
                        )}
                    </p>

                    <div className="grid gap-4 md:grid-cols-2">
                        <div className="flex min-w-0 flex-col gap-2">
                            <PanelSubheading as="h4">
                                {t('cashFlow.spendVsPayout')}
                            </PanelSubheading>
                            <CashFlowPlot
                                xAxisLabel={chartText.t('axis.months')}
                            >
                                {result && (
                                    <CashFlowPaybackChartView result={result} />
                                )}
                            </CashFlowPlot>
                        </div>
                        <div className="flex min-w-0 flex-col gap-2">
                            <PanelSubheading as="h4">
                                {t('cashFlow.breakEvenDistribution')}
                            </PanelSubheading>
                            <CashFlowPlot
                                size={ChartSize.Tall}
                                xAxisLabel={chartText.t('axis.breakEvenMonth')}
                            >
                                {result && (
                                    <BreakevenMonthHistogramView
                                        result={result}
                                    />
                                )}
                            </CashFlowPlot>
                        </div>
                    </div>
                </>
            ) : (
                <SimulationFailureNotice message={error} />
            )}

            <FunnelWhatIfSection />
        </ToolPanel>
    );
}

function CashFlowPlot({
    children,
    ...properties
}: ComponentProps<typeof PlotPlaceholder> & {
    readonly children: ReactNode;
}) {
    const placeholder = <PlotPlaceholder {...properties} />;
    return (
        <NearViewport fallback={placeholder} margin={NEAR_PX}>
            {children ?? placeholder}
        </NearViewport>
    );
}

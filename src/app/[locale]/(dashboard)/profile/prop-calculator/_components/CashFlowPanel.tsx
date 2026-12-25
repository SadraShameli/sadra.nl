'use client';

import {
    type ComponentProps,
    lazy,
    type ReactNode,
    Suspense,
    useState,
} from 'react';

import { ChartSize } from '~/components/ChartSkeleton';
import { SegmentedSwitch } from '~/components/dashboard';
import { InfoNote } from '~/components/InfoNote';
import { PanelSubheading } from '~/components/PanelSubheading';
import { StatStrip } from '~/components/StatStrip';
import { StatusRow, StatusTone } from '~/components/StatusRow';
import { ToolPanel } from '~/components/ToolPanel';
import { Field, FieldTitle } from '~/components/ui/field';
import { useText } from '~/lib/i18n/useText';
import { type SimInputs, TRADING_DAYS_PER_YEAR } from '~/lib/prop-calculator';
import { projectionAssumptionsText } from '~/lib/prop-calculator/portfolioTimeline';
import { median } from '~/lib/prop-calculator/stats';
import { cn } from '~/lib/utilities';

import { cashFlowRoiOnSpend } from './cashFlowRoi';
import { PlotPlaceholder } from './charts/PlotPlaceholder';
import { CheckedField } from './CheckedField';
import { panelDescription } from './kpiDescriptions';
import {
    type CheckedNumber,
    checkNumber,
    type NumberRule,
    numberRuleText,
} from './numberRule';
import { SimulationFailureNotice } from './SimulationFailureNotice';
import { type ToolPagesText } from './ToolPagesText';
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

const HORIZON_DAYS: Readonly<Record<CashFlowHorizon, number>> = {
    [CashFlowHorizon.OneYear]: TRADING_DAYS_PER_YEAR,
    [CashFlowHorizon.SixMonths]: TRADING_DAYS_PER_YEAR / 2,
    [CashFlowHorizon.ThreeYears]: TRADING_DAYS_PER_YEAR * 3,
    [CashFlowHorizon.TwoYears]: TRADING_DAYS_PER_YEAR * 2,
};

const HORIZON_ORDER = [
    CashFlowHorizon.SixMonths,
    CashFlowHorizon.OneYear,
    CashFlowHorizon.TwoYears,
    CashFlowHorizon.ThreeYears,
] as const;

const DEFAULT_ACCOUNTS = 5;
const MAX_ACCOUNTS = 10;
const MIN_ACCOUNTS = 1;
const DEFAULT_TRIALS = 150;
const TRIALS_RULE: NumberRule = { isWhole: true, max: 300, min: 25 };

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
        fundedHorizonDays,
        idleDayProbability,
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
    const [horizonId, setHorizonId] = useState(CashFlowHorizon.OneYear);
    const accountCap = Math.min(MAX_ACCOUNTS, maxAccounts);
    const accountsField = useCountField(DEFAULT_ACCOUNTS, {
        isWhole: true,
        max: accountCap,
        min: MIN_ACCOUNTS,
    });
    const trialsField = useCountField(DEFAULT_TRIALS, TRIALS_RULE);
    const effectiveAccounts = accountsField.value;
    const trials = trialsField.value;

    const { error, isTradesPerDayCapped, pending, result } =
        useCashFlowSimulation({
            accounts: effectiveAccounts,
            commissionPerRoundTrip,
            dayBudget: HORIZON_DAYS[horizonId],
            dayStop,
            discounts,
            evalDayPolicy,
            idleDayProbability,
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

    const hasRefusedField = accountsField.isRefused || trialsField.isRefused;
    const figuresClass = cn(
        'transition-opacity',
        pending && result !== null && 'opacity-50',
    );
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
    const roiOnSpend = cashFlowRoiOnSpend(format, finalNet50, finalSpend50);

    return (
        <ToolPanel
            className="app-prop-calculator__cash-flow"
            description={t('cashFlow.description', {
                amount:
                    payoutRequestSize === undefined
                        ? ''
                        : format.wholeOrCentsCurrency(payoutRequestSize),
                days: format.count(fundedHorizonDays),
                hasAmount: payoutRequestSize === undefined ? 'no' : 'yes',
            })}
            info={
                <>
                    <p>{panelDescription(pagesText, 'cashFlow')}</p>
                    {result !== null && (
                        <p>
                            {t('cashFlow.basis', {
                                accounts: format.count(
                                    result.accountsSimulated,
                                ),
                                trials: format.count(result.trials),
                            })}{' '}
                            {projectionAssumptionsText(
                                engineText,
                                result.assumptions,
                            )}
                        </p>
                    )}
                </>
            }
            isComputing={pending}
            title={t('cashFlow.title')}
            titleAs="h3"
        >
            <div
                aria-label={t('cashFlow.options')}
                className="flex flex-wrap items-start gap-x-6 gap-y-4"
                role="group"
            >
                <Field className="w-auto max-md:w-full">
                    <FieldTitle>{t('cashFlow.horizon')}</FieldTitle>
                    <SegmentedSwitch
                        className="max-md:*:flex-auto md:grid md:w-fit md:auto-cols-fr md:grid-flow-col"
                        isFullWidth
                        label={t('cashFlow.horizon')}
                        onValueChange={setHorizonId}
                        options={HORIZON_ORDER.map((id) => ({
                            label: t(`cashFlow.horizonOption.${id}`),
                            value: id,
                        }))}
                        value={horizonId}
                    />
                </Field>
                <div className="grid grid-cols-2 gap-4 max-md:w-full md:w-80 md:gap-6">
                    <CheckedField
                        error={accountsField.errorOf(pagesText)}
                        id="cash-flow-accounts"
                        isWhole
                        label={t('cashFlow.accounts')}
                        onTextChange={accountsField.change}
                        text={accountsField.text}
                    />
                    <CheckedField
                        error={trialsField.errorOf(pagesText)}
                        id="cash-flow-trials"
                        isWhole
                        label={t('cashFlow.trials')}
                        onTextChange={trialsField.change}
                        text={trialsField.text}
                    />
                </div>
            </div>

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

            {hasRefusedField && result !== null && (
                <StatusRow
                    title={t('copySplit.unchanged')}
                    tone={StatusTone.Neutral}
                />
            )}

            {error === null ? (
                <StatStrip
                    className={figuresClass}
                    isLoading={result === null}
                    items={[
                        {
                            id: 'p10-final-net',
                            info: t('cashFlow.p10Caption'),
                            label: t('cashFlow.p10'),
                            value: format.currency(finalNet10),
                        },
                        {
                            id: 'median-final-net',
                            info: t('cashFlow.medianCaption'),
                            label: t('cashFlow.medianFinalNet'),
                            value: format.currency(finalNet50),
                        },
                        {
                            id: 'p90-final-net',
                            info: t('cashFlow.p90Caption'),
                            label: t('cashFlow.p90'),
                            value: format.currency(finalNet90),
                        },
                        {
                            id: 'p-final-net-negative',
                            info: t('cashFlow.netNegativeCaption'),
                            label: t('cashFlow.netNegative'),
                            value: format.simulatedShare(
                                pFinalNetNegative,
                                result?.trials ?? null,
                            ),
                        },
                        {
                            id: 'p-ever-break-even',
                            info: t('cashFlow.everBreakEvenCaption'),
                            label: t('cashFlow.everBreakEven'),
                            value: format.simulatedShare(
                                pEverBreakEven,
                                result?.trials ?? null,
                            ),
                        },
                        {
                            id: 'median-break-even',
                            info: t('cashFlow.medianBreakEvenCaption'),
                            label: t('cashFlow.medianBreakEven'),
                            value: (
                                <ValueOrMissing
                                    reason={t('cashFlow.noBreakEven')}
                                    value={
                                        medianBreakEvenMonth === null
                                            ? null
                                            : t('cashFlow.months', {
                                                  months: format.number(
                                                      medianBreakEvenMonth,
                                                      1,
                                                  ),
                                              })
                                    }
                                />
                            ),
                        },
                        {
                            id: 'median-final-spend',
                            info: t('cashFlow.medianSpendCaption'),
                            label: t('cashFlow.medianSpend'),
                            value: format.currency(finalSpend50),
                        },
                        {
                            id: 'roi-on-spend',
                            info: t('cashFlow.roiOnSpendCaption'),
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
                <div className={cn('flex flex-col gap-5', figuresClass)}>
                    <CashFlowPlot
                        size={ChartSize.Tall}
                        xAxisLabel={chartText.t('axis.months')}
                    >
                        {result && <CashFlowBandChartView result={result} />}
                    </CashFlowPlot>
                    <div className="grid gap-6 md:grid-cols-2">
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
                </div>
            ) : (
                <SimulationFailureNotice message={error} />
            )}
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
        <Suspense fallback={placeholder}>{children ?? placeholder}</Suspense>
    );
}

function useCountField(initial: number, rule: NumberRule) {
    const [typed, setTyped] = useState<null | string>(null);
    const [accepted, setAccepted] = useState(initial);
    const value = Math.min(accepted, rule.max);
    const text = typed ?? String(value);
    const checked: CheckedNumber = checkNumber(text, rule);
    return {
        change: (next: string) => {
            const { value: read } = checkNumber(next, rule);
            setTyped(read === null ? next : null);
            if (read !== null) setAccepted(read);
        },
        errorOf: (pagesText: ToolPagesText) =>
            checked.value === null ? numberRuleText(pagesText, rule) : null,
        isRefused: checked.value === null,
        text,
        value,
    };
}

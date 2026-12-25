'use client';

import { CircleCheck, CircleDashed } from 'lucide-react';
import { type ComponentProps, type ReactNode, useMemo, useState } from 'react';

import { FoldedFields } from '~/app/[locale]/(dashboard)/profile/prop-calculator/_components/bankroll/FoldedFields';
import {
    type RulebookOwner,
    rulebookOwnerOf,
} from '~/app/[locale]/(dashboard)/profile/prop-calculator/_components/bankroll/rulebookSource';
import { DEFAULT_FUNDED_HORIZON_DAYS } from '~/app/[locale]/(dashboard)/profile/prop-calculator/_components/calculatorReducer';
import { CheckedField } from '~/app/[locale]/(dashboard)/profile/prop-calculator/_components/CheckedField';
import { ComputationId } from '~/app/[locale]/(dashboard)/profile/prop-calculator/_components/ComputationId';
import FirmPlanPicker from '~/app/[locale]/(dashboard)/profile/prop-calculator/_components/FirmPlanPicker';
import { checkNumber } from '~/app/[locale]/(dashboard)/profile/prop-calculator/_components/numberRule';
import {
    dateFieldText,
    isBestDayNeeded,
    isPayoutPlannerDateField,
    numberFieldText,
    PAYOUT_PLANNER_NUMBERS,
    type PayoutPlannerDateField,
    type PayoutPlannerDrafts,
    type PayoutPlannerField,
    payoutPlannerFieldErrors,
    type PayoutPlannerNumberField,
    planChangeOf,
    shownPayoutInputs,
} from '~/app/[locale]/(dashboard)/profile/prop-calculator/_components/payoutPlanner/payoutPlannerFields';
import {
    isTerminalPayoutGate,
    payoutBlockReasonText,
    payoutFirmMinimumMessage,
    payoutMissingInputText,
    payoutPathStepText,
    type PayoutPlannerAccountInput,
    type PayoutPlannerBlockedResult,
    type PayoutPlannerReadyResult,
    PayoutPlannerResultKind,
    planPayoutReadiness,
    simStayCeilingText,
} from '~/app/[locale]/(dashboard)/profile/prop-calculator/_components/payoutPlanner/payoutPlannerModel';
import {
    type PayoutPlannerStoredAccount,
    storedAccountRows,
} from '~/app/[locale]/(dashboard)/profile/prop-calculator/_components/payoutPlanner/payoutPlannerStoredAccount';
import {
    decodePayoutPlannerUrlState,
    encodePayoutPlannerUrlState,
    hasPayoutPlannerUrlRequest,
    parsePayoutPlannerDate,
    payoutPlannerRulebookRequest,
    type PayoutPlannerUrlState,
} from '~/app/[locale]/(dashboard)/profile/prop-calculator/_components/payoutPlanner/payoutPlannerUrlState';
import {
    sweepLossText,
    sweepVerdict,
} from '~/app/[locale]/(dashboard)/profile/prop-calculator/_components/payoutPlanner/payoutSweepVerdict';
import {
    SAMPLE_AMOUNT,
    SAMPLE_ERROR,
} from '~/app/[locale]/(dashboard)/profile/prop-calculator/_components/pendingSamples';
import { ToolId } from '~/app/[locale]/(dashboard)/profile/prop-calculator/_components/toolCatalog';
import { ToolPageHeading } from '~/app/[locale]/(dashboard)/profile/prop-calculator/_components/ToolPageHeading';
import { type ToolPagesText } from '~/app/[locale]/(dashboard)/profile/prop-calculator/_components/ToolPagesText';
import { ToolSearch } from '~/app/[locale]/(dashboard)/profile/prop-calculator/_components/ToolSearch';
import {
    type CachedWorkerJob,
    useCachedWorkerTask,
} from '~/app/[locale]/(dashboard)/profile/prop-calculator/_components/useCachedWorkerTask';
import { SIM_DEBOUNCE_MS } from '~/app/[locale]/(dashboard)/profile/prop-calculator/_components/useCalculator';
import { useTodayIsoDate } from '~/app/[locale]/(dashboard)/profile/prop-calculator/_components/useTodayIsoDate';
import {
    ToolRulebookStatus,
    useToolRulebook,
} from '~/app/[locale]/(dashboard)/profile/prop-calculator/_components/useToolRulebook';
import { withMargin } from '~/app/[locale]/(dashboard)/profile/prop-calculator/_components/withMargin';
import {
    WorkerTaskPhase,
    type WorkerTaskState,
} from '~/app/[locale]/(dashboard)/profile/prop-calculator/_components/workerTaskState';
import { withPersonalPolicy } from '~/app/[locale]/(dashboard)/profile/prop-calculator/_workers/overviewWorkerMessages';
import {
    payoutOutlookCacheKey,
    type PayoutOutlookRequest,
    type PayoutOutlookResult,
    payoutSweepCacheKey,
    type PayoutSweepRequest,
    type PayoutSweepResult,
} from '~/app/[locale]/(dashboard)/profile/prop-calculator/_workers/payoutSweepWorkerMessages';
import { payoutStakeViewOf } from '~/app/[locale]/(dashboard)/profile/prop-calculator/accounts/_components/advice/adviceValueModel';
import { DetailList } from '~/components/DetailList';
import { InfoNote } from '~/components/InfoNote';
import { InputsBesideResults } from '~/components/InputsBesideResults';
import { PanelSubheading } from '~/components/PanelSubheading';
import { useIsPagePending } from '~/components/PendingPage';
import { SampledSentence, SampledText } from '~/components/SampledText';
import { StatStrip } from '~/components/StatStrip';
import { StatusRow, StatusTone } from '~/components/StatusRow';
import { ToolPanel } from '~/components/ToolPanel';
import { Alert, AlertDescription } from '~/components/ui/alert';
import { Badge } from '~/components/ui/badge';
import { Button } from '~/components/ui/button';
import {
    DataTable,
    DataTableCardPriority,
    DataTableColumnKind,
    DataTableKind,
} from '~/components/ui/data-table';
import { Field, FieldError, FieldLabel, FieldRow } from '~/components/ui/field';
import { IsoDatePicker } from '~/components/ui/iso-date-picker';
import { Skeleton, SkeletonText } from '~/components/ui/skeleton';
import { simulatedShareError } from '~/lib/i18n/LocaleFormat';
import { Link } from '~/lib/i18n/navigation';
import { sentenceOf } from '~/lib/i18n/sentenceOf';
import { useErrorText, useText } from '~/lib/i18n/useText';
import {
    ALL_FIRMS,
    CENTS_PER_DOLLAR,
    DrawdownKind,
    effectivePayoutRequest,
    type Plan,
    serializePlanId,
} from '~/lib/prop-calculator';
import {
    type Assumption,
    AssumptionBias,
    assumptionText,
    buildEnginePolicy,
    DEFAULT_MAX_EVAL_DAYS,
    type DocumentedPolicySpec,
    HARD_RULE_2_MIN_RETAINED_CUSHION_DOLLARS,
    minRetainedCushionText,
    nextPayoutEvidenceText,
    type NextPayoutProjection,
    NextPayoutTimingKind,
    nextPayoutTimingOf,
    PayoutBlockReasonKind,
    type PayoutPathStep,
    type PayoutSizeSweepOptimum,
    PayoutSizeSweepResultKind,
    type PayoutSizeSweepRow,
    type RulebookParameters,
    StartBasis,
} from '~/lib/prop-calculator/advisor';
import {
    type PayoutStakeComparisonOutcome,
    valueGap,
    type ValueNotModeledResult,
    ValueResultKind,
} from '~/lib/prop-calculator/advisor/value';
import { type EngineText } from '~/lib/prop-calculator/EngineText';
import { shareOfTrialsText } from '~/lib/prop-calculator/simulator';
import { noiseVerdict } from '~/lib/prop-calculator/stats';
import { PayoutPlannerUrlParameter } from '~/lib/schemas/payoutPlannerUrlParameter';
import { routes } from '~/lib/site/routes';
import { cn } from '~/lib/utilities';

const INPUTS_HEADING_ID = 'payout-planner-inputs-heading';
const OUTLOOK_HEADING_ID = 'payout-planner-outlook-heading';
const READINESS_HEADING_ID = 'payout-planner-readiness-heading';
const SWEEP_HEADING_ID = 'payout-planner-sweep-heading';
const ASSUMPTIONS_HEADING_ID = 'payout-planner-assumptions-heading';
const PENDING_SWEEP_SIZES = 7;
const FOLDED_FIELDS = [
    PayoutPlannerUrlParameter.Peak,
    PayoutPlannerUrlParameter.FloorAtLastPayout,
    PayoutPlannerUrlParameter.LastPayoutOn,
    PayoutPlannerUrlParameter.CycleBestDayProfit,
] as const satisfies PayoutPlannerField[];
const SAMPLE_DAY = '2026-01-01';
const SWEEP_SEED = 42;
const SWEEP_TRIALS = 2000;
enum SweepColumn {
    BustProbability = 'bust-probability',
    CreditFree = 'credit-free',
    CreditInclusive = 'credit-inclusive',
    RequestSize = 'request-size',
    SentLive = 'sent-live',
}

enum SweepTag {
    Documented = 'documented',
    Optimum = 'optimum',
}

interface AssumptionLine {
    readonly bias: AssumptionBias;
    readonly text: string;
}

interface PayoutPolicy {
    readonly assumptions: readonly Assumption[];
    readonly spec: DocumentedPolicySpec;
}

type PayoutReadinessResult = ReturnType<typeof planPayoutReadiness>;

interface PendingReadinessProperties {
    readonly result: null | PayoutReadinessResult;
}

interface SweepOutcome {
    readonly documentedSize: number;
    readonly optimum: PayoutSizeSweepOptimum;
}

export function PayoutPlannerView() {
    return (
        <ToolSearch>
            {(search) => <PayoutPlannerTool search={search} />}
        </ToolSearch>
    );
}

function accountInputFor(
    state: PayoutPlannerUrlState,
    rulebook: RulebookParameters,
    asOf: string,
): PayoutPlannerAccountInput {
    return {
        asOf,
        balance: state.balance,
        balanceAtLastPayout: state.balanceAtLastPayout,
        cycleBestDayProfit: state.cycleBestDayProfit,
        firstFundedTradeOn: state.firstFundedTradeOn,
        floorAtLastPayout: state.floorAtLastPayout,
        lastPayoutOn: state.lastPayoutOn,
        payoutsTaken: state.payoutsTaken,
        peak: state.peak,
        plan: state.plan,
        qualifyingDaysSinceLastPayout: state.qualifyingDaysSinceLastPayout,
        requestSize: state.requestSize,
        rulebook,
        stored: state.stored,
    };
}

function blockedLinesOf(
    text: ToolPagesText,
    engineText: EngineText,
    { path, readiness: { reason }, waitText }: PayoutPlannerBlockedResult,
): { readonly detail?: string; readonly title: string } {
    const count = path.filter((step) => !step.satisfied).length;
    return reason.kind === PayoutBlockReasonKind.Gate &&
        !isTerminalPayoutGate(reason.gate) &&
        count > 0
        ? { title: text.t('payoutPlanner.readiness.notReady', { count }) }
        : {
              detail: sentenceOf(waitText),
              title: sentenceOf(
                  payoutBlockReasonText(text, engineText, reason),
              ),
          };
}

function createPayoutWorker(): Worker {
    return new Worker(
        new URL('../../_workers/payoutSweepWorker.ts', import.meta.url),
        { type: 'module' },
    );
}

function creditFreeOf(row: PayoutSizeSweepRow): number {
    return row.kind === StartBasis.Fresh
        ? row.out.expectedMonthlyRealizedNet
        : row.out.fromStateExpectedRealizedCash;
}

function creditFreeStandardErrorOf(row: PayoutSizeSweepRow): null | number {
    return row.kind === StartBasis.Fresh
        ? row.out.estimates.expectedMonthlyRealizedNet.standardError
        : row.out.estimates.fromStateExpectedRealizedCash.standardError;
}

function creditInclusiveOf(row: PayoutSizeSweepRow): number {
    return row.kind === StartBasis.Fresh
        ? row.out.expectedMonthlyNet
        : row.out.fromStateExpectedCash;
}

function creditInclusiveStandardErrorOf(
    row: PayoutSizeSweepRow,
): null | number {
    return row.kind === StartBasis.Fresh
        ? row.out.estimates.expectedMonthlyNet.standardError
        : row.out.estimates.fromStateExpectedCash.standardError;
}

function FirmMinimumNotice({
    notice,
}: {
    notice: Parameters<typeof payoutFirmMinimumMessage>[1];
}) {
    const text = useText('propToolPages');
    return (
        <StatusRow
            title={sentenceOf(payoutFirmMinimumMessage(text, notice))}
            tone={StatusTone.Neutral}
        />
    );
}

function isAwaitingTaskResult<TResult>(
    task: WorkerTaskState<never, TResult>,
): boolean {
    return (
        task.phase === WorkerTaskPhase.Idle ||
        task.phase === WorkerTaskPhase.Running
    );
}

function isNotModeled(
    outcome: PayoutStakeComparisonOutcome,
): outcome is ValueNotModeledResult {
    return outcome.kind === ValueResultKind.NotModeled;
}

function isPeakAssumed(state: PayoutPlannerUrlState): boolean {
    return (
        state.peak === null &&
        state.stored === null &&
        state.plan.fundedDrawdown.kind !== DrawdownKind.Static
    );
}

function isPlanned(
    result: PayoutReadinessResult,
): result is PayoutPlannerBlockedResult | PayoutPlannerReadyResult {
    return (
        result.kind === PayoutPlannerResultKind.Blocked ||
        result.kind === PayoutPlannerResultKind.Ready
    );
}

function nextPayoutDaysText(
    { format, t }: ToolPagesText,
    engineText: EngineText,
    projection: NextPayoutProjection,
): string {
    const timing = nextPayoutTimingOf(projection);
    switch (timing.kind) {
        case NextPayoutTimingKind.AlreadyEligible: {
            return engineText.t('advisor.nextPayout.eligibleNow');
        }
        case NextPayoutTimingKind.InDays: {
            const { standardError, value } = timing.calendarDays;
            return `${t('payoutPlanner.outlook.inDays', { days: format.number(value, 1) })}${standardErrorText(standardError, (error) => format.number(error, 1))}`;
        }
        case NextPayoutTimingKind.NeedsNewSnapshot: {
            return engineText.t('advisor.nextPayout.payoutAfterSnapshot');
        }
        case NextPayoutTimingKind.NoTrialPaid: {
            return engineText.t('advisor.nextPayout.noTrialPaid');
        }
    }
}

function outlookRequestFor(
    state: PayoutPlannerUrlState,
    spec: DocumentedPolicySpec,
    isEligible: boolean,
    asOf: string,
): PayoutOutlookRequest {
    return {
        asOf,
        balance: state.balance,
        balanceAtLastPayout: state.balanceAtLastPayout,
        cycleBestDayProfit: state.cycleBestDayProfit,
        firmId: state.plan.id.firm,
        firstFundedTradeOn: state.firstFundedTradeOn,
        floorAtLastPayout: state.floorAtLastPayout,
        isEligible,
        lastPayoutOn: state.lastPayoutOn,
        payoutsTaken: state.payoutsTaken,
        peak: state.peak,
        planSerial: serializePlanId(state.plan.id),
        qualifyingDaysSinceLastPayout: state.qualifyingDaysSinceLastPayout,
        requestSize: state.requestSize,
        spec,
        stored: state.stored,
    };
}

function PayoutPathList({
    isPending = false,
    path,
}: {
    readonly isPending?: boolean;
    readonly path: readonly PayoutPathStep[];
}) {
    const text = useText('propToolPages');
    return (
        <ul className="m-0 flex list-none flex-col gap-1.5 p-0 text-sm">
            {path
                .toSorted(
                    (left, right) =>
                        Number(left.satisfied) - Number(right.satisfied),
                )
                .map((step) => {
                    const Icon = step.satisfied ? CircleCheck : CircleDashed;
                    const line = sentenceOf(payoutPathStepText(text, step));
                    return (
                        <li
                            className={cn(
                                'flex items-start gap-2',
                                step.satisfied
                                    ? 'text-ink-muted'
                                    : 'font-medium text-ink',
                            )}
                            key={step.gate}
                        >
                            {isPending ? (
                                <Skeleton className="mt-0.5 size-4 shrink-0 rounded-full" />
                            ) : (
                                <Icon
                                    aria-label={text.t(
                                        step.satisfied
                                            ? 'payoutPlanner.outlook.met'
                                            : 'payoutPlanner.outlook.open',
                                    )}
                                    className="mt-0.5 size-4 shrink-0"
                                />
                            )}
                            <span>
                                {isPending ? (
                                    <SampledText>{line}</SampledText>
                                ) : (
                                    line
                                )}
                            </span>
                        </li>
                    );
                })}
        </ul>
    );
}

function PayoutPlannerAssumptions({
    headingId,
    isPeakAssumed: isPeakAssumedForState,
    isPending,
    isUserRulebook,
    policy,
}: {
    headingId: string;
    isPeakAssumed: boolean;
    isPending: boolean;
    isUserRulebook: boolean;
    policy: PayoutPolicy;
}) {
    const engineText = useText('propEngine');
    const { format, t } = useText('propToolPages.payoutPlanner');
    const { funded, payout, strategy } = policy.spec.rulebook;
    const { fundedHorizonDays } = policy.spec.enginePolicy;
    const { trials } = policy.spec.run;
    const lines: readonly AssumptionLine[] = [
        ...(isPeakAssumedForState
            ? [{ bias: AssumptionBias.Optimistic, text: t('peakAssumed') }]
            : []),
        ...policy.assumptions.map((assumption) => ({
            bias: assumption.bias,
            text: assumptionText(engineText, assumption),
        })),
    ];
    const writeLead = (write: (figure: string) => string) =>
        t('assumptions.lead', {
            cushion: write(
                format.wholeOrCentsCurrency(
                    payout.retainedCushionCents / CENTS_PER_DOLLAR,
                ),
            ),
            horizon: String(fundedHorizonDays),
            ratio: write(format.ratio(strategy.rr)),
            risk: write(
                format.wholeOrCentsCurrency(
                    funded.riskCents / CENTS_PER_DOLLAR,
                ),
            ),
            takeProfit: write(
                format.wholeOrCentsCurrency(
                    funded.takeProfitCents / CENTS_PER_DOLLAR,
                ),
            ),
            trades: write(String(funded.tradesPerDayMax)),
            trials: format.count(trials),
            winrate: write(format.exactPercent(strategy.winrate)),
        });
    return (
        <ToolPanel
            description={
                isPending ? (
                    <SampledSentence write={writeLead} />
                ) : (
                    writeLead((figure) => figure)
                )
            }
            title={t('assumptions.title')}
            titleId={headingId}
        >
            <p className="m-0 text-sm text-pretty">
                {isUserRulebook
                    ? t.rich('assumptions.sourceOwn', {
                          link: (chunks) => (
                              <Link
                                  className="underline underline-offset-4"
                                  href={routes.propCalculator.accounts.rulebook}
                              >
                                  {chunks}
                              </Link>
                          ),
                      })
                    : t('assumptions.sourceStandard')}
            </p>
            {lines.length === 0 ? null : (
                <ul className="m-0 flex list-none flex-col gap-3 p-0 text-sm">
                    {lines.map(({ bias, text }) => (
                        <li className="flex flex-col gap-0.5" key={text}>
                            <span>
                                {isPending ? (
                                    <SampledText>{text}</SampledText>
                                ) : (
                                    text
                                )}
                            </span>
                            {bias === AssumptionBias.Neutral ? null : (
                                <span className="text-ink-muted">
                                    {t(`assumptions.effect.${bias}`)}
                                </span>
                            )}
                        </li>
                    ))}
                </ul>
            )}
        </ToolPanel>
    );
}

function PayoutPlannerInputs({
    drafts,
    errors,
    onChange,
    onDraft,
    state,
    today,
}: {
    drafts: PayoutPlannerDrafts;
    errors: ReadonlyMap<PayoutPlannerField, string>;
    onChange: (
        patch: Partial<PayoutPlannerUrlState>,
        settled?: PayoutPlannerField,
    ) => void;
    onDraft: (field: PayoutPlannerField, text: string) => void;
    state: PayoutPlannerUrlState;
    today: string;
}) {
    const { t } = useText('propToolPages.payoutPlanner.input');
    const firm = ALL_FIRMS.find((candidate) =>
        candidate.plans.includes(state.plan),
    );
    const read = shownPayoutInputs(state.plan, state.payoutsTaken);
    const number = (
        field: PayoutPlannerNumberField,
        properties: Pick<
            ComponentProps<typeof CheckedField>,
            'id' | 'info' | 'isOptional' | 'label'
        >,
    ) => {
        const { patchOf, rule } = PAYOUT_PLANNER_NUMBERS[field];
        return (
            <CheckedField
                {...properties}
                error={errors.get(field)}
                isWhole={rule.isWhole}
                onTextChange={(next) => {
                    const { isRefused, value } = checkNumber(next, rule);
                    const patch = patchOf(value);
                    if (isRefused || Object.keys(patch).length === 0) {
                        onDraft(field, next);
                    } else {
                        onChange(patch, field);
                    }
                }}
                text={numberFieldText({ drafts, state }, field)}
            />
        );
    };
    const date = (
        field: PayoutPlannerDateField,
        {
            id,
            isOptional,
            label,
        }: { id: string; isOptional: boolean; label: string },
    ) => {
        const error = errors.get(field);
        const errorId = `${id}-error`;
        return (
            <Field data-invalid={error !== undefined}>
                <FieldLabel htmlFor={id} isOptional={isOptional}>
                    {label}
                </FieldLabel>
                <IsoDatePicker
                    aria-describedby={error === undefined ? undefined : errorId}
                    aria-invalid={error !== undefined}
                    id={id}
                    max={today === '' ? undefined : today}
                    onChange={(text) => {
                        const isoDate = parsePayoutPlannerDate(text);
                        if (isoDate === null && text.trim() !== '') {
                            onDraft(field, text);
                            return;
                        }
                        onChange(
                            field === PayoutPlannerUrlParameter.LastPayoutOn
                                ? { lastPayoutOn: isoDate }
                                : { firstFundedTradeOn: isoDate },
                            field,
                        );
                    }}
                    value={dateFieldText({ drafts, state }, field)}
                />
                {error === undefined ? null : (
                    <FieldError id={errorId}>{error}</FieldError>
                )}
            </Field>
        );
    };
    const isBestDayRequired = read.cycleBestDayProfit && isBestDayNeeded(state);
    const lastPayoutOn = date(PayoutPlannerUrlParameter.LastPayoutOn, {
        id: 'payout-planner-last-payout-on',
        isOptional: !read.lastPayoutOn,
        label: t('lastPayoutOn'),
    });
    const cycleBestDay = number(PayoutPlannerUrlParameter.CycleBestDayProfit, {
        id: 'payout-planner-cycle-best-day',
        info: t('cycleBestDayInfo'),
        isOptional: !isBestDayRequired,
        label: t('cycleBestDay'),
    });
    const foldedFields = FOLDED_FIELDS.filter((field) => {
        switch (field) {
            case PayoutPlannerUrlParameter.CycleBestDayProfit: {
                return !isBestDayRequired && read.cycleBestDayProfit;
            }
            case PayoutPlannerUrlParameter.FloorAtLastPayout:
            case PayoutPlannerUrlParameter.Peak: {
                return true;
            }
            case PayoutPlannerUrlParameter.LastPayoutOn: {
                return !read.lastPayoutOn;
            }
        }
    });
    const fieldText = (field: PayoutPlannerField) =>
        isPayoutPlannerDateField(field)
            ? dateFieldText({ drafts, state }, field)
            : numberFieldText({ drafts, state }, field);
    return (
        <>
            {firm === undefined ? null : (
                <FirmPlanPicker
                    firm={firm}
                    firms={ALL_FIRMS}
                    isStacked
                    onFirmChange={(next) => {
                        const [first] = next.plans;
                        if (first !== undefined)
                            onChange(planChangeOf(state, first));
                    }}
                    onPlanChange={(plan) => {
                        onChange(planChangeOf(state, plan));
                    }}
                    plan={state.plan}
                />
            )}
            <FieldRow
                className="[&>[data-slot=field]:last-child:nth-child(odd)]:col-span-2"
                columns={2}
                isPairedOnPhone
            >
                {number(PayoutPlannerUrlParameter.Balance, {
                    id: 'payout-planner-balance',
                    label: t('balance'),
                })}
                {number(PayoutPlannerUrlParameter.RequestSize, {
                    id: 'payout-planner-request',
                    label: t('requestSize'),
                })}
                {number(PayoutPlannerUrlParameter.QualifyingDays, {
                    id: 'payout-planner-qualifying-days',
                    info: t('qualifyingDaysInfo'),
                    label: t('qualifyingDays'),
                })}
                {number(PayoutPlannerUrlParameter.Payouts, {
                    id: 'payout-planner-payouts-taken',
                    label: t('payoutsTaken'),
                })}
                {read.lastPayoutBalance &&
                    state.payoutsTaken > 0 &&
                    number(PayoutPlannerUrlParameter.BalanceAtLastPayout, {
                        id: 'payout-planner-balance-at-last-payout',
                        info: t('balanceAtLastPayoutInfo'),
                        label: t('balanceAtLastPayout'),
                    })}
                {read.lastPayoutOn && lastPayoutOn}
                {isBestDayRequired && cycleBestDay}
                {read.firstFundedTradeOn &&
                    date(PayoutPlannerUrlParameter.FirstFundedTradeOn, {
                        id: 'payout-planner-first-funded-trade-on',
                        isOptional: false,
                        label: t('firstFundedTradeOn'),
                    })}
            </FieldRow>
            <FoldedFields
                isInitiallyOpen={foldedFields.some(
                    (field) => fieldText(field) !== '',
                )}
                isKeptOpen={foldedFields.some((field) => errors.has(field))}
                label={t('more')}
            >
                <FieldRow
                    className="[&>[data-slot=field]:last-child:nth-child(odd)]:col-span-2"
                    columns={2}
                    isPairedOnPhone
                >
                    {number(PayoutPlannerUrlParameter.Peak, {
                        id: 'payout-planner-peak',
                        info: t('peakInfo'),
                        isOptional: true,
                        label: t('peak'),
                    })}
                    {number(PayoutPlannerUrlParameter.FloorAtLastPayout, {
                        id: 'payout-planner-floor-at-last-payout',
                        isOptional: true,
                        label: t('floor'),
                    })}
                    {!read.lastPayoutOn && lastPayoutOn}
                    {read.cycleBestDayProfit &&
                        !isBestDayRequired &&
                        cycleBestDay}
                </FieldRow>
            </FoldedFields>
            {state.stored === null ? null : (
                <StoredAccountFacts
                    onRemove={() => {
                        onChange({ stored: null });
                    }}
                    stored={state.stored}
                />
            )}
        </>
    );
}

function PayoutPlannerOutlookOffThread({
    task,
}: {
    task: WorkerTaskState<never, PayoutOutlookResult>;
}) {
    const writeError = useErrorText();
    const engineText = useText('propEngine');
    const text = useText('propToolPages');
    const { format, t } = text;
    if (task.phase === WorkerTaskPhase.Failed) {
        return (
            <Alert variant="destructive">
                <AlertDescription>{writeError(task.reason)}</AlertDescription>
            </Alert>
        );
    }
    if (task.phase !== WorkerTaskPhase.Done) {
        return <PendingOutlookFigures />;
    }
    const { cumulativePayoutTrigger, projection, stakeComparison } =
        task.result;
    const isEligible =
        nextPayoutTimingOf(projection).kind ===
        NextPayoutTimingKind.AlreadyEligible;
    const isTriggerInStake =
        stakeComparison !== null && !isNotModeled(stakeComparison);
    const lostError = projection.accountLostBeforeFirstPayoutStandardError;
    return (
        <>
            {isEligible ? null : (
                <StatStrip
                    items={[
                        {
                            id: 'days-to-next-payout',
                            info: nextPayoutEvidenceText(
                                engineText,
                                projection,
                            ),
                            label: t('payoutPlanner.outlook.daysToPayout'),
                            value: nextPayoutDaysText(
                                text,
                                engineText,
                                projection,
                            ),
                        },
                        {
                            id: 'lost-before-next-payout',
                            info: t('payoutPlanner.outlook.marginInfo'),
                            label: t('payoutPlanner.outlook.lostBeforePayout'),
                            value:
                                projection.accountLostBeforeFirstPayoutProbability ===
                                null
                                    ? t('payoutPlanner.outlook.notApplicable')
                                    : `${format.simulatedShare(
                                          projection.accountLostBeforeFirstPayoutProbability,
                                          projection.trials,
                                      )}${standardErrorText(
                                          lostError === 0 ? null : lostError,
                                          format.percent,
                                      )}`,
                        },
                    ]}
                />
            )}
            {stakeComparison === null ? null : (
                <PayoutStakeComparisonSummary
                    stakeComparison={stakeComparison}
                />
            )}
            {cumulativePayoutTrigger === undefined ? null : (
                <InfoNote
                    info={
                        <>
                            {isTriggerInStake ? null : (
                                <p>
                                    {assumptionText(
                                        engineText,
                                        cumulativePayoutTrigger,
                                    )}
                                </p>
                            )}
                            <p>
                                {t(
                                    'payoutPlanner.outlook.pastPayoutsNotCounted',
                                )}
                            </p>
                        </>
                    }
                    infoTitle={t('payoutPlanner.outlook.liveTitle')}
                >
                    {t('payoutPlanner.outlook.liveTitle')}
                </InfoNote>
            )}
        </>
    );
}

function PayoutPlannerReadinessSummary({
    isPeakAssumed: isPeakAssumedForState,
    owner,
    plan,
    requestSize,
    result,
}: {
    isPeakAssumed: boolean;
    owner: RulebookOwner;
    plan: Plan;
    requestSize: number;
    result: PayoutReadinessResult;
}) {
    const engineText = useText('propEngine');
    const text = useText('propToolPages');
    const { format, t, writeError } = text;
    switch (result.kind) {
        case PayoutPlannerResultKind.Blocked: {
            return (
                <>
                    <StatusRow
                        {...blockedLinesOf(text, engineText, result)}
                        tone={StatusTone.Neutral}
                    />
                    {result.firmMinimumNotice !== null && (
                        <FirmMinimumNotice notice={result.firmMinimumNotice} />
                    )}
                </>
            );
        }
        case PayoutPlannerResultKind.Implausible: {
            return (
                <>
                    {result.issues.map((issue) => (
                        <StatusRow
                            key={`${issue.field}-${issue.kind}`}
                            title={t(
                                `payoutPlanner.implausible.${issue.kind}`,
                                {
                                    field: t('payoutPlanner.implausibleField', {
                                        field: issue.field,
                                    }),
                                    size: format.currency(plan.accountSize),
                                },
                            )}
                            tone={StatusTone.Warn}
                        />
                    ))}
                </>
            );
        }
        case PayoutPlannerResultKind.NeedsInput: {
            return (
                <div className="flex flex-col gap-2">
                    {result.missing.map((missing) => (
                        <StatusRow
                            key={missing}
                            title={payoutMissingInputText(text, missing)}
                            tone={StatusTone.Neutral}
                        />
                    ))}
                </div>
            );
        }
        case PayoutPlannerResultKind.Ready: {
            const cushion = result.retainedCushion;
            return (
                <>
                    <StatusRow
                        title={t('payoutPlanner.readiness.ready')}
                        tone={StatusTone.Pass}
                    />
                    <StatStrip
                        items={[
                            {
                                id: 'payout-request',
                                label: t(
                                    'payoutPlanner.readiness.payoutRequest',
                                ),
                                value: format.wholeOrCentsCurrency(
                                    result.readiness.requestedAmount,
                                ),
                            },
                            {
                                id: 'net-after-split',
                                label: t(
                                    'payoutPlanner.readiness.netAfterSplit',
                                ),
                                value: format.wholeOrCentsCurrency(
                                    result.netAfterSplit,
                                ),
                            },
                            {
                                id: 'maximum',
                                info: t('payoutPlanner.readiness.maximumInfo'),
                                label: t('payoutPlanner.readiness.maximum'),
                                value: format.wholeOrCentsCurrency(
                                    result.highestPossible,
                                ),
                            },
                        ]}
                    />
                    {result.isLowered && (
                        <StatusRow
                            title={t('payoutPlanner.readiness.lowered', {
                                paid: format.wholeOrCentsCurrency(
                                    result.readiness.requestedAmount,
                                ),
                                requested:
                                    format.wholeOrCentsCurrency(requestSize),
                            })}
                            tone={StatusTone.Neutral}
                        />
                    )}
                    <p className="m-0 text-sm text-ink-muted">
                        {sentenceOf(
                            t('payoutPlanner.readiness.cushionKept', {
                                amount: format.wholeOrCentsCurrency(
                                    cushion.amount,
                                ),
                                basis: engineText.t(
                                    `advisor.sizing.retainedCushionBasis.${cushion.basis}`,
                                ),
                            }),
                        )}
                    </p>
                    {cushion.amount <
                        HARD_RULE_2_MIN_RETAINED_CUSHION_DOLLARS && (
                        <StatusRow
                            title={t(
                                'payoutPlanner.readiness.belowCushionRule',
                                {
                                    minimum: minRetainedCushionText(engineText),
                                    owner,
                                },
                            )}
                            tone={StatusTone.Warn}
                        />
                    )}
                    {isPeakAssumedForState && (
                        <StatusRow
                            title={t('payoutPlanner.peakAssumed')}
                            tone={StatusTone.Neutral}
                        />
                    )}
                    {result.firmMinimumNotice !== null && (
                        <FirmMinimumNotice notice={result.firmMinimumNotice} />
                    )}
                </>
            );
        }
        case PayoutPlannerResultKind.Unreadable: {
            return (
                <StatusRow
                    title={t('payoutPlanner.readiness.unreadable', {
                        reason: writeError(result.reason),
                    })}
                    tone={StatusTone.Fail}
                />
            );
        }
    }
}

function PayoutPlannerTool({ search }: { readonly search: string }) {
    const engineText = useText('propEngine');
    const toolText = useText('propToolPages');
    const { t } = toolText;
    const isPagePending = useIsPagePending();
    const [initialParameters] = useState(() => new URLSearchParams(search));
    const [typedState, setTypedState] = useState(() =>
        decodePayoutPlannerUrlState(initialParameters),
    );
    const [isRequestTyped, setIsRequestTyped] = useState(() =>
        hasPayoutPlannerUrlRequest(initialParameters),
    );
    const [drafts, setDrafts] = useState<PayoutPlannerDrafts>({});
    const {
        rulebook: toolRulebook,
        source,
        status: rulebookStatus,
        userRulebook,
    } = useToolRulebook();
    const rulebook =
        !isPagePending && rulebookStatus === ToolRulebookStatus.Ready
            ? toolRulebook
            : null;
    const owner = rulebookOwnerOf(source);
    const isRulebookFailed = rulebookStatus === ToolRulebookStatus.Failed;
    const isRulebookLoading = rulebook === null && !isRulebookFailed;
    const rulebookRequest =
        rulebook === null ? null : payoutPlannerRulebookRequest(rulebook);
    const state = useMemo(
        (): PayoutPlannerUrlState =>
            isRequestTyped || rulebookRequest === null
                ? typedState
                : { ...typedState, requestSize: rulebookRequest },
        [typedState, isRequestTyped, rulebookRequest],
    );
    const [draftedRulebookRequest, setDraftedRulebookRequest] =
        useState(rulebookRequest);
    if (!isRequestTyped && draftedRulebookRequest !== rulebookRequest) {
        setDraftedRulebookRequest(rulebookRequest);
        setDrafts((current) =>
            withoutDraft(current, PayoutPlannerUrlParameter.RequestSize),
        );
    }
    const asOf = useTodayIsoDate();
    const errors = useMemo(
        () =>
            payoutPlannerFieldErrors({
                drafts,
                state,
                text: toolText,
                today: asOf,
            }),
        [asOf, drafts, state, toolText],
    );
    const isInputValid = errors.size === 0;
    const isRequestSizeValid = !errors.has(
        PayoutPlannerUrlParameter.RequestSize,
    );

    const policy = useMemo(
        () =>
            rulebook === null
                ? null
                : policyFor(state.plan, rulebook, state.stored),
        [state.plan, state.stored, rulebook],
    );
    const result = useMemo(
        () =>
            rulebook === null
                ? null
                : planPayoutReadiness(
                      toolText,
                      engineText,
                      accountInputFor(state, rulebook, asOf),
                  ),
        [toolText, engineText, state, rulebook, asOf],
    );

    const sampleResult = useMemo(
        () =>
            rulebook === null
                ? planPayoutReadiness(
                      toolText,
                      engineText,
                      accountInputFor(
                          typedState,
                          toolRulebook,
                          asOf === '' ? SAMPLE_DAY : asOf,
                      ),
                  )
                : null,
        [asOf, engineText, rulebook, toolRulebook, toolText, typedState],
    );

    const sweepJob = useMemo((): CachedWorkerJob<PayoutSweepRequest> | null => {
        if (policy === null || !isRequestSizeValid) return null;
        const request = sweepRequestFor(
            state.plan,
            state.requestSize,
            policy.spec,
        );
        return { key: payoutSweepCacheKey(request), request };
    }, [policy, isRequestSizeValid, state.plan, state.requestSize]);
    const { state: sweepTask } = useCachedWorkerTask<
        ComputationId.PayoutSweep,
        PayoutSweepRequest
    >({
        createWorker: createPayoutWorker,
        debounceMs: SIM_DEBOUNCE_MS,
        id: ComputationId.PayoutSweep,
        job: sweepJob,
    });

    const outlookJob =
        useMemo((): CachedWorkerJob<PayoutOutlookRequest> | null => {
            if (
                !isInputValid ||
                policy === null ||
                result === null ||
                !isPlanned(result)
            ) {
                return null;
            }
            const request = outlookRequestFor(
                state,
                policy.spec,
                result.kind === PayoutPlannerResultKind.Ready,
                asOf,
            );
            return { key: payoutOutlookCacheKey(request), request };
        }, [policy, result, isInputValid, state, asOf]);
    const { state: outlookTask } = useCachedWorkerTask<
        ComputationId.PayoutOutlook,
        PayoutOutlookRequest
    >({
        createWorker: createPayoutWorker,
        debounceMs: SIM_DEBOUNCE_MS,
        id: ComputationId.PayoutOutlook,
        job: outlookJob,
    });

    const change = (
        patch: Partial<PayoutPlannerUrlState>,
        settled?: PayoutPlannerField,
    ) => {
        if (patch.requestSize !== undefined) setIsRequestTyped(true);
        setTypedState({
            ...typedState,
            ...patch,
            ...(patch.plan !== undefined && { stored: null }),
        });
        if (settled !== undefined)
            setDrafts((current) => withoutDraft(current, settled));
    };
    const sweepBasis = t('payoutPlanner.sweep.basis', { owner });
    const isOutlookShown =
        isInputValid && (result === null || isPlanned(result));

    return (
        <>
            <ToolPageHeading
                ownQuery={encodePayoutPlannerUrlState(
                    state,
                    errors.keys().toArray(),
                )}
                toolId={ToolId.PayoutPlanner}
            />
            <div className="app-prop-calculator__payout-planner flex flex-col gap-6">
                <InputsBesideResults
                    answer={
                        <section aria-labelledby={READINESS_HEADING_ID}>
                            <ToolPanel
                                info={
                                    result === null || !isInputValid
                                        ? undefined
                                        : payoutReadinessNotes(toolText, result)
                                }
                                isComputing={isRulebookLoading}
                                title={t('payoutPlanner.readiness.title')}
                                titleId={READINESS_HEADING_ID}
                            >
                                {rulebook === null || result === null ? (
                                    <RulebookStatusNotice
                                        isFailed={isRulebookFailed}
                                    >
                                        <PendingReadiness
                                            result={sampleResult}
                                        />
                                    </RulebookStatusNotice>
                                ) : isInputValid ? (
                                    <PayoutPlannerReadinessSummary
                                        isPeakAssumed={isPeakAssumed(state)}
                                        owner={owner}
                                        plan={state.plan}
                                        requestSize={state.requestSize}
                                        result={result}
                                    />
                                ) : (
                                    <StatusRow
                                        title={t('payoutPlanner.fixField', {
                                            count: errors.size,
                                        })}
                                        tone={StatusTone.Neutral}
                                    />
                                )}
                            </ToolPanel>
                        </section>
                    }
                    inputs={
                        <section aria-labelledby={INPUTS_HEADING_ID}>
                            <ToolPanel
                                title={t('payoutPlanner.input.title')}
                                titleId={INPUTS_HEADING_ID}
                            >
                                <PayoutPlannerInputs
                                    drafts={drafts}
                                    errors={errors}
                                    onChange={change}
                                    onDraft={(field, text) => {
                                        setDrafts((current) => ({
                                            ...current,
                                            [field]: text,
                                        }));
                                    }}
                                    state={state}
                                    today={asOf}
                                />
                            </ToolPanel>
                        </section>
                    }
                    results={
                        isOutlookShown &&
                        !isRulebookFailed && (
                            <section aria-labelledby={OUTLOOK_HEADING_ID}>
                                <ToolPanel
                                    isComputing={
                                        isRulebookLoading ||
                                        isAwaitingTaskResult(outlookTask)
                                    }
                                    title={t('payoutPlanner.outlook.title')}
                                    titleId={OUTLOOK_HEADING_ID}
                                >
                                    {result === null || !isPlanned(result) ? (
                                        <PendingOutlook result={sampleResult} />
                                    ) : (
                                        <>
                                            <PayoutPlannerOutlookOffThread
                                                task={outlookTask}
                                            />
                                            <PayoutPathList
                                                path={result.path}
                                            />
                                        </>
                                    )}
                                </ToolPanel>
                            </section>
                        )
                    }
                />
                {isRequestSizeValid && !isRulebookFailed && (
                    <section aria-labelledby={SWEEP_HEADING_ID}>
                        <ToolPanel
                            description={
                                isRulebookLoading ? (
                                    <SampledText>{sweepBasis}</SampledText>
                                ) : (
                                    sweepBasis
                                )
                            }
                            info={payoutSweepNotes(
                                toolText,
                                engineText,
                                sweepTask,
                            )}
                            isComputing={
                                isRulebookLoading ||
                                isAwaitingTaskResult(sweepTask)
                            }
                            title={t('payoutPlanner.sweep.title')}
                            titleId={SWEEP_HEADING_ID}
                        >
                            {rulebook === null ? (
                                <PendingSweep owner={owner} plan={state.plan} />
                            ) : (
                                <PayoutSweepOutcome
                                    documentedRequestDollars={
                                        rulebook.payout.requestCents /
                                        CENTS_PER_DOLLAR
                                    }
                                    enteredRequest={state.requestSize}
                                    owner={owner}
                                    plan={state.plan}
                                    task={sweepTask}
                                />
                            )}
                        </ToolPanel>
                    </section>
                )}
                {policy === null && isRulebookFailed ? null : (
                    <section aria-labelledby={ASSUMPTIONS_HEADING_ID}>
                        <PayoutPlannerAssumptions
                            headingId={ASSUMPTIONS_HEADING_ID}
                            isPeakAssumed={isPeakAssumed(state)}
                            isPending={policy === null}
                            isUserRulebook={userRulebook !== null}
                            policy={
                                policy ??
                                policyFor(
                                    state.plan,
                                    toolRulebook,
                                    state.stored,
                                )
                            }
                        />
                    </section>
                )}
            </div>
        </>
    );
}

function payoutReadinessNotes(
    text: ToolPagesText,
    result: PayoutReadinessResult,
): ReactNode {
    if (!isPlanned(result)) return undefined;
    if (result.simStayCeiling === null && result.liveTriggerNote === null) {
        return undefined;
    }
    return (
        <>
            {result.simStayCeiling === null ? null : (
                <p>{simStayCeilingText(text, result.simStayCeiling)}</p>
            )}
            {result.liveTriggerNote === null ? null : (
                <p>{result.liveTriggerNote}</p>
            )}
        </>
    );
}

function PayoutStakeComparisonSummary({
    stakeComparison,
}: {
    stakeComparison: PayoutStakeComparisonOutcome;
}) {
    const engineText = useText('propEngine');
    const { format, t } = useText('propToolPages.payoutPlanner.stake');
    const detailText = useText('propAccountDetail');
    if (isNotModeled(stakeComparison)) {
        return (
            <StatusRow
                title={t(`notModeled.${stakeComparison.reason}`)}
                tone={StatusTone.Neutral}
            />
        );
    }
    const amountWithMargin = ({
        standardError,
        value,
    }: {
        readonly standardError: null | number;
        readonly value: number;
    }) =>
        `${format.currency(value)}${standardErrorText(standardError, format.currency)}`;
    const requestNow = stakeComparison.requestNow.creditInclusive;
    const { liveTransferNotes } = payoutStakeViewOf(
        detailText,
        engineText,
        stakeComparison,
    );
    const continueNow = stakeComparison.continueNow.creditInclusive;
    const { standardError: gapStandardError } = valueGap(
        stakeComparison.continueNow,
        stakeComparison.requestNow,
    );
    const verdict = noiseVerdict(requestNow, continueNow, {
        differenceStandardError: gapStandardError,
        sharedSeed: true,
    });
    return (
        <div className="flex flex-col gap-3">
            <PanelSubheading
                info={
                    <>
                        <p>{t('info')}</p>
                        {liveTransferNotes.map((note, index) => (
                            <p key={String(index)}>{note}</p>
                        ))}
                    </>
                }
            >
                {t('title')}
            </PanelSubheading>
            <StatStrip
                items={[
                    {
                        id: 'request-now',
                        label: t('requestNow', {
                            amount: format.wholeOrCentsCurrency(
                                stakeComparison.requestedAmount,
                            ),
                        }),
                        value: amountWithMargin(requestNow),
                    },
                    {
                        id: 'continue-now',
                        label: t('continueNow'),
                        value: amountWithMargin(continueNow),
                    },
                ]}
            />
            <p className="m-0 text-sm text-ink-muted">
                {t('difference', {
                    amount: `${format.signedCurrency(requestNow.value - continueNow.value)}${standardErrorText(gapStandardError, format.currency)}`,
                    verdict: t(`noise.${verdict}`),
                })}
                .
            </p>
        </div>
    );
}

function payoutSweepNotes(
    { t }: ToolPagesText,
    engineText: EngineText,
    task: WorkerTaskState<never, PayoutSweepResult>,
): ReactNode {
    const optimum =
        task.phase === WorkerTaskPhase.Done &&
        task.result.kind !== PayoutSizeSweepResultKind.NoOptimum
            ? task.result.optimum
            : null;
    return (
        <>
            <p>{t('payoutPlanner.sweep.ranking')}</p>
            {optimum?.creditSensitive === true && (
                <p>{t('payoutPlanner.sweep.creditSensitive')}</p>
            )}
            {optimum?.liveTransfer === undefined ? null : (
                <>
                    <p>{assumptionText(engineText, optimum.liveTransfer)}</p>
                    <p>{t('payoutPlanner.sweep.hazardRanking')}</p>
                </>
            )}
            {optimum?.cumulativePayoutTrigger === undefined ? null : (
                <>
                    <p>
                        {assumptionText(
                            engineText,
                            optimum.cumulativePayoutTrigger,
                        )}
                    </p>
                    <p>{t('payoutPlanner.sweep.triggerRanking')}</p>
                </>
            )}
        </>
    );
}

function PayoutSweepOutcome({
    documentedRequestDollars,
    enteredRequest,
    owner,
    plan,
    task,
}: {
    documentedRequestDollars: number;
    enteredRequest: number;
    owner: RulebookOwner;
    plan: Plan;
    task: WorkerTaskState<never, PayoutSweepResult>;
}) {
    const writeError = useErrorText();
    const text = useText('propToolPages');
    if (task.phase === WorkerTaskPhase.Failed) {
        return (
            <Alert variant="destructive">
                <AlertDescription>{writeError(task.reason)}</AlertDescription>
            </Alert>
        );
    }
    if (task.phase !== WorkerTaskPhase.Done) {
        return <PendingSweep owner={owner} plan={plan} />;
    }
    const { result } = task;
    if (result.kind === PayoutSizeSweepResultKind.NoOptimum) {
        return (
            <StatusRow
                title={writeError(result.issue)}
                tone={StatusTone.Warn}
            />
        );
    }
    const { optimum } = result;
    const documentedSize = effectivePayoutRequest(
        plan,
        documentedRequestDollars,
    );
    const override =
        enteredRequest === documentedRequestDollars
            ? null
            : optimum.personalOverride;
    return (
        <>
            <p className="m-0 text-sm text-ink-muted">
                {[
                    sweepVerdict(text, optimum, documentedSize, owner),
                    sweepLossText(text, optimum.rows, [
                        documentedSize,
                        optimum.winner.requestSize,
                        override?.row.requestSize ?? documentedSize,
                    ]),
                ]
                    .filter((line) => line !== null)
                    .join(' ')}
            </p>
            <SweepTable outcome={{ documentedSize, optimum }} owner={owner} />
            {override === null ||
            override.row.requestSize === enteredRequest ? null : (
                <p className="m-0 text-sm text-ink-muted">
                    {text.t('payoutPlanner.sweep.yourSizeEffective', {
                        effective: text.format.wholeOrCentsCurrency(
                            override.row.requestSize,
                        ),
                        size: text.format.wholeOrCentsCurrency(enteredRequest),
                    })}
                </p>
            )}
            {override?.row.firmMinimumAboveRequest == null ? null : (
                <StatusRow
                    title={sentenceOf(
                        text.t('payoutPlanner.sweep.firmMinimumEntry', {
                            minimum: text.format.wholeOrCentsCurrency(
                                override.row.firmMinimumAboveRequest.minimum,
                            ),
                            requested: text.format.wholeOrCentsCurrency(
                                override.row.firmMinimumAboveRequest.requested,
                            ),
                        }),
                    )}
                    tone={StatusTone.Neutral}
                />
            )}
            {override?.warning == null ? null : (
                <StatusRow
                    title={sentenceOf(
                        text.t('payoutPlanner.sweep.outsideSafeBand', {
                            size: text.format.wholeOrCentsCurrency(
                                enteredRequest,
                            ),
                        }),
                    )}
                    tone={StatusTone.Warn}
                />
            )}
        </>
    );
}

function PendingOutlook({ result }: PendingReadinessProperties) {
    const path = result !== null && isPlanned(result) ? result.path : [];
    return (
        <>
            <PendingOutlookFigures />
            <PayoutPathList isPending path={path} />
        </>
    );
}

function PendingOutlookFigures() {
    const { t } = useText('propToolPages.payoutPlanner.outlook');
    return (
        <StatStrip
            isLoading
            items={[
                {
                    id: 'days-to-next-payout',
                    label: t('daysToPayout'),
                    value: null,
                },
                {
                    id: 'lost-before-next-payout',
                    label: t('lostBeforePayout'),
                    value: null,
                },
            ]}
        />
    );
}

function PendingReadiness({ result }: PendingReadinessProperties) {
    const engineText = useText('propEngine');
    const text = useText('propToolPages');
    const lines =
        result?.kind === PayoutPlannerResultKind.Blocked
            ? blockedLinesOf(text, engineText, result)
            : null;
    return (
        <StatusRow
            detail={
                lines?.detail === undefined ? undefined : (
                    <SampledText>{lines.detail}</SampledText>
                )
            }
            title={
                lines === null ? (
                    <SkeletonText className="w-full max-w-sm" />
                ) : (
                    <SampledText>{lines.title}</SampledText>
                )
            }
            tone={StatusTone.Neutral}
        />
    );
}

function PendingSweep({
    owner,
    plan,
}: {
    readonly owner: RulebookOwner;
    readonly plan: Plan;
}) {
    const { t } = useText('propToolPages.payoutPlanner.sweep');
    return (
        <>
            <p className="m-0 text-sm">
                <SampledText>{t('optimumIsDocumented', { owner })}</SampledText>
            </p>
            <SweepTable
                key={serializePlanId(plan.id)}
                outcome={null}
                owner={owner}
            />
        </>
    );
}

function policyFor(
    plan: Plan,
    rulebook: RulebookParameters,
    stored: PayoutPlannerUrlState['stored'],
): PayoutPolicy {
    const { assumptions, policy } = buildEnginePolicy({
        fundedHorizonDays: DEFAULT_FUNDED_HORIZON_DAYS,
        plan,
        rulebook,
    });
    const spec: DocumentedPolicySpec = {
        enginePolicy: policy,
        rulebook,
        run: {
            maxEvalDays: DEFAULT_MAX_EVAL_DAYS,
            seed: SWEEP_SEED,
            trials: SWEEP_TRIALS,
        },
    };
    return {
        assumptions,
        spec:
            stored === null
                ? spec
                : withPersonalPolicy(spec, {
                      ...stored.policy,
                      payoutRequestOverride: null,
                  }),
    };
}

function RulebookStatusNotice({
    children,
    isFailed,
}: {
    children: ReactNode;
    isFailed: boolean;
}) {
    const { t } = useText('propToolPages.payoutPlanner');
    return isFailed ? (
        <Alert variant="destructive">
            <AlertDescription>{t('rulebookFailed')}</AlertDescription>
        </Alert>
    ) : (
        children
    );
}

function sameFiguresAs(
    row: PayoutSizeSweepRow,
    rows: readonly PayoutSizeSweepRow[],
): PayoutSizeSweepRow | undefined {
    return rows.find(
        (other) =>
            other.requestSize < row.requestSize &&
            creditInclusiveOf(other) === creditInclusiveOf(row) &&
            creditFreeOf(other) === creditFreeOf(row) &&
            other.out.fundedBustProbability === row.out.fundedBustProbability,
    );
}

function sampleWithError(format: (value: number) => string): string {
    return `${format(SAMPLE_AMOUNT)}${standardErrorText(SAMPLE_ERROR, format)}`;
}

function standardErrorText(
    standardError: null | number,
    format: (value: number) => string,
): string {
    return standardError === null ? '' : withMargin('', format(standardError));
}

function StoredAccountFacts({
    onRemove,
    stored,
}: {
    onRemove: () => void;
    stored: PayoutPlannerStoredAccount;
}) {
    const text = useText('propToolPages');
    const { t } = text;
    return (
        <div className="flex flex-col gap-3 border-t border-border pt-4">
            <PanelSubheading info={t('payoutPlanner.stored.info')}>
                {t('payoutPlanner.stored.title')}
            </PanelSubheading>
            <DetailList
                items={storedAccountRows(text, stored)}
                label={t('payoutPlanner.stored.title')}
            />
            <div>
                <Button
                    onClick={onRemove}
                    size="sm"
                    type="button"
                    variant="outline"
                >
                    {t('payoutPlanner.stored.remove')}
                </Button>
            </div>
        </div>
    );
}

function sweepRequestFor(
    plan: Plan,
    requestSize: PayoutPlannerUrlState['requestSize'],
    spec: DocumentedPolicySpec,
): PayoutSweepRequest {
    return {
        firmId: plan.id.firm,
        personalOverrideRequest: requestSize,
        planSerial: serializePlanId(plan.id),
        spec,
    };
}

function sweepRowTags(
    row: PayoutSizeSweepRow,
    outcome: null | SweepOutcome,
): SweepTag[] {
    if (outcome === null) return [];
    const { documentedSize, optimum } = outcome;
    return [
        ...(row.requestSize === documentedSize ? [SweepTag.Documented] : []),
        ...(row.requestSize === optimum.winner.requestSize
            ? [SweepTag.Optimum]
            : []),
    ];
}

function SweepTable({
    outcome,
    owner,
}: {
    outcome: null | SweepOutcome;
    owner: RulebookOwner;
}) {
    const { format, t } = useText('propToolPages.payoutPlanner.sweep');
    const isTransferPriced =
        outcome !== null &&
        (outcome.optimum.liveTransfer !== undefined ||
            outcome.optimum.cumulativePayoutTrigger !== undefined);
    return (
        <DataTable
            caption={t('caption')}
            columns={[
                {
                    accessorFn: (row) => row.requestSize,
                    cell: ({ row: { original: row } }) => {
                        const twin = sameFiguresAs(
                            row,
                            outcome?.optimum.rows ?? [],
                        );
                        return (
                            <>
                                <span className="flex flex-wrap items-center gap-2">
                                    {format.wholeOrCentsCurrency(
                                        row.requestSize,
                                    )}
                                    {sweepRowTags(row, outcome).map((tag) => (
                                        <Badge key={tag}>
                                            {t(`tag.${tag}`, { owner })}
                                        </Badge>
                                    ))}
                                </span>
                                {row.firmMinimumAboveRequest === null ? null : (
                                    <div className="text-xs font-normal">
                                        {sentenceOf(
                                            t('firmMinimum', {
                                                minimum:
                                                    format.wholeOrCentsCurrency(
                                                        row
                                                            .firmMinimumAboveRequest
                                                            .minimum,
                                                    ),
                                                requested:
                                                    format.wholeOrCentsCurrency(
                                                        row
                                                            .firmMinimumAboveRequest
                                                            .requested,
                                                    ),
                                            }),
                                        )}
                                    </div>
                                )}
                                {row.requestedSizes.length > 1 ? (
                                    <div className="text-xs font-normal">
                                        {t('covers', {
                                            sizes: row.requestedSizes
                                                .map((size) =>
                                                    format.wholeOrCentsCurrency(
                                                        size,
                                                    ),
                                                )
                                                .join(', '),
                                        })}
                                    </div>
                                ) : null}
                                {twin === undefined ? null : (
                                    <div className="text-xs font-normal text-ink-muted">
                                        {t('sameAs', {
                                            size: format.wholeOrCentsCurrency(
                                                twin.requestSize,
                                            ),
                                        })}
                                    </div>
                                )}
                            </>
                        );
                    },
                    header: t('requestSize'),
                    id: SweepColumn.RequestSize,
                    meta: { isRowHeader: true },
                },
                {
                    accessorFn: creditInclusiveOf,
                    cell: ({ row: { original: row } }) =>
                        `${format.currency(creditInclusiveOf(row))}${standardErrorText(
                            creditInclusiveStandardErrorOf(row),
                            format.currency,
                        )}`,
                    header: t('creditInclusive'),
                    id: SweepColumn.CreditInclusive,
                    meta: {
                        cardPriority: DataTableCardPriority.Main,
                        kind: DataTableColumnKind.Number,
                        pending: () => (
                            <SampledText>
                                {sampleWithError(format.currency)}
                            </SampledText>
                        ),
                    },
                },
                {
                    accessorFn: (row) => row.out.fundedBustProbability,
                    cell: ({ row: { original: row } }) =>
                        `${shareOfTrialsText(
                            format,
                            row.out,
                            row.out.fundedBustProbability,
                        )}${standardErrorText(
                            simulatedShareError(
                                row.out.fundedBustProbability,
                                row.out.estimates.fundedBustProbability
                                    .standardError,
                            ),
                            format.percent,
                        )}`,
                    header: t('bustProbability'),
                    id: SweepColumn.BustProbability,
                    meta: {
                        cardPriority: DataTableCardPriority.Main,
                        kind: DataTableColumnKind.Number,
                    },
                },
                {
                    accessorFn: creditFreeOf,
                    cell: ({ row: { original: row } }) =>
                        `${format.currency(creditFreeOf(row))}${standardErrorText(
                            creditFreeStandardErrorOf(row),
                            format.currency,
                        )}`,
                    header: t('creditFree'),
                    id: SweepColumn.CreditFree,
                    meta: { kind: DataTableColumnKind.Number },
                },
                ...(isTransferPriced
                    ? [
                          {
                              accessorFn: (row: PayoutSizeSweepRow) =>
                                  row.out.liveTransferProbability,
                              cell: ({
                                  row: { original: row },
                              }: {
                                  row: { original: PayoutSizeSweepRow };
                              }) =>
                                  shareOfTrialsText(
                                      format,
                                      row.out,
                                      row.out.liveTransferProbability,
                                  ),
                              header: t('sentLive'),
                              id: SweepColumn.SentLive,
                              meta: { kind: DataTableColumnKind.Number },
                          },
                      ]
                    : []),
            ]}
            data={[...(outcome?.optimum.rows ?? [])]}
            initialSorting={[{ desc: false, id: SweepColumn.RequestSize }]}
            isLoading={outcome === null}
            kind={DataTableKind.Comparison}
            rowId={(row) => String(row.requestSize)}
            skeletonRows={PENDING_SWEEP_SIZES}
        />
    );
}

function withoutDraft(
    drafts: PayoutPlannerDrafts,
    field: PayoutPlannerField,
): PayoutPlannerDrafts {
    if (drafts[field] === undefined) return drafts;
    const { [field]: _settled, ...others } = drafts;
    return others;
}

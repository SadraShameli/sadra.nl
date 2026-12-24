'use client';

import { CircleAlert, CircleCheck } from 'lucide-react';
import { type ReactNode, useMemo, useState } from 'react';

import { DEFAULT_FUNDED_HORIZON_DAYS } from '~/app/[locale]/(dashboard)/profile/prop-calculator/_components/calculatorReducer';
import { ComputationId } from '~/app/[locale]/(dashboard)/profile/prop-calculator/_components/ComputationId';
import FirmPlanPicker from '~/app/[locale]/(dashboard)/profile/prop-calculator/_components/FirmPlanPicker';
import {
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
    parsePayoutPlannerBalance,
    parsePayoutPlannerCount,
    parsePayoutPlannerDate,
    parsePayoutPlannerOptionalDollars,
    payoutPlannerRulebookRequest,
    type PayoutPlannerUrlState,
} from '~/app/[locale]/(dashboard)/profile/prop-calculator/_components/payoutPlanner/payoutPlannerUrlState';
import {
    SAMPLE_AMOUNT,
    SAMPLE_COUNT,
    SAMPLE_ERROR,
    SAMPLE_SHARE,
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
import { type AssumptionView } from '~/app/[locale]/(dashboard)/profile/prop-calculator/accounts/_components/advice/adviceViewModel';
import { AssumptionsList } from '~/app/[locale]/(dashboard)/profile/prop-calculator/accounts/_components/advice/AssumptionsList';
import { DetailList } from '~/components/DetailList';
import { InfoNote } from '~/components/InfoNote';
import { InputsBesideResults } from '~/components/InputsBesideResults';
import { LabelWithInfo } from '~/components/LabelWithInfo';
import { PanelSubheading } from '~/components/PanelSubheading';
import { useIsPagePending } from '~/components/PendingPage';
import { SampledSentence, SampledText } from '~/components/SampledText';
import { StatStrip } from '~/components/StatStrip';
import { StatusRow, StatusTone } from '~/components/StatusRow';
import { ToolPanel } from '~/components/ToolPanel';
import { Alert, AlertDescription } from '~/components/ui/alert';
import { Badge } from '~/components/ui/badge';
import { Button } from '~/components/ui/button';
import { DataTable, DataTableKind } from '~/components/ui/data-table';
import { Field, FieldError, FieldLabel } from '~/components/ui/field';
import InfoPopover from '~/components/ui/info-popover';
import { Input } from '~/components/ui/input';
import { IsoDatePicker } from '~/components/ui/iso-date-picker';
import { Skeleton, SkeletonText } from '~/components/ui/skeleton';
import {
    type LocaleFormat,
    simulatedShareError,
} from '~/lib/i18n/LocaleFormat';
import { useErrorText, useText } from '~/lib/i18n/useText';
import {
    ALL_FIRMS,
    CENTS_PER_DOLLAR,
    DrawdownKind,
    effectivePayoutRequest,
    payoutInputsRead,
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
    type PayoutSizeSweepOptimum,
    PayoutSizeSweepResultKind,
    type PayoutSizeSweepRow,
    personalPayoutOverrideWarningText,
    type RulebookParameters,
    StartBasis,
} from '~/lib/prop-calculator/advisor';
import {
    conservativeGapStandardError,
    type PayoutStakeComparisonOutcome,
    type ValueNotModeledResult,
    ValueResultKind,
} from '~/lib/prop-calculator/advisor/value';
import { type EngineText } from '~/lib/prop-calculator/EngineText';
import { shareOfTrialsText } from '~/lib/prop-calculator/simulator';
import { noiseVerdict } from '~/lib/prop-calculator/stats';
import { PayoutPlannerUrlParameter } from '~/lib/schemas/payoutPlannerUrlParameter';

const INPUTS_HEADING_ID = 'payout-planner-inputs-heading';
const OUTLOOK_HEADING_ID = 'payout-planner-outlook-heading';
const READINESS_HEADING_ID = 'payout-planner-readiness-heading';
const SWEEP_HEADING_ID = 'payout-planner-sweep-heading';
const ASSUMPTIONS_HEADING_ID = 'payout-planner-assumptions-heading';
const MID_SIZE_BAND_MIN = 1000;
const MID_SIZE_BAND_MAX = 2000;
const PENDING_SWEEP_SIZES = 7;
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

type FieldValidityChange = (
    field: PayoutPlannerUrlParameter,
    isValid: boolean,
) => void;

interface PayoutPolicy {
    readonly assumptions: readonly Assumption[];
    readonly spec: DocumentedPolicySpec;
}

type PayoutReadinessResult = ReturnType<typeof planPayoutReadiness>;

interface PendingReadinessProperties {
    readonly result: null | PayoutReadinessResult;
}

interface SweepNote {
    readonly id: string;
    readonly text: string;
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

function assumptionViewOf(
    engineText: EngineText,
    assumption: Assumption,
): AssumptionView {
    return {
        bias: assumption.bias,
        text: assumptionText(engineText, assumption),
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

function creditInclusiveFigureText(
    format: LocaleFormat,
    row: PayoutSizeSweepRow,
): string {
    return `${format.wholeOrCentsCurrency(creditInclusiveOf(row))}${standardErrorText(creditInclusiveStandardErrorOf(row), format.wholeOrCentsCurrency)}`;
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
            title={
                <span className="block first-letter:uppercase">
                    {payoutFirmMinimumMessage(text, notice)}
                </span>
            }
            tone={StatusTone.Warn}
        />
    );
}

function invalidFieldsWith(
    current: ReadonlySet<PayoutPlannerUrlParameter>,
    field: PayoutPlannerUrlParameter,
    isValid: boolean,
): ReadonlySet<PayoutPlannerUrlParameter> {
    if (current.has(field) !== isValid) return current;
    const next = new Set(current);
    if (isValid) next.delete(field);
    else next.add(field);
    return next;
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

function midSizeNotes(
    { format, t }: ToolPagesText,
    documented: PayoutSizeSweepRow,
    winner: PayoutSizeSweepRow,
): SweepNote[] {
    const isMidSize = (row: PayoutSizeSweepRow) =>
        row.requestSize >= MID_SIZE_BAND_MIN &&
        row.requestSize <= MID_SIZE_BAND_MAX;
    return isMidSize(documented) || isMidSize(winner)
        ? [
              {
                  id: 'mid-size',
                  text: t('payoutPlanner.sweep.midSize', {
                      from: format.wholeOrCentsCurrency(MID_SIZE_BAND_MIN),
                      to: format.wholeOrCentsCurrency(MID_SIZE_BAND_MAX),
                  }),
              },
          ]
        : [];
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
            return `${t('payoutPlanner.outlook.inDays', { days: format.fixed(value, 1) })}${standardErrorText(standardError, (error) => format.fixed(error, 1))}`;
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

function payoutOutlookNotes(
    { t }: ToolPagesText,
    engineText: EngineText,
    task: WorkerTaskState<never, PayoutOutlookResult>,
): ReactNode {
    if (task.phase !== WorkerTaskPhase.Done) return undefined;
    const { cumulativePayoutTrigger, stakeComparison } = task.result;
    if (cumulativePayoutTrigger === undefined) return undefined;
    const isTriggerInStake =
        stakeComparison !== null && !isNotModeled(stakeComparison);
    return (
        <>
            {isTriggerInStake ? null : (
                <p>{assumptionText(engineText, cumulativePayoutTrigger)}</p>
            )}
            <p>{t('payoutPlanner.outlook.pastPayoutsNotCounted')}</p>
        </>
    );
}

function PayoutPlannerAssumptions({
    headingId,
    isPeakAssumed: isPeakAssumedForState,
    isPending,
    policy,
}: {
    headingId: string;
    isPeakAssumed: boolean;
    isPending: boolean;
    policy: PayoutPolicy;
}) {
    const engineText = useText('propEngine');
    const { format, t } = useText('propToolPages.payoutPlanner');
    const { funded, payout, strategy } = policy.spec.rulebook;
    const { fundedHorizonDays } = policy.spec.enginePolicy;
    const { seed, trials } = policy.spec.run;
    const views = [
        ...(isPeakAssumedForState
            ? [{ bias: AssumptionBias.Optimistic, text: t('peakAssumed') }]
            : []),
        ...policy.assumptions.map((assumption) =>
            assumptionViewOf(engineText, assumption),
        ),
    ];
    const writeLead = (write: (figure: string) => string) =>
        t('assumptions.lead', {
            cushion: write(
                format.wholeOrCentsCurrency(
                    payout.retainedCushionCents / CENTS_PER_DOLLAR,
                ),
            ),
            horizon: String(fundedHorizonDays),
            ratio: write(format.exact(strategy.rr)),
            risk: write(
                format.wholeOrCentsCurrency(
                    funded.riskCents / CENTS_PER_DOLLAR,
                ),
            ),
            seed: String(seed),
            takeProfit: write(
                format.wholeOrCentsCurrency(
                    funded.takeProfitCents / CENTS_PER_DOLLAR,
                ),
            ),
            trades: write(String(funded.tradesPerDayMax)),
            trials: String(trials),
            winrate: write(format.percent(strategy.winrate)),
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
            {isPending ? (
                <ul className="flex flex-col gap-1 text-sm">
                    {views.map(({ bias, text }) => (
                        <li key={text}>
                            <SampledText>{text}</SampledText>{' '}
                            <Badge>
                                <SampledText>{bias}</SampledText>
                            </Badge>
                        </li>
                    ))}
                </ul>
            ) : (
                <AssumptionsList assumptions={views} />
            )}
        </ToolPanel>
    );
}

function PayoutPlannerCountField({
    field,
    id,
    info,
    invalidText,
    label,
    onValid,
    onValidityChange,
    value,
}: {
    field: PayoutPlannerUrlParameter;
    id: string;
    info?: string;
    invalidText: string;
    label: string;
    onValid: (value: number) => void;
    onValidityChange: FieldValidityChange;
    value: number;
}) {
    const [text, setText] = useState(() => String(value));
    const isInvalid = parsePayoutPlannerCount(text) === null;
    const hintId = `${id}-hint`;
    return (
        <Field data-invalid={isInvalid}>
            <LabelWithInfo htmlFor={id} info={info} label={label} />
            <Input
                aria-describedby={isInvalid ? hintId : undefined}
                aria-invalid={isInvalid}
                id={id}
                inputMode="numeric"
                onChange={(event) => {
                    setText(event.target.value);
                    const parsed = parsePayoutPlannerCount(event.target.value);
                    onValidityChange(field, parsed !== null);
                    if (parsed !== null) onValid(parsed);
                }}
                type="number"
                value={text}
            />
            {isInvalid ? (
                <FieldError id={hintId}>{invalidText}</FieldError>
            ) : null}
        </Field>
    );
}

function PayoutPlannerDollarField<T extends number>({
    allowEmpty = false,
    field,
    id,
    info,
    invalidText,
    label,
    onValid,
    onValidityChange,
    parse,
    value,
}: {
    allowEmpty?: boolean;
    field: PayoutPlannerUrlParameter;
    id: string;
    info?: string;
    invalidText: string;
    label: string;
    onValid: (value: null | T) => void;
    onValidityChange: FieldValidityChange;
    parse: (raw: string) => null | T;
    value: null | T;
}) {
    const [text, setText] = useState(() =>
        value === null ? '' : String(value),
    );
    const isEmpty = text.trim() === '';
    const isInvalid = !(allowEmpty && isEmpty) && parse(text) === null;
    const hintId = `${id}-hint`;
    return (
        <Field data-invalid={isInvalid}>
            <LabelWithInfo htmlFor={id} info={info} label={label} />
            <Input
                aria-describedby={isInvalid ? hintId : undefined}
                aria-invalid={isInvalid}
                id={id}
                inputMode="decimal"
                onChange={(event) => {
                    setText(event.target.value);
                    if (allowEmpty && event.target.value.trim() === '') {
                        onValidityChange(field, true);
                        onValid(null);
                        return;
                    }
                    const parsed = parse(event.target.value);
                    onValidityChange(field, parsed !== null);
                    if (parsed !== null) onValid(parsed);
                }}
                type="number"
                value={text}
            />
            {isInvalid ? (
                <FieldError id={hintId}>{invalidText}</FieldError>
            ) : null}
        </Field>
    );
}

function PayoutPlannerInputs({
    onChange,
    onValidityChange,
    requestFieldKey,
    state,
}: {
    onChange: (patch: Partial<PayoutPlannerUrlState>) => void;
    onValidityChange: FieldValidityChange;
    requestFieldKey: string;
    state: PayoutPlannerUrlState;
}) {
    const { t } = useText('propToolPages.payoutPlanner.input');
    const firm = ALL_FIRMS.find((candidate) =>
        candidate.plans.includes(state.plan),
    );
    const read = payoutInputsRead(state.plan, state.payoutsTaken);
    return (
        <div className="flex flex-col gap-4">
            {firm === undefined ? null : (
                <FirmPlanPicker
                    firm={firm}
                    firms={ALL_FIRMS}
                    onFirmChange={(next) => {
                        const [first] = next.plans;
                        if (first !== undefined) onChange({ plan: first });
                    }}
                    onPlanChange={(plan) => {
                        onChange({ plan });
                    }}
                    plan={state.plan}
                />
            )}
            <PayoutPlannerDollarField
                field={PayoutPlannerUrlParameter.Balance}
                id="payout-planner-balance"
                invalidText={t('balanceInvalid')}
                label={t('balance')}
                onValid={(balance) => {
                    if (balance !== null) onChange({ balance });
                }}
                onValidityChange={onValidityChange}
                parse={parsePayoutPlannerBalance}
                value={state.balance}
            />
            <PayoutPlannerDollarField
                allowEmpty
                field={PayoutPlannerUrlParameter.Peak}
                id="payout-planner-peak"
                invalidText={t('peakInvalid')}
                label={t('peak')}
                onValid={(peak) => {
                    onChange({ peak });
                }}
                onValidityChange={onValidityChange}
                parse={parsePayoutPlannerOptionalDollars}
                value={state.peak}
            />
            <PayoutPlannerDollarField
                field={PayoutPlannerUrlParameter.RequestSize}
                id="payout-planner-request"
                invalidText={t('requestSizeInvalid')}
                key={requestFieldKey}
                label={t('requestSize')}
                onValid={(requestSize) => {
                    if (requestSize !== null) onChange({ requestSize });
                }}
                onValidityChange={onValidityChange}
                parse={parsePayoutPlannerBalance}
                value={state.requestSize}
            />
            <div className="grid gap-4 md:grid-cols-2">
                <PayoutPlannerCountField
                    field={PayoutPlannerUrlParameter.Payouts}
                    id="payout-planner-payouts-taken"
                    invalidText={t('payoutsTakenInvalid')}
                    label={t('payoutsTaken')}
                    onValid={(payoutsTaken) => {
                        onChange({ payoutsTaken });
                    }}
                    onValidityChange={onValidityChange}
                    value={state.payoutsTaken}
                />
                <PayoutPlannerCountField
                    field={PayoutPlannerUrlParameter.QualifyingDays}
                    id="payout-planner-qualifying-days"
                    info={t('qualifyingDaysInfo')}
                    invalidText={t('qualifyingDaysInvalid')}
                    label={t('qualifyingDays')}
                    onValid={(qualifyingDaysSinceLastPayout) => {
                        onChange({ qualifyingDaysSinceLastPayout });
                    }}
                    onValidityChange={onValidityChange}
                    value={state.qualifyingDaysSinceLastPayout}
                />
            </div>
            {read.firstFundedTradeOn ? (
                <Field>
                    <FieldLabel htmlFor="payout-planner-first-funded-trade-on">
                        {t('firstFundedTradeOn')}
                    </FieldLabel>
                    <IsoDatePicker
                        id="payout-planner-first-funded-trade-on"
                        onChange={(isoDate) => {
                            onChange({
                                firstFundedTradeOn:
                                    parsePayoutPlannerDate(isoDate),
                            });
                        }}
                        value={state.firstFundedTradeOn}
                    />
                </Field>
            ) : null}
            {read.lastPayoutBalance ? (
                <PayoutPlannerDollarField
                    allowEmpty
                    field={PayoutPlannerUrlParameter.BalanceAtLastPayout}
                    id="payout-planner-balance-at-last-payout"
                    info={t('balanceAtLastPayoutInfo')}
                    invalidText={t('balanceInvalid')}
                    label={t('balanceAtLastPayout')}
                    onValid={(balanceAtLastPayout) => {
                        onChange({ balanceAtLastPayout });
                    }}
                    onValidityChange={onValidityChange}
                    parse={parsePayoutPlannerBalance}
                    value={state.balanceAtLastPayout}
                />
            ) : null}
            {read.cycleBestDayProfit ? (
                <PayoutPlannerDollarField
                    allowEmpty
                    field={PayoutPlannerUrlParameter.CycleBestDayProfit}
                    id="payout-planner-cycle-best-day"
                    info={t('cycleBestDayInfo')}
                    invalidText={t('cycleBestDayInvalid')}
                    label={t('cycleBestDay')}
                    onValid={(cycleBestDayProfit) => {
                        onChange({ cycleBestDayProfit });
                    }}
                    onValidityChange={onValidityChange}
                    parse={parsePayoutPlannerOptionalDollars}
                    value={state.cycleBestDayProfit}
                />
            ) : null}
            <PayoutPlannerDollarField
                allowEmpty
                field={PayoutPlannerUrlParameter.FloorAtLastPayout}
                id="payout-planner-floor-at-last-payout"
                invalidText={t('floorInvalid')}
                label={t('floor')}
                onValid={(floorAtLastPayout) => {
                    onChange({ floorAtLastPayout });
                }}
                onValidityChange={onValidityChange}
                parse={parsePayoutPlannerOptionalDollars}
                value={state.floorAtLastPayout}
            />
            <Field>
                <FieldLabel htmlFor="payout-planner-last-payout-on">
                    {t(
                        read.lastPayoutOn
                            ? 'lastPayoutOnNeeded'
                            : 'lastPayoutOn',
                    )}
                </FieldLabel>
                <IsoDatePicker
                    id="payout-planner-last-payout-on"
                    onChange={(isoDate) => {
                        onChange({
                            lastPayoutOn: parsePayoutPlannerDate(isoDate),
                        });
                    }}
                    value={state.lastPayoutOn}
                />
            </Field>
            {state.stored === null ? null : (
                <StoredAccountFacts
                    onRemove={() => {
                        onChange({ stored: null });
                    }}
                    stored={state.stored}
                />
            )}
        </div>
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
    const { projection, stakeComparison } = task.result;
    const timingKind = nextPayoutTimingOf(projection).kind;
    const lostProbabilityText =
        projection.accountLostBeforeFirstPayoutProbability === null
            ? t('payoutPlanner.outlook.notApplicable')
            : format.simulatedShare(
                  projection.accountLostBeforeFirstPayoutProbability,
                  projection.trials,
              );
    const lostStandardErrorText = standardErrorText(
        projection.accountLostBeforeFirstPayoutStandardError === 0
            ? null
            : projection.accountLostBeforeFirstPayoutStandardError,
        format.percent,
    );
    return (
        <div className="flex flex-col gap-3">
            <StatStrip
                items={[
                    {
                        caption: nextPayoutEvidenceText(engineText, projection),
                        id: 'days-to-next-payout',
                        label:
                            timingKind === NextPayoutTimingKind.InDays
                                ? t(
                                      'payoutPlanner.outlook.daysToPayoutAmongPaying',
                                      {
                                          amongPaying: engineText.t(
                                              'advisor.nextPayout.amongPaying',
                                          ),
                                      },
                                  )
                                : t('payoutPlanner.outlook.daysToPayout'),
                        value: nextPayoutDaysText(text, engineText, projection),
                    },
                    ...(timingKind === NextPayoutTimingKind.AlreadyEligible
                        ? []
                        : [
                              {
                                  id: 'lost-before-next-payout',
                                  label: t(
                                      'payoutPlanner.outlook.lostBeforePayout',
                                  ),
                                  value: `${lostProbabilityText}${lostStandardErrorText}`,
                              },
                          ]),
                ]}
            />
            {stakeComparison === null ? null : (
                <PayoutStakeComparisonSummary
                    stakeComparison={stakeComparison}
                />
            )}
        </div>
    );
}

function PayoutPlannerOutlookSection({
    outlookTask,
    result,
}: {
    outlookTask: WorkerTaskState<never, PayoutOutlookResult>;
    result: PayoutReadinessResult;
}) {
    const text = useText('propToolPages');
    if (!isPlanned(result)) {
        return (
            <InfoNote>
                {text.t(
                    result.kind === PayoutPlannerResultKind.NeedsInput
                        ? 'payoutPlanner.outlook.inputFirst'
                        : 'payoutPlanner.outlook.snapshotFirst',
                )}
            </InfoNote>
        );
    }
    return (
        <div className="flex flex-col gap-3 text-sm">
            <ul className="flex flex-col gap-1.5">
                {result.path.map((step) => (
                    <li
                        className="flex items-start gap-2 text-foreground"
                        key={step.gate}
                    >
                        {step.satisfied ? (
                            <CircleCheck
                                aria-hidden="true"
                                className="mt-0.5 size-4 shrink-0"
                            />
                        ) : (
                            <CircleAlert
                                aria-hidden="true"
                                className="mt-0.5 size-4 shrink-0"
                            />
                        )}
                        <span className="first-letter:uppercase">
                            {payoutPathStepText(text, step)}
                        </span>
                    </li>
                ))}
            </ul>
            <PayoutPlannerOutlookOffThread task={outlookTask} />
        </div>
    );
}

function PayoutPlannerReadinessSummary({
    isPeakAssumed: isPeakAssumedForState,
    result,
}: {
    isPeakAssumed: boolean;
    result: PayoutReadinessResult;
}) {
    const engineText = useText('propEngine');
    const text = useText('propToolPages');
    const { format, t, writeError } = text;
    switch (result.kind) {
        case PayoutPlannerResultKind.Blocked: {
            return (
                <div className="flex flex-col gap-2 text-sm">
                    <StatusRow
                        detail={
                            <span className="block first-letter:uppercase">
                                {result.waitText}
                            </span>
                        }
                        title={
                            <span className="block first-letter:uppercase">
                                {payoutBlockReasonText(
                                    text,
                                    engineText,
                                    result.readiness.reason,
                                )}
                            </span>
                        }
                        tone={StatusTone.Warn}
                    />
                    {result.firmMinimumNotice !== null && (
                        <FirmMinimumNotice notice={result.firmMinimumNotice} />
                    )}
                </div>
            );
        }
        case PayoutPlannerResultKind.Implausible: {
            return (
                <div className="flex flex-col gap-2">
                    {result.issues.map((issue) => (
                        <StatusRow
                            key={issue.field}
                            title={writeError(issue.message)}
                            tone={StatusTone.Warn}
                        />
                    ))}
                </div>
            );
        }
        case PayoutPlannerResultKind.NeedsInput: {
            return (
                <div className="flex flex-col gap-2">
                    {result.missing.map((missing) => (
                        <StatusRow
                            key={missing}
                            title={payoutMissingInputText(text, missing)}
                            tone={StatusTone.Warn}
                        />
                    ))}
                </div>
            );
        }
        case PayoutPlannerResultKind.Ready: {
            const requested = format.wholeOrCentsCurrency(
                result.readiness.requestedAmount,
            );
            const cushion = result.retainedCushion;
            return (
                <div className="flex flex-col gap-3 text-sm">
                    <StatStrip
                        items={[
                            {
                                id: 'payout-request',
                                label: t(
                                    'payoutPlanner.readiness.payoutRequest',
                                ),
                                value: requested,
                            },
                            {
                                id: 'net-after-split',
                                label: t(
                                    'payoutPlanner.readiness.netAfterSplit',
                                    {
                                        amount: requested,
                                    },
                                ),
                                value: format.wholeOrCentsCurrency(
                                    result.netAfterSplit,
                                ),
                            },
                        ]}
                    />
                    <p className="m-0 text-muted-foreground">
                        {t('payoutPlanner.readiness.cushionKept', {
                            amount: format.wholeOrCentsCurrency(cushion.amount),
                            basis: engineText.t(
                                `advisor.sizing.retainedCushionBasis.${cushion.basis}`,
                            ),
                        })}
                    </p>
                    {cushion.amount <
                        HARD_RULE_2_MIN_RETAINED_CUSHION_DOLLARS && (
                        <StatusRow
                            title={t(
                                'payoutPlanner.readiness.belowCushionRule',
                                {
                                    minimum: minRetainedCushionText(engineText),
                                },
                            )}
                            tone={StatusTone.Warn}
                        />
                    )}
                    {isPeakAssumedForState && (
                        <StatusRow
                            title={t('payoutPlanner.peakAssumed')}
                            tone={StatusTone.Warn}
                        />
                    )}
                    {result.firmMinimumNotice !== null && (
                        <FirmMinimumNotice notice={result.firmMinimumNotice} />
                    )}
                    <InfoNote
                        info={t('payoutPlanner.readiness.maximumInfo')}
                        infoTitle={t('payoutPlanner.readiness.maximumTitle')}
                    >
                        {t('payoutPlanner.readiness.maximum', {
                            amount: format.wholeOrCentsCurrency(
                                result.ruleCappedWithdrawable,
                            ),
                        })}
                    </InfoNote>
                </div>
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
    const [invalidFields, setInvalidFields] = useState<
        ReadonlySet<PayoutPlannerUrlParameter>
    >(() => new Set());
    const isInputValid = invalidFields.size === 0;
    const isRequestSizeValid = !invalidFields.has(
        PayoutPlannerUrlParameter.RequestSize,
    );
    const { rulebook: toolRulebook, status: rulebookStatus } =
        useToolRulebook();
    const rulebook =
        !isPagePending && rulebookStatus === ToolRulebookStatus.Ready
            ? toolRulebook
            : null;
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
    const rulebookRequestKey = String(rulebookRequest);
    const [requestFieldKey, setRequestFieldKey] = useState(rulebookRequestKey);
    if (!isRequestTyped && requestFieldKey !== rulebookRequestKey) {
        setRequestFieldKey(rulebookRequestKey);
        setInvalidFields((current) =>
            invalidFieldsWith(
                current,
                PayoutPlannerUrlParameter.RequestSize,
                true,
            ),
        );
    }
    const asOf = useTodayIsoDate();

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

    const changeValidity: FieldValidityChange = (field, isValid) => {
        setInvalidFields((current) =>
            invalidFieldsWith(current, field, isValid),
        );
    };

    const change = (patch: Partial<PayoutPlannerUrlState>) => {
        if (patch.requestSize !== undefined) setIsRequestTyped(true);
        const next = {
            ...typedState,
            ...patch,
            ...(patch.plan !== undefined && { stored: null }),
        };
        setTypedState(next);
        setInvalidFields((current) => readFieldsOf(current, next));
    };

    return (
        <>
            <ToolPageHeading
                ownQuery={encodePayoutPlannerUrlState(state, [
                    ...invalidFields,
                ])}
                toolId={ToolId.PayoutPlanner}
            />
            <InputsBesideResults
                className="app-prop-calculator__payout-planner mb-10"
                inputs={
                    <section aria-labelledby={INPUTS_HEADING_ID}>
                        <ToolPanel
                            title={t('payoutPlanner.input.title')}
                            titleId={INPUTS_HEADING_ID}
                        >
                            <PayoutPlannerInputs
                                onChange={change}
                                onValidityChange={changeValidity}
                                requestFieldKey={requestFieldKey}
                                state={state}
                            />
                        </ToolPanel>
                    </section>
                }
                results={
                    <>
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
                                        result={result}
                                    />
                                ) : (
                                    <StatusRow
                                        title={t('payoutPlanner.fixField')}
                                        tone={StatusTone.Warn}
                                    />
                                )}
                            </ToolPanel>
                        </section>
                        <section aria-labelledby={OUTLOOK_HEADING_ID}>
                            <ToolPanel
                                info={
                                    result === null || !isInputValid
                                        ? undefined
                                        : payoutOutlookNotes(
                                              toolText,
                                              engineText,
                                              outlookTask,
                                          )
                                }
                                isComputing={
                                    isRulebookLoading ||
                                    (isInputValid &&
                                        result !== null &&
                                        isPlanned(result) &&
                                        isAwaitingTaskResult(outlookTask))
                                }
                                title={t('payoutPlanner.outlook.title')}
                                titleId={OUTLOOK_HEADING_ID}
                            >
                                {result === null ? (
                                    <RulebookStatusNotice
                                        isFailed={isRulebookFailed}
                                    >
                                        <PendingOutlook result={sampleResult} />
                                    </RulebookStatusNotice>
                                ) : isInputValid ? (
                                    <PayoutPlannerOutlookSection
                                        outlookTask={outlookTask}
                                        result={result}
                                    />
                                ) : (
                                    <StatusRow
                                        title={t('payoutPlanner.fixField')}
                                        tone={StatusTone.Warn}
                                    />
                                )}
                            </ToolPanel>
                        </section>
                        <section aria-labelledby={SWEEP_HEADING_ID}>
                            <ToolPanel
                                description={t('payoutPlanner.sweep.basis')}
                                info={
                                    rulebook === null ||
                                    !isRequestSizeValid ? undefined : (
                                        <PayoutSweepNotes task={sweepTask} />
                                    )
                                }
                                isComputing={
                                    isRulebookLoading ||
                                    (rulebook !== null &&
                                        isRequestSizeValid &&
                                        isAwaitingTaskResult(sweepTask))
                                }
                                title={t('payoutPlanner.sweep.title')}
                                titleId={SWEEP_HEADING_ID}
                            >
                                {rulebook === null ? (
                                    <RulebookStatusNotice
                                        isFailed={isRulebookFailed}
                                    >
                                        <PendingSweep />
                                    </RulebookStatusNotice>
                                ) : isRequestSizeValid ? (
                                    <PayoutSweepOutcome
                                        documentedRequestDollars={
                                            rulebook.payout.requestCents /
                                            CENTS_PER_DOLLAR
                                        }
                                        enteredRequest={state.requestSize}
                                        plan={state.plan}
                                        task={sweepTask}
                                    />
                                ) : (
                                    <StatusRow
                                        title={t('payoutPlanner.fixField')}
                                        tone={StatusTone.Warn}
                                    />
                                )}
                            </ToolPanel>
                        </section>
                        {policy === null && isRulebookFailed ? null : (
                            <section aria-labelledby={ASSUMPTIONS_HEADING_ID}>
                                <PayoutPlannerAssumptions
                                    headingId={ASSUMPTIONS_HEADING_ID}
                                    isPeakAssumed={isPeakAssumed(state)}
                                    isPending={policy === null}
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
                    </>
                }
            />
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
    const standardError = (value: null | number) =>
        standardErrorText(value, format.wholeOrCentsCurrency);
    const requestNow = stakeComparison.requestNow.creditInclusive;
    const { liveTransferNotes } = payoutStakeViewOf(
        detailText,
        engineText,
        stakeComparison,
    );
    const continueNow = stakeComparison.continueNow.creditInclusive;
    const gapStandardError = conservativeGapStandardError(
        requestNow.standardError,
        continueNow.standardError,
    );
    return (
        <div className="flex flex-col gap-2 border-t border-border pt-3">
            <div className="flex items-center gap-1.5">
                <PanelSubheading>{t('titleWithCredit')}</PanelSubheading>
                {liveTransferNotes.length === 0 ? null : (
                    <InfoPopover title={t('title')}>
                        {liveTransferNotes.map((note, index) => (
                            <p key={String(index)}>{note}</p>
                        ))}
                    </InfoPopover>
                )}
            </div>
            <div className="text-sm">
                {t('requestedNow', {
                    received: format.wholeOrCentsCurrency(
                        stakeComparison.traderReceivesNow,
                    ),
                    requested: format.wholeOrCentsCurrency(
                        stakeComparison.requestedAmount,
                    ),
                })}
            </div>
            <div className="flex flex-wrap gap-x-6 gap-y-1 tabular-nums">
                <span>
                    {t('requestNow', {
                        amount: `${format.wholeOrCentsCurrency(requestNow.value)}${standardError(requestNow.standardError)}`,
                    })}
                </span>
                <span>
                    {t('continueNow', {
                        amount: `${format.wholeOrCentsCurrency(continueNow.value)}${standardError(continueNow.standardError)}`,
                    })}
                </span>
            </div>
            <div className="text-sm tabular-nums">
                {t('difference', {
                    amount: `${format.wholeOrCentsCurrency(requestNow.value - continueNow.value)}${standardError(gapStandardError)}`,
                    verdict: t(
                        `noise.${noiseVerdict(requestNow, continueNow, { sharedSeed: false })}`,
                    ),
                })}
            </div>
        </div>
    );
}

function PayoutSweepNotes({
    task,
}: {
    task: WorkerTaskState<never, PayoutSweepResult>;
}) {
    const engineText = useText('propEngine');
    const { t } = useText('propToolPages.payoutPlanner.sweep');
    const optimum =
        task.phase === WorkerTaskPhase.Done &&
        task.result.kind !== PayoutSizeSweepResultKind.NoOptimum
            ? task.result.optimum
            : null;
    return (
        <>
            <p>{t('ranking')}</p>
            {optimum?.liveTransfer === undefined ? null : (
                <>
                    <p>{assumptionText(engineText, optimum.liveTransfer)}</p>
                    <p>{t('hazardRanking')}</p>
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
                    <p>{t('triggerRanking')}</p>
                </>
            )}
        </>
    );
}

function PayoutSweepOutcome({
    documentedRequestDollars,
    enteredRequest,
    plan,
    task,
}: {
    documentedRequestDollars: number;
    enteredRequest: number;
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
        return <PendingSweep />;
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
    return (
        <div className="flex flex-col gap-2">
            <SweepTable outcome={{ documentedSize, optimum }} />
            <ul className="flex flex-col gap-1 text-xs text-muted-foreground">
                {sweepOptimumNotes(text, optimum, documentedSize).map(
                    (note) => (
                        <li key={note.id}>{note.text}</li>
                    ),
                )}
            </ul>
            {enteredRequest === documentedRequestDollars ||
            optimum.personalOverride === null ? null : (
                <PersonalPayoutOverrideNote
                    enteredRequest={enteredRequest}
                    override={optimum.personalOverride}
                />
            )}
        </div>
    );
}

function PendingOutlook({ result }: PendingReadinessProperties) {
    const text = useText('propToolPages');
    const path = result !== null && isPlanned(result) ? result.path : [];
    return (
        <div className="flex flex-col gap-3 text-sm">
            <ul className="flex flex-col gap-1.5">
                {path.map((step) => (
                    <li className="flex items-start gap-2" key={step.gate}>
                        <Skeleton className="mt-0.5 size-4 shrink-0 rounded-full" />
                        <span className="first-letter:uppercase">
                            <SampledText>
                                {payoutPathStepText(text, step)}
                            </SampledText>
                        </span>
                    </li>
                ))}
            </ul>
            <PendingOutlookFigures />
        </div>
    );
}

function PendingOutlookFigures() {
    const engineText = useText('propEngine');
    const { format, t } = useText('propToolPages.payoutPlanner.outlook');
    return (
        <StatStrip
            isLoading
            items={[
                {
                    caption: null,
                    id: 'days-to-next-payout',
                    label: t('daysToPayoutAmongPaying', {
                        amongPaying: engineText.t(
                            'advisor.nextPayout.amongPaying',
                        ),
                    }),
                    pendingCaption: (
                        <SampledSentence
                            write={(sampled) =>
                                engineText.t(
                                    'advisor.nextPayout.payingTrials',
                                    {
                                        paying: sampled(
                                            format.count(SWEEP_TRIALS),
                                        ),
                                        share: sampled(
                                            format.percent(SAMPLE_SHARE),
                                        ),
                                        trials: sampled(
                                            format.count(SWEEP_TRIALS),
                                        ),
                                    },
                                )
                            }
                        />
                    ),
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
    const isBlocked = result?.kind === PayoutPlannerResultKind.Blocked;
    return (
        <StatusRow
            detail={
                isBlocked ? (
                    <SampledText>{result.waitText}</SampledText>
                ) : (
                    <SkeletonText className="w-40" />
                )
            }
            title={
                isBlocked ? (
                    <SampledText>
                        {payoutBlockReasonText(
                            text,
                            engineText,
                            result.readiness.reason,
                        )}
                    </SampledText>
                ) : (
                    <SkeletonText className="w-full max-w-sm" />
                )
            }
            tone={StatusTone.Neutral}
        />
    );
}

function PendingSweep() {
    const { format, t } = useText('propToolPages.payoutPlanner.sweep');
    const net = sampleWithError(format.wholeOrCentsCurrency);
    const share = format.percent(SAMPLE_SHARE);
    const size = format.wholeOrCentsCurrency(SAMPLE_COUNT);
    return (
        <div className="flex flex-col gap-2">
            <SweepTable outcome={null} />
            <ul className="flex flex-col gap-1 text-xs">
                <li>
                    <SampledText>
                        {t('optimum', {
                            bust: share,
                            documentedBust: share,
                            documentedNet: net,
                            documentedSize: size,
                            net,
                            size,
                        })}
                    </SampledText>
                </li>
                <li>
                    <SampledText>{t('higherBust')}</SampledText>
                </li>
                <li>
                    <SampledText>
                        {t('midSize', {
                            from: format.wholeOrCentsCurrency(
                                MID_SIZE_BAND_MIN,
                            ),
                            to: format.wholeOrCentsCurrency(MID_SIZE_BAND_MAX),
                        })}
                    </SampledText>
                </li>
            </ul>
        </div>
    );
}

function PersonalPayoutOverrideNote({
    enteredRequest,
    override,
}: {
    enteredRequest: number;
    override: NonNullable<PayoutSizeSweepOptimum['personalOverride']>;
}) {
    const engineText = useText('propEngine');
    const { format, t } = useText('propToolPages.payoutPlanner.sweep');
    const size = format.wholeOrCentsCurrency(enteredRequest);
    const { firmMinimumAboveRequest } = override.row;
    return (
        <div className="flex flex-col gap-1 border-t border-border pt-2 text-xs">
            <p className="text-muted-foreground">
                {override.row.requestSize === enteredRequest
                    ? t('yourSize', { size })
                    : t('yourSizeEffective', {
                          effective: format.wholeOrCentsCurrency(
                              override.row.requestSize,
                          ),
                          size,
                      })}
            </p>
            {firmMinimumAboveRequest === null ? null : (
                <StatusRow
                    title={
                        <span className="block first-letter:uppercase">
                            {t('firmMinimumEntry', {
                                minimum: format.wholeOrCentsCurrency(
                                    firmMinimumAboveRequest.minimum,
                                ),
                                requested: format.wholeOrCentsCurrency(
                                    firmMinimumAboveRequest.requested,
                                ),
                            })}
                        </span>
                    }
                    tone={StatusTone.Warn}
                />
            )}
            {override.warning === null ? null : (
                <StatusRow
                    detail={personalPayoutOverrideWarningText(
                        engineText,
                        override.warning,
                    )}
                    title={t('outsideSafeBand')}
                    tone={StatusTone.Warn}
                />
            )}
        </div>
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

function readFieldsOf(
    fields: ReadonlySet<PayoutPlannerUrlParameter>,
    { payoutsTaken, plan }: PayoutPlannerUrlState,
): ReadonlySet<PayoutPlannerUrlParameter> {
    const read = payoutInputsRead(plan, payoutsTaken);
    const hidden = new Set<PayoutPlannerUrlParameter>();
    if (!read.lastPayoutBalance) {
        hidden.add(PayoutPlannerUrlParameter.BalanceAtLastPayout);
    }
    if (!read.cycleBestDayProfit) {
        hidden.add(PayoutPlannerUrlParameter.CycleBestDayProfit);
    }
    return fields.isDisjointFrom(hidden) ? fields : fields.difference(hidden);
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

function sampleWithError(format: (value: number) => string): string {
    return `${format(SAMPLE_AMOUNT)}${standardErrorText(SAMPLE_ERROR, format)}`;
}

function standardErrorText(
    standardError: null | number,
    format: (value: number) => string,
): string {
    return standardError === null ? '' : ` (±${format(standardError)})`;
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

function sweepOptimumNotes(
    text: ToolPagesText,
    optimum: PayoutSizeSweepOptimum,
    documentedSize: number,
): SweepNote[] {
    const { format, t } = text;
    const { winner } = optimum;
    const documented = optimum.rows.find(
        (row) => row.requestSize === documentedSize,
    );
    if (documented === undefined) {
        return [
            {
                id: 'off-grid',
                text: t('payoutPlanner.sweep.offGrid', {
                    size: format.wholeOrCentsCurrency(documentedSize),
                }),
            },
        ];
    }
    if (winner.requestSize === documented.requestSize) {
        return [
            {
                id: 'optimum',
                text: t('payoutPlanner.sweep.optimumIsDocumented'),
            },
            ...midSizeNotes(text, documented, winner),
        ];
    }
    const notes: SweepNote[] = [
        {
            id: 'optimum',
            text: t('payoutPlanner.sweep.optimum', {
                bust: shareOfTrialsText(
                    format,
                    winner.out,
                    winner.out.fundedBustProbability,
                ),
                documentedBust: shareOfTrialsText(
                    format,
                    documented.out,
                    documented.out.fundedBustProbability,
                ),
                documentedNet: creditInclusiveFigureText(format, documented),
                documentedSize: format.wholeOrCentsCurrency(
                    documented.requestSize,
                ),
                net: creditInclusiveFigureText(format, winner),
                size: format.wholeOrCentsCurrency(winner.requestSize),
            }),
        },
    ];
    if (optimum.isDocumentedWithinNoise === true) {
        notes.push({
            id: 'within-noise',
            text: t('payoutPlanner.sweep.withinNoise'),
        });
    }
    if (optimum.creditSensitive) {
        notes.push({
            id: 'credit-sensitive',
            text: t('payoutPlanner.sweep.creditSensitive'),
        });
    }
    if (
        winner.out.fundedBustProbability > documented.out.fundedBustProbability
    ) {
        notes.push({
            id: 'higher-bust',
            text: t('payoutPlanner.sweep.higherBust'),
        });
    }
    return [...notes, ...midSizeNotes(text, documented, winner)];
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

function SweepTable({ outcome }: { outcome: null | SweepOutcome }) {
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
                    cell: ({ row: { original: row } }) => (
                        <>
                            <span className="flex flex-wrap items-center gap-2">
                                {format.wholeOrCentsCurrency(row.requestSize)}
                                {sweepRowTags(row, outcome).map((tag) => (
                                    <Badge key={tag}>{t(`tag.${tag}`)}</Badge>
                                ))}
                            </span>
                            {row.firmMinimumAboveRequest === null ? null : (
                                <div className="text-xs font-normal">
                                    {t('firmMinimum', {
                                        minimum: format.wholeOrCentsCurrency(
                                            row.firmMinimumAboveRequest.minimum,
                                        ),
                                        requested: format.wholeOrCentsCurrency(
                                            row.firmMinimumAboveRequest
                                                .requested,
                                        ),
                                    })}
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
                        </>
                    ),
                    header: t('requestSize'),
                    id: SweepColumn.RequestSize,
                    meta: { isRowHeader: true },
                },
                {
                    cell: ({ row: { original: row } }) => (
                        <span className="tabular-nums">
                            {format.wholeOrCentsCurrency(
                                creditInclusiveOf(row),
                            )}
                            {standardErrorText(
                                creditInclusiveStandardErrorOf(row),
                                format.wholeOrCentsCurrency,
                            )}
                        </span>
                    ),
                    header: t('creditInclusive'),
                    id: SweepColumn.CreditInclusive,
                    meta: {
                        pending: () => (
                            <SampledText>
                                {sampleWithError(format.wholeOrCentsCurrency)}
                            </SampledText>
                        ),
                    },
                },
                {
                    cell: ({ row: { original: row } }) => (
                        <span className="tabular-nums">
                            {format.wholeOrCentsCurrency(creditFreeOf(row))}
                            {standardErrorText(
                                creditFreeStandardErrorOf(row),
                                format.wholeOrCentsCurrency,
                            )}
                        </span>
                    ),
                    header: t('creditFree'),
                    id: SweepColumn.CreditFree,
                    meta: {
                        pending: () => (
                            <SampledText>
                                {sampleWithError(format.wholeOrCentsCurrency)}
                            </SampledText>
                        ),
                    },
                },
                {
                    cell: ({ row: { original: row } }) => (
                        <span className="tabular-nums">
                            {shareOfTrialsText(
                                format,
                                row.out,
                                row.out.fundedBustProbability,
                            )}
                            {standardErrorText(
                                simulatedShareError(
                                    row.out.fundedBustProbability,
                                    row.out.estimates.fundedBustProbability
                                        .standardError,
                                ),
                                format.percent,
                            )}
                        </span>
                    ),
                    header: t('bustProbability'),
                    id: SweepColumn.BustProbability,
                    meta: {
                        pending: () => (
                            <SampledText>
                                {`${format.percent(SAMPLE_SHARE)}${standardErrorText(SAMPLE_SHARE / 10, format.percent)}`}
                            </SampledText>
                        ),
                    },
                },
                ...(isTransferPriced
                    ? [
                          {
                              cell: ({
                                  row: { original: row },
                              }: {
                                  row: { original: PayoutSizeSweepRow };
                              }) => (
                                  <span className="tabular-nums">
                                      {shareOfTrialsText(
                                          format,
                                          row.out,
                                          row.out.liveTransferProbability,
                                      )}
                                  </span>
                              ),
                              header: t('sentLive'),
                              id: SweepColumn.SentLive,
                          },
                      ]
                    : []),
            ]}
            data={[...(outcome?.optimum.rows ?? [])]}
            isLoading={outcome === null}
            kind={DataTableKind.Sequence}
            rowId={(row) => String(row.requestSize)}
            skeletonRows={PENDING_SWEEP_SIZES}
        />
    );
}

'use client';

import { type ReactNode, useState } from 'react';
import { z } from 'zod';

import { SegmentedSwitch } from '~/components/dashboard';
import { LabelWithInfo } from '~/components/LabelWithInfo';
import { PanelSubheading } from '~/components/PanelSubheading';
import { ToolPanel } from '~/components/ToolPanel';
import { TypedNumberInput } from '~/components/TypedNumberInput';
import {
    Field,
    FieldDescription,
    FieldError,
    FieldLabel,
    FieldRow,
} from '~/components/ui/field';
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '~/components/ui/select';
import { Slider } from '~/components/ui/slider';
import { Toggle } from '~/components/ui/toggle';
import { WarningNote } from '~/components/WarningNote';
import { withoutEnglishGrouping } from '~/lib/i18n/typedNumber';
import { useText } from '~/lib/i18n/useText';
import {
    capRiskToContractLimit,
    type DayStopRule,
    describeFundedReset,
    evalContractLimit,
    fraction,
    INSTRUMENTS,
    type InstrumentSymbol,
    type Plan,
    points,
    RungSizing,
} from '~/lib/prop-calculator';
import { DEFAULT_RULEBOOK } from '~/lib/prop-calculator/advisor';
import {
    type EdgePlausibilityNoteInputs,
    edgePlausibilityNoteText,
    type PlausibilityThresholds,
} from '~/lib/prop-calculator/economics';
import { type EngineText } from '~/lib/prop-calculator/EngineText';
import { simInputsSizingIssue } from '~/lib/prop-calculator/simulator';
import { CALCULATOR_SCALAR_BOUNDS } from '~/lib/schemas/url';

import { FoldedFields } from './bankroll/FoldedFields';
import { CouponFields } from './CouponFields';
import DayStopRulePicker from './DayStopRulePicker';
import { purchaseCouponDiscounts } from './feePreview';
import { InstrumentSelect } from './InstrumentSelect';
import { inputHint } from './kpiDescriptions';
import { type NumberRule } from './numberRule';
import { describePlacedFundedRisk, placedFundedRisk } from './placedFundedRisk';
import { describeRetry } from './retryDescription';
import { riskDollarsToPercent, riskPercentToDollars } from './riskConversion';
import { RuleNumberField } from './RuleNumberField';
import { RUNG_SIZING_OPTIONS } from './rungSizingLabels';
import { tradingInputBounds } from './tradingInputBounds';
import { SizingMode } from './types';

const SIZING_HINT_ID = 'position-sizing-hint';
const RISK_INPUT_ID = 'risk-per-trade';
const COMPOUND_START_ERROR_ID = 'compounding-start-error';
const RISK_PERCENT_PRESETS = [0.25, 0.5, 1, 2, 5] as const;
const RISK_PRESET_TOLERANCE = 0.01;
const PERCENT = 100;
const PERCENT_DIGITS = 6;
const PAYOUT_REQUEST_RULE: NumberRule = {
    max: CALCULATOR_SCALAR_BOUNDS.pr.max,
    min: CALCULATOR_SCALAR_BOUNDS.pr.min,
};
const PERCENT_RULE: NumberRule = { max: PERCENT, min: 0 };
const RISK_PERCENT_RULE: NumberRule = { max: 5, min: 0.05 };
const STOP_RULE: NumberRule = { max: 10_000, min: 0.25 };
export const PLAUSIBILITY_NOTE_ID = 'plausibility-note';
const rungSizingSchema = z.enum(RungSizing);

interface TradingInputsProperties {
    activationDiscountPercent: number;
    children?: ReactNode;
    commissionPerRoundTrip: number;
    copyAccounts: number;
    dayStop: DayStopRule;
    evalDiscountPercent: number;
    firmDisplayName: string;
    idleDayProbability: number;
    instrument: InstrumentSymbol | null;
    isInWindow?: boolean;
    linkActivationDiscount: boolean;
    liveTransferHazard: number;
    maxAttempts: number;
    maxCopyAccounts: number;
    maxEvalDays: number;
    monthlySubscriptionDiscountPercent: number;
    onActivationDiscountPercentChange: (n: number) => void;
    onCommissionPerRoundTripChange: (n: number) => void;
    onCopyAccountsChange: (n: number) => void;
    onDayStopChange: (rule: DayStopRule) => void;
    onEvalDiscountPercentChange: (n: number) => void;
    onIdleDayProbabilityChange: (n: number) => void;
    onInstrumentChange: (instrument: InstrumentSymbol | null) => void;
    onLinkActivationDiscountChange: (isLinked: boolean) => void;
    onLiveTransferHazardChange: (n: number) => void;
    onMaxAttemptsChange: (n: number) => void;
    onMaxEvalDaysChange: (n: number) => void;
    onMonthlySubscriptionDiscountPercentChange: (n: number) => void;
    onPayoutRequestSizeChange: (n: null | number) => void;
    onResetCoupon: () => void;
    onResetDiscountPercentChange: (n: number) => void;
    onRetainedCushionChange: (n: null | number) => void;
    onRiskDollarsChange: (n: number) => void;
    onRiskPercentChange: (n: number) => void;
    onRrRatioChange: (n: number) => void;
    onRungSizingChange: (mode: RungSizing) => void;
    onSeedChange: (n: number) => void;
    onSizingModeChange: (m: SizingMode) => void;
    onStopPointsChange: (n: number) => void;
    onTakesFundedResetChange: (isTaken: boolean) => void;
    onTakesOneTimeEarlyWithdrawalChange: (isTaken: boolean) => void;
    onTradesPerDayChange: (n: number) => void;
    onTrialsChange: (n: number) => void;
    onWinrateChange: (n: number) => void;
    payoutRequestSize: null | number;
    plan: Plan;
    plausibilityThresholds: PlausibilityThresholds;
    resetDiscountPercent: number;
    retainedCushion: null | number;
    riskDollars: number;
    riskPercent: number;
    rrRatio: number;
    rungSizing: RungSizing;
    seed: number;
    sizingMode: SizingMode;
    stopPoints: null | number;
    takesFundedReset: boolean;
    takesOneTimeEarlyWithdrawal: boolean;
    tradesPerDay: number;
    trials: number;
    winrate: number;
}

export function compoundStartDollarsOf(text: string): number | undefined {
    const start = Number(withoutEnglishGrouping(text));
    return text.trim() !== '' && Number.isFinite(start) && start > 0
        ? start
        : undefined;
}

export function tradingEdgePlausibilityNote(
    engineText: EngineText,
    winrate: number,
    rrRatio: number,
    thresholds: PlausibilityThresholds = DEFAULT_RULEBOOK.plausibility,
    pace: Pick<
        EdgePlausibilityNoteInputs,
        'compoundStartDollars' | 'tradesPerDay'
    > = {},
): null | string {
    return edgePlausibilityNoteText(
        engineText,
        { ...pace, rrRatio, winrate: fraction(winrate) },
        thresholds,
    );
}

export default function TradingInputs({
    activationDiscountPercent,
    children,
    commissionPerRoundTrip,
    copyAccounts,
    dayStop,
    evalDiscountPercent,
    firmDisplayName,
    idleDayProbability,
    instrument,
    isInWindow = false,
    linkActivationDiscount,
    liveTransferHazard,
    maxAttempts,
    maxCopyAccounts,
    maxEvalDays,
    monthlySubscriptionDiscountPercent,
    onActivationDiscountPercentChange,
    onCommissionPerRoundTripChange,
    onCopyAccountsChange,
    onDayStopChange,
    onEvalDiscountPercentChange,
    onIdleDayProbabilityChange,
    onInstrumentChange,
    onLinkActivationDiscountChange,
    onLiveTransferHazardChange,
    onMaxAttemptsChange,
    onMaxEvalDaysChange,
    onMonthlySubscriptionDiscountPercentChange,
    onPayoutRequestSizeChange,
    onResetCoupon,
    onResetDiscountPercentChange,
    onRetainedCushionChange,
    onRiskDollarsChange,
    onRiskPercentChange,
    onRrRatioChange,
    onRungSizingChange,
    onSeedChange,
    onSizingModeChange,
    onStopPointsChange,
    onTakesFundedResetChange,
    onTakesOneTimeEarlyWithdrawalChange,
    onTradesPerDayChange,
    onTrialsChange,
    onWinrateChange,
    payoutRequestSize,
    plan,
    plausibilityThresholds,
    resetDiscountPercent,
    retainedCushion,
    riskDollars,
    riskPercent,
    rrRatio,
    rungSizing,
    seed,
    sizingMode,
    stopPoints,
    takesFundedReset,
    takesOneTimeEarlyWithdrawal,
    tradesPerDay,
    trials,
    winrate,
}: TradingInputsProperties) {
    const toolsText = useText('propTools');
    const { format, t } = toolsText;
    const pagesText = useText('propToolPages');
    const engineText = useText('propEngine');
    const accountSize = plan.accountSize;
    const bounds = tradingInputBounds();
    const [compoundStartText, setCompoundStartText] = useState('');
    const [committedCompoundStartText, setCommittedCompoundStartText] =
        useState('');
    const [heldTradesPerDay, setHeldTradesPerDay] = useState<null | number>(
        null,
    );
    const compoundStartDollars = compoundStartDollarsOf(
        committedCompoundStartText,
    );
    const isCompoundStartInvalid =
        committedCompoundStartText.trim() !== '' &&
        compoundStartDollars === undefined;
    const plausibilityNote = tradingEdgePlausibilityNote(
        engineText,
        winrate,
        rrRatio,
        plausibilityThresholds,
        {
            compoundStartDollars,
            tradesPerDay: heldTradesPerDay ?? tradesPerDay,
        },
    );
    const earlyWithdrawal = plan.oneTimeEarlyWithdrawal;
    const fundedReset = plan.fundedReset;
    const purchaseDiscounts = purchaseCouponDiscounts(
        plan,
        {
            activationDiscountPercent,
            evalDiscountPercent,
            linkActivationDiscount,
            monthlySubscriptionDiscountPercent,
            resetDiscountPercent,
        },
        copyAccounts,
    );
    const retryNote = describeRetry(
        toolsText,
        plan.fees,
        purchaseDiscounts,
        maxAttempts,
    );
    const computedRisk =
        sizingMode === SizingMode.Dollar
            ? riskDollars
            : riskPercentToDollars(riskPercent, accountSize);
    const otherRepresentation =
        sizingMode === SizingMode.Dollar
            ? t('inputs.riskOfAccount', {
                  percent: format.percent(
                      riskDollarsToPercent(riskDollars, accountSize) / 100,
                      2,
                  ),
              })
            : t('inputs.riskOnSize', {
                  amount: format.currency(computedRisk),
                  size: format.number(accountSize / 1000, 0),
              });

    const positionSizingSpec =
        instrument === null ? null : INSTRUMENTS[instrument];
    const evalContractCap = evalContractLimit(
        plan.contractLimits,
        positionSizingSpec?.isMicro ?? false,
    );
    const feasibleRisk =
        positionSizingSpec === null || stopPoints === null
            ? null
            : capRiskToContractLimit(
                  computedRisk,
                  {
                      instrument: positionSizingSpec,
                      stopPoints: points(stopPoints),
                  },
                  evalContractCap,
              );
    const isRiskCappedByContracts =
        feasibleRisk !== null && feasibleRisk < computedRisk;
    const fundedSizing = {
        instrument: instrument ?? undefined,
        riskPerTrade: computedRisk,
        stopPoints: stopPoints ?? undefined,
    };
    const sizingRefusal = simInputsSizingIssue(fundedSizing);
    const placedRisk = placedFundedRisk({ ...fundedSizing, plan });
    const isSizingHintShown = placedRisk !== null || sizingRefusal !== null;
    const cushionFloor = plan.defaultRetainedCushion();
    const riskPercentShown =
        sizingMode === SizingMode.Dollar
            ? riskDollarsToPercent(riskDollars, accountSize)
            : riskPercent;
    const riskField = {
        describedBy: isSizingHintShown ? SIZING_HINT_ID : undefined,
        hint: otherRepresentation,
        id: RISK_INPUT_ID,
        label: t('inputs.riskPerTrade'),
    };
    const riskUnit = (
        <SegmentedSwitch
            className="shrink-0"
            label={t('inputs.riskUnit')}
            onValueChange={onSizingModeChange}
            options={[
                { label: '$', value: SizingMode.Dollar },
                { label: '%', value: SizingMode.Percent },
            ]}
            value={sizingMode}
        />
    );

    return (
        <Frame isInWindow={isInWindow} title={t('inputs.title')}>
            <Field>
                <div className="flex items-center justify-between">
                    <FieldLabel id="winrate-label">
                        {t('inputs.winrate')}
                    </FieldLabel>
                    <span className="text-sm text-ink tabular-nums">
                        {format.exactPercent(winrate)}
                    </span>
                </div>
                <Slider
                    aria-labelledby="winrate-label"
                    max={0.95}
                    min={0.05}
                    onValueChange={(v) =>
                        v[0] !== undefined && onWinrateChange(v[0])
                    }
                    step={0.01}
                    value={[winrate]}
                />
            </Field>

            <Field>
                <div className="flex items-center justify-between">
                    <FieldLabel id="rr-ratio-label">
                        {t('inputs.rewardToRisk')}
                    </FieldLabel>
                    <span className="text-sm text-ink tabular-nums">
                        {format.ratio(rrRatio)}
                    </span>
                </div>
                <Slider
                    aria-labelledby="rr-ratio-label"
                    max={5}
                    min={0.5}
                    onValueChange={(v) =>
                        v[0] !== undefined && onRrRatioChange(v[0])
                    }
                    step={0.1}
                    value={[rrRatio]}
                />
                <FieldDescription id={PLAUSIBILITY_NOTE_ID} role="status">
                    {plausibilityNote === null ? null : (
                        <WarningNote>{plausibilityNote}</WarningNote>
                    )}
                </FieldDescription>
            </Field>
            {plausibilityNote !== null && (
                <Field data-invalid={isCompoundStartInvalid}>
                    <FieldLabel htmlFor="compounding-start">
                        {t('inputs.compoundingStart')}
                    </FieldLabel>
                    <TypedNumberInput
                        aria-describedby={
                            isCompoundStartInvalid
                                ? `${PLAUSIBILITY_NOTE_ID} ${COMPOUND_START_ERROR_ID}`
                                : PLAUSIBILITY_NOTE_ID
                        }
                        aria-invalid={isCompoundStartInvalid || undefined}
                        id="compounding-start"
                        inputMode="decimal"
                        onBlur={() => {
                            setCommittedCompoundStartText(compoundStartText);
                        }}
                        onChange={setCompoundStartText}
                        onKeyDown={(event) => {
                            if (event.key === 'Enter') {
                                setCommittedCompoundStartText(
                                    compoundStartText,
                                );
                            }
                        }}
                        placeholder={t('inputs.compoundingStartPlaceholder')}
                        value={compoundStartText}
                    />
                    {isCompoundStartInvalid && (
                        <FieldError id={COMPOUND_START_ERROR_ID}>
                            {t('inputs.compoundingStartInvalid')}
                        </FieldError>
                    )}
                </Field>
            )}

            {sizingMode === SizingMode.Dollar ? (
                <RuleNumberField
                    {...riskField}
                    end={riskUnit}
                    key={SizingMode.Dollar}
                    onValid={onRiskDollarsChange}
                    rule={{ max: accountSize, min: 1 }}
                    value={riskDollars}
                />
            ) : (
                <RuleNumberField
                    {...riskField}
                    end={riskUnit}
                    key={SizingMode.Percent}
                    onValid={onRiskPercentChange}
                    rule={RISK_PERCENT_RULE}
                    value={riskPercent}
                />
            )}
            <SegmentedSwitch
                isFullWidth
                label={t('inputs.riskPresets')}
                onValueChange={(value) => {
                    const percent = Number(value);
                    if (sizingMode === SizingMode.Dollar) {
                        onRiskDollarsChange(
                            riskPercentToDollars(percent, accountSize),
                        );
                        return;
                    }
                    onRiskPercentChange(percent);
                }}
                options={RISK_PERCENT_PRESETS.map((preset) => ({
                    label: format.exactPercent(preset / 100),
                    value: String(preset),
                }))}
                value={activeRiskPreset(riskPercentShown)}
            />

            <FieldRow
                columns={2}
                isPairedOnPhone
                onBlur={() => setHeldTradesPerDay(null)}
                onKeyDown={(event) => {
                    if (event.key === 'Enter') setHeldTradesPerDay(null);
                }}
            >
                <RuleNumberField
                    describedBy={PLAUSIBILITY_NOTE_ID}
                    id="trades-per-day"
                    label={t('inputs.tradesPerDay')}
                    onValid={(count) => {
                        setHeldTradesPerDay((held) => held ?? tradesPerDay);
                        onTradesPerDayChange(count);
                    }}
                    rule={wholeRule(CALCULATOR_SCALAR_BOUNDS.tpd)}
                    value={tradesPerDay}
                />
                <RuleNumberField
                    id="commission"
                    info={t('inputs.commissionInfo')}
                    label={t('inputs.commission')}
                    onEmpty={() => onCommissionPerRoundTripChange(0)}
                    onValid={onCommissionPerRoundTripChange}
                    placeholder="0"
                    rule={CALCULATOR_SCALAR_BOUNDS.comm}
                    value={
                        commissionPerRoundTrip === 0 ||
                        Number.isNaN(commissionPerRoundTrip)
                            ? null
                            : commissionPerRoundTrip
                    }
                />
            </FieldRow>

            <FieldRow columns={2} isPairedOnPhone>
                <Field>
                    <LabelWithInfo
                        htmlFor="position-sizing-instrument"
                        info={t('inputs.instrumentInfo')}
                        label={t('fieldLabel.instrument')}
                    />
                    <InstrumentSelect
                        id="position-sizing-instrument"
                        instrument={instrument}
                        noneLabel={t('notEnforced')}
                        onInstrumentChange={onInstrumentChange}
                    />
                </Field>
                <RuleNumberField
                    describedBy={isSizingHintShown ? SIZING_HINT_ID : undefined}
                    id="position-sizing-stop"
                    isDisabled={instrument === null}
                    label={t('fieldLabel.stopPoints')}
                    missingText={
                        instrument === null
                            ? undefined
                            : t('inputs.stopMissing')
                    }
                    onValid={onStopPointsChange}
                    rule={STOP_RULE}
                    value={stopPoints}
                />
            </FieldRow>
            {instrument === null || stopPoints === null ? null : (
                <FieldDescription>
                    {isRiskCappedByContracts
                        ? t('inputs.contractCapped', {
                              amount: format.currency(feasibleRisk),
                              limit: String(evalContractCap ?? '?'),
                              size: positionSizingSpec?.isMicro
                                  ? 'micro'
                                  : 'mini',
                              stop: format.exact(stopPoints),
                          })
                        : t('inputs.contractFits', {
                              stop: format.exact(stopPoints),
                          })}
                </FieldDescription>
            )}
            {isSizingHintShown ? (
                <div className="flex flex-col gap-1" id={SIZING_HINT_ID}>
                    {placedRisk === null ? null : (
                        <FieldDescription>
                            {describePlacedFundedRisk(
                                toolsText,
                                engineText,
                                placedRisk,
                            )}
                        </FieldDescription>
                    )}
                    {sizingRefusal === null ? null : (
                        <FieldError>{sizingRefusal}</FieldError>
                    )}
                </div>
            ) : null}

            <FieldRow columns={2} isPairedOnPhone>
                <RuleNumberField
                    hint={retryNote ?? undefined}
                    id="max-attempts"
                    label={t('inputs.maxAttempts')}
                    onValid={onMaxAttemptsChange}
                    rule={wholeRule(CALCULATOR_SCALAR_BOUNDS.attempts)}
                    value={maxAttempts}
                />
                <RuleNumberField
                    hint={t('inputs.copyAccountsMax', {
                        firm: firmDisplayName,
                        max: String(maxCopyAccounts),
                    })}
                    id="copy-accounts"
                    label={t('inputs.copyAccounts')}
                    onValid={onCopyAccountsChange}
                    rule={{ isWhole: true, max: maxCopyAccounts, min: 1 }}
                    value={copyAccounts}
                />
            </FieldRow>

            <CouponFields
                accountCount={copyAccounts}
                discounts={{
                    activationDiscountPercent,
                    evalDiscountPercent,
                    linkActivationDiscount,
                    monthlySubscriptionDiscountPercent,
                    resetDiscountPercent,
                }}
                onChange={(patch) => {
                    if (patch.activationDiscountPercent !== undefined)
                        onActivationDiscountPercentChange(
                            patch.activationDiscountPercent,
                        );
                    if (patch.evalDiscountPercent !== undefined)
                        onEvalDiscountPercentChange(patch.evalDiscountPercent);
                    if (patch.linkActivationDiscount !== undefined)
                        onLinkActivationDiscountChange(
                            patch.linkActivationDiscount,
                        );
                    if (patch.monthlySubscriptionDiscountPercent !== undefined)
                        onMonthlySubscriptionDiscountPercentChange(
                            patch.monthlySubscriptionDiscountPercent,
                        );
                    if (patch.resetDiscountPercent !== undefined)
                        onResetDiscountPercentChange(
                            patch.resetDiscountPercent,
                        );
                }}
                onReset={onResetCoupon}
                plan={plan}
            />
            {children}
            <FoldedFields label={t('inputs.advanced')}>
                <div className="flex flex-col gap-5">
                    <FieldRow columns={2} isPairedOnPhone>
                        <RuleNumberField
                            id="trials"
                            label={t('inputs.trials')}
                            onValid={onTrialsChange}
                            rule={wholeRule(bounds.trials)}
                            value={trials}
                        />
                        <RuleNumberField
                            id="seed"
                            label={t('inputs.seed')}
                            onValid={onSeedChange}
                            rule={wholeRule(CALCULATOR_SCALAR_BOUNDS.seed)}
                            value={seed}
                        />
                    </FieldRow>
                    <FieldRow columns={2}>
                        <RuleNumberField
                            hint={inputHint(pagesText, 'maxEvalDays')}
                            id="max-eval-days"
                            label={t('inputs.maxEvalDays')}
                            onValid={onMaxEvalDaysChange}
                            rule={wholeRule(bounds.maxEvalDays)}
                            value={maxEvalDays}
                        />
                        <Field>
                            <FieldLabel htmlFor="day-stop-rule">
                                {t('inputs.dayStopRule')}
                            </FieldLabel>
                            <DayStopRulePicker
                                id="day-stop-rule"
                                onChange={onDayStopChange}
                                value={dayStop}
                            />
                            <FieldDescription>
                                {t('inputs.dayStopHint')}
                            </FieldDescription>
                        </Field>
                    </FieldRow>
                    <FieldRow columns={2}>
                        <RuleNumberField
                            id="retained-cushion"
                            info={t('inputs.retainedCushionInfo', {
                                floor: format.currency(cushionFloor),
                            })}
                            label={t('fieldLabel.retainedCushionRequest')}
                            onEmpty={() => onRetainedCushionChange(null)}
                            onValid={onRetainedCushionChange}
                            placeholder={format.exact(cushionFloor)}
                            rule={{
                                max: CALCULATOR_SCALAR_BOUNDS.rc.max,
                                min: cushionFloor,
                            }}
                            value={retainedCushion}
                        />
                        <RuleNumberField
                            hint={t('inputs.payoutRequestHint')}
                            id="payout-request-size"
                            label={t('fieldLabel.payoutRequestOverride')}
                            onEmpty={() => onPayoutRequestSizeChange(null)}
                            onValid={onPayoutRequestSizeChange}
                            placeholder={t('inputs.payoutRequestPlaceholder')}
                            rule={PAYOUT_REQUEST_RULE}
                            value={payoutRequestSize}
                        />
                    </FieldRow>
                    {(earlyWithdrawal !== null || fundedReset !== null) && (
                        <FieldRow columns={2}>
                            {earlyWithdrawal !== null && (
                                <Field>
                                    <LabelWithInfo
                                        htmlFor="one-time-early-withdrawal"
                                        info={t('inputs.earlyWithdrawalInfo', {
                                            minimum: format.currency(
                                                earlyWithdrawal.minRequest,
                                            ),
                                            share: format.percent(
                                                earlyWithdrawal.maxProfitShare,
                                                0,
                                            ),
                                        })}
                                        label={t('inputs.earlyWithdrawal')}
                                    />
                                    <TakenToggle
                                        id="one-time-early-withdrawal"
                                        isTaken={takesOneTimeEarlyWithdrawal}
                                        onChange={
                                            onTakesOneTimeEarlyWithdrawalChange
                                        }
                                    />
                                </Field>
                            )}
                            {fundedReset !== null && (
                                <Field>
                                    <FieldLabel htmlFor="funded-reset">
                                        {fundedReset.label}
                                    </FieldLabel>
                                    <TakenToggle
                                        id="funded-reset"
                                        isTaken={takesFundedReset}
                                        onChange={onTakesFundedResetChange}
                                    />
                                    <FieldDescription>
                                        {t('inputs.fundedResetNote', {
                                            terms: describeFundedReset(
                                                engineText,
                                                fundedReset,
                                            ),
                                        })}
                                    </FieldDescription>
                                </Field>
                            )}
                        </FieldRow>
                    )}
                    <FieldRow columns={2} isPairedOnPhone>
                        <RuleNumberField
                            id="idle-day-probability"
                            info={t('inputs.idleDayInfo')}
                            label={t('inputs.idleDay')}
                            onValid={(percent) =>
                                onIdleDayProbabilityChange(percent / PERCENT)
                            }
                            rule={PERCENT_RULE}
                            value={percentOf(idleDayProbability)}
                        />
                        <RuleNumberField
                            id="live-transfer-hazard"
                            info={t('inputs.liveTransferHazardInfo')}
                            label={t('inputs.liveTransferHazard')}
                            onValid={(percent) =>
                                onLiveTransferHazardChange(percent / PERCENT)
                            }
                            rule={PERCENT_RULE}
                            value={percentOf(liveTransferHazard)}
                        />
                    </FieldRow>
                    <Field>
                        <FieldLabel htmlFor="rung-sizing">
                            {t('rungSizing.title')}
                        </FieldLabel>
                        <Select
                            onValueChange={(value) => {
                                const parsed =
                                    rungSizingSchema.safeParse(value);
                                if (parsed.success) {
                                    onRungSizingChange(parsed.data);
                                }
                            }}
                            value={rungSizing}
                        >
                            <SelectTrigger id="rung-sizing">
                                <SelectValue>
                                    {t(`rungSizing.label.${rungSizing}`)}
                                </SelectValue>
                            </SelectTrigger>
                            <SelectContent>
                                {RUNG_SIZING_OPTIONS.map((option) => (
                                    <SelectItem key={option} value={option}>
                                        {t(`rungSizing.label.${option}`)}
                                    </SelectItem>
                                ))}
                            </SelectContent>
                        </Select>
                    </Field>
                </div>
            </FoldedFields>
        </Frame>
    );
}

function activeRiskPreset(riskPercent: number): null | string {
    const preset = RISK_PERCENT_PRESETS.find(
        (candidate) =>
            Math.abs(riskPercent - candidate) < RISK_PRESET_TOLERANCE,
    );
    return preset === undefined ? null : String(preset);
}

function Frame({
    children,
    isInWindow,
    title,
}: {
    readonly children: ReactNode;
    readonly isInWindow: boolean;
    readonly title: string;
}) {
    return isInWindow ? (
        <section className="app-prop-calculator__inputs flex flex-col gap-5">
            <PanelSubheading className="text-base">{title}</PanelSubheading>
            {children}
        </section>
    ) : (
        <ToolPanel className="app-prop-calculator__inputs" title={title}>
            {children}
        </ToolPanel>
    );
}

function percentOf(share: number): number {
    return Number((share * PERCENT).toFixed(PERCENT_DIGITS));
}

function TakenToggle({
    id,
    isTaken,
    onChange,
}: {
    readonly id: string;
    readonly isTaken: boolean;
    readonly onChange: (isTaken: boolean) => void;
}) {
    const { t } = useText('propTools.inputs');
    return (
        <Toggle
            className="w-fit!"
            id={id}
            onPressedChange={onChange}
            pressed={isTaken}
            variant="outline"
        >
            {t(isTaken ? 'taken' : 'notTaken')}
        </Toggle>
    );
}

function wholeRule({ max, min }: NumberRule): NumberRule {
    return { isWhole: true, max, min };
}

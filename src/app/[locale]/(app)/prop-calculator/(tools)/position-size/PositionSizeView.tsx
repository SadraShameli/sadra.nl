'use client';

import { Crosshair } from 'lucide-react';
import { useSearchParams } from 'next/navigation';
import { useMemo, useState } from 'react';

import FirmPlanPicker from '~/app/[locale]/(app)/prop-calculator/_components/FirmPlanPicker';
import { NO_EVAL_PHASE_REASON } from '~/app/[locale]/(app)/prop-calculator/_components/missingReasons';
import {
    formatPoints,
    fundedTierOptions,
    normalizePositionSizeInput,
    POSITION_SIZE_INSTRUMENTS,
    POSITION_SIZE_PHASE_LABELS,
    positionSizeFirm,
    positionSizeFor,
    type PositionSizeInput,
    positionSizePhases,
    type PositionSizeResult,
    positionSizeStatusText,
    siblingInstrumentSeverityText,
    siblingInstrumentText,
} from '~/app/[locale]/(app)/prop-calculator/_components/positionSize/positionSizeModel';
import {
    decodePositionSize,
    encodePositionSize,
    parsePositionSizeInstrument,
    parsePositionSizePhase,
    parsePositionSizeRetryFee,
    parsePositionSizeRisk,
    parsePositionSizeRoom,
    parsePositionSizeStop,
    parsePositionSizeUnit,
    PositionSizeUrlParameter,
} from '~/app/[locale]/(app)/prop-calculator/_components/positionSize/positionSizeUrlState';
import { formatRiskDisplay } from '~/app/[locale]/(app)/prop-calculator/_components/riskDisplay';
import { ToolId } from '~/app/[locale]/(app)/prop-calculator/_components/toolCatalog';
import { ToolPageHeading } from '~/app/[locale]/(app)/prop-calculator/_components/ToolPageHeading';
import { useToolRulebook } from '~/app/[locale]/(app)/prop-calculator/_components/useToolRulebook';
import { ValueOrMissing } from '~/app/[locale]/(app)/prop-calculator/_components/ValueOrMissing';
import { InputsBesideResults } from '~/components/InputsBesideResults';
import { StatStrip } from '~/components/StatStrip';
import { ToolPanel } from '~/components/ToolPanel';
import { EmptyState, EmptyStateSize } from '~/components/ui/empty-state';
import {
    Field,
    FieldDescription,
    FieldError,
    FieldLabel,
} from '~/components/ui/field';
import { Input } from '~/components/ui/input';
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '~/components/ui/select';
import { WarningNote } from '~/components/WarningNote';
import { formatCount, formatWholeOrCentsCurrency } from '~/lib/format';
import { useErrorText, useText } from '~/lib/i18n/useText';
import {
    ALL_FIRMS,
    dollars,
    type InstrumentSpec,
    serializePlanId,
    TradingPhase,
} from '~/lib/prop-calculator';
import { RiskDisplayUnit } from '~/lib/prop-calculator/advisor';
import { type EngineText } from '~/lib/prop-calculator/EngineText';
import { CALCULATOR_SCALAR_BOUNDS } from '~/lib/schemas/url';

const START_TIER = 'start';
const FUNDED_START_TIER_LABEL = 'Funded start';
const OPTIONAL_PLACEHOLDER = 'Optional, leave blank to skip';
const INPUTS_HEADING_ID = 'position-size-inputs-heading';
const RESULT_HEADING_ID = 'position-size-result-heading';
const FIX_FIELD_TEXT = 'Fix the highlighted field to see the position.';
const EV_AT_STAKE_NEEDS_ACCOUNT_TEXT =
    'EV at stake needs an account; see the account pages.';

type FieldValidityChange = (
    field: PositionSizeUrlParameter,
    isValid: boolean,
) => void;

interface NumberFieldProperties<T extends number> {
    field: PositionSizeUrlParameter;
    id: string;
    invalidText: string;
    label: string;
    onClear?: () => void;
    onValid: (value: T) => void;
    onValidityChange: FieldValidityChange;
    parse: (raw: string) => null | T;
    step: number;
    value: '' | T;
}

type PositionSizeChange = (patch: Partial<PositionSizeInput>) => void;

export function PositionSizeView() {
    const engineText = useText('propEngine');
    const searchParameters = useSearchParams();
    const { userRulebook } = useToolRulebook();
    const savedUnit = userRulebook?.display.riskUnit ?? null;
    const [isUnitChosen, setIsUnitChosen] = useState(
        () =>
            parsePositionSizeUnit(
                searchParameters.get(PositionSizeUrlParameter.Unit) ?? '',
            ) !== null,
    );
    const [inputs, setInputs] = useState(() =>
        decodePositionSize(new URLSearchParams(searchParameters.toString())),
    );
    const state = useMemo(
        () => ({
            ...inputs,
            unit: isUnitChosen || savedUnit === null ? inputs.unit : savedUnit,
        }),
        [inputs, isUnitChosen, savedUnit],
    );
    const [invalidFields, setInvalidFields] = useState<
        ReadonlySet<PositionSizeUrlParameter>
    >(() => new Set());
    const result = useMemo(
        () => positionSizeFor(engineText, state),
        [engineText, state],
    );
    const activeInvalidFields = [...invalidFields].filter((field) =>
        isActiveField(field, state.phase),
    );
    const isInputValid = activeInvalidFields.length === 0;
    const omittedFromLink = [
        ...activeInvalidFields,
        ...(isUnitChosen ? [] : [PositionSizeUrlParameter.Unit]),
    ];
    const changeValidity: FieldValidityChange = (field, isValid) => {
        setInvalidFields((current) => {
            if (current.has(field) !== isValid) return current;
            const next = new Set(current);
            if (isValid) next.delete(field);
            else next.add(field);
            return next;
        });
    };
    const change: PositionSizeChange = (patch) => {
        if (patch.unit !== undefined) setIsUnitChosen(true);
        const isRetryFeeReset =
            patch.plan !== undefined && patch.retryFee === undefined;
        if (isRetryFeeReset) {
            changeValidity(PositionSizeUrlParameter.RetryFee, true);
        }
        setInputs((current) => {
            const withPlanRetryFee: Partial<PositionSizeInput> =
                isRetryFeeReset && patch.plan !== undefined
                    ? { ...patch, retryFee: dollars(patch.plan.retryFee()) }
                    : patch;
            return normalizePositionSizeInput({
                ...current,
                ...withPlanRetryFee,
            });
        });
    };

    return (
        <>
            <ToolPageHeading
                ownQuery={encodePositionSize(state, omittedFromLink)}
                toolId={ToolId.PositionSize}
            />
            <InputsBesideResults
                className="app-prop-calculator__position-size mb-10"
                inputs={
                    <section aria-labelledby={INPUTS_HEADING_ID}>
                        <ToolPanel title="Trade" titleId={INPUTS_HEADING_ID}>
                            <PositionSizeInputs
                                onChange={change}
                                onValidityChange={changeValidity}
                                state={state}
                            />
                        </ToolPanel>
                    </section>
                }
                results={
                    <section aria-labelledby={RESULT_HEADING_ID}>
                        <ToolPanel title="Position" titleId={RESULT_HEADING_ID}>
                            <p className="sr-only" role="status">
                                {isInputValid
                                    ? positionSizeStatusText(state, result)
                                    : FIX_FIELD_TEXT}
                            </p>
                            {isInputValid ? (
                                <PositionSizeSummary
                                    result={result}
                                    state={state}
                                />
                            ) : (
                                <PositionSizeUnavailable />
                            )}
                        </ToolPanel>
                    </section>
                }
            />
        </>
    );
}

function fundedTierLabel(tierProfit: number): string {
    return `From ${formatWholeOrCentsCurrency(tierProfit)} profit`;
}

function instrumentOptionLabel(spec: InstrumentSpec): string {
    return `${spec.symbol}: ${spec.label} (${formatWholeOrCentsCurrency(spec.pointValue)} per point)`;
}

function isActiveField(
    field: PositionSizeUrlParameter,
    phase: TradingPhase,
): boolean {
    return (
        field !== PositionSizeUrlParameter.RetryFee ||
        phase === TradingPhase.Eval
    );
}

function NumberField<T extends number>({
    field,
    id,
    invalidText,
    label,
    onClear,
    onValid,
    onValidityChange,
    parse,
    step,
    value,
}: NumberFieldProperties<T>) {
    const [text, setText] = useState(() => String(value));
    const isBlank = onClear !== undefined && text.trim() === '';
    const isInvalid = !isBlank && parse(text) === null;
    const hintId = `${id}-hint`;
    return (
        <Field data-invalid={isInvalid}>
            <FieldLabel htmlFor={id}>{label}</FieldLabel>
            <Input
                aria-describedby={isInvalid ? hintId : undefined}
                aria-invalid={isInvalid}
                id={id}
                inputMode="decimal"
                onChange={(event) => {
                    setText(event.target.value);
                    if (
                        onClear !== undefined &&
                        event.target.value.trim() === ''
                    ) {
                        onValidityChange(field, true);
                        onClear();
                        return;
                    }
                    const parsed = parse(event.target.value);
                    onValidityChange(field, parsed !== null);
                    if (parsed !== null) onValid(parsed);
                }}
                placeholder={
                    onClear === undefined ? undefined : OPTIONAL_PLACEHOLDER
                }
                step={step}
                type="number"
                value={text}
            />
            {isInvalid ? (
                <FieldError id={hintId}>{invalidText}</FieldError>
            ) : null}
        </Field>
    );
}

function PositionSizeInputs({
    onChange,
    onValidityChange,
    state,
}: {
    onChange: PositionSizeChange;
    onValidityChange: FieldValidityChange;
    state: PositionSizeInput;
}) {
    const engineText = useText('propEngine');
    const firm = positionSizeFirm(state.plan);
    const phases = positionSizePhases(state.plan);
    const tiers =
        state.phase === TradingPhase.Funded
            ? fundedTierOptions(state.plan, state.instrument)
            : [];
    const tierValue =
        state.tierProfit === null ? START_TIER : String(state.tierProfit);
    const tierOptions = [
        { label: FUNDED_START_TIER_LABEL, value: START_TIER },
        ...tiers.map((tierProfit) => ({
            label: fundedTierLabel(tierProfit),
            value: String(tierProfit),
        })),
    ];
    const instrumentSpec = POSITION_SIZE_INSTRUMENTS.find(
        (spec) => spec.symbol === state.instrument,
    );
    return (
        <div className="flex flex-col gap-4">
            <div className="grid gap-4 md:grid-cols-2">
                <NumberField
                    field={PositionSizeUrlParameter.Risk}
                    id="position-size-risk"
                    invalidText="Enter a dollar risk above $0."
                    label="Risk per trade ($)"
                    onValid={(risk) => {
                        onChange({ risk });
                    }}
                    onValidityChange={onValidityChange}
                    parse={parsePositionSizeRisk}
                    step={1}
                    value={state.risk}
                />
                <NumberField
                    field={PositionSizeUrlParameter.Stop}
                    id="position-size-stop"
                    invalidText={`Enter a stop from ${CALCULATOR_SCALAR_BOUNDS.sp.min} to ${formatCount(CALCULATOR_SCALAR_BOUNDS.sp.max)} points.`}
                    label="Today's stop (points)"
                    onValid={(stopPoints) => {
                        onChange({ stopPoints });
                    }}
                    onValidityChange={onValidityChange}
                    parse={parsePositionSizeStop}
                    step={0.25}
                    value={state.stopPoints}
                />
            </div>
            <Field>
                <FieldLabel htmlFor="position-size-instrument">
                    Instrument
                </FieldLabel>
                <Select
                    onValueChange={(value) => {
                        const instrument = parsePositionSizeInstrument(value);
                        if (instrument !== null) onChange({ instrument });
                    }}
                    value={state.instrument}
                >
                    <SelectTrigger id="position-size-instrument">
                        <SelectValue>
                            {instrumentSpec === undefined
                                ? undefined
                                : instrumentOptionLabel(instrumentSpec)}
                        </SelectValue>
                    </SelectTrigger>
                    <SelectContent>
                        {POSITION_SIZE_INSTRUMENTS.map((spec) => (
                            <SelectItem key={spec.symbol} value={spec.symbol}>
                                {instrumentOptionLabel(spec)}
                            </SelectItem>
                        ))}
                    </SelectContent>
                </Select>
            </Field>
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
            <div className="grid gap-4 md:grid-cols-2">
                <Field>
                    <FieldLabel htmlFor="position-size-phase">Phase</FieldLabel>
                    <Select
                        onValueChange={(value) => {
                            const phase = parsePositionSizePhase(value);
                            if (phase !== null) onChange({ phase });
                        }}
                        value={state.phase}
                    >
                        <SelectTrigger id="position-size-phase">
                            <SelectValue>
                                {phases.includes(state.phase)
                                    ? POSITION_SIZE_PHASE_LABELS[state.phase]
                                    : undefined}
                            </SelectValue>
                        </SelectTrigger>
                        <SelectContent>
                            {phases.map((phase) => (
                                <SelectItem key={phase} value={phase}>
                                    {POSITION_SIZE_PHASE_LABELS[phase]}
                                </SelectItem>
                            ))}
                        </SelectContent>
                    </Select>
                    {phases.includes(TradingPhase.Eval) ? null : (
                        <FieldDescription>
                            {NO_EVAL_PHASE_REASON}
                        </FieldDescription>
                    )}
                </Field>
                {tiers.length === 0 ? null : (
                    <Field>
                        <FieldLabel htmlFor="position-size-tier">
                            Funded contract tier
                        </FieldLabel>
                        <Select
                            onValueChange={(value) => {
                                onChange({
                                    tierProfit:
                                        value === START_TIER
                                            ? null
                                            : dollars(Number(value)),
                                });
                            }}
                            value={tierValue}
                        >
                            <SelectTrigger id="position-size-tier">
                                <SelectValue>
                                    {
                                        tierOptions.find(
                                            (option) =>
                                                option.value === tierValue,
                                        )?.label
                                    }
                                </SelectValue>
                            </SelectTrigger>
                            <SelectContent>
                                {tierOptions.map((option) => (
                                    <SelectItem
                                        key={option.value}
                                        value={option.value}
                                    >
                                        {option.label}
                                    </SelectItem>
                                ))}
                            </SelectContent>
                        </Select>
                    </Field>
                )}
            </div>
            <NumberField
                field={PositionSizeUrlParameter.Room}
                id="position-size-room"
                invalidText="Enter a room of $0 or more, or leave it blank."
                label="Room left today (cushion or daily loss limit)"
                onClear={() => {
                    onChange({ roomDollars: null });
                }}
                onValid={(roomDollars) => {
                    onChange({ roomDollars });
                }}
                onValidityChange={onValidityChange}
                parse={parsePositionSizeRoom}
                step={1}
                value={state.roomDollars ?? ''}
            />
            <div className="grid gap-4 md:grid-cols-2">
                {state.phase === TradingPhase.Eval ? (
                    <NumberField
                        field={PositionSizeUrlParameter.RetryFee}
                        id="position-size-retry-fee"
                        invalidText="Enter a retry fee of $0 or more."
                        key={serializePlanId(state.plan.id)}
                        label="Retry fee ($)"
                        onValid={(retryFee) => {
                            onChange({ retryFee });
                        }}
                        onValidityChange={onValidityChange}
                        parse={parsePositionSizeRetryFee}
                        step={1}
                        value={state.retryFee}
                    />
                ) : null}
                <Field>
                    <FieldLabel htmlFor="position-size-unit">
                        Risk shown as
                    </FieldLabel>
                    <Select
                        onValueChange={(value) => {
                            const unit = parsePositionSizeUnit(value);
                            if (unit !== null) onChange({ unit });
                        }}
                        value={state.unit}
                    >
                        <SelectTrigger id="position-size-unit">
                            <SelectValue>
                                {riskDisplayUnitLabel(engineText, state.unit)}
                            </SelectValue>
                        </SelectTrigger>
                        <SelectContent>
                            {Object.values(RiskDisplayUnit).map((unit) => (
                                <SelectItem key={unit} value={unit}>
                                    {riskDisplayUnitLabel(engineText, unit)}
                                </SelectItem>
                            ))}
                        </SelectContent>
                    </Select>
                </Field>
            </div>
        </div>
    );
}

function PositionSizeSummary({
    result,
    state,
}: {
    result: PositionSizeResult;
    state: PositionSizeInput;
}) {
    const writeError = useErrorText();
    const { symbol } = result.positionSizing.instrument;
    const stop = result.exactRiskStop;
    return (
        <div className="flex flex-col gap-4">
            <StatStrip
                items={[
                    {
                        caption: `at a ${formatPoints(state.stopPoints)} point stop; one contract risks ${result.oneContractRiskText}`,
                        id: 'contracts',
                        label: 'Contracts',
                        value: `${result.contracts} ${symbol}`,
                    },
                    {
                        caption:
                            result.placedRisk === null
                                ? 'the contract limit binds: see the stop'
                                : `${formatWholeOrCentsCurrency(result.placedRisk)} placed at your stop`,
                        id: 'leftover',
                        label: 'Leftover',
                        value: (
                            <ValueOrMissing
                                value={
                                    result.leftover === null
                                        ? null
                                        : formatWholeOrCentsCurrency(
                                              result.leftover,
                                          )
                                }
                            />
                        ),
                    },
                    {
                        caption:
                            stop === null
                                ? 'no whole contract fits'
                                : `risks ${formatWholeOrCentsCurrency(stop.riskAtTickStop)} on ${result.contracts} ${symbol}`,
                        id: 'exact-risk-stop',
                        label: 'Stop for the exact risk',
                        value: (
                            <ValueOrMissing
                                value={
                                    stop === null
                                        ? null
                                        : `${formatPoints(stop.tickPoints)} pts`
                                }
                            />
                        ),
                    },
                    {
                        caption:
                            result.minStopAtCap === null
                                ? 'none modeled for this plan and phase'
                                : `the limit stops binding at a stop of at least ${formatPoints(result.minStopAtCap)} pts`,
                        id: 'contract-limit',
                        label: `${POSITION_SIZE_PHASE_LABELS[state.phase]} contract limit`,
                        value: (
                            <ValueOrMissing
                                value={
                                    result.cap === null
                                        ? null
                                        : `${result.cap} ${symbol}`
                                }
                            />
                        ),
                    },
                    {
                        caption: result.riskDisplay.label,
                        id: 'risk-display',
                        label: 'Risk, shown as',
                        value: (
                            <ValueOrMissing value={result.riskDisplay.text} />
                        ),
                    },
                ]}
            />
            {result.riskDisplay.disclosure === null ? null : (
                <p className="text-sm text-muted-foreground">
                    Fee equivalent: {result.riskDisplay.disclosure}.
                </p>
            )}
            {result.riskDisplay.isFallback ? (
                <p className="text-sm text-muted-foreground">
                    {EV_AT_STAKE_NEEDS_ACCOUNT_TEXT}
                </p>
            ) : null}
            {result.refusal === null ? null : (
                <p className="text-sm">
                    <WarningNote>{writeError(result.refusal)}</WarningNote>
                </p>
            )}
            {result.atRiskIfBustedText === null ? null : (
                <p className="text-sm text-muted-foreground">
                    {result.atRiskIfBustedText}
                </p>
            )}
            {siblingInstrumentText(result) === null ? null : (
                <p className="text-sm text-muted-foreground">
                    {siblingInstrumentText(result)}{' '}
                    {siblingInstrumentSeverityText(result)}
                </p>
            )}
            {result.notes.map((note) => (
                <p className="text-sm text-muted-foreground" key={note}>
                    {note}
                </p>
            ))}
        </div>
    );
}

function PositionSizeUnavailable() {
    return (
        <EmptyState
            description={FIX_FIELD_TEXT}
            icon={Crosshair}
            size={EmptyStateSize.Compact}
            title="No position yet"
        />
    );
}

function riskDisplayUnitLabel(
    engineText: EngineText,
    unit: RiskDisplayUnit,
): string {
    return formatRiskDisplay(engineText, unit, {
        accountDollars: 0,
        evAtStake: 0,
        feeEquivalent: 0,
    }).label;
}

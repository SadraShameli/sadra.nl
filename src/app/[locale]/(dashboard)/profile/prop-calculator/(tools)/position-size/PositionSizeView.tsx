'use client';

import { Crosshair } from 'lucide-react';
import { useMemo, useState } from 'react';

import FirmPlanPicker from '~/app/[locale]/(dashboard)/profile/prop-calculator/_components/FirmPlanPicker';
import {
    formatPoints,
    fundedTierOptions,
    normalizePositionSizeInput,
    POSITION_SIZE_INSTRUMENTS,
    positionSizeFirm,
    positionSizeFor,
    type PositionSizeInput,
    positionSizePhases,
    type PositionSizeResult,
    positionSizeStatusText,
    siblingInstrumentSeverityText,
    siblingInstrumentText,
} from '~/app/[locale]/(dashboard)/profile/prop-calculator/_components/positionSize/positionSizeModel';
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
} from '~/app/[locale]/(dashboard)/profile/prop-calculator/_components/positionSize/positionSizeUrlState';
import { formatRiskDisplay } from '~/app/[locale]/(dashboard)/profile/prop-calculator/_components/riskDisplay';
import { ToolId } from '~/app/[locale]/(dashboard)/profile/prop-calculator/_components/toolCatalog';
import { ToolPageHeading } from '~/app/[locale]/(dashboard)/profile/prop-calculator/_components/ToolPageHeading';
import { type ToolPagesText } from '~/app/[locale]/(dashboard)/profile/prop-calculator/_components/ToolPagesText';
import { ToolSearch } from '~/app/[locale]/(dashboard)/profile/prop-calculator/_components/ToolSearch';
import { type ToolsText } from '~/app/[locale]/(dashboard)/profile/prop-calculator/_components/ToolsText';
import { useToolRulebook } from '~/app/[locale]/(dashboard)/profile/prop-calculator/_components/useToolRulebook';
import { ValueOrMissing } from '~/app/[locale]/(dashboard)/profile/prop-calculator/_components/ValueOrMissing';
import { InputsBesideResults } from '~/components/InputsBesideResults';
import { SampledText } from '~/components/SampledText';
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
import { useText } from '~/lib/i18n/useText';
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
const INPUTS_HEADING_ID = 'position-size-inputs-heading';
const RESULT_HEADING_ID = 'position-size-result-heading';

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
    return (
        <ToolSearch>
            {(search) => <PositionSizeTool search={search} />}
        </ToolSearch>
    );
}

function fundedTierLabel(
    { format, t }: ToolPagesText,
    tierProfit: number,
): string {
    return t('positionSize.input.fundedTier', {
        profit: format.wholeOrCentsCurrency(tierProfit),
    });
}

function instrumentOptionLabel(
    { format, t }: ToolPagesText,
    spec: InstrumentSpec,
): string {
    return t('positionSize.input.instrumentOption', {
        name: spec.label,
        symbol: spec.symbol,
        value: format.wholeOrCentsCurrency(spec.pointValue),
    });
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
    const { t } = useText('propToolPages.positionSize.input');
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
                placeholder={onClear === undefined ? undefined : t('optional')}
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
    const toolText = useText('propToolPages');
    const toolsText = useText('propTools');
    const { format, t } = useText('propToolPages.positionSize.input');
    const firm = positionSizeFirm(state.plan);
    const phases = positionSizePhases(state.plan);
    const tiers =
        state.phase === TradingPhase.Funded
            ? fundedTierOptions(state.plan, state.instrument)
            : [];
    const tierValue =
        state.tierProfit === null ? START_TIER : String(state.tierProfit);
    const tierOptions = [
        { label: t('fundedStartTier'), value: START_TIER },
        ...tiers.map((tierProfit) => ({
            label: fundedTierLabel(toolText, tierProfit),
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
                    invalidText={t('riskInvalid')}
                    label={t('risk')}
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
                    invalidText={t('stopInvalid', {
                        max: format.count(CALCULATOR_SCALAR_BOUNDS.sp.max),
                        min: format.exact(CALCULATOR_SCALAR_BOUNDS.sp.min),
                    })}
                    label={t('stop')}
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
                    {t('instrument')}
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
                                : instrumentOptionLabel(
                                      toolText,
                                      instrumentSpec,
                                  )}
                        </SelectValue>
                    </SelectTrigger>
                    <SelectContent>
                        {POSITION_SIZE_INSTRUMENTS.map((spec) => (
                            <SelectItem key={spec.symbol} value={spec.symbol}>
                                {instrumentOptionLabel(toolText, spec)}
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
                    <FieldLabel htmlFor="position-size-phase">
                        {t('phase')}
                    </FieldLabel>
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
                                    ? toolText.t(
                                          `positionSize.phase.${state.phase}`,
                                      )
                                    : undefined}
                            </SelectValue>
                        </SelectTrigger>
                        <SelectContent>
                            {phases.map((phase) => (
                                <SelectItem key={phase} value={phase}>
                                    {toolText.t(`positionSize.phase.${phase}`)}
                                </SelectItem>
                            ))}
                        </SelectContent>
                    </Select>
                    {phases.includes(TradingPhase.Eval) ? null : (
                        <FieldDescription>
                            {toolsText.t('missingReason.noEvalPhase')}
                        </FieldDescription>
                    )}
                </Field>
                {tiers.length === 0 ? null : (
                    <Field>
                        <FieldLabel htmlFor="position-size-tier">
                            {t('tier')}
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
                invalidText={t('roomInvalid')}
                label={t('room')}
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
                        invalidText={t('retryFeeInvalid')}
                        key={serializePlanId(state.plan.id)}
                        label={t('retryFee')}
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
                        {t('unit')}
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
                                {riskDisplayUnitLabel(
                                    toolsText,
                                    engineText,
                                    state.unit,
                                )}
                            </SelectValue>
                        </SelectTrigger>
                        <SelectContent>
                            {Object.values(RiskDisplayUnit).map((unit) => (
                                <SelectItem key={unit} value={unit}>
                                    {riskDisplayUnitLabel(
                                        toolsText,
                                        engineText,
                                        unit,
                                    )}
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
    const text = useText('propToolPages');
    const toolsText = useText('propTools');
    const { format, t, writeError } = useText(
        'propToolPages.positionSize.summary',
    );
    const { symbol } = result.positionSizing.instrument;
    const stop = result.exactRiskStop;
    return (
        <div className="flex flex-col gap-4">
            <StatStrip
                items={[
                    {
                        caption: t('contractsCaption', {
                            contractRisk: result.oneContractRiskText,
                            stop: formatPoints(format, state.stopPoints),
                        }),
                        id: 'contracts',
                        label: t('contracts'),
                        value: `${result.contracts} ${symbol}`,
                    },
                    {
                        caption:
                            result.placedRisk === null
                                ? t('limitBinds')
                                : t('leftoverCaption', {
                                      amount: format.wholeOrCentsCurrency(
                                          result.placedRisk,
                                      ),
                                  }),
                        id: 'leftover',
                        label: t('leftover'),
                        value: (
                            <ValueOrMissing
                                reason={toolsText.t(
                                    'missingReason.sizedLeftover',
                                )}
                                value={
                                    result.leftover === null
                                        ? null
                                        : format.wholeOrCentsCurrency(
                                              result.leftover,
                                          )
                                }
                            />
                        ),
                    },
                    {
                        caption:
                            stop === null
                                ? t('noWholeContract')
                                : t('exactStopCaption', {
                                      contracts: String(result.contracts),
                                      risk: format.wholeOrCentsCurrency(
                                          stop.riskAtTickStop,
                                      ),
                                      symbol,
                                  }),
                        id: 'exact-risk-stop',
                        label: t('exactStop'),
                        value: (
                            <ValueOrMissing
                                reason={toolsText.t('missingReason.sizedStop')}
                                value={
                                    stop === null
                                        ? null
                                        : t('points', {
                                              points: formatPoints(
                                                  format,
                                                  stop.tickPoints,
                                              ),
                                          })
                                }
                            />
                        ),
                    },
                    {
                        caption:
                            result.minStopAtCap === null
                                ? t('noLimit')
                                : t('limitCaption', {
                                      stop: formatPoints(
                                          format,
                                          result.minStopAtCap,
                                      ),
                                  }),
                        id: 'contract-limit',
                        label: t('limit', { phase: state.phase }),
                        value: (
                            <ValueOrMissing
                                reason={toolsText.t(
                                    'missingReason.contractCap',
                                )}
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
                        label: t('risk'),
                        value: (
                            <ValueOrMissing
                                reason={toolsText.t(
                                    'missingReason.feeEquivalent',
                                )}
                                value={result.riskDisplay.text}
                            />
                        ),
                    },
                ].map((item) => ({
                    ...item,
                    pendingCaption: <SampledText>{item.caption}</SampledText>,
                }))}
            />
            {result.riskDisplay.disclosure === null ? null : (
                <p className="text-sm text-muted-foreground">
                    {t('feeEquivalent', {
                        disclosure: result.riskDisplay.disclosure,
                    })}
                </p>
            )}
            {result.riskDisplay.isFallback ? (
                <p className="text-sm text-muted-foreground">
                    {t('evNeedsAccount')}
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
            {siblingInstrumentText(text, result) === null ? null : (
                <p className="text-sm text-muted-foreground">
                    {siblingInstrumentText(text, result)}{' '}
                    {siblingInstrumentSeverityText(text, result)}
                </p>
            )}
            {result.notes.map((note, index) => (
                <p
                    className="text-sm text-muted-foreground"
                    key={String(index)}
                >
                    {note}
                </p>
            ))}
        </div>
    );
}

function PositionSizeTool({ search }: { readonly search: string }) {
    const engineText = useText('propEngine');
    const toolText = useText('propToolPages');
    const toolsText = useText('propTools');
    const { t } = toolText;
    const [initialParameters] = useState(() => new URLSearchParams(search));
    const { userRulebook } = useToolRulebook();
    const savedUnit = userRulebook?.display.riskUnit ?? null;
    const [isUnitChosen, setIsUnitChosen] = useState(
        () =>
            parsePositionSizeUnit(
                initialParameters.get(PositionSizeUrlParameter.Unit) ?? '',
            ) !== null,
    );
    const [inputs, setInputs] = useState(() =>
        decodePositionSize(initialParameters),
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
        () => positionSizeFor(toolText, toolsText, engineText, state),
        [engineText, state, toolText, toolsText],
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
                        <ToolPanel
                            title={t('positionSize.input.title')}
                            titleId={INPUTS_HEADING_ID}
                        >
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
                        <ToolPanel
                            title={t('positionSize.summary.title')}
                            titleId={RESULT_HEADING_ID}
                        >
                            <p className="sr-only" role="status">
                                {isInputValid
                                    ? positionSizeStatusText(
                                          toolText,
                                          state,
                                          result,
                                      )
                                    : t('positionSize.unavailable.lead')}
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

function PositionSizeUnavailable() {
    const { t } = useText('propToolPages.positionSize.unavailable');
    return (
        <EmptyState
            description={t('lead')}
            icon={Crosshair}
            size={EmptyStateSize.Compact}
            title={t('title')}
        />
    );
}

function riskDisplayUnitLabel(
    toolsText: ToolsText,
    engineText: EngineText,
    unit: RiskDisplayUnit,
): string {
    return formatRiskDisplay(toolsText, engineText, unit, {
        accountDollars: 0,
        evAtStake: 0,
        feeEquivalent: 0,
    }).label;
}

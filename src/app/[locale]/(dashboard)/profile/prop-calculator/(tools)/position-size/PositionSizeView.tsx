'use client';

import { Crosshair } from 'lucide-react';
import { useMemo, useState } from 'react';

import { CheckedField } from '~/app/[locale]/(dashboard)/profile/prop-calculator/_components/CheckedField';
import FirmPlanPicker from '~/app/[locale]/(dashboard)/profile/prop-calculator/_components/FirmPlanPicker';
import { instrumentPointValueLabel } from '~/app/[locale]/(dashboard)/profile/prop-calculator/_components/instrumentLabels';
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
    positionSizeUnits,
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
import { MissingValue } from '~/components/MissingValue';
import { SampledText } from '~/components/SampledText';
import { StatStrip, StatStripSize } from '~/components/StatStrip';
import { ToolPanel } from '~/components/ToolPanel';
import { EmptyState, EmptyStateSize } from '~/components/ui/empty-state';
import {
    Field,
    FieldDescription,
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
import { WarningNote } from '~/components/WarningNote';
import { useText } from '~/lib/i18n/useText';
import {
    ALL_FIRMS,
    dollars,
    INSTRUMENTS,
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
    info?: string;
    invalidText: string;
    label: string;
    onClear?: () => void;
    onValid: (value: T) => void;
    onValidityChange: FieldValidityChange;
    parse: (raw: string) => null | T;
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
    info,
    invalidText,
    label,
    onClear,
    onValid,
    onValidityChange,
    parse,
    value,
}: NumberFieldProperties<T>) {
    const [text, setText] = useState(() => String(value));
    const isBlank = onClear !== undefined && text.trim() === '';
    return (
        <CheckedField
            error={!isBlank && parse(text) === null ? invalidText : null}
            id={id}
            info={info}
            isOptional={onClear !== undefined}
            label={label}
            onTextChange={(next) => {
                setText(next);
                if (onClear !== undefined && next.trim() === '') {
                    onValidityChange(field, true);
                    onClear();
                    return;
                }
                const parsed = parse(next);
                onValidityChange(field, parsed !== null);
                if (parsed !== null) onValid(parsed);
            }}
            text={text}
        />
    );
}

function PositionSizeBar({
    result,
}: {
    readonly result: null | PositionSizeResult;
}) {
    const { format, t } = useText('propToolPages.positionSize.summary');
    const missing = <MissingValue />;
    return (
        <StatStrip
            className="sticky bottom-0 z-10 -mx-4 rounded-none border-x-0 border-b-0 bg-ground pb-[env(safe-area-inset-bottom)] lg:hidden print:hidden"
            items={[
                {
                    id: 'bar-contracts',
                    label: t('contracts'),
                    value:
                        result === null
                            ? missing
                            : `${format.count(result.contracts)} ${result.positionSizing.instrument.symbol}`,
                },
                {
                    id: 'bar-leftover',
                    label: t('leftover'),
                    value:
                        typeof result?.leftover === 'number'
                            ? format.wholeOrCentsCurrency(result.leftover)
                            : missing,
                },
            ]}
            label={t('title')}
            size={StatStripSize.Compact}
        />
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
    const units = positionSizeUnits(state.phase);
    const isRoomAlone = units.length === 1 && tiers.length === 0;
    return (
        <div className="flex flex-col gap-4">
            <FieldRow>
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
                    value={state.stopPoints}
                />
                <Field>
                    <FieldLabel htmlFor="position-size-instrument">
                        {t('instrument')}
                    </FieldLabel>
                    <Select
                        onValueChange={(value) => {
                            const instrument =
                                parsePositionSizeInstrument(value);
                            if (instrument !== null) onChange({ instrument });
                        }}
                        value={state.instrument}
                    >
                        <SelectTrigger id="position-size-instrument">
                            <SelectValue>
                                {instrumentPointValueLabel(
                                    toolsText,
                                    INSTRUMENTS[state.instrument],
                                )}
                            </SelectValue>
                        </SelectTrigger>
                        <SelectContent>
                            {POSITION_SIZE_INSTRUMENTS.map((spec) => (
                                <SelectItem
                                    key={spec.symbol}
                                    value={spec.symbol}
                                >
                                    <span className="flex flex-col">
                                        <span>
                                            {instrumentPointValueLabel(
                                                toolsText,
                                                spec,
                                            )}
                                        </span>
                                        <span className="text-xs text-muted-foreground">
                                            {spec.label}
                                        </span>
                                    </span>
                                </SelectItem>
                            ))}
                        </SelectContent>
                    </Select>
                </Field>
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
            </FieldRow>
            {firm === undefined ? null : (
                <FirmPlanPicker
                    firm={firm}
                    firms={ALL_FIRMS}
                    isStacked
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
            <FieldRow className={isRoomAlone ? 'md:grid-cols-1' : undefined}>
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
                <NumberField
                    field={PositionSizeUrlParameter.Room}
                    id="position-size-room"
                    info={t('roomInfo')}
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
                    value={state.roomDollars ?? ''}
                />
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
                        value={state.retryFee}
                    />
                ) : null}
                {units.length === 1 ? null : (
                    <Field className="md:col-span-2">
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
                                {units.map((unit) => (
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
                )}
            </FieldRow>
        </div>
    );
}

function PositionSizeSummary({
    isRetryFeeKnown,
    result,
    state,
}: {
    isRetryFeeKnown: boolean;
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
    const isInDollars = state.unit === RiskDisplayUnit.AccountDollars;
    return (
        <>
            <StatStrip
                items={[
                    {
                        ...sampledCaption(
                            t('contractsCaption', {
                                contractRisk: result.oneContractRiskText,
                                stop: format.exact(state.stopPoints),
                            }),
                        ),
                        id: 'contracts',
                        label: t('contracts'),
                        value: `${format.count(result.contracts)} ${symbol}`,
                    },
                ]}
                size={StatStripSize.Large}
            />
            <StatStrip
                className="max-md:-mt-5 max-md:border-t-0"
                items={[
                    {
                        caption:
                            result.placedRisk === null
                                ? t('limitBinds')
                                : result.contracts === 0
                                  ? t('noWholeContract')
                                  : t(
                                        result.leftover === 0
                                            ? 'nothingLeft'
                                            : 'leftoverCaption',
                                        {
                                            amount: format.wholeOrCentsCurrency(
                                                result.placedRisk,
                                            ),
                                        },
                                    ),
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
                    ...(isInDollars
                        ? []
                        : [
                              {
                                  caption: result.riskDisplay.label,
                                  id: 'risk-display',
                                  label: t('risk'),
                                  value: (
                                      <ValueOrMissing
                                          reason={toolsText.t(
                                              'missingReason.feeEquivalent',
                                          )}
                                          value={
                                              isRetryFeeKnown
                                                  ? result.riskDisplay.text
                                                  : null
                                          }
                                      />
                                  ),
                              },
                          ]),
                ].map((item) => ({
                    ...item,
                    ...sampledCaption(item.caption),
                }))}
            />
            {!isRetryFeeKnown ||
            result.riskDisplay.disclosure === null ? null : (
                <p className="text-sm text-muted-foreground">
                    {t('feeEquivalent', {
                        disclosure: result.riskDisplay.disclosure,
                    })}
                </p>
            )}
            {result.roomWarning === null ? null : (
                <p className="text-sm">
                    <WarningNote>{result.roomWarning}</WarningNote>
                </p>
            )}
            {result.refusal === null ? null : (
                <p className="text-sm">
                    <WarningNote>{writeError(result.refusal)}</WarningNote>
                </p>
            )}
            {!isRetryFeeKnown || result.atRiskIfBustedText === null ? null : (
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
        </>
    );
}

function PositionSizeTool({ search }: { readonly search: string }) {
    const engineText = useText('propEngine');
    const toolText = useText('propToolPages');
    const toolsText = useText('propTools');
    const { t } = toolText;
    const [initialParameters] = useState(() => new URLSearchParams(search));
    const { userRulebook } = useToolRulebook();
    const savedUnit = parsePositionSizeUnit(
        userRulebook?.display.riskUnit ?? '',
    );
    const [isUnitChosen, setIsUnitChosen] = useState(
        () =>
            parsePositionSizeUnit(
                initialParameters.get(PositionSizeUrlParameter.Unit) ?? '',
            ) !== null,
    );
    const [inputs, setInputs] = useState(() =>
        decodePositionSize(initialParameters),
    );
    const state = useMemo(() => {
        const unit =
            isUnitChosen || savedUnit === null ? inputs.unit : savedUnit;
        return {
            ...inputs,
            unit: positionSizeUnits(inputs.phase).includes(unit)
                ? unit
                : RiskDisplayUnit.AccountDollars,
        };
    }, [inputs, isUnitChosen, savedUnit]);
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
    const isInputValid = activeInvalidFields.every(
        (field) => field === PositionSizeUrlParameter.RetryFee,
    );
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
        const isPhaseChanged =
            patch.phase !== undefined && patch.phase !== state.phase;
        if (isRetryFeeReset || isPhaseChanged) {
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
                className="app-prop-calculator__position-size lg:grid-cols-2"
                inputs={
                    <>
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
                        <PositionSizeBar
                            result={isInputValid ? result : null}
                        />
                    </>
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
                                    isRetryFeeKnown={
                                        activeInvalidFields.length === 0
                                    }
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

function sampledCaption(caption: string) {
    return { caption, pendingCaption: <SampledText>{caption}</SampledText> };
}

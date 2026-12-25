'use client';

import {
    type FieldPath,
    useFormContext,
    useFormState,
    useWatch,
} from 'react-hook-form';

import type {
    AccountType,
    ConfluenceKey,
    TradingPlanConfig,
} from '~/lib/trading/types';

import { SegmentedSwitch } from '~/components/dashboard';
import { FormNumberField } from '~/components/FormFields';
import { StatusRow, StatusTone } from '~/components/StatusRow';
import { CheckboxCard, SwitchCard } from '~/components/ToggleCard';
import {
    Field,
    FieldError,
    FieldGroup,
    FieldLabel,
    FieldRow,
} from '~/components/ui/field';
import { Slider } from '~/components/ui/slider';
import { Textarea } from '~/components/ui/textarea';
import { useNow } from '~/components/useNow';
import { useText } from '~/lib/i18n/useText';
import { dateKey } from '~/lib/trading/analytics';
import {
    AnswerEffect,
    answerEffect,
    type WarningAnswer,
} from '~/lib/trading/AnswerEffect';
import { MENTAL_FLAG_KEYS } from '~/lib/trading/AssessmentText';
import { confluenceGroups } from '~/lib/trading/defaults';
import { liquidityHint, liquidityLabel } from '~/lib/trading/labels';
import { windowAt, windowTimes } from '~/lib/trading/planWindows';
import {
    ACCOUNT_TYPE_VALUES,
    BIAS_DIRECTION_VALUES,
    DAY_TYPE_VALUES,
    DISPLACEMENT_DIRECTION_VALUES,
    SETUP_TYPE_VALUES,
} from '~/lib/trading/types';

import { TradingHoursNow } from './TradingHoursNow';
import { ChoiceCards, MultiChoiceCards } from './WizardFields';
import { askedTimeframes, type WizardValues } from './wizardForm';

export const WIZARD_STEPS = [
    'mental',
    'context',
    'bias',
    'dol',
    'state',
    'entry',
    'sl',
    'rr',
    'finals',
] as const satisfies readonly (keyof WizardValues)[];

export type WizardStep = (typeof WIZARD_STEPS)[number];

const STOP_KEYS = [
    'ob',
    'bb',
    'swing',
] as const satisfies readonly (keyof WizardValues['sl'])[];

const TARGET_EXAMPLE_R = 2.5;
const SLIPPAGE_EXAMPLE_R = 0.1;

const CHANGED = { shouldDirty: true, shouldValidate: true } as const;

const EFFECT_TONE: Readonly<Record<AnswerEffect, StatusTone>> = {
    [AnswerEffect.CostsPoints]: StatusTone.Warn,
    [AnswerEffect.None]: StatusTone.Neutral,
    [AnswerEffect.NoTrade]: StatusTone.Fail,
    [AnswerEffect.WarningOnly]: StatusTone.Warn,
};

type FlagPath =
    | 'context.windowQuotaUsed'
    | 'dol.bothSided'
    | 'finals.dolAlreadyTaken'
    | 'finals.overExtended'
    | `mental.${(typeof MENTAL_FLAG_KEYS)[number]}`;

interface StepProperties {
    readonly config: TradingPlanConfig;
}

export function StepBody({
    config,
    step,
}: StepProperties & { readonly step: WizardStep }) {
    switch (step) {
        case 'bias': {
            return <BiasStep />;
        }
        case 'context': {
            return <ContextStep config={config} />;
        }
        case 'dol': {
            return <DolStep config={config} />;
        }
        case 'entry': {
            return <EntryStep config={config} />;
        }
        case 'finals': {
            return <FinalsStep config={config} />;
        }
        case 'mental': {
            return <MentalStep config={config} />;
        }
        case 'rr': {
            return <RrStep config={config} />;
        }
        case 'sl': {
            return <SlStep config={config} />;
        }
        case 'state': {
            return <StateStep />;
        }
    }
}

function accountRisk(config: TradingPlanConfig, type: AccountType): number {
    return type === 'funded'
        ? config.risk.fundedDollars
        : config.risk.evalDollars;
}

function BiasRow({
    timeframe,
}: {
    readonly timeframe: ReturnType<typeof askedTimeframes>[number];
}) {
    const { t } = useText('tradeChecklist');
    const { control, setValue } = useFormContext<WizardValues>();
    const name = `bias.${timeframe}` as const;
    const value = useWatch({ control, name });
    const error = useStepError(name);
    const label = t(`wizard.timeframes.${timeframe}`);
    return (
        <li className="grid gap-x-6 gap-y-2 py-3 first:pt-0 md:grid-cols-[7rem_minmax(0,1fr)] md:items-center">
            <span className="text-sm font-medium">{label}</span>
            <SegmentedSwitch
                isFullWidth
                label={t('wizard.biasLegend', { timeframe: label })}
                onValueChange={(direction) =>
                    setValue(name, direction, CHANGED)
                }
                options={BIAS_DIRECTION_VALUES.map((direction) => ({
                    label: t(`wizard.bias.${direction}`),
                    value: direction,
                }))}
                value={value}
            />
            <FieldError className="md:col-start-2" errors={[error]} />
        </li>
    );
}

function BiasStep() {
    const { t } = useText('tradeChecklist');
    const { control, setValue } = useFormContext<WizardValues>();
    const bias = useWatch({ control, name: 'bias' });
    return (
        <div className="flex flex-col gap-6">
            <ul className="m-0 list-none divide-y divide-line-faint p-0">
                {askedTimeframes(bias).map((timeframe) => (
                    <BiasRow key={timeframe} timeframe={timeframe} />
                ))}
            </ul>
            <Field>
                <div className="flex items-center justify-between">
                    <FieldLabel>{t('wizard.biasConviction')}</FieldLabel>
                    <span className="text-sm text-foreground tabular-nums">
                        {bias.conviction}/10
                    </span>
                </div>
                <Slider
                    aria-label={t('wizard.biasConviction')}
                    max={10}
                    min={1}
                    onValueChange={([conviction = 5]) =>
                        setValue('bias.conviction', conviction, CHANGED)
                    }
                    step={1}
                    value={[bias.conviction]}
                />
            </Field>
        </div>
    );
}

function ContextStep({ config }: StepProperties) {
    const { format, t } = useText('tradeChecklist');
    const { control, setValue } = useFormContext<WizardValues>();
    const windowId = useWatch({ control, name: 'context.windowId' });
    const accountType = useWatch({ control, name: 'context.accountType' });
    const accountError = useStepError('context.accountType');
    const now = useNow();

    const chosenWindow = config.windows.find(({ id }) => id === windowId);
    const isWindowClosed =
        now !== null &&
        chosenWindow !== undefined &&
        windowAt([chosenWindow], now)?.isOpen !== true;

    const localHours = (window: TradingPlanConfig['windows'][number]) => {
        if (now === null) return null;
        const { end, start } = windowTimes(window, dateKey(now));
        const local = {
            end: format.time(end),
            start: format.time(start),
        };
        return local.start === window.start
            ? null
            : t('wizard.hours.yours', local);
    };

    return (
        <FieldGroup className="gap-6">
            <div className="flex flex-col gap-3">
                <ChoiceCards
                    legend={t('wizard.macroWindow')}
                    onClear={() => setValue('context.windowId', null, CHANGED)}
                    onValueChange={(id) =>
                        setValue('context.windowId', id, CHANGED)
                    }
                    options={config.windows.map((window) => ({
                        hint: (
                            <>
                                <span className="block">{window.label}</span>
                                <span className="block tabular-nums">
                                    {localHours(window)}
                                </span>
                            </>
                        ),
                        label: (
                            <span className="tabular-nums">
                                {window.start}–{window.end} ET
                            </span>
                        ),
                        value: window.id,
                    }))}
                    value={windowId}
                />
                <p className="m-0 text-sm text-ink-muted">
                    <TradingHoursNow windows={config.windows} />
                </p>
                {windowId === null && (
                    <RuleRow
                        answer="outsideWindow"
                        config={config}
                        title={t('wizard.outsideWindow')}
                    />
                )}
                {isWindowClosed && (
                    <StatusRow
                        detail={t('wizard.windowClosedDetail')}
                        title={t('wizard.windowClosed')}
                        tone={StatusTone.Neutral}
                    />
                )}
            </div>

            <ChoiceCards
                error={accountError}
                legend={t('wizard.accountType')}
                onValueChange={(type) =>
                    setValue('context.accountType', type, CHANGED)
                }
                options={ACCOUNT_TYPE_VALUES.map((type) => ({
                    hint: t('wizard.riskHint', {
                        amount: format.wholeOrCentsCurrency(
                            accountRisk(config, type),
                        ),
                    }),
                    label: t(`labels.accountTypes.${type}`),
                    value: type,
                }))}
                value={accountType}
            />

            <FlagCard
                answer="quotaUsed"
                config={config}
                description={t('wizard.quotaDescription', {
                    limit: config.risk.maxTradesPerWindow,
                })}
                id="context-window-quota-used"
                label={t('wizard.quotaUsed')}
                name="context.windowQuotaUsed"
            />
        </FieldGroup>
    );
}

function DolStep({ config }: StepProperties) {
    const { t } = useText('tradeChecklist');
    const { control, setValue } = useFormContext<WizardValues>();
    const type = useWatch({ control, name: 'dol.type' });
    const isSingular = useWatch({ control, name: 'dol.singular' });
    const typeError = useStepError('dol.type');

    return (
        <FieldGroup className="gap-6">
            <ChoiceCards
                className="md:grid-cols-3"
                error={typeError}
                legend={t('wizard.dolType')}
                onValueChange={(dolType) =>
                    setValue('dol.type', dolType, CHANGED)
                }
                options={config.setup.allowedDolTypes.map((dolType) => ({
                    hint:
                        dolType === 'None'
                            ? t('wizard.noTargetHint')
                            : liquidityHint({ t }, dolType),
                    label: liquidityLabel({ t }, dolType),
                    value: dolType,
                }))}
                value={type}
            />
            {type !== 'None' && (
                <div className="max-w-60">
                    <FormNumberField
                        control={control}
                        label={t('wizard.dolDistance')}
                        name="dol.distanceR"
                        placeholder="2"
                    />
                </div>
            )}
            <div className="grid gap-2">
                <SwitchCard
                    checked={isSingular}
                    description={t('wizard.dolSingularDescription')}
                    id="dol-singular"
                    label={t('wizard.dolSingular')}
                    onCheckedChange={(isOn) =>
                        setValue('dol.singular', isOn, CHANGED)
                    }
                />
                <FlagCard
                    answer="bothSided"
                    config={config}
                    description={t('wizard.bothSidedDescription')}
                    id="dol-both-sided"
                    label={t('wizard.bothSided')}
                    name="dol.bothSided"
                />
            </div>
        </FieldGroup>
    );
}

function EntryStep({ config }: StepProperties) {
    const { t } = useText('tradeChecklist');
    const { control, setValue } = useFormContext<WizardValues>();
    const confluences = useWatch({ control, name: 'entry.confluences' });

    return (
        <FieldGroup className="gap-6">
            {confluenceGroups({ t }).map((group) => {
                const items = group.items.filter((code) =>
                    config.setup.allowedConfluences.includes(code),
                );
                if (items.length === 0) return null;
                const outsideGroup = confluences.filter((code) =>
                    items.every((item) => item !== code),
                );
                return (
                    <MultiChoiceCards
                        className="md:grid-cols-3"
                        description={group.hint}
                        key={group.label}
                        legend={group.label}
                        onValueChange={(selected: ConfluenceKey[]) =>
                            setValue(
                                'entry.confluences',
                                [...outsideGroup, ...selected],
                                CHANGED,
                            )
                        }
                        options={items.map((code) => ({
                            hint: liquidityHint({ t }, code),
                            label: liquidityLabel({ t }, code),
                            value: code,
                        }))}
                        value={items.filter((code) =>
                            confluences.includes(code),
                        )}
                    />
                );
            })}
        </FieldGroup>
    );
}

function FinalsStep({ config }: StepProperties) {
    const { t } = useText('tradeChecklist');
    const { register } = useFormContext<WizardValues>();

    return (
        <FieldGroup className="gap-6">
            <div className="grid gap-2">
                <FlagCard
                    answer="dolTaken"
                    config={config}
                    description={t('wizard.dolTakenDescription')}
                    id="finals-dol-taken"
                    label={t('wizard.dolTaken')}
                    name="finals.dolAlreadyTaken"
                />
                <FlagCard
                    answer="overExtended"
                    config={config}
                    description={t('wizard.overExtendedDescription')}
                    id="finals-over-extended"
                    label={t('wizard.overExtended')}
                    name="finals.overExtended"
                />
            </div>
            <Field>
                <FieldLabel htmlFor="finals-notes" isOptional>
                    {t('shared.notes')}
                </FieldLabel>
                <Textarea
                    id="finals-notes"
                    placeholder={t('wizard.notesPlaceholder')}
                    rows={4}
                    {...register('finals.notes')}
                />
            </Field>
        </FieldGroup>
    );
}

function FlagCard({
    answer,
    config,
    description,
    id,
    label,
    name,
}: StepProperties & {
    readonly answer: WarningAnswer;
    readonly description: string;
    readonly id: string;
    readonly label: string;
    readonly name: FlagPath;
}) {
    const { t } = useText('tradeChecklist');
    const { control, setValue } = useFormContext<WizardValues>();
    const isOn = useWatch({ control, name });
    return (
        <SwitchCard
            checked={isOn}
            description={
                <>
                    {description}{' '}
                    <span className="block">
                        {t(`wizard.effects.${answerEffect(config, answer)}`)}
                    </span>
                </>
            }
            id={id}
            label={label}
            onCheckedChange={(next) => setValue(name, next, CHANGED)}
        />
    );
}

function MentalStep({ config }: StepProperties) {
    const { t } = useText('tradeChecklist');
    return (
        <div className="grid gap-2">
            {MENTAL_FLAG_KEYS.map((flag) => (
                <FlagCard
                    answer={flag}
                    config={config}
                    description={t(`wizard.mentalRules.${flag}`)}
                    id={`mental-${flag}`}
                    key={flag}
                    label={t(`wizard.mental.${flag}`)}
                    name={`mental.${flag}`}
                />
            ))}
        </div>
    );
}

function RrStep({ config }: StepProperties) {
    const { format, t } = useText('tradeChecklist');
    const { control } = useFormContext<WizardValues>();
    const targetR = useWatch({ control, name: 'rr.targetR' });
    const slippageR = useWatch({ control, name: 'rr.slippageR' });
    const minimum = config.setup.minRR;
    const expected = Math.max(
        0,
        targetR - (Number.isNaN(slippageR) ? 0 : slippageR),
    );
    const isKnown = !Number.isNaN(targetR);
    const isMet = expected >= minimum;

    return (
        <FieldGroup className="gap-6">
            <FieldRow isPairedOnPhone>
                <FormNumberField
                    control={control}
                    label={t('wizard.targetR')}
                    name="rr.targetR"
                    placeholder={format.number(TARGET_EXAMPLE_R)}
                />
                <FormNumberField
                    control={control}
                    isOptional
                    label={t('wizard.expectedSlippage')}
                    name="rr.slippageR"
                    placeholder={format.number(SLIPPAGE_EXAMPLE_R)}
                />
            </FieldRow>
            {isKnown ? (
                <StatusRow
                    detail={t('wizard.planMinimumDetail', { minimum })}
                    title={t(
                        isMet
                            ? 'wizard.planMinimumMet'
                            : 'wizard.planMinimumBelow',
                    )}
                    tone={isMet ? StatusTone.Pass : StatusTone.Warn}
                    value={`${format.number(expected)}R`}
                />
            ) : (
                <StatusRow
                    detail={t('wizard.planMinimumDetail', { minimum })}
                    title={t('wizard.planMinimumOpen')}
                    tone={StatusTone.Neutral}
                />
            )}
        </FieldGroup>
    );
}

function RuleRow({
    answer,
    config,
    title,
}: StepProperties & {
    readonly answer: WarningAnswer;
    readonly title: string;
}) {
    const { t } = useText('tradeChecklist');
    const effect = answerEffect(config, answer);
    return (
        <StatusRow
            detail={t(`wizard.ruleEffects.${effect}`)}
            title={title}
            tone={EFFECT_TONE[effect]}
        />
    );
}

function SlStep({ config }: StepProperties) {
    const { t } = useText('tradeChecklist');
    const { control, setValue } = useFormContext<WizardValues>();
    const stopLoss = useWatch({ control, name: 'sl' });
    const required = config.setup.requiredPdArrays;
    const count = STOP_KEYS.filter((stop) => stopLoss[stop]).length;
    const isProtected = count >= required;
    const effect = answerEffect(config, 'stopExposed');
    const requirement = t('wizard.stopRequirement', { required });

    return (
        <FieldGroup className="gap-6">
            <div className="grid gap-2">
                {STOP_KEYS.map((stop) => (
                    <CheckboxCard
                        checked={stopLoss[stop]}
                        id={`sl-${stop}`}
                        key={stop}
                        label={t(`wizard.stops.${stop}`)}
                        onCheckedChange={(isOn) =>
                            setValue(`sl.${stop}`, isOn, CHANGED)
                        }
                    />
                ))}
            </div>
            {count === 0 ? (
                <StatusRow
                    detail={`${requirement} ${t(`wizard.stopEffects.${effect}`)}`}
                    title={t('wizard.stopOpen')}
                    tone={StatusTone.Neutral}
                    value={`0/${String(required)}`}
                />
            ) : (
                <StatusRow
                    detail={
                        isProtected
                            ? requirement
                            : `${requirement} ${t(`wizard.stopEffects.${effect}`)}`
                    }
                    title={t(
                        isProtected
                            ? 'wizard.stopProtected'
                            : 'wizard.stopExposed',
                    )}
                    tone={isProtected ? StatusTone.Pass : EFFECT_TONE[effect]}
                    value={`${String(count)}/${String(required)}`}
                />
            )}
        </FieldGroup>
    );
}

function StateStep() {
    const { t } = useText('tradeChecklist');
    const { control, setValue } = useFormContext<WizardValues>();
    const state = useWatch({ control, name: 'state' });
    const displacementError = useStepError('state.displacement');
    const dayError = useStepError('state.dayType');
    const setupError = useStepError('state.setupType');
    const { dayType, setupType } = state;
    const isCoherent =
        (dayType === 'balanced' && setupType === 'reversal') ||
        (dayType === 'imbalanced' && setupType === 'continuation');

    return (
        <FieldGroup className="gap-6">
            <SwitchCard
                checked={state.opposingSweep}
                description={t('wizard.opposingSweepDescription')}
                id="state-opposing-sweep"
                label={t('wizard.opposingSweep')}
                onCheckedChange={(isOn) =>
                    setValue('state.opposingSweep', isOn, CHANGED)
                }
            />
            <ChoiceCards
                className="grid-cols-3"
                error={displacementError}
                legend={t('wizard.displacement')}
                onValueChange={(direction) =>
                    setValue('state.displacement', direction, CHANGED)
                }
                options={DISPLACEMENT_DIRECTION_VALUES.map((direction) => ({
                    hint: t(`wizard.displacementHints.${direction}`),
                    label: t(`wizard.displacements.${direction}`),
                    value: direction,
                }))}
                value={state.displacement}
            />
            <div className="grid items-start gap-6 md:grid-cols-2">
                <ChoiceCards
                    className="md:*:min-h-19"
                    error={dayError}
                    legend={t('wizard.dayType')}
                    onValueChange={(day) =>
                        setValue('state.dayType', day, CHANGED)
                    }
                    options={DAY_TYPE_VALUES.map((day) => ({
                        hint: t(`wizard.dayTypeHints.${day}`),
                        label: t(`wizard.dayTypes.${day}`),
                        value: day,
                    }))}
                    value={dayType}
                />
                <ChoiceCards
                    className="md:*:min-h-19"
                    error={setupError}
                    legend={t('shared.setupType')}
                    onValueChange={(setup) =>
                        setValue('state.setupType', setup, CHANGED)
                    }
                    options={SETUP_TYPE_VALUES.map((setup) => ({
                        hint: t(`wizard.setupTypeHints.${setup}`),
                        label: t(`labels.setupTypes.${setup}`),
                        value: setup,
                    }))}
                    value={setupType}
                />
            </div>
            {dayType !== null && setupType !== null && (
                <StatusRow
                    detail={t(
                        isCoherent
                            ? 'wizard.narrativeCoherentDetail'
                            : 'wizard.narrativeMismatchDetail',
                    )}
                    title={t(
                        isCoherent
                            ? 'wizard.narrativeCoherent'
                            : 'wizard.narrativeMismatch',
                    )}
                    tone={isCoherent ? StatusTone.Pass : StatusTone.Warn}
                />
            )}
        </FieldGroup>
    );
}

function useStepError(name: FieldPath<WizardValues>) {
    const { control, getFieldState } = useFormContext<WizardValues>();
    return getFieldState(name, useFormState({ control })).error;
}

'use client';

import type { z } from 'zod';

import { zodResolver } from '@hookform/resolvers/zod';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowLeft, ArrowRight, Sparkles } from 'lucide-react';
import { useMemo, useState } from 'react';
import {
    type FieldPath,
    FormProvider,
    useForm,
    useFormContext,
    useWatch,
} from 'react-hook-form';

import type { Answers, AssessmentResult } from '~/lib/schemas/trading';
import type { TradingPlanRow } from '~/lib/schemas/tradingRows';
import type { AccountType, ConfluenceKey } from '~/lib/trading/types';

import Eyebrow from '~/components/Eyebrow';
import { useBlockNavigationWhile } from '~/components/NavigationBlocker';
import { useIsPagePending } from '~/components/PendingPage';
import { StatStrip } from '~/components/StatStrip';
import { StatusRow, StatusTone } from '~/components/StatusRow';
import { CheckboxCard, SwitchCard } from '~/components/ToggleCard';
import { ToolSectionHeading } from '~/components/ToolSectionHeading';
import { Badge } from '~/components/ui/badge';
import { Button } from '~/components/ui/button';
import { Card, CardContent } from '~/components/ui/card';
import { Field, FieldGroup, FieldLabel } from '~/components/ui/field';
import { Progress } from '~/components/ui/progress';
import { Slider } from '~/components/ui/slider';
import { Textarea } from '~/components/ui/textarea';
import { useText } from '~/lib/i18n/useText';
import { answersSchema } from '~/lib/schemas/trading';
import { MENTAL_FLAG_KEYS } from '~/lib/trading/AssessmentText';
import { confluenceGroups } from '~/lib/trading/defaults';
import { liquidityLabel } from '~/lib/trading/labels';
import { findCurrentWindow, scoreAssessment } from '~/lib/trading/scoring';
import {
    ACCOUNT_TYPE_VALUES,
    BIAS_DIRECTION_VALUES,
    DAY_TYPE_VALUES,
    DISPLACEMENT_DIRECTION_VALUES,
    SETUP_TYPE_VALUES,
} from '~/lib/trading/types';
import { cn } from '~/lib/utilities';

import {
    ChoiceCards,
    MultiChoiceCards,
    NumberCard,
    WIZARD_CARD_CLASS,
} from './WizardFields';

type FormValues = z.infer<typeof answersSchema>;

const stepIds = [
    'mental',
    'context',
    'bias',
    'dol',
    'state',
    'entry',
    'sl',
    'rr',
    'finals',
] as const;
type StepId = (typeof stepIds)[number];

const STOP_KEYS = [
    'ob',
    'bb',
    'swing',
] as const satisfies readonly (keyof FormValues['sl'])[];

const stepFields: Record<StepId, FieldPath<FormValues>[]> = {
    bias: [
        'bias.weekly',
        'bias.daily',
        'bias.fourHour',
        'bias.oneHour',
        'bias.fifteenMin',
        'bias.conviction',
    ],
    context: [
        'context.windowId',
        'context.accountType',
        'context.windowQuotaUsed',
    ],
    dol: ['dol.type', 'dol.singular', 'dol.bothSided', 'dol.distanceR'],
    entry: ['entry.onFvg', 'entry.confluences'],
    finals: ['finals.dolAlreadyTaken', 'finals.overExtended', 'finals.notes'],
    mental: [
        'mental.hesitation',
        'mental.boredomHunt',
        'mental.revengeOrFomo',
        'mental.distracted',
    ],
    rr: ['rr.targetR', 'rr.slippageR'],
    sl: ['sl.ob', 'sl.bb', 'sl.swing'],
    state: [
        'state.opposingSweep',
        'state.displacement',
        'state.dayType',
        'state.setupType',
    ],
};

export function WizardStepper({
    onSubmit,
    plan,
}: {
    onSubmit: (answers: Answers, result: AssessmentResult) => void;
    plan: TradingPlanRow;
}) {
    const { format, t } = useText('tradeChecklist');
    const isPending = useIsPagePending();
    const methods = useForm<FormValues>({
        defaultValues: useMemo(
            () =>
                buildDefaults(
                    plan,
                    isPending ? null : findCurrentWindow(plan.config),
                ),
            [isPending, plan],
        ),
        mode: 'onChange',
        resolver: zodResolver(answersSchema),
    });
    useBlockNavigationWhile(methods.formState.isDirty);
    const [stepIndex, setStepIndex] = useState(0);
    const stepId = stepIds[stepIndex] ?? stepIds[0];

    const next = async () => {
        const isValid = await methods.trigger(stepFields[stepId]);
        if (!isValid) return;
        if (stepIndex < stepIds.length - 1) setStepIndex((index) => index + 1);
    };

    const back = () => stepIndex > 0 && setStepIndex((index) => index - 1);

    const submit = methods.handleSubmit((values) => {
        const result = scoreAssessment(plan.config, values);
        onSubmit(values, result);
    });

    const progress = ((stepIndex + 1) / stepIds.length) * 100;

    return (
        <FormProvider {...methods}>
            <Card className={cn('app-trade-checklist__wizard')}>
                <CardContent className="flex flex-col gap-6">
                    <div className="flex flex-col gap-3">
                        <div className="flex items-center justify-between gap-2">
                            <Eyebrow as="p">
                                {t('wizard.step', {
                                    step: stepIndex + 1,
                                    steps: stepIds.length,
                                })}
                            </Eyebrow>
                            <Badge className="font-mono">
                                {format.decimal(progress, 0)}%
                            </Badge>
                        </div>
                        <Progress value={progress} />
                    </div>

                    <div className="flex flex-col gap-1">
                        <ToolSectionHeading>
                            {t(`wizard.steps.${stepId}.title`)}
                        </ToolSectionHeading>
                        <p className="m-0 text-sm text-muted-foreground">
                            {t(`wizard.steps.${stepId}.subtitle`)}
                        </p>
                    </div>

                    <AnimatePresence initial={false} mode="wait">
                        <motion.div
                            animate={{ opacity: 1, x: 0 }}
                            exit={{ opacity: 0, x: -24 }}
                            initial={{ opacity: 0, x: 24 }}
                            key={stepId}
                            transition={{ duration: 0.2 }}
                        >
                            <StepBody plan={plan} stepId={stepId} />
                        </motion.div>
                    </AnimatePresence>

                    <div
                        className={cn(
                            'app-trade-checklist__wizard-nav',
                            'flex items-center justify-between border-t border-border/50 pt-4',
                        )}
                    >
                        <Button
                            className={cn('app-trade-checklist__wizard-back')}
                            disabled={stepIndex === 0}
                            onClick={back}
                            type="button"
                            variant="outline"
                        >
                            <ArrowLeft className="mr-1 size-4" />
                            {t('wizard.back')}
                        </Button>
                        {stepIndex < stepIds.length - 1 ? (
                            <Button
                                className={cn(
                                    'app-trade-checklist__wizard-next',
                                )}
                                onClick={next}
                                type="button"
                            >
                                {t('wizard.next')}
                                <ArrowRight className="ml-1 size-4" />
                            </Button>
                        ) : (
                            <Button
                                className={cn(
                                    'app-trade-checklist__wizard-submit',
                                )}
                                onClick={submit}
                                type="button"
                            >
                                <Sparkles className="mr-1 size-4" />
                                {t('wizard.gradeSetup')}
                            </Button>
                        )}
                    </div>
                </CardContent>
            </Card>
        </FormProvider>
    );
}

function accountRisk(plan: TradingPlanRow, type: AccountType): number {
    return type === 'funded'
        ? plan.config.risk.fundedDollars
        : plan.config.risk.evalDollars;
}

function BiasRow({
    name,
    timeframe,
}: {
    name:
        | 'bias.daily'
        | 'bias.fifteenMin'
        | 'bias.fourHour'
        | 'bias.oneHour'
        | 'bias.weekly';
    timeframe: keyof Omit<FormValues['bias'], 'conviction'>;
}) {
    const { t } = useText('tradeChecklist');
    const { control, setValue } = useFormContext<FormValues>();
    const value = useWatch({ control, name: name });
    return (
        <ChoiceCards
            className="grid-cols-3"
            legend={t('wizard.biasLegend', {
                timeframe: t(`wizard.timeframes.${timeframe}`),
            })}
            onValueChange={(direction) =>
                setValue(name, direction, {
                    shouldDirty: true,
                    shouldValidate: true,
                })
            }
            options={BIAS_DIRECTION_VALUES.map((direction) => ({
                label: t(`wizard.bias.${direction}`),
                value: direction,
            }))}
            value={value}
        />
    );
}

function BiasStep() {
    const { t } = useText('tradeChecklist');
    const { control, setValue } = useFormContext<FormValues>();
    const conviction = useWatch({ control, name: 'bias.conviction' });
    const weekly = useWatch({ control, name: 'bias.weekly' });
    const daily = useWatch({ control, name: 'bias.daily' });
    const fourHour = useWatch({ control, name: 'bias.fourHour' });
    const isShowLtf =
        weekly === 'unclear' && daily === 'unclear' && fourHour === 'unclear';

    return (
        <div className="flex flex-col gap-5">
            <div className="grid gap-x-4 gap-y-5 md:grid-cols-2">
                <BiasRow name="bias.weekly" timeframe="weekly" />
                <BiasRow name="bias.daily" timeframe="daily" />
                <BiasRow name="bias.fourHour" timeframe="fourHour" />
                {isShowLtf && (
                    <>
                        <BiasRow name="bias.oneHour" timeframe="oneHour" />
                        <BiasRow
                            name="bias.fifteenMin"
                            timeframe="fifteenMin"
                        />
                    </>
                )}
            </div>
            <Field className={cn(WIZARD_CARD_CLASS, 'gap-3')}>
                <div className="flex items-center justify-between">
                    <FieldLabel>{t('wizard.biasConviction')}</FieldLabel>
                    <span className="font-mono text-sm text-foreground tabular-nums">
                        {conviction}/10
                    </span>
                </div>
                <Slider
                    aria-label={t('wizard.biasConviction')}
                    max={10}
                    min={1}
                    onValueChange={([v = 5]) =>
                        setValue('bias.conviction', v, {
                            shouldDirty: true,
                            shouldValidate: true,
                        })
                    }
                    step={1}
                    value={[conviction]}
                />
            </Field>
        </div>
    );
}

function buildDefaults(
    plan: TradingPlanRow,
    windowId: null | string,
): FormValues {
    return {
        bias: {
            conviction: 5,
            daily: 'unclear',
            fifteenMin: 'unclear',
            fourHour: 'unclear',
            oneHour: 'unclear',
            weekly: 'unclear',
        },
        context: {
            accountType: 'funded',
            windowId,
            windowQuotaUsed: false,
        },
        dol: { bothSided: false, distanceR: 2, singular: false, type: 'None' },
        entry: { confluences: [], onFvg: true },
        finals: { dolAlreadyTaken: false, notes: '', overExtended: false },
        mental: {
            boredomHunt: false,
            distracted: false,
            hesitation: false,
            revengeOrFomo: false,
        },
        rr: { slippageR: 0, targetR: plan.config.setup.minRR },
        sl: { bb: false, ob: false, swing: false },
        state: {
            dayType: 'imbalanced',
            displacement: 'none',
            opposingSweep: false,
            setupType: 'continuation',
        },
    };
}

function ContextStep({ plan }: { plan: TradingPlanRow }) {
    const { format, t } = useText('tradeChecklist');
    const { control, setValue } = useFormContext<FormValues>();
    const windowId = useWatch({ control, name: 'context.windowId' });
    const accountType = useWatch({ control, name: 'context.accountType' });
    const isQuotaUsed = useWatch({ control, name: 'context.windowQuotaUsed' });

    return (
        <FieldGroup className="gap-6">
            <div className="flex flex-col gap-2">
                <ChoiceCards
                    className="md:grid-cols-4"
                    legend={t('wizard.macroWindow')}
                    onClear={() =>
                        setValue('context.windowId', null, {
                            shouldDirty: true,
                            shouldValidate: true,
                        })
                    }
                    onValueChange={(id) =>
                        setValue('context.windowId', id, {
                            shouldDirty: true,
                            shouldValidate: true,
                        })
                    }
                    options={plan.config.windows.map((w) => ({
                        hint: w.label,
                        label: (
                            <span className="font-mono tabular-nums">
                                {w.start}–{w.end}
                            </span>
                        ),
                        value: w.id,
                    }))}
                    value={windowId}
                />
                {!windowId && (
                    <StatusRow
                        title={t('wizard.outsideWindow')}
                        tone={StatusTone.Fail}
                    />
                )}
            </div>

            <ChoiceCards
                legend={t('wizard.accountType')}
                onValueChange={(type) =>
                    setValue('context.accountType', type, {
                        shouldDirty: true,
                        shouldValidate: true,
                    })
                }
                options={ACCOUNT_TYPE_VALUES.map((type) => ({
                    hint: t('wizard.riskHint', {
                        amount: format.wholeOrCentsCurrency(
                            accountRisk(plan, type),
                        ),
                    }),
                    label: t(`labels.accountTypes.${type}`),
                    value: type,
                }))}
                value={accountType}
            />

            <SwitchCard
                checked={isQuotaUsed}
                description={t('wizard.quotaDescription', {
                    limit: plan.config.risk.maxTradesPerWindow,
                })}
                flag={t('wizard.softFlag')}
                id="context-window-quota-used"
                label={t('wizard.quotaUsed')}
                onCheckedChange={(v) =>
                    setValue('context.windowQuotaUsed', v, {
                        shouldDirty: true,
                        shouldValidate: true,
                    })
                }
            />
        </FieldGroup>
    );
}

function DolStep({ plan }: { plan: TradingPlanRow }) {
    const { t } = useText('tradeChecklist');
    const { control, setValue } = useFormContext<FormValues>();
    const type = useWatch({ control, name: 'dol.type' });
    const isSingular = useWatch({ control, name: 'dol.singular' });
    const isBothSided = useWatch({ control, name: 'dol.bothSided' });
    const distanceR = useWatch({ control, name: 'dol.distanceR' });

    return (
        <FieldGroup className="gap-6">
            <ChoiceCards
                className="md:grid-cols-3"
                legend={t('wizard.dolType')}
                onValueChange={(dolType) =>
                    setValue('dol.type', dolType, {
                        shouldDirty: true,
                        shouldValidate: true,
                    })
                }
                options={plan.config.setup.allowedDolTypes.map((dolType) => ({
                    label: liquidityLabel({ t }, dolType),
                    value: dolType,
                }))}
                value={type}
            />

            <div className="grid gap-2 md:grid-cols-2">
                <SwitchCard
                    checked={isSingular}
                    description={t('wizard.dolSingularDescription')}
                    id="dol-singular"
                    label={t('wizard.dolSingular')}
                    onCheckedChange={(v) =>
                        setValue('dol.singular', v, {
                            shouldDirty: true,
                            shouldValidate: true,
                        })
                    }
                />
                <SwitchCard
                    checked={isBothSided}
                    description={t('wizard.bothSidedDescription')}
                    flag={t('wizard.knockoutFlag')}
                    id="dol-both-sided"
                    label={t('wizard.bothSided')}
                    onCheckedChange={(v) =>
                        setValue('dol.bothSided', v, {
                            shouldDirty: true,
                            shouldValidate: true,
                        })
                    }
                />
            </div>

            <NumberCard
                id="dol-distance-r"
                label={t('wizard.dolDistance')}
                onValueChange={(n) =>
                    setValue('dol.distanceR', n, {
                        shouldDirty: true,
                        shouldValidate: true,
                    })
                }
                step={0.1}
                value={distanceR}
            />
        </FieldGroup>
    );
}

function EntryStep({ plan }: { plan: TradingPlanRow }) {
    const { t } = useText('tradeChecklist');
    const { control, setValue } = useFormContext<FormValues>();
    const confluences = useWatch({ control, name: 'entry.confluences' });

    return (
        <FieldGroup className="gap-6">
            {confluenceGroups({ t }).map((group) => {
                const items = group.items.filter((c) =>
                    plan.config.setup.allowedConfluences.includes(c),
                );
                if (items.length === 0) return null;
                const groupSelected = items.filter((c) =>
                    confluences.includes(c),
                );
                const outsideGroup = confluences.filter((c) =>
                    items.every((item) => item !== c),
                );
                const isGroupComplete = groupSelected.length === items.length;
                const setGroup = (selected: ConfluenceKey[]) =>
                    setValue(
                        'entry.confluences',
                        [...outsideGroup, ...selected],
                        { shouldDirty: true, shouldValidate: true },
                    );
                return (
                    <MultiChoiceCards
                        actions={
                            <Button
                                onClick={() =>
                                    setGroup(isGroupComplete ? [] : items)
                                }
                                size="sm"
                                type="button"
                                variant="ghost"
                            >
                                {t(
                                    isGroupComplete
                                        ? 'wizard.clearAll'
                                        : 'wizard.selectAll',
                                )}
                            </Button>
                        }
                        className="md:grid-cols-3"
                        description={group.hint}
                        key={group.label}
                        legend={group.label}
                        onValueChange={setGroup}
                        options={items.map((c) => ({
                            label: liquidityLabel({ t }, c),
                            value: c,
                        }))}
                        value={groupSelected}
                    />
                );
            })}
        </FieldGroup>
    );
}

function FinalsStep() {
    const { t } = useText('tradeChecklist');
    const { control, register, setValue } = useFormContext<FormValues>();
    const isDolTaken = useWatch({ control, name: 'finals.dolAlreadyTaken' });
    const isOverExtended = useWatch({ control, name: 'finals.overExtended' });

    return (
        <FieldGroup className="gap-6">
            <div className="grid gap-2 md:grid-cols-2">
                <SwitchCard
                    checked={isDolTaken}
                    description={t('wizard.dolTakenDescription')}
                    flag={t('wizard.knockoutFlag')}
                    id="finals-dol-taken"
                    label={t('wizard.dolTaken')}
                    onCheckedChange={(v) =>
                        setValue('finals.dolAlreadyTaken', v, {
                            shouldDirty: true,
                            shouldValidate: true,
                        })
                    }
                />
                <SwitchCard
                    checked={isOverExtended}
                    description={t('wizard.overExtendedDescription')}
                    flag={t('wizard.softFlag')}
                    id="finals-over-extended"
                    label={t('wizard.overExtended')}
                    onCheckedChange={(v) =>
                        setValue('finals.overExtended', v, {
                            shouldDirty: true,
                            shouldValidate: true,
                        })
                    }
                />
            </div>
            <Field className={cn(WIZARD_CARD_CLASS, 'gap-2')}>
                <FieldLabel htmlFor="finals-notes">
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

function MentalStep() {
    const { t } = useText('tradeChecklist');
    const { control, setValue } = useFormContext<FormValues>();
    const mental = useWatch({ control, name: 'mental' });
    return (
        <FieldGroup className="grid gap-2 md:grid-cols-2">
            {MENTAL_FLAG_KEYS.map((flag) => (
                <SwitchCard
                    checked={mental[flag]}
                    description={t(`wizard.mentalRules.${flag}`)}
                    flag={t('wizard.flag')}
                    id={`mental-${flag}`}
                    key={flag}
                    label={t(`wizard.mental.${flag}`)}
                    onCheckedChange={(v) =>
                        setValue(`mental.${flag}`, v, {
                            shouldDirty: true,
                            shouldValidate: true,
                        })
                    }
                />
            ))}
        </FieldGroup>
    );
}

function RrStep({ plan }: { plan: TradingPlanRow }) {
    const { format, t } = useText('tradeChecklist');
    const { control, setValue } = useFormContext<FormValues>();
    const accountType = useWatch({ control, name: 'context.accountType' });
    const targetR = useWatch({ control, name: 'rr.targetR' });
    const slippageR = useWatch({ control, name: 'rr.slippageR' });
    const minimum = plan.config.setup.minRR;
    const expected = Math.max(0, targetR - slippageR);
    const isMet = expected >= minimum;

    return (
        <FieldGroup className="gap-6">
            <StatStrip
                items={[
                    {
                        caption: t('wizard.accountCaption', {
                            account: t(`labels.accountTypes.${accountType}`),
                        }),
                        id: 'risk-this-trade',
                        label: t('wizard.riskThisTrade'),
                        value: format.wholeOrCentsCurrency(
                            accountRisk(plan, accountType),
                        ),
                    },
                ]}
            />
            <div className="grid gap-2 md:grid-cols-2">
                <NumberCard
                    description={t('wizard.planMinimum', { minimum })}
                    id="rr-target-r"
                    label={t('wizard.targetR')}
                    onValueChange={(n) =>
                        setValue('rr.targetR', n, {
                            shouldDirty: true,
                            shouldValidate: true,
                        })
                    }
                    step={0.1}
                    value={targetR}
                />
                <NumberCard
                    id="rr-slippage-r"
                    label={t('wizard.expectedSlippage')}
                    onValueChange={(n) =>
                        setValue('rr.slippageR', n, {
                            shouldDirty: true,
                            shouldValidate: true,
                        })
                    }
                    step={0.05}
                    value={slippageR}
                />
            </div>
            <StatusRow
                detail={t('wizard.planMinimumDetail', { minimum })}
                title={t(
                    isMet ? 'wizard.planMinimumMet' : 'wizard.planMinimumBelow',
                )}
                tone={isMet ? StatusTone.Pass : StatusTone.Fail}
                value={`${format.decimal(expected, 2, 2)}R`}
            />
        </FieldGroup>
    );
}

function SlStep({ plan }: { plan: TradingPlanRow }) {
    const { t } = useText('tradeChecklist');
    const { control, setValue } = useFormContext<FormValues>();
    const stopLoss = useWatch({ control, name: 'sl' });
    const required = plan.config.setup.requiredPdArrays;

    const count = STOP_KEYS.filter((stop) => stopLoss[stop]).length;
    const isOk = count >= required;
    return (
        <FieldGroup className="gap-6">
            <div className="grid gap-2 md:grid-cols-2">
                {STOP_KEYS.map((stop) => (
                    <CheckboxCard
                        checked={stopLoss[stop]}
                        description={t(`wizard.stopHints.${stop}`)}
                        id={`sl-${stop}`}
                        key={stop}
                        label={t(`wizard.stops.${stop}`)}
                        onCheckedChange={(v) =>
                            setValue(`sl.${stop}`, v, {
                                shouldDirty: true,
                                shouldValidate: true,
                            })
                        }
                    />
                ))}
            </div>
            <StatusRow
                detail={t('wizard.stopRequirement', { required })}
                meter={{ filled: count, total: STOP_KEYS.length }}
                title={t(isOk ? 'wizard.stopProtected' : 'wizard.stopExposed')}
                tone={isOk ? StatusTone.Pass : StatusTone.Fail}
                value={`${count}/${required}`}
            />
        </FieldGroup>
    );
}

function StateStep() {
    const { t } = useText('tradeChecklist');
    const { control, setValue } = useFormContext<FormValues>();
    const isSweep = useWatch({ control, name: 'state.opposingSweep' });
    const displacement = useWatch({ control, name: 'state.displacement' });
    const dayType = useWatch({ control, name: 'state.dayType' });
    const setupType = useWatch({ control, name: 'state.setupType' });

    const isCoherent =
        (dayType === 'balanced' && setupType === 'reversal') ||
        (dayType === 'imbalanced' && setupType === 'continuation');

    return (
        <FieldGroup className="gap-6">
            <SwitchCard
                checked={isSweep}
                description={t('wizard.opposingSweepDescription')}
                id="state-opposing-sweep"
                label={t('wizard.opposingSweep')}
                onCheckedChange={(v) =>
                    setValue('state.opposingSweep', v, {
                        shouldDirty: true,
                        shouldValidate: true,
                    })
                }
            />

            <ChoiceCards
                className="grid-cols-3"
                legend={t('wizard.displacement')}
                onValueChange={(v) =>
                    setValue('state.displacement', v, {
                        shouldDirty: true,
                        shouldValidate: true,
                    })
                }
                options={DISPLACEMENT_DIRECTION_VALUES.map((direction) => ({
                    hint: t(`wizard.displacementHints.${direction}`),
                    label: t(`wizard.displacements.${direction}`),
                    value: direction,
                }))}
                value={displacement}
            />

            <div className="grid gap-6 md:grid-cols-2">
                <ChoiceCards
                    legend={t('wizard.dayType')}
                    onValueChange={(v) =>
                        setValue('state.dayType', v, {
                            shouldDirty: true,
                            shouldValidate: true,
                        })
                    }
                    options={DAY_TYPE_VALUES.map((day) => ({
                        hint: t(`wizard.dayTypeHints.${day}`),
                        label: t(`wizard.dayTypes.${day}`),
                        value: day,
                    }))}
                    value={dayType}
                />
                <ChoiceCards
                    legend={t('shared.setupType')}
                    onValueChange={(v) =>
                        setValue('state.setupType', v, {
                            shouldDirty: true,
                            shouldValidate: true,
                        })
                    }
                    options={SETUP_TYPE_VALUES.map((setup) => ({
                        hint: t(`wizard.setupTypeHints.${setup}`),
                        label: t(`labels.setupTypes.${setup}`),
                        value: setup,
                    }))}
                    value={setupType}
                />
            </div>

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
        </FieldGroup>
    );
}

function StepBody({ plan, stepId }: { plan: TradingPlanRow; stepId: StepId }) {
    switch (stepId) {
        case 'bias': {
            return <BiasStep />;
        }
        case 'context': {
            return <ContextStep plan={plan} />;
        }
        case 'dol': {
            return <DolStep plan={plan} />;
        }
        case 'entry': {
            return <EntryStep plan={plan} />;
        }
        case 'finals': {
            return <FinalsStep />;
        }
        case 'mental': {
            return <MentalStep />;
        }
        case 'rr': {
            return <RrStep plan={plan} />;
        }
        case 'sl': {
            return <SlStep plan={plan} />;
        }
        case 'state': {
            return <StateStep />;
        }
    }
}

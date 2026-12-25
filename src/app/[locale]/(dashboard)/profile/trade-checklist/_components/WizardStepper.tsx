'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import { AnimatePresence, motion } from 'framer-motion';
import {
    ArrowLeft,
    ArrowRight,
    Check,
    ChevronDown,
    Sparkles,
} from 'lucide-react';
import { type ReactNode, useMemo, useRef, useState } from 'react';
import { type FieldPath, FormProvider, useForm } from 'react-hook-form';

import type { Answers, AssessmentResult } from '~/lib/schemas/trading';
import type { TradingPlanRow } from '~/lib/schemas/tradingRows';

import { SaveBar } from '~/components/dashboard';
import { useBlockNavigationWhile } from '~/components/NavigationBlocker';
import { useIsPagePending } from '~/components/PendingPage';
import { ToolSectionHeading } from '~/components/ToolSectionHeading';
import { Button } from '~/components/ui/button';
import { Card, CardContent } from '~/components/ui/card';
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuTrigger,
} from '~/components/ui/dropdown-menu';
import { Progress } from '~/components/ui/progress';
import { useText } from '~/lib/i18n/useText';
import { findCurrentWindow, scoreAssessment } from '~/lib/trading/scoring';

import { ChecklistFrame } from './ChecklistFrame';
import {
    answeredWizard,
    answersOutsidePlan,
    emptyWizard,
    wizardSchema,
    type WizardValues,
} from './wizardForm';
import { StepBody, WIZARD_STEPS, type WizardStep } from './WizardSteps';

const FULL_PERCENT = 100;

export function WizardStepper({
    aside,
    initialAnswers = null,
    onSubmit,
    plan,
}: {
    readonly aside?: ReactNode;
    readonly initialAnswers?: Answers | null;
    readonly onSubmit: (answers: Answers, result: AssessmentResult) => void;
    readonly plan: TradingPlanRow;
}) {
    const { t } = useText('tradeChecklist');
    const isPending = useIsPagePending();
    const methods = useForm<WizardValues, unknown, Answers>({
        defaultValues: useMemo(
            () =>
                initialAnswers === null
                    ? emptyWizard(
                          isPending ? null : findCurrentWindow(plan.config),
                      )
                    : answeredWizard(initialAnswers, plan.config),
            [initialAnswers, isPending, plan],
        ),
        mode: 'onChange',
        resolver: zodResolver(wizardSchema),
    });
    useBlockNavigationWhile(
        methods.formState.isDirty || initialAnswers !== null,
    );
    const [step, setStep] = useState<WizardStep>(WIZARD_STEPS[0]);
    const [doneSteps, setDoneSteps] = useState<ReadonlySet<WizardStep>>(() => {
        if (initialAnswers === null) return new Set();
        const lost = answersOutsidePlan(initialAnswers, plan.config);
        return new Set(WIZARD_STEPS.filter((id) => !lost.has(id)));
    });
    const titleReference = useRef<HTMLHeadingElement>(null);
    const stepIndex = WIZARD_STEPS.indexOf(step);
    const previousStep = WIZARD_STEPS[stepIndex - 1];
    const nextStep = WIZARD_STEPS[stepIndex + 1];

    const goTo = (target: WizardStep) => {
        setStep(target);
        titleReference.current?.focus({ preventScroll: true });
    };

    const next = async (target: WizardStep) => {
        const isValid = await methods.trigger(
            stepFields(methods.getValues(), step),
        );
        setDoneSteps((done) => {
            const changed = new Set(done);
            if (isValid) changed.add(step);
            else changed.delete(step);
            return changed;
        });
        if (isValid) goTo(target);
    };

    const submit = methods.handleSubmit(
        (answers) => onSubmit(answers, scoreAssessment(plan.config, answers)),
        (errors) => {
            const open = WIZARD_STEPS.filter((id) => errors[id] !== undefined);
            setDoneSteps(
                (done) => new Set([...done].filter((id) => !open.includes(id))),
            );
            if (open[0] !== undefined) goTo(open[0]);
        },
    );

    return (
        <FormProvider {...methods}>
            <ChecklistFrame
                aside={aside}
                bar={
                    <SaveBar
                        save={
                            nextStep === undefined ? (
                                <Button onClick={submit} type="button">
                                    <Sparkles />
                                    {t('wizard.gradeSetup')}
                                </Button>
                            ) : (
                                <Button
                                    onClick={() => next(nextStep)}
                                    type="button"
                                >
                                    {t('wizard.next')}
                                    <ArrowRight />
                                </Button>
                            )
                        }
                        start={
                            <Button
                                disabled={previousStep === undefined}
                                onClick={() => {
                                    if (previousStep !== undefined)
                                        goTo(previousStep);
                                }}
                                type="button"
                                variant="outline"
                            >
                                <ArrowLeft />
                                {t('wizard.back')}
                            </Button>
                        }
                    />
                }
                view={step}
            >
                <Card className="app-trade-checklist__wizard">
                    <CardContent className="flex flex-col gap-6">
                        <div className="flex flex-col gap-3">
                            <StepMenu
                                doneSteps={doneSteps}
                                onSelect={goTo}
                                step={step}
                            />
                            <Progress
                                aria-label={t('wizard.progress')}
                                value={
                                    (doneSteps.size / WIZARD_STEPS.length) *
                                    FULL_PERCENT
                                }
                            />
                        </div>

                        <div className="flex flex-col gap-1">
                            <ToolSectionHeading ref={titleReference}>
                                {t(`wizard.steps.${step}.title`)}
                            </ToolSectionHeading>
                            <p className="m-0 text-sm text-pretty text-muted-foreground">
                                {t(`wizard.steps.${step}.subtitle`)}
                            </p>
                        </div>

                        <AnimatePresence initial={false} mode="wait">
                            <motion.div
                                animate={{ opacity: 1, x: 0 }}
                                exit={{ opacity: 0, x: -24 }}
                                initial={{ opacity: 0, x: 24 }}
                                key={step}
                                transition={{ duration: 0.2 }}
                            >
                                <StepBody config={plan.config} step={step} />
                            </motion.div>
                        </AnimatePresence>
                    </CardContent>
                </Card>
            </ChecklistFrame>
        </FormProvider>
    );
}

function stepFields(
    values: WizardValues,
    step: WizardStep,
): FieldPath<WizardValues>[] {
    return Object.keys(values[step]).map(
        (field) => `${step}.${field}` as FieldPath<WizardValues>,
    );
}

function StepMenu({
    doneSteps,
    onSelect,
    step,
}: {
    readonly doneSteps: ReadonlySet<WizardStep>;
    readonly onSelect: (step: WizardStep) => void;
    readonly step: WizardStep;
}) {
    const { t } = useText('tradeChecklist');
    const chosen = useRef<null | WizardStep>(null);
    return (
        <DropdownMenu modal={false}>
            <DropdownMenuTrigger asChild>
                <Button
                    aria-description={t('wizard.jump')}
                    className="app-trade-checklist__step-menu self-start"
                    size="sm"
                    type="button"
                    variant="outline"
                >
                    {t('wizard.step', {
                        step: WIZARD_STEPS.indexOf(step) + 1,
                        steps: WIZARD_STEPS.length,
                    })}
                    <ChevronDown />
                </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent
                align="start"
                className="min-w-56"
                onCloseAutoFocus={(event) => {
                    if (chosen.current === null) return;
                    event.preventDefault();
                    onSelect(chosen.current);
                    chosen.current = null;
                }}
            >
                {WIZARD_STEPS.map((id, index) => (
                    <DropdownMenuItem
                        aria-current={id === step ? 'step' : undefined}
                        className="aria-[current=step]:font-semibold"
                        key={id}
                        onSelect={() => {
                            chosen.current = id;
                        }}
                    >
                        <span className="w-4 text-ink-muted tabular-nums">
                            {index + 1}
                        </span>
                        <span className="flex-1">
                            {t(`wizard.steps.${id}.title`)}
                        </span>
                        {doneSteps.has(id) && (
                            <Check aria-label={t('wizard.done')} />
                        )}
                    </DropdownMenuItem>
                ))}
            </DropdownMenuContent>
        </DropdownMenu>
    );
}

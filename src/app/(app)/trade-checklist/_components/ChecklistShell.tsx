'use client';

import { Check, ChevronDown, Pencil } from 'lucide-react';
import { useState, useTransition } from 'react';

import type { StoredAssessment } from '~/lib/trading/storedAssessment';
import type {
    Answers,
    AssessmentResult,
    TradingPlanRow,
} from '~/lib/trading/types';

import { DefaultedPlanNotice } from '~/components/DefaultedPlanNotice';
import Eyebrow from '~/components/Eyebrow';
import {
    BlockableLink,
    useAskBeforeLosingChanges,
} from '~/components/NavigationBlocker';
import { reportActionFailure } from '~/components/reportActionFailure';
import { Button } from '~/components/ui/button';
import { Card, CardContent } from '~/components/ui/card';
import {
    Popover,
    PopoverContent,
    PopoverTrigger,
} from '~/components/ui/popover';
import { routes } from '~/lib/site/routes';
import {
    deleteAllAssessments,
    deleteAssessment,
    setActiveTradingPlan,
} from '~/lib/trading/actions';
import { type GradeTallies, outcomeTally } from '~/lib/trading/analytics';
import { hasUnreadableDetails } from '~/lib/trading/storedAssessment';
import { cn } from '~/lib/utilities';

import { AnalysisReport, type ReportPlan } from './AnalysisReport';
import { HistoryPanel } from './HistoryPanel';
import { AssessmentDetailDialog } from './journal/AssessmentDetailDialog';
import { WizardStepper } from './WizardStepper';

const NO_OUTCOMES = outcomeTally([]);
const UNLISTED_PLAN_NAME = 'Plan at the time of this assessment';

export function ChecklistShell({
    activePlan,
    gradeTallies,
    history,
    plans,
}: {
    activePlan: TradingPlanRow;
    gradeTallies: GradeTallies;
    history: StoredAssessment[];
    plans: TradingPlanRow[];
}) {
    type SubmissionState =
        | {
              answers: Answers;
              plan: ReportPlan;
              result: AssessmentResult;
              savedId: null | string;
              status: 'graded';
          }
        | { status: 'editing' };
    const [submission, setSubmission] = useState<SubmissionState>({
        status: 'editing',
    });
    const [partialRow, setPartialRow] = useState<null | StoredAssessment>(null);
    const [isDeletePending, startDelete] = useTransition();

    const askBeforeLosing = useAskBeforeLosingChanges();

    const handleSelect = (row: StoredAssessment) => {
        if (hasUnreadableDetails(row)) {
            setPartialRow(row);
            return;
        }
        askBeforeLosing(() =>
            setSubmission({
                answers: row.answers,
                plan: {
                    config: row.planSnapshot,
                    id: row.planId,
                    name:
                        plans.find((candidate) => candidate.id === row.planId)
                            ?.name ?? UNLISTED_PLAN_NAME,
                },
                result: row.result,
                savedId: row.id,
                status: 'graded',
            }),
        );
    };

    const handleDelete = (id: string) => {
        startDelete(async () => {
            try {
                await deleteAssessment({ id });
                if (
                    submission.status === 'graded' &&
                    submission.savedId === id
                ) {
                    setSubmission({ status: 'editing' });
                }
            } catch (error) {
                reportActionFailure(
                    error,
                    'The assessment could not be deleted.',
                );
            }
        });
    };

    const handleClearAll = () => {
        startDelete(async () => {
            try {
                await deleteAllAssessments();
                if (submission.status === 'graded') {
                    setSubmission({ status: 'editing' });
                }
            } catch (error) {
                reportActionFailure(
                    error,
                    'The assessments could not be deleted.',
                );
            }
        });
    };

    return (
        <div
            className={cn(
                'app-trade-checklist__hub',
                'grid gap-6 lg:grid-cols-[1fr_320px]',
            )}
        >
            <div className="flex flex-col gap-6">
                <PlanHeader activePlan={activePlan} plans={plans} />
                <DefaultedPlanNotice plan={activePlan} />

                {submission.status === 'editing' ? (
                    <WizardStepper
                        key={activePlan.id}
                        onSubmit={(answers, result) =>
                            setSubmission({
                                answers,
                                plan: {
                                    config: activePlan.config,
                                    id: activePlan.id,
                                    name: activePlan.name,
                                },
                                result,
                                savedId: null,
                                status: 'graded',
                            })
                        }
                        plan={activePlan}
                    />
                ) : (
                    <AnalysisReport
                        answers={submission.answers}
                        comparable={
                            gradeTallies[submission.result.grade] ?? NO_OUTCOMES
                        }
                        history={history}
                        onRestart={() => setSubmission({ status: 'editing' })}
                        onSaved={(id) => {
                            setSubmission((s) =>
                                s.status === 'graded'
                                    ? { ...s, savedId: id }
                                    : s,
                            );
                        }}
                        plan={submission.plan}
                        result={submission.result}
                        savedId={submission.savedId}
                    />
                )}
            </div>

            <aside
                className={cn(
                    'app-trade-checklist__history-aside',
                    'flex flex-col gap-4',
                )}
            >
                <HistoryPanel
                    history={history}
                    isDeletePending={isDeletePending}
                    onDelete={handleDelete}
                    onDeleteAll={handleClearAll}
                    onSelect={handleSelect}
                />
            </aside>
            <AssessmentDetailDialog
                onClose={() => setPartialRow(null)}
                row={partialRow}
            />
        </div>
    );
}

function PlanHeader({
    activePlan,
    plans,
}: {
    activePlan: TradingPlanRow;
    plans: TradingPlanRow[];
}) {
    const [pending, startTransition] = useTransition();

    const askBeforeLosing = useAskBeforeLosingChanges();

    const switchPlan = (planId: string) => {
        if (planId === activePlan.id) return;
        askBeforeLosing(() =>
            startTransition(async () => {
                try {
                    await setActiveTradingPlan({ planId });
                } catch (error) {
                    reportActionFailure(
                        error,
                        'The plan could not be switched.',
                    );
                }
            }),
        );
    };

    return (
        <Card className="bg-background">
            <CardContent className="flex justify-between">
                <div>
                    <Eyebrow as="p">Active plan</Eyebrow>
                    <p className="mt-0.5 text-lg font-semibold text-foreground">
                        {activePlan.name}
                    </p>
                </div>
                <div className="flex items-center gap-2">
                    <Button asChild size="sm" variant="outline">
                        <BlockableLink href={routes.profile.tradingPlans}>
                            <Pencil className="size-3.5" />
                            Edit plan
                        </BlockableLink>
                    </Button>
                    {plans.length > 1 && (
                        <Popover>
                            <PopoverTrigger asChild>
                                <Button
                                    disabled={pending}
                                    size="sm"
                                    variant="outline"
                                >
                                    Switch plan
                                    <ChevronDown className="ml-1 size-4" />
                                </Button>
                            </PopoverTrigger>
                            <PopoverContent align="end" className="w-72 p-2">
                                <div className="flex flex-col gap-1">
                                    {plans.map((p) => (
                                        <Button
                                            className={cn(
                                                'app-trade-checklist__plan-switch-item',
                                                'h-auto w-full justify-between px-3 py-2 text-left text-sm font-normal',
                                            )}
                                            data-state={
                                                p.id === activePlan.id
                                                    ? 'active'
                                                    : 'inactive'
                                            }
                                            key={p.id}
                                            onClick={() => switchPlan(p.id)}
                                            type="button"
                                            variant="ghost"
                                        >
                                            <span>{p.name}</span>
                                            {p.id === activePlan.id && (
                                                <Check className="size-4" />
                                            )}
                                        </Button>
                                    ))}
                                </div>
                            </PopoverContent>
                        </Popover>
                    )}
                </div>
            </CardContent>
        </Card>
    );
}

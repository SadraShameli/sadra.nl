'use client';

import { Check, ChevronDown, Pencil } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { useState, useTransition } from 'react';

import type {
    Answers,
    AssessmentResult,
    TradeAssessmentRow,
    TradingPlanRow,
} from '~/lib/trading/types';

import Eyebrow from '~/components/Eyebrow';
import { Button } from '~/components/ui/button';
import { Card, CardContent } from '~/components/ui/card';
import {
    Popover,
    PopoverContent,
    PopoverTrigger,
} from '~/components/ui/popover';
import { Link } from '~/lib/i18n/navigation';
import { profileTabs, routes, withQuery } from '~/lib/site/routes';
import {
    deleteAllAssessments,
    deleteAssessment,
    setActiveTradingPlan,
} from '~/lib/trading/actions';
import { cn } from '~/lib/utilities';

import { AnalysisReport, type ReportPlan } from './AnalysisReport';
import { HistoryPanel } from './HistoryPanel';
import { WizardStepper } from './WizardStepper';

export function ChecklistShell({
    activePlan,
    history,
    plans,
}: {
    activePlan: TradingPlanRow;
    history: TradeAssessmentRow[];
    plans: TradingPlanRow[];
}) {
    const t = useTranslations('tradeChecklist');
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
    const [isDeletePending, startDelete] = useTransition();

    const handleSelect = (row: TradeAssessmentRow) => {
        setSubmission({
            answers: row.answers,
            plan: {
                config: row.planSnapshot,
                id: row.planId,
                name:
                    plans.find((candidate) => candidate.id === row.planId)
                        ?.name ?? t('history.unlistedPlan'),
            },
            result: row.result,
            savedId: row.id,
            status: 'graded',
        });
    };

    const handleDelete = (id: string) => {
        startDelete(async () => {
            await deleteAssessment({ id });
            if (submission.status === 'graded' && submission.savedId === id) {
                setSubmission({ status: 'editing' });
            }
        });
    };

    const handleClearAll = () => {
        startDelete(async () => {
            await deleteAllAssessments();
            if (submission.status === 'graded') {
                setSubmission({ status: 'editing' });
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
    const t = useTranslations('tradeChecklist');
    const [pending, startTransition] = useTransition();

    const switchPlan = (planId: string) => {
        if (planId === activePlan.id) return;
        startTransition(async () => {
            await setActiveTradingPlan({ planId });
        });
    };

    return (
        <Card className="bg-background">
            <CardContent className="flex justify-between">
                <div>
                    <Eyebrow as="p">{t('history.activePlan')}</Eyebrow>
                    <p className="mt-0.5 text-lg font-semibold text-foreground">
                        {activePlan.name}
                    </p>
                </div>
                <div className="flex items-center gap-2">
                    <Button asChild size="sm" variant="outline">
                        <Link
                            href={withQuery(routes.profile, {
                                tab: profileTabs.tradingPlan,
                            })}
                        >
                            <Pencil className="size-3.5" />
                            {t('history.editPlan')}
                        </Link>
                    </Button>
                    {plans.length > 1 && (
                        <Popover>
                            <PopoverTrigger asChild>
                                <Button
                                    disabled={pending}
                                    size="sm"
                                    variant="outline"
                                >
                                    {t('history.switchPlan')}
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

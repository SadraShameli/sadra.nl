'use client';

import { useState, useTransition } from 'react';

import type { StoredAssessment } from '~/lib/trading/storedAssessment';
import type {
    Answers,
    AssessmentResult,
    TradingPlanRow,
} from '~/lib/trading/types';

import { DefaultedPlanNotice } from '~/components/DefaultedPlanNotice';
import { PendingPage } from '~/components/PendingPage';
import { reportActionFailure } from '~/components/reportActionFailure';
import { useText } from '~/lib/i18n/useText';
import { deleteAllAssessments, deleteAssessment } from '~/lib/trading/actions';
import { type GradeTallies, outcomeTally } from '~/lib/trading/analytics';
import { DEFAULT_PLAN } from '~/lib/trading/defaults';

import { ActivePlanRow } from './ActivePlanRow';
import { AnalysisReport, type ReportPlan } from './AnalysisReport';
import { HistoryPanel } from './HistoryPanel';
import { AssessmentDetailDialog } from './journal/AssessmentDetailDialog';
import { WizardStepper } from './WizardStepper';

const NO_OUTCOMES = outcomeTally([]);

const PENDING_PLAN: TradingPlanRow = {
    config: DEFAULT_PLAN,
    createdAt: new Date(0),
    id: '',
    isActive: true,
    name: '',
    sortOrder: 0,
    updatedAt: new Date(0),
    userId: '',
};

enum ChecklistStage {
    Answering = 'answering',
    Graded = 'graded',
}

type ChecklistState =
    | {
          readonly answers: Answers;
          readonly plan: ReportPlan;
          readonly result: AssessmentResult;
          readonly savedId: null | string;
          readonly stage: ChecklistStage.Graded;
      }
    | {
          readonly answers: Answers | null;
          readonly stage: ChecklistStage.Answering;
      };

const NEW_CHECKLIST: ChecklistState = {
    answers: null,
    stage: ChecklistStage.Answering,
};

export function ChecklistShell({
    activePlan,
    gradeTallies,
    history,
    historyTotal,
    plans,
}: {
    readonly activePlan: TradingPlanRow;
    readonly gradeTallies: GradeTallies;
    readonly history: readonly StoredAssessment[];
    readonly historyTotal: number;
    readonly plans: readonly TradingPlanRow[];
}) {
    const { t } = useText('tradeChecklist');
    const [checklist, setChecklist] = useState(NEW_CHECKLIST);
    const [openedId, setOpenedId] = useState<null | string>(null);
    const [isDeletePending, startDelete] = useTransition();
    const opened = history.find(({ id }) => id === openedId) ?? null;

    const handleDelete = (id: string) => {
        startDelete(async () => {
            try {
                await deleteAssessment({ id });
                setChecklist((current) =>
                    current.stage === ChecklistStage.Graded &&
                    current.savedId === id
                        ? NEW_CHECKLIST
                        : current,
                );
            } catch (error) {
                reportActionFailure(error, t('history.deleteFailed'));
            }
        });
    };

    const handleDeleteAll = () => {
        startDelete(async () => {
            try {
                await deleteAllAssessments();
                setChecklist((current) =>
                    current.stage === ChecklistStage.Graded &&
                    current.savedId !== null
                        ? NEW_CHECKLIST
                        : current,
                );
            } catch (error) {
                reportActionFailure(error, t('history.deleteAllFailed'));
            }
        });
    };

    const recent = (
        <HistoryPanel
            history={history}
            isDeletePending={isDeletePending}
            onDelete={handleDelete}
            onDeleteAll={handleDeleteAll}
            onSelect={({ id }) => setOpenedId(id)}
            total={historyTotal}
        />
    );

    return (
        <div className="app-trade-checklist__hub flex flex-col gap-6">
            <ActivePlanRow activePlan={activePlan} plans={plans} />
            <DefaultedPlanNotice plan={activePlan} />
            {checklist.stage === ChecklistStage.Answering ? (
                <WizardStepper
                    aside={recent}
                    initialAnswers={checklist.answers}
                    key={activePlan.id}
                    onSubmit={(answers, result) =>
                        setChecklist({
                            answers,
                            plan: activePlan,
                            result,
                            savedId: null,
                            stage: ChecklistStage.Graded,
                        })
                    }
                    plan={activePlan}
                />
            ) : (
                <AnalysisReport
                    answers={checklist.answers}
                    aside={recent}
                    comparable={
                        gradeTallies[checklist.result.grade] ?? NO_OUTCOMES
                    }
                    history={history}
                    onChangeAnswers={() =>
                        setChecklist({
                            answers: checklist.answers,
                            stage: ChecklistStage.Answering,
                        })
                    }
                    onRestart={() => setChecklist(NEW_CHECKLIST)}
                    onSaved={(savedId) =>
                        setChecklist((current) =>
                            current.stage === ChecklistStage.Graded
                                ? { ...current, savedId }
                                : current,
                        )
                    }
                    plan={checklist.plan}
                    result={checklist.result}
                    savedId={checklist.savedId}
                />
            )}
            <AssessmentDetailDialog
                onClose={() => setOpenedId(null)}
                planName={
                    plans.find(({ id }) => id === opened?.planId)?.name ??
                    t('history.unlistedPlan')
                }
                row={opened}
            />
        </div>
    );
}

export function PendingChecklist() {
    return (
        <PendingPage>
            <ChecklistShell
                activePlan={PENDING_PLAN}
                gradeTallies={{}}
                history={[]}
                historyTotal={0}
                plans={[]}
            />
        </PendingPage>
    );
}

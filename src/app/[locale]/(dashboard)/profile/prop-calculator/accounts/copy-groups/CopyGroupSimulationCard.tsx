'use client';

import { type ReactNode, useLayoutEffect, useMemo, useState } from 'react';

import { useWorkerTask } from '~/app/[locale]/(dashboard)/profile/prop-calculator/_components/useWorkerTask';
import {
    IDLE_WORKER_TASK,
    WorkerTaskPhase,
    type WorkerTaskState,
} from '~/app/[locale]/(dashboard)/profile/prop-calculator/_components/workerTaskState';
import {
    copyGroupRequestCacheKey,
    copyGroupUnpricedTriggerNoteOf,
    type CopyGroupWorkerOutcome,
    CopyGroupWorkerOutcomeKind,
    type CopyGroupWorkerRequest,
} from '~/app/[locale]/(dashboard)/profile/prop-calculator/_workers/copyGroupWorkerMessages';
import { QueryErrorNotice } from '~/app/[locale]/(dashboard)/profile/prop-calculator/accounts/_components/QueryErrorNotice';
import { InfoNote } from '~/components/InfoNote';
import { PanelSubheading } from '~/components/PanelSubheading';
import { StatStrip } from '~/components/StatStrip';
import { Button } from '~/components/ui/button';
import { Spinner } from '~/components/ui/spinner';
import { useText } from '~/lib/i18n/useText';
import { assumptionText } from '~/lib/prop-calculator/advisor';
import { CopyGroupSimulationRejectionKind } from '~/lib/prop-calculator/simulator';

import {
    copyGroupFigureRowsOf,
    copyGroupPendingFigures,
    type CopyGroupSimulationPlan,
    CopyGroupSimulationPlanKind,
    type CopyGroupSimulationPlanMember,
} from './copyGroupSimulationModel';

type ReadyPlan = Extract<
    CopyGroupSimulationPlan,
    { kind: CopyGroupSimulationPlanKind.Ready }
>;

export function CopyGroupSimulationCard({
    plan,
}: {
    readonly plan: CopyGroupSimulationPlan;
}) {
    const { t, writeError } = useText('propAccountPages.copyGroups');
    switch (plan.kind) {
        case CopyGroupSimulationPlanKind.Ready: {
            return <ReadyCard plan={plan} />;
        }
        case CopyGroupSimulationPlanKind.Unavailable: {
            return (
                <CardFrame>
                    <InfoNote>
                        {t('simulation.notSimulatedReason', {
                            reason: writeError(plan.reason),
                        })}
                    </InfoNote>
                </CardFrame>
            );
        }
    }
}

function CardFrame({
    children,
    info,
}: {
    readonly children: ReactNode;
    readonly info?: ReactNode;
}) {
    const { t } = useText('propAccountPages.copyGroups');
    return (
        <div className="flex flex-col gap-3 border-t pt-4 text-sm">
            <PanelSubheading info={info}>
                {t('simulation.heading')}
            </PanelSubheading>
            {children}
        </div>
    );
}

function createCopyGroupWorker(): Worker {
    return new Worker(
        new URL('../../_workers/copyGroupWorker.ts', import.meta.url),
        { type: 'module' },
    );
}

function labelOf(
    members: readonly CopyGroupSimulationPlanMember[],
    memberId: string,
): string {
    return members.find((member) => member.id === memberId)?.label ?? memberId;
}

function Outcome({
    outcome,
    plan,
}: {
    readonly outcome: CopyGroupWorkerOutcome;
    readonly plan: ReadyPlan;
}) {
    const text = useText('propAccountPages.copyGroups');
    const { t } = text;
    switch (outcome.kind) {
        case CopyGroupWorkerOutcomeKind.Failed: {
            return (
                <QueryErrorNotice
                    message={outcome.reason}
                    title={t('simulation.failed')}
                />
            );
        }
        case CopyGroupWorkerOutcomeKind.Rejected: {
            const { rejection } = outcome;
            return (
                <QueryErrorNotice
                    message={
                        rejection.kind ===
                        CopyGroupSimulationRejectionKind.MemberRefused
                            ? `${labelOf(plan.members, rejection.memberId)}: ${rejection.message}`
                            : rejection.message
                    }
                    title={t('simulation.notSimulated')}
                />
            );
        }
        case CopyGroupWorkerOutcomeKind.Simulated: {
            return (
                <StatStrip
                    items={copyGroupFigureRowsOf(
                        text,
                        outcome.result,
                        plan.horizonDays,
                    ).map((row) => ({
                        caption:
                            row.margin === null
                                ? ''
                                : t('simulation.margin', {
                                      margin: row.margin,
                                  }),
                        id: row.key,
                        info: row.note,
                        label: row.label,
                        value: row.value,
                    }))}
                />
            );
        }
    }
}

function ReadyCard({ plan }: { readonly plan: ReadyPlan }) {
    const text = useText('propAccountPages.copyGroups');
    const { format, t } = text;
    const engineText = useText('propEngine');
    const toolsText = useText('propTools');
    const task = useWorkerTask<
        CopyGroupWorkerRequest,
        never,
        CopyGroupWorkerOutcome
    >(createCopyGroupWorker);
    const { cancel } = task;
    useLayoutEffect(() => cancel, [cancel]);
    const [ranKey, setRanKey] = useState<null | string>(null);
    const key = useMemo(
        () => copyGroupRequestCacheKey(plan.request),
        [plan.request],
    );
    const unpricedTriggerNote = useMemo(
        () => copyGroupUnpricedTriggerNoteOf(toolsText, plan.request),
        [plan.request, toolsText],
    );
    const isStale = ranKey !== null && ranKey !== key;
    const state: WorkerTaskState<never, CopyGroupWorkerOutcome> = isStale
        ? IDLE_WORKER_TASK
        : task.state;
    const isRunning = state.phase === WorkerTaskPhase.Running;
    const hasRun = ranKey !== null;

    return (
        <CardFrame
            info={
                <>
                    <p>
                        {t('simulation.method', {
                            days: String(plan.horizonDays),
                            risk: format.currency(plan.groupRisk, 2),
                            trials: format.count(plan.request.trials),
                        })}
                    </p>
                    {unpricedTriggerNote !== null && (
                        <p>{unpricedTriggerNote}</p>
                    )}
                    {plan.assumptions.map((assumption, index) => (
                        <p key={index}>
                            {assumptionText(engineText, assumption)}
                        </p>
                    ))}
                </>
            }
        >
            {plan.leftOutLabels.length > 0 && (
                <InfoNote>
                    {t('simulation.leftOut', {
                        accounts: plan.leftOutLabels.join(', '),
                    })}
                </InfoNote>
            )}
            <div>
                <Button
                    aria-disabled={isRunning}
                    className="aria-disabled:pointer-events-none aria-disabled:opacity-50"
                    onClick={() => {
                        if (isRunning) return;
                        setRanKey(key);
                        task.run(plan.request);
                    }}
                    size="sm"
                    variant="outline"
                >
                    {isRunning && <Spinner />}
                    {t(
                        isRunning
                            ? 'simulation.running'
                            : hasRun
                              ? 'simulation.runAgain'
                              : 'simulation.run',
                    )}
                </Button>
            </div>
            <div aria-busy={isRunning} role="status">
                {isStale && (
                    <p className="text-muted-foreground">
                        {t('simulation.changed')}
                    </p>
                )}
                {isRunning && (
                    <StatStrip
                        isLoading
                        items={copyGroupPendingFigures(
                            text,
                            plan.horizonDays,
                        ).map(({ key: id, label }) => ({
                            caption: '',
                            id,
                            info: '',
                            label,
                            value: null,
                        }))}
                    />
                )}
                {state.phase === WorkerTaskPhase.Done &&
                    state.result.kind ===
                        CopyGroupWorkerOutcomeKind.Simulated && (
                        <Outcome outcome={state.result} plan={plan} />
                    )}
            </div>
            {state.phase === WorkerTaskPhase.Failed && (
                <QueryErrorNotice
                    message={state.reason}
                    title={t('simulation.failed')}
                />
            )}
            {state.phase === WorkerTaskPhase.Done &&
                state.result.kind !== CopyGroupWorkerOutcomeKind.Simulated && (
                    <Outcome outcome={state.result} plan={plan} />
                )}
        </CardFrame>
    );
}

'use client';

import { useCallback, useLayoutEffect, useRef, useState } from 'react';

import {
    type LadderWorkerRequest,
    LadderWorkerRequestKind,
    type LadderWorkerResponse,
    LadderWorkerResponseKind,
} from '~/app/[locale]/(dashboard)/profile/prop-calculator/_workers/ladderWorkerMessages';
import { errorMessage } from '~/lib/errorMessage';
import { errorText } from '~/lib/i18n/ErrorText';
import {
    buildLadderGrid,
    canonicaliseGrid,
    LadderGridError,
    type LadderGridLabels,
    type LadderScore,
    rankLadderScores,
    resolveCopyAccounts,
} from '~/lib/prop-calculator';

import {
    LadderRunPhase,
    type LadderSearchInputs,
    type LadderSearchState,
} from './ladderSearchTypes';

const BLOCK_SIZE = 20;
const MAX_WORKERS = 16;

const IDLE: LadderSearchState = { phase: LadderRunPhase.Idle };

export function describeLadderGridFailure(
    labels: LadderGridLabels,
    error: unknown,
): string {
    if (error instanceof LadderGridError) {
        return error.describe(labels);
    }
    return errorMessage(error);
}

export function useLadderSearch(gridLabels: LadderGridLabels) {
    const [state, setState] = useState<LadderSearchState>(IDLE);
    const [runInputs, setRunInputs] = useState<LadderSearchInputs | null>(null);
    const workersReference = useRef<Worker[]>([]);
    const cancelReference = useRef(false);
    const runIdReference = useRef(0);

    const teardown = useCallback(() => {
        for (const worker of workersReference.current) worker.terminate();
        workersReference.current = [];
    }, []);

    const cancel = useCallback(() => {
        cancelReference.current = true;
        teardown();
        setState((previous) =>
            previous.phase === LadderRunPhase.Running
                ? {
                      phase: LadderRunPhase.Cancelled,
                      progress: previous.progress,
                  }
                : previous,
        );
    }, [teardown]);

    useLayoutEffect(() => cancel, [cancel]);

    const run = useCallback(
        (inputs: LadderSearchInputs) => {
            cancelReference.current = false;
            teardown();
            runIdReference.current += 1;
            const runId = runIdReference.current;
            setRunInputs(inputs);

            const cushion = inputs.plan.drawdown.amount;
            const discounts = inputs.plan.purchaseDiscounts(
                inputs.discounts,
                resolveCopyAccounts(inputs.copyAccounts),
            );
            let rawGrid: number[][];
            try {
                rawGrid = buildLadderGrid(inputs.grid);
            } catch (error) {
                setState({
                    phase: LadderRunPhase.Failed,
                    reason: describeLadderGridFailure(gridLabels, error),
                });
                return;
            }
            const ladders = canonicaliseGrid(rawGrid);
            const gridSize = rawGrid.length;
            const total = ladders.length;

            if (total === 0) {
                setState({
                    phase: LadderRunPhase.Failed,
                    reason: errorText('propTools.ladder.emptyGrid'),
                });
                return;
            }

            const startedAt = performance.now();
            setState({
                phase: LadderRunPhase.Running,
                progress: { completed: 0, elapsedMs: 0, etaMs: null, total },
            });

            const blocks: { firstIndex: number; ladders: number[][] }[] = [];
            for (let index = 0; index < total; index += BLOCK_SIZE) {
                blocks.push({
                    firstIndex: index,
                    ladders: ladders.slice(index, index + BLOCK_SIZE),
                });
            }

            const scoresByBlock = new Map<number, readonly LadderScore[]>();
            let nextBlock = 0;
            let completed = 0;
            let settled = 0;

            const workerCount = Math.max(
                1,
                Math.min(
                    MAX_WORKERS,
                    blocks.length,
                    navigator.hardwareConcurrency - 1,
                ),
            );

            const finish = () => {
                const scores = blocks.flatMap(
                    ({ firstIndex }) => scoresByBlock.get(firstIndex) ?? [],
                );
                setState({
                    phase: LadderRunPhase.Succeeded,
                    progress: {
                        completed: total,
                        elapsedMs: performance.now() - startedAt,
                        etaMs: 0,
                        total,
                    },
                    result: {
                        ...rankLadderScores(scores, total),
                        droppedAliasCount: gridSize - total,
                        gridSize,
                        laddersScored: total,
                    },
                });
                teardown();
            };

            const dispatch = (worker: Worker) => {
                if (cancelReference.current) return;
                const block = blocks[nextBlock];
                if (!block) return;
                nextBlock += 1;
                const request: LadderWorkerRequest = {
                    commission: inputs.commission,
                    cushion,
                    discounts,
                    firstIndex: block.firstIndex,
                    instrument: inputs.instrument,
                    kind: LadderWorkerRequestKind.ScoreLadders,
                    ladders: block.ladders,
                    maxDays: inputs.maxDays,
                    planId: inputs.plan.id,
                    rrRatio: inputs.rrRatio,
                    rungSizing: inputs.rungSizing,
                    runId,
                    seed: inputs.seed,
                    sims: inputs.sims,
                    stopPoints: inputs.stopPoints,
                    stopRule: inputs.stopRule,
                    winrate: inputs.winrate,
                };
                worker.postMessage(request);
            };

            const fail = (reason: string) => {
                cancelReference.current = true;
                teardown();
                setState({ phase: LadderRunPhase.Failed, reason });
            };

            for (let index = 0; index < workerCount; index++) {
                const worker = new Worker(
                    new URL('../_workers/ladderWorker.ts', import.meta.url),
                    { type: 'module' },
                );
                worker.addEventListener(
                    'message',
                    (event: MessageEvent<LadderWorkerResponse>) => {
                        if (
                            cancelReference.current ||
                            event.data.runId !== runId
                        )
                            return;

                        if (
                            event.data.kind === LadderWorkerResponseKind.Failed
                        ) {
                            fail(event.data.reason);
                            return;
                        }

                        scoresByBlock.set(
                            event.data.firstIndex,
                            event.data.scores,
                        );
                        completed += event.data.scores.length;
                        settled += 1;
                        const elapsedMs = performance.now() - startedAt;
                        setState({
                            phase: LadderRunPhase.Running,
                            progress: {
                                completed,
                                elapsedMs,
                                etaMs:
                                    completed > 0
                                        ? (elapsedMs / completed) *
                                          (total - completed)
                                        : null,
                                total,
                            },
                        });
                        if (settled >= blocks.length) {
                            finish();
                            return;
                        }
                        dispatch(worker);
                    },
                );
                worker.addEventListener('error', () => {
                    if (cancelReference.current) return;
                    fail(errorText('propTools.ladder.workerFailed'));
                });
                workersReference.current.push(worker);
                dispatch(worker);
            }
        },
        [gridLabels, teardown],
    );
    return { cancel, run, runInputs, state };
}

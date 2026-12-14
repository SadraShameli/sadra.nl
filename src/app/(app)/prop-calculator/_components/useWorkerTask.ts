'use client';

import { useCallback, useEffect, useReducer, useRef } from 'react';

import {
    IDLE_WORKER_TASK,
    reduceWorkerTask,
    type WorkerTaskEvent,
    WorkerTaskEventKind,
    type WorkerTaskMessage,
    type WorkerTaskRequest,
    type WorkerTaskState,
} from './workerTaskState';

export interface WorkerTask<TRequest, TProgress, TResult> {
    cancel: () => void;
    run: (request: TRequest) => void;
    state: WorkerTaskState<TProgress, TResult>;
}

const WORKER_FAILURE = 'The background worker failed.';

export function useWorkerTask<TRequest, TProgress, TResult>(
    createWorker: () => Worker,
): WorkerTask<TRequest, TProgress, TResult> {
    const [state, dispatch] = useReducer<
        WorkerTaskState<TProgress, TResult>,
        [WorkerTaskEvent<TProgress, TResult>]
    >(reduceWorkerTask, IDLE_WORKER_TASK);
    const workerFactoryReference = useRef(createWorker);
    workerFactoryReference.current = createWorker;
    const workerReference = useRef<null | Worker>(null);
    const runIdReference = useRef(0);

    const terminate = useCallback(() => {
        workerReference.current?.terminate();
        workerReference.current = null;
    }, []);

    useEffect(() => terminate, [terminate]);

    const cancel = useCallback(() => {
        terminate();
        dispatch({ kind: WorkerTaskEventKind.Cancel });
    }, [terminate]);

    const run = useCallback(
        (request: TRequest) => {
            terminate();
            runIdReference.current += 1;
            const runId = runIdReference.current;
            dispatch({ kind: WorkerTaskEventKind.Start, runId });
            const message: WorkerTaskRequest<TRequest> = { request, runId };
            const start = (canRetry: boolean) => {
                const worker = workerFactoryReference.current();
                workerReference.current = worker;
                worker.addEventListener(
                    'message',
                    (
                        event: MessageEvent<
                            WorkerTaskMessage<TProgress, TResult>
                        >,
                    ) => {
                        if (workerReference.current !== worker) return;
                        dispatch(event.data);
                        if (event.data.kind !== WorkerTaskEventKind.Progress) {
                            terminate();
                        }
                    },
                );
                worker.addEventListener('error', (event) => {
                    if (workerReference.current !== worker) return;
                    terminate();
                    if (
                        canRetry &&
                        typeof event.message === 'string' &&
                        event.message.includes(
                            "Failed to execute 'importScripts'",
                        ) &&
                        event.message.includes('failed to load')
                    ) {
                        event.preventDefault();
                        start(false);
                        return;
                    }
                    dispatch({
                        kind: WorkerTaskEventKind.Failed,
                        reason: WORKER_FAILURE,
                        runId,
                    });
                });
                worker.postMessage(message);
            };
            start(true);
        },
        [terminate],
    );

    return { cancel, run, state };
}

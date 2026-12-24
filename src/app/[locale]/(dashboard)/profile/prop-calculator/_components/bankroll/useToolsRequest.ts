'use client';

import { useEffect, useRef } from 'react';

import { useIsComputationHeld } from '~/app/[locale]/(dashboard)/profile/prop-calculator/_components/ComputationHold';
import {
    type ToolsWorker,
    ToolsWorkerPhase,
    useToolsWorker,
} from '~/app/[locale]/(dashboard)/profile/prop-calculator/_components/useToolsWorker';
import { type ToolsWorkerRequest } from '~/app/[locale]/(dashboard)/profile/prop-calculator/_workers/toolsWorkerMessages';

export function useToolsRequest(
    requestKey: null | string,
    buildRequest: (runId: number) => null | ToolsWorkerRequest,
): ToolsWorker {
    const isHeld = useIsComputationHeld();
    const worker = useToolsWorker();
    const runIdReference = useRef(0);
    const requestedKeyReference = useRef<null | string>(null);

    useEffect(
        () => () => {
            requestedKeyReference.current = null;
        },
        [],
    );

    useEffect(() => {
        if (
            isHeld ||
            requestKey === null ||
            requestedKeyReference.current === requestKey
        ) {
            return;
        }
        const request = buildRequest(runIdReference.current + 1);
        if (request === null) return;
        requestedKeyReference.current = requestKey;
        runIdReference.current = request.runId;
        worker.run(request);
    }, [buildRequest, isHeld, requestKey, worker]);

    return requestKey === null
        ? { ...worker, state: { phase: ToolsWorkerPhase.Idle } }
        : worker;
}

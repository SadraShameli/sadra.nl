'use client';

import { useCallback, useRef, useState } from 'react';
import { z } from 'zod';

import { errorText, isErrorText } from '~/lib/i18n/ErrorText';
import { useErrorText } from '~/lib/i18n/useText';

const LAST_EVENT = 'done';

const SERVER_ERROR_EVENT = 'error';

const BAD_REQUEST = 400;
const FORBIDDEN = 403;
const NOT_FOUND = 404;
const TOO_MANY_REQUESTS = 429;
const INTERNAL_SERVER_ERROR = 500;

const CREDENTIAL_REFUSAL = '"error":"credential_';

const serverErrorSchema = z.object({ message: z.string() });

enum StreamEnding {
    Done = 'done',
    Failed = 'failed',
}

export interface StreamHandle<TEvent> {
    abort: () => void;
    error: null | string;
    events: TEvent[];
    isCutOff: boolean;
    reset: () => void;
    running: boolean;
    start: (request: RequestInit & { url: string }) => Promise<void>;
}

export function useImportStream<TEvent extends { kind: string }>(
    connectionLost?: string,
): StreamHandle<TEvent> {
    const translateError = useErrorText();
    const [events, setEvents] = useState<TEvent[]>([]);
    const [running, setRunning] = useState(false);
    const [error, setError] = useState<null | string>(null);
    const [isCutOff, setIsCutOff] = useState(false);
    const controllerReference = useRef<AbortController | null>(null);

    const abort = useCallback(() => {
        controllerReference.current?.abort();
    }, []);

    const reset = useCallback(() => {
        setEvents([]);
        setError(null);
        setIsCutOff(false);
        setRunning(false);
    }, []);

    const start = useCallback(
        async ({ url, ...init }: RequestInit & { url: string }) => {
            controllerReference.current?.abort();
            const controller = new AbortController();
            controllerReference.current = controller;
            setEvents([]);
            setError(null);
            setIsCutOff(false);
            setRunning(true);
            let isRefused = false;
            let ending: null | StreamEnding = null;

            try {
                const response = await fetch(url, {
                    ...init,
                    signal: controller.signal,
                });
                if (!response.ok || !response.body) {
                    isRefused = response.status <= INTERNAL_SERVER_ERROR;
                    throw new Error(
                        isRefused || connectionLost === undefined
                            ? await refusalText(response)
                            : connectionLost,
                    );
                }
                const reader = response.body.getReader();
                const decoder = new TextDecoder();
                let buffer = '';
                const processChunk = (chunk: string): null | StreamEnding => {
                    let found: null | StreamEnding = null;
                    const lines = chunk.split('\n');
                    const eventName = lines
                        .find((line) => line.startsWith('event:'))
                        ?.slice(6)
                        .trim();
                    for (const line of lines) {
                        if (!line.startsWith('data:')) {
                            continue;
                        }

                        const json = line.slice(5).trim();
                        if (!json) continue;
                        try {
                            const parsed: unknown = JSON.parse(json);
                            if (eventName === SERVER_ERROR_EVENT) {
                                found = StreamEnding.Failed;
                                setError(
                                    serverErrorSchema.safeParse(parsed).data
                                        ?.message ??
                                        errorText('accounting.importFailed'),
                                );
                                continue;
                            }
                            const event = parsed as TEvent;
                            if (event.kind === LAST_EVENT) {
                                found = StreamEnding.Done;
                            }
                            setEvents((previous) => [...previous, event]);
                        } catch {}
                    }
                    return found;
                };
                for (;;) {
                    const { done, value } = await reader.read();
                    if (done) break;
                    buffer += decoder.decode(value, { stream: true });
                    let index: number;
                    while ((index = buffer.indexOf('\n\n')) !== -1) {
                        const chunk = buffer.slice(0, index);
                        buffer = buffer.slice(index + 2);
                        ending = processChunk(chunk) ?? ending;
                    }
                }
                if (ending === StreamEnding.Done) return;
                setIsCutOff(true);
                if (ending === null) {
                    setError(
                        connectionLost ?? errorText('accounting.importFailed'),
                    );
                }
            } catch (error_) {
                const isAbort =
                    error_ instanceof DOMException &&
                    error_.name === 'AbortError';
                if (!isAbort) {
                    setIsCutOff(!isRefused);
                    setError(
                        error_ instanceof Error && isErrorText(error_.message)
                            ? error_.message
                            : (connectionLost ?? errorText('trpc.unreachable')),
                    );
                }
            } finally {
                setRunning(false);
            }
        },
        [connectionLost],
    );

    return {
        abort,
        error: error === null ? null : translateError(error),
        events,
        isCutOff,
        reset,
        running,
        start,
    };
}

async function refusalText(response: Response): Promise<string> {
    switch (response.status) {
        case BAD_REQUEST:
        case NOT_FOUND: {
            const answer = await response.text();
            return errorText(
                answer.includes(CREDENTIAL_REFUSAL)
                    ? 'accounting.streamRefused.connection'
                    : 'accounting.streamOpenFailed',
            );
        }
        case FORBIDDEN: {
            return errorText('accounting.streamRefused.signedOut');
        }
        case TOO_MANY_REQUESTS: {
            return errorText('accounting.streamRefused.tooOften');
        }
        default: {
            return errorText('accounting.streamOpenFailed');
        }
    }
}

'use client';

import { useCallback, useRef, useState } from 'react';
import { z } from 'zod';

import { errorText } from '~/lib/i18n/ErrorText';
import { useErrorText } from '~/lib/i18n/useText';

const SERVER_ERROR_EVENT = 'error';

const serverErrorSchema = z.object({ message: z.string() });

export interface StreamHandle<TEvent> {
    abort: () => void;
    error: null | string;
    events: TEvent[];
    reset: () => void;
    running: boolean;
    start: (request: RequestInit & { url: string }) => Promise<void>;
}

export function useImportStream<TEvent>(): StreamHandle<TEvent> {
    const translateError = useErrorText();
    const [events, setEvents] = useState<TEvent[]>([]);
    const [running, setRunning] = useState(false);
    const [error, setError] = useState<null | string>(null);
    const controllerReference = useRef<AbortController | null>(null);

    const abort = useCallback(() => {
        controllerReference.current?.abort();
    }, []);

    const reset = useCallback(() => {
        setEvents([]);
        setError(null);
        setRunning(false);
    }, []);

    const start = useCallback(
        async ({ url, ...init }: RequestInit & { url: string }) => {
            controllerReference.current?.abort();
            const controller = new AbortController();
            controllerReference.current = controller;
            setEvents([]);
            setError(null);
            setRunning(true);

            try {
                const response = await fetch(url, {
                    ...init,
                    signal: controller.signal,
                });
                if (!response.ok || !response.body) {
                    throw new Error(
                        errorText('accounting.streamOpenFailed', {
                            status: String(response.status),
                            statusText: response.statusText,
                        }),
                    );
                }
                const reader = response.body.getReader();
                const decoder = new TextDecoder();
                let buffer = '';
                const processChunk = (chunk: string) => {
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
                                setError(
                                    serverErrorSchema.safeParse(parsed).data
                                        ?.message ??
                                        errorText('accounting.importFailed'),
                                );
                                continue;
                            }
                            setEvents((previous) => [
                                ...previous,
                                parsed as TEvent,
                            ]);
                        } catch {}
                    }
                };
                for (;;) {
                    const { done, value } = await reader.read();
                    if (done) break;
                    buffer += decoder.decode(value, { stream: true });
                    let index: number;
                    while ((index = buffer.indexOf('\n\n')) !== -1) {
                        const chunk = buffer.slice(0, index);
                        buffer = buffer.slice(index + 2);
                        processChunk(chunk);
                    }
                }
            } catch (error_) {
                const isAbort =
                    error_ instanceof DOMException &&
                    error_.name === 'AbortError';
                if (!isAbort) {
                    setError(
                        error_ instanceof Error
                            ? error_.message
                            : String(error_),
                    );
                }
            } finally {
                setRunning(false);
            }
        },
        [],
    );

    return {
        abort,
        error: error === null ? null : translateError(error),
        events,
        reset,
        running,
        start,
    };
}

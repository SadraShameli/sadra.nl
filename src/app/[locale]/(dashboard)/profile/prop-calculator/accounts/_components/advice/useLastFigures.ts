'use client';

import { useEffect, useRef, useState } from 'react';
import { type z } from 'zod';

import {
    type LastFigures,
    readLastFigures,
    writeLastFigures,
} from './lastFigures';

const MS_PER_SECOND = 1000;

interface KnownFigures<T> {
    readonly entry: LastFigures<T>;
    readonly key: string;
}

export function useLastFigures<T>({
    current,
    key,
    schema,
}: {
    readonly current: null | T;
    readonly key: null | string;
    readonly schema: z.ZodType<T>;
}): LastFigures<T> | null {
    const [known, setKnown] = useState<KnownFigures<T> | null>(null);
    const startedAt = useRef<null | { at: number; key: string }>(null);

    useEffect(() => {
        if (key === null) return;
        const entry = readLastFigures(schema, key);
        if (entry !== null) setKnown({ entry, key });
    }, [key, schema]);

    useEffect(() => {
        if (key === null) return;
        const now = Date.now();
        if (current === null) {
            if (startedAt.current?.key !== key) {
                startedAt.current = { at: now, key };
            }
            return;
        }
        const started = startedAt.current;
        startedAt.current = null;
        if (started?.key !== key) return;
        const entry = {
            figures: current,
            savedAt: new Date(now).toISOString(),
            seconds: (now - started.at) / MS_PER_SECOND,
        };
        writeLastFigures(key, entry);
        setKnown({ entry, key });
    }, [current, key]);

    return known !== null && known.key === key ? known.entry : null;
}

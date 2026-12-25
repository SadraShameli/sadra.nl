import { z } from 'zod';

import {
    type KeyValueStorage,
    LAST_FIGURES_KEY,
    localStorageOrNull,
} from '~/lib/browserStorage';
import { compareText } from '~/lib/prop-accounts';

export interface LastFigures<T> {
    readonly figures: T;
    readonly savedAt: string;
    readonly seconds: number;
}

export const LAST_FIGURES_LIMIT = 40;

const storedEntrySchema = z.object({
    figures: z.unknown(),
    savedAt: z.iso.datetime(),
    seconds: z.number().nonnegative(),
});

const storedEntriesSchema = z.array(z.tuple([z.string(), storedEntrySchema]));

type StoredEntries = z.output<typeof storedEntriesSchema>;

export function oldestRunOf(
    runs: readonly (LastFigures<unknown> | null)[],
): LastFigures<unknown> | null {
    const [oldest] = runs
        .filter((run) => run !== null)
        .toSorted((left, right) => compareText(left.savedAt, right.savedAt));
    return oldest ?? null;
}

export function readLastFigures<T>(
    schema: z.ZodType<T>,
    key: string,
    storage: KeyValueStorage | null = localStorageOrNull(),
): LastFigures<T> | null {
    const stored = storedEntriesOf(storage).find(([name]) => name === key)?.[1];
    if (stored === undefined) return null;
    const figures = schema.safeParse(stored.figures);
    return figures.success ? { ...stored, figures: figures.data } : null;
}

export function writeLastFigures<T>(
    key: string,
    entry: LastFigures<T>,
    storage: KeyValueStorage | null = localStorageOrNull(),
): void {
    if (storage === null) return;
    const others = storedEntriesOf(storage).filter(([name]) => name !== key);
    try {
        storage.setItem(
            LAST_FIGURES_KEY,
            JSON.stringify(
                [[key, entry], ...others].slice(0, LAST_FIGURES_LIMIT),
            ),
        );
    } catch {
        return;
    }
}

function storedEntriesOf(storage: KeyValueStorage | null): StoredEntries {
    try {
        const raw = storage?.getItem(LAST_FIGURES_KEY) ?? null;
        if (raw === null) return [];
        const parsed = storedEntriesSchema.safeParse(JSON.parse(raw));
        return parsed.success ? parsed.data : [];
    } catch {
        return [];
    }
}

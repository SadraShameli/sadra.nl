import { act } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { z } from 'zod';

import {
    LAST_FIGURES_LIMIT,
    type LastFigures,
    oldestRunOf,
    readLastFigures,
    writeLastFigures,
} from '~/app/[locale]/(dashboard)/profile/prop-calculator/accounts/_components/advice/lastFigures';
import { useLastFigures } from '~/app/[locale]/(dashboard)/profile/prop-calculator/accounts/_components/advice/useLastFigures';

const schema = z.object({ value: z.string() });

type Figures = z.output<typeof schema>;

const FIRST_KEY = 'user-a:account-a:en:values';
const SECOND_KEY = 'user-b:account-a:en:values';

function entryOf(value: string): LastFigures<Figures> {
    return {
        figures: { value },
        savedAt: '2026-12-24T10:00:00.000Z',
        seconds: 90,
    };
}

describe('the last known figures', () => {
    let container: HTMLDivElement;
    let root: Root;
    let shown: LastFigures<Figures> | null;

    function Probe({
        current,
        figuresKey,
    }: {
        readonly current: Figures | null;
        readonly figuresKey: string;
    }) {
        const last = useLastFigures({ current, key: figuresKey, schema });
        return <output>{JSON.stringify(last)}</output>;
    }

    function render(current: Figures | null, figuresKey = FIRST_KEY) {
        act(() => {
            root.render(<Probe current={current} figuresKey={figuresKey} />);
        });
        shown = JSON.parse(
            container.textContent,
        ) as LastFigures<Figures> | null;
    }

    beforeEach(() => {
        vi.stubGlobal('IS_REACT_ACT_ENVIRONMENT', true);
        vi.useFakeTimers({
            now: new Date('2026-12-25T12:00:00Z'),
            toFake: ['Date'],
        });
        localStorage.clear();
        container = document.createElement('div');
        document.body.append(container);
        root = createRoot(container);
    });

    afterEach(() => {
        act(() => {
            root.unmount();
        });
        container.remove();
        localStorage.clear();
        vi.useRealTimers();
        vi.unstubAllGlobals();
    });

    it('come back on the next visit while the new ones are calculated', () => {
        writeLastFigures(FIRST_KEY, entryOf('$691'));
        render(null);
        expect(shown).toEqual(entryOf('$691'));
    });

    it('are never shown to another user of the same browser', () => {
        writeLastFigures(FIRST_KEY, entryOf('$691'));
        render(null, SECOND_KEY);
        expect(shown).toBeNull();
    });

    it('are replaced once the calculation is done, with the time it took', () => {
        writeLastFigures(FIRST_KEY, entryOf('$691'));
        render(null);
        vi.setSystemTime(new Date('2026-12-25T12:02:00Z'));
        render({ value: '$702' });
        expect(readLastFigures(schema, FIRST_KEY)).toEqual({
            figures: { value: '$702' },
            savedAt: '2026-12-25T12:02:00.000Z',
            seconds: 120,
        });
    });

    it('are left out when the stored figures have another shape', () => {
        writeLastFigures(FIRST_KEY, {
            ...entryOf(''),
            figures: { value: 691 },
        });
        expect(readLastFigures(schema, FIRST_KEY)).toBeNull();
        localStorage.setItem('propAccounts.lastFigures.v1', 'not json');
        expect(readLastFigures(schema, FIRST_KEY)).toBeNull();
    });

    it('name the oldest of several runs', () => {
        const older = {
            ...entryOf('$600'),
            savedAt: '2026-12-23T10:00:00.000Z',
        };
        expect(oldestRunOf([null, entryOf('$691'), older])).toBe(older);
        expect(oldestRunOf([null])).toBeNull();
    });

    it('keep only the newest ones', () => {
        for (let index = 0; index <= LAST_FIGURES_LIMIT; index += 1) {
            writeLastFigures(`key-${String(index)}`, entryOf(String(index)));
        }
        expect(readLastFigures(schema, 'key-0')).toBeNull();
        expect(
            readLastFigures(schema, `key-${String(LAST_FIGURES_LIMIT)}`),
        ).not.toBeNull();
    });
});

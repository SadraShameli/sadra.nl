import { act } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import {
    type LoggedSet,
    type SetValues,
} from '~/app/[locale]/(dashboard)/profile/lifting/_components/log/setForm';
import { SetRow } from '~/app/[locale]/(dashboard)/profile/lifting/_components/log/SetRow';
import { type UnitWeight } from '~/lib/lifting/types';

const DONE_AT = new Date('2026-10-18T09:00:00Z');

function loggedSet(changes: Partial<LoggedSet> = {}): LoggedSet {
    return {
        completedAt: null,
        distanceM: null,
        durationS: null,
        id: 'set',
        isPr: false,
        notes: null,
        order: 1,
        reps: 5,
        rir: null,
        rpe: null,
        tempo: null,
        type: 'working',
        weightKg: 147.5,
        workoutExerciseId: 'exercise',
        ...changes,
    };
}

describe('SetRow', () => {
    let container: HTMLDivElement;
    let root: Root;
    const onUnsavedChange = vi.fn<(id: string, isUnsaved: boolean) => void>();
    const onSave = vi.fn<(values: SetValues) => Promise<boolean>>();

    beforeEach(() => {
        vi.stubGlobal('IS_REACT_ACT_ENVIRONMENT', true);
        onSave.mockReset().mockResolvedValue(true);
        container = document.createElement('div');
        document.body.append(container);
        root = createRoot(container);
    });

    afterEach(() => {
        act(() => root.unmount());
        document.body.replaceChildren();
        vi.unstubAllGlobals();
    });

    function render(
        set: LoggedSet,
        {
            isCardio = false,
            unitWeight = 'kg',
        }: { isCardio?: boolean; unitWeight?: UnitWeight } = {},
    ) {
        act(() => {
            root.render(
                <SetRow
                    exerciseName="Deadlift"
                    isBusy={false}
                    isCardio={isCardio}
                    onDelete={vi.fn()}
                    onSave={onSave}
                    onUnsavedChange={onUnsavedChange}
                    set={set}
                    unitDistance="m"
                    unitWeight={unitWeight}
                />,
            );
        });
    }

    function input(name: string): HTMLInputElement {
        const found = container.querySelector(`#set-set-${CSS.escape(name)}`);
        if (!(found instanceof HTMLInputElement))
            throw new TypeError(`no ${name} field`);
        return found;
    }

    function type(name: string, value: string) {
        act(() => {
            Reflect.set(
                HTMLInputElement.prototype,
                'value',
                value,
                input(name),
            );
            input(name).dispatchEvent(new Event('input', { bubbles: true }));
        });
    }

    async function submit() {
        await act(async () => {
            container.querySelector('form')?.requestSubmit();
            await Promise.resolve();
        });
    }

    it('offers a button for an open set and shows a finished one as done', () => {
        render(loggedSet());
        expect(
            container.querySelector('[aria-label="Complete set"]'),
        ).not.toBeNull();
        expect(container.querySelector('[data-slot="set-done"]')).toBeNull();
        act(() => root.unmount());
        root = createRoot(container);
        render(loggedSet({ completedAt: DONE_AT }));
        expect(
            container.querySelector('[data-slot="set-done"]'),
        ).not.toBeNull();
        expect(container.querySelector('button[type="submit"]')).toBeNull();
    });

    it('offers to save a finished set once it is changed, until it is saved', async () => {
        render(loggedSet({ completedAt: DONE_AT }));
        type('weight', '150');
        expect(
            container.querySelector('button[type="submit"]')?.textContent,
        ).toBe('Save');
        await submit();
        expect(onSave).toHaveBeenCalledWith(
            expect.objectContaining({ reps: 5, weightKg: 150 }),
        );
        expect(
            container.querySelector('[data-slot="set-done"]'),
        ).not.toBeNull();
    });

    it('keeps what is typed while the set is still being saved', async () => {
        const { promise, resolve } = Promise.withResolvers<boolean>();
        onSave.mockReturnValue(promise);
        render(loggedSet({ completedAt: DONE_AT }));
        type('weight', '150');
        await submit();
        type('weight', '152.5');
        await act(async () => {
            resolve(true);
            await promise;
        });
        expect(input('weight').value).toBe('152.5');
        expect(
            container.querySelector('button[type="submit"]')?.textContent,
        ).toBe('Save');
    });

    it('keeps offering to save when saving failed', async () => {
        onSave.mockResolvedValue(false);
        render(loggedSet({ completedAt: DONE_AT }));
        type('reps', '6');
        await submit();
        expect(
            container.querySelector('button[type="submit"]')?.textContent,
        ).toBe('Save');
    });

    it('says what is wrong with an RPE of 12 and does not save it', async () => {
        render(loggedSet());
        type('rpe', '12');
        await submit();
        expect(onSave).not.toHaveBeenCalled();
        expect(container.querySelector('[role="alert"]')?.textContent).toBe(
            'RPE: Enter a number from 1 to 10.',
        );
    });

    it('asks only what a lift needs, and more when it is filled in', () => {
        render(loggedSet({ tempo: '3-1-1-0' }));
        expect(
            [...container.querySelectorAll('input')].map(({ id }) => id),
        ).toEqual(
            ['weight', 'reps', 'rpe', 'tempo'].map((x) => `set-set-${x}`),
        );
    });

    it('asks distance and time for cardio and reads 12:30 as 750 seconds', async () => {
        render(
            loggedSet({
                distanceM: 2350,
                durationS: 720,
                reps: null,
                weightKg: null,
            }),
            { isCardio: true },
        );
        expect(input('duration').value).toBe('12:00');
        expect(container.querySelector('#set-set-weight')).toBeNull();
        type('duration', '12:30');
        await submit();
        expect(onSave).toHaveBeenCalledWith(
            expect.objectContaining({ distanceM: 2350, durationS: 750 }),
        );
    });

    it('does not change a weight in pounds that nobody touched', async () => {
        render(loggedSet({ weightKg: 100 }), { unitWeight: 'lb' });
        expect(input('weight').value).toBe('220.46');
        type('reps', '6');
        await submit();
        expect(onSave).toHaveBeenCalledWith(
            expect.objectContaining({ reps: 6, weightKg: 100 }),
        );
    });
});

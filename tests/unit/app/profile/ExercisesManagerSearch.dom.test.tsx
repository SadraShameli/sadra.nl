import { act } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { Locale } from '~/lib/i18n/Locale';
import { textIn } from '~/lib/i18n/textIn';

import { withMessages } from '../../../stubs/withMessages';

const CHEST_EXERCISE = 'Cable Fly';
const SHOULDER_EXERCISE = 'Landmine Press';

const harness = vi.hoisted(() => ({
    idle: () => ({ isPending: false, mutate: vi.fn(), variables: undefined }),
}));

vi.mock('sonner', () => ({ toast: { error: vi.fn(), success: vi.fn() } }));

vi.mock('~/trpc/react', async () => {
    const { trpcDoubleReact } = await import('../../../stubs/trpcDouble');
    const exercise = (name: string, primaryMuscle: string) => ({
        equipment: 'cable',
        force: 'push',
        id: name,
        isCustom: true,
        mechanic: 'compound',
        name,
        primaryMuscle,
        secondaryMuscles: [],
        tags: [],
    });
    return trpcDoubleReact({
        procedures: {
            lifting: {
                exercise: {
                    createCustom: { mutation: harness.idle },
                    deleteCustom: { mutation: harness.idle },
                    list: {
                        query: () => ({
                            data: [
                                exercise('Landmine Press', 'shoulders'),
                                exercise('Cable Fly', 'chest'),
                                ...Array.from({ length: 8 }, (_, index) =>
                                    exercise(`Row ${String(index)}`, 'back'),
                                ),
                            ],
                            isLoading: false,
                        }),
                    },
                    updateCustom: { mutation: harness.idle },
                },
            },
            queryClient: () => ({}),
        },
    });
});

const { ExercisesManager } =
    await import('~/app/[locale]/(dashboard)/profile/_components/lifting/ExercisesManager');

describe('the exercise table on the Dutch site', () => {
    const { t } = textIn(Locale.Dutch, 'lifting.labels.muscles');
    let container: HTMLDivElement;
    let root: Root;

    beforeEach(() => {
        vi.stubGlobal('IS_REACT_ACT_ENVIRONMENT', true);
        container = document.createElement('div');
        document.body.append(container);
        root = createRoot(container);
        act(() => {
            root.render(withMessages(Locale.Dutch, <ExercisesManager />));
        });
    });

    afterEach(() => {
        act(() => {
            root.unmount();
        });
        document.body.replaceChildren();
        vi.unstubAllGlobals();
    });

    function bodyText(): string {
        return container.querySelector('tbody')?.textContent ?? '';
    }

    function search(text: string): void {
        const input = container.querySelector('input');
        if (input === null) throw new TypeError('no search field');
        act(() => {
            Reflect.set(HTMLInputElement.prototype, 'value', text, input);
            input.dispatchEvent(new Event('input', { bubbles: true }));
        });
    }

    it('finds a row by the Dutch label it shows', () => {
        search(t('chest'));

        expect(bodyText()).toContain(CHEST_EXERCISE);
        expect(bodyText()).not.toContain(SHOULDER_EXERCISE);
    });

    it('does not find a row by the English value it hides', () => {
        search('chest');

        expect(bodyText()).not.toContain(CHEST_EXERCISE);
        expect(bodyText()).not.toContain(SHOULDER_EXERCISE);
    });
});

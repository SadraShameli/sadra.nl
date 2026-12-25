import { act } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

vi.mock('next/navigation', () => ({ useRouter: () => ({ push: vi.fn() }) }));
vi.mock('sonner', () => ({ toast: { error: vi.fn(), success: vi.fn() } }));
vi.mock('~/trpc/react', async () => {
    const { trpcDoubleReact } = await import('../../../stubs/trpcDouble');
    const empty = { query: () => ({ data: [], isPending: false }) };
    return trpcDoubleReact({
        procedures: {
            lifting: {
                analytics: { e1rmTrend: empty, prTimeline: empty },
                settings: {
                    get: { query: () => ({ data: { unitWeight: 'kg' } }) },
                },
                workout: {
                    start: { mutation: () => ({ isPending: false }) },
                },
            },
            queryClient: () => ({}),
        },
    });
});

const { ExerciseProgress } =
    await import('~/app/[locale]/(dashboard)/profile/lifting/_components/ExerciseProgress');

describe('an exercise without records', () => {
    let container: HTMLDivElement;
    let root: Root;

    beforeEach(() => {
        vi.stubGlobal('IS_REACT_ACT_ENVIRONMENT', true);
        container = document.createElement('div');
        document.body.append(container);
        root = createRoot(container);
    });

    afterEach(() => {
        act(() => root.unmount());
        document.body.replaceChildren();
        vi.unstubAllGlobals();
    });

    it('shows one message with a button to start a workout', () => {
        act(() =>
            root.render(
                <ExerciseProgress
                    initialTrend={{
                        exerciseId: 'plank',
                        from: new Date(0),
                        to: new Date(0),
                    }}
                />,
            ),
        );
        expect(container.querySelectorAll('[data-slot="empty"]')).toHaveLength(
            1,
        );
        expect(
            [...container.querySelectorAll('button')].map(({ textContent }) =>
                textContent.trim(),
            ),
        ).toEqual(['Start workout']);
    });
});

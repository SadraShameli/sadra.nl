import { act } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { renderToString } from 'react-dom/server';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { formatDisplayDate } from '~/lib/format';

import {
    chooseRowAction,
    confirmRowAction,
} from '../../components/rowActionsMenu';

const harness = vi.hoisted(() => ({
    deleted: [] as unknown[],
    mutation: () => ({ isPending: false, mutate: vi.fn() }),
    rows: [] as unknown[],
}));

vi.mock('sonner', () => ({ toast: { error: vi.fn(), success: vi.fn() } }));

vi.mock('~/trpc/react', async () => {
    const { trpcDoubleReact } = await import('../../../stubs/trpcDouble');
    return trpcDoubleReact({
        procedures: {
            lifting: {
                measurement: {
                    create: { mutation: harness.mutation },
                    delete: {
                        mutation: () => ({
                            isPending: false,
                            mutate: (input: unknown) => {
                                harness.deleted.push(input);
                            },
                        }),
                    },
                    list: {
                        query: () => ({
                            data: harness.rows,
                            isLoading: false,
                        }),
                    },
                },
                settings: {
                    get: {
                        query: () => ({
                            data: {
                                unitLength: 'cm',
                                unitWeight: 'kg',
                            },
                        }),
                    },
                },
            },
            queryClient: () => ({
                lifting: {
                    measurement: { list: { invalidate: vi.fn() } },
                },
            }),
        },
    });
});

const { BodyView } =
    await import('~/app/[locale]/(dashboard)/profile/lifting/_components/BodyView');
const { TooltipProvider } = await import('~/components/ui/tooltip');

function statValue(container: HTMLElement, label: string): string {
    const term = [...container.querySelectorAll('dt')].find(
        (candidate) => candidate.textContent === label,
    );
    const value = term?.nextElementSibling;
    return value?.tagName === 'DD' ? value.textContent : '';
}

describe('BodyView', () => {
    let container: HTMLDivElement;
    let root: Root;

    beforeEach(() => {
        vi.stubGlobal('IS_REACT_ACT_ENVIRONMENT', true);
        harness.deleted.length = 0;
        vi.stubGlobal(
            'ResizeObserver',
            class {
                disconnect(): void {
                    return;
                }
                observe(): void {
                    return;
                }
                unobserve(): void {
                    return;
                }
            },
        );
        container = document.createElement('div');
        document.body.append(container);
        root = createRoot(container);
    });

    afterEach(() => {
        act(() => {
            root.unmount();
        });
        document.body.replaceChildren();
        vi.unstubAllGlobals();
    });

    function renderView() {
        act(() => {
            root.render(
                <TooltipProvider>
                    <BodyView />
                </TooltipProvider>,
            );
        });
    }

    it('hydrates measurement captions across a midnight boundary', () => {
        const takenAt = '2026-10-01T23:30:00Z';
        harness.rows = [
            {
                id: 'sample',
                kind: 'weight',
                notes: null,
                takenAt,
                unit: 'kg',
                valueNumeric: 80,
            },
        ];
        const html = renderToString(
            <TooltipProvider>
                <BodyView />
            </TooltipProvider>,
        );
        expect(html).toContain('2 Oct 2026');
        renderView();
        expect(
            [...container.querySelectorAll('dd')].map(
                (node) => node.textContent,
            ),
        ).toContain(formatDisplayDate(takenAt));
    });

    it('compares weights logged in different units in one display unit', () => {
        harness.rows = [
            {
                id: 'latest',
                kind: 'weight',
                notes: null,
                takenAt: '2026-10-10',
                unit: 'lb',
                valueNumeric: 176.37,
            },
            {
                id: 'earlier',
                kind: 'weight',
                notes: null,
                takenAt: '2026-09-01',
                unit: 'kg',
                valueNumeric: 80,
            },
        ];
        renderView();
        expect(statValue(container, 'Change in 30 days')).toBe('0 kg');
    });

    it('names the day of the older weight of the change', () => {
        const weight = {
            kind: 'weight',
            notes: null,
            unit: 'kg',
        };
        harness.rows = [
            {
                ...weight,
                id: 'latest',
                takenAt: '2026-12-10',
                valueNumeric: 80,
            },
            {
                ...weight,
                id: 'earlier',
                takenAt: '2025-01-15',
                valueNumeric: 90,
            },
        ];
        renderView();
        expect(container.textContent).toContain('From 90 kg on 15 Jan 2025');
    });

    it('deletes a measurement from its row menu only after the delete is confirmed', () => {
        harness.rows = [
            {
                id: 'waist-reading',
                kind: 'waist',
                notes: null,
                takenAt: '2026-10-10',
                unit: 'cm',
                valueNumeric: 82,
            },
        ];
        renderView();
        chooseRowAction('Waist 82 cm', 'Delete');
        expect(harness.deleted).toEqual([]);
        expect(document.body.textContent).toContain(
            'Delete “Waist 82 cm” of 10 Oct 2026?',
        );
        confirmRowAction('Delete');
        expect(harness.deleted).toEqual([{ id: 'waist-reading' }]);
    });
});

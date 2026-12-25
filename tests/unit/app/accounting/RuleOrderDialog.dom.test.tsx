import { act } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import type * as SortableModule from '~/components/ui/sortable';

import { type RuleView } from '~/app/[locale]/(dashboard)/profile/accounting/_components/RuleFormDialog';
import { RuleOrderDialog } from '~/app/[locale]/(dashboard)/profile/accounting/_components/RuleOrderDialog';
import { Dialog } from '~/components/ui/dialog';
import { LedgerId } from '~/lib/accounting/core/ids';

import { dialogButton } from '../../components/formDialog';

const harness = vi.hoisted(() => ({
    move: undefined as ((rules: unknown[]) => void) | undefined,
    reorder: vi.fn(),
}));

vi.mock('~/components/ui/sortable', async () => {
    const real = await vi.importActual<typeof SortableModule>(
        '~/components/ui/sortable',
    );
    return {
        ...real,
        Sortable: (properties: Parameters<typeof real.Sortable>[0]) => {
            harness.move = properties.onValueChange;
            return <real.Sortable {...properties} />;
        },
    };
});
vi.mock('~/trpc/react', async () => {
    const { trpcDoubleReact } = await import('../../../stubs/trpcDouble');
    return trpcDoubleReact({
        procedures: {
            accounting: {
                rules: {
                    list: { query: () => ({ data: [] }) },
                    reorder: {
                        mutation: () => ({
                            isPending: false,
                            mutate: harness.reorder,
                        }),
                    },
                },
            },
        },
    });
});

function rule(id: string, sortOrder: number): RuleView {
    return {
        currency: null,
        dateFrom: null,
        dateTo: null,
        direction: 'OUT',
        display: id,
        id,
        ledger: { id: LedgerId('1'), label: 'Office' },
        match: id,
        matchType: 'contains',
        maxAmount: null,
        minAmount: null,
        patternProblem: null,
        sortOrder,
        taxCode: 'GEEN',
    };
}

describe('the order of the booking rules', () => {
    let root: Root;

    beforeEach(() => {
        vi.stubGlobal('IS_REACT_ACT_ENVIRONMENT', true);
        const container = document.createElement('div');
        document.body.append(container);
        root = createRoot(container);
    });

    afterEach(() => {
        act(() => root.unmount());
        document.body.replaceChildren();
        vi.unstubAllGlobals();
    });

    it('saves every rule in the order it was dragged into', () => {
        const rules = [rule('amazon', 0), rule('bol', 1), rule('coolblue', 2)];
        act(() => {
            root.render(
                <Dialog open>
                    <RuleOrderDialog
                        credentialId="books"
                        onClose={vi.fn()}
                        rules={rules}
                    />
                </Dialog>,
            );
        });
        expect(dialogButton('Save order').disabled).toBe(true);
        act(() => harness.move?.([rules[2], rules[0], rules[1]]));
        act(() => dialogButton('Save order').click());
        expect(harness.reorder).toHaveBeenCalledExactlyOnceWith({
            credentialId: 'books',
            orderedIds: ['coolblue', 'amazon', 'bol'],
        });
    });
});

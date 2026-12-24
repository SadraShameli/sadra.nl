import { act } from 'react';
import { createRoot } from 'react-dom/client';
import { expect, it, vi } from 'vitest';

import { AccountingVisualizations } from '~/app/[locale]/(dashboard)/accounting/visualizations/_components/AccountingVisualizations';
import { CredentialKind } from '~/lib/accounting/credentials/registry';

const MAIN = {
    id: '00000000-0000-4000-8000-000000000001',
    isActive: true,
    kind: CredentialKind.EBoekhouden,
    label: 'Main',
};

const WISE_PERSONAL = {
    ...MAIN,
    id: '00000000-0000-4000-8000-000000000002',
    isActive: false,
    label: 'Main - Wise Personal',
};

const historyRequested = vi.hoisted(() => vi.fn());

vi.mock('~/trpc/react', async () => {
    const { trpcDoubleReact } = await import('../../../stubs/trpcDouble');
    return trpcDoubleReact({
        procedures: {
            accounting: {
                credentials: {
                    list: {
                        query: () => ({
                            data: [WISE_PERSONAL, MAIN],
                            isPending: false,
                        }),
                    },
                },
                visualizations: {
                    history: {
                        query: ({ credentialId }: { credentialId: string }) => {
                            historyRequested(credentialId);
                            return { isPending: true };
                        },
                    },
                },
            },
        },
    });
});

it('uses the active accounting connection without a profile picker', () => {
    vi.stubGlobal('IS_REACT_ACT_ENVIRONMENT', true);
    const container = document.createElement('div');
    document.body.append(container);
    const root = createRoot(container);
    try {
        act(() => {
            root.render(<AccountingVisualizations />);
        });

        expect(historyRequested.mock.calls).toEqual([[MAIN.id]]);
        expect(container.textContent).not.toContain(MAIN.label);
        expect(container.querySelector('[role="combobox"]')).toBeNull();
    } finally {
        act(() => {
            root.unmount();
        });
        container.remove();
        vi.unstubAllGlobals();
    }
});

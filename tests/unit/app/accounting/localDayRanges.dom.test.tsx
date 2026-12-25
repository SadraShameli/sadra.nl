import { act, type ReactNode } from 'react';
import { type DateRange } from 'react-day-picker';
import { createRoot, type Root } from 'react-dom/client';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import type { FilterDateRangeProperties } from '~/components/ui/filter-date-range';

import { RuleFormDialog } from '~/app/[locale]/(dashboard)/profile/accounting/_components/RuleFormDialog';
import { TransactionsBrowser } from '~/app/[locale]/(dashboard)/profile/accounting/_components/TransactionsBrowser';
import { Dialog } from '~/components/ui/dialog';
import { LedgerId } from '~/lib/accounting/core/ids';

const harness = vi.hoisted(() => ({
    inputs: [] as unknown[],
    picker: null as FilterDateRangeProperties | null,
    rulePicker: undefined as DateRange | undefined,
}));

vi.mock('next/link', () => ({
    default: ({ children }: { children: ReactNode }) => <span>{children}</span>,
}));
vi.mock('~/components/ui/filter-date-range', () => ({
    FilterDateRange: (properties: FilterDateRangeProperties) => {
        harness.picker = properties;
        return null;
    },
}));
vi.mock('~/components/ui/date-picker', () => ({
    DatePicker: () => null,
    DateRangePicker: ({ value }: { value: DateRange | undefined }) => {
        harness.rulePicker = value;
        return null;
    },
}));
vi.mock('~/trpc/react', async () => {
    const { trpcDoubleReact } = await import('../../../stubs/trpcDouble');
    const empty = {
        query: () => ({ data: [], error: null, isPending: false }),
    };
    const mutation = {
        mutation: () => ({ isPending: false, mutate: vi.fn() }),
    };
    return trpcDoubleReact({
        procedures: {
            accounting: {
                credentials: {
                    list: {
                        query: () => ({
                            data: [
                                {
                                    id: '00000000-0000-4000-8000-0000000000c1',
                                    isActive: true,
                                    kind: 'wise',
                                    label: 'Wise',
                                },
                            ],
                            isPending: false,
                        }),
                    },
                },
                ledgers: { list: empty },
                rules: {
                    backtest: {
                        query: () => ({ data: undefined, isFetching: false }),
                    },
                    create: mutation,
                    update: mutation,
                },
                taxCodes: { list: empty },
                transactions: {
                    list: {
                        query: (input: unknown) => {
                            harness.inputs.push(input);
                            return { data: [], error: null, isPending: false };
                        },
                    },
                },
            },
            queryClient: () => ({}),
        },
    });
});

describe('accounting date ranges', () => {
    let root: Root;

    function render(node: ReactNode) {
        act(() => root.render(node));
    }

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
        vi.unstubAllEnvs();
    });

    it.each([
        ['Europe/Amsterdam', 0, '2026-01-29', '2026-01-31'],
        ['Europe/Amsterdam', 4, '2026-05-29', '2026-05-31'],
        ['America/New_York', 0, '2026-01-29', '2026-01-31'],
        ['America/New_York', 4, '2026-05-29', '2026-05-31'],
    ])(
        'asks in %s for the days that were picked (month %i)',
        (zone, month, from, to) => {
            vi.stubEnv('TZ', zone);
            render(<TransactionsBrowser />);
            act(() =>
                harness.picker?.onChange({
                    from: new Date(2026, month, 29),
                    to: new Date(2026, month, 31),
                }),
            );
            expect(harness.inputs.at(-1)).toMatchObject({ from, to });
        },
    );

    it.each(['Europe/Amsterdam', 'America/New_York'])(
        'opens a saved rule in %s on the days it was saved with',
        (zone) => {
            vi.stubEnv('TZ', zone);
            render(
                <Dialog open>
                    <RuleFormDialog
                        credentialId="c1"
                        ledgerOptions={[]}
                        mode={{
                            currency: null,
                            dateFrom: '2026-05-29',
                            dateTo: '2026-05-31',
                            direction: 'OUT',
                            display: 'Rent',
                            id: 'r1',
                            ledger: { id: LedgerId('1'), label: 'Rent' },
                            match: '',
                            matchType: 'contains',
                            maxAmount: null,
                            minAmount: null,
                            sortOrder: 0,
                            taxCode: '',
                        }}
                        onClose={vi.fn()}
                    />
                </Dialog>,
            );
            expect(harness.rulePicker?.from?.getDate()).toBe(29);
            expect(harness.rulePicker?.to?.getDate()).toBe(31);
        },
    );
});

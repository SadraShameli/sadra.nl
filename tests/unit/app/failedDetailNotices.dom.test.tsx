import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { act, type ReactNode } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { RunDetail } from '~/app/[locale]/(dashboard)/profile/accounting/_components/RunDetail';
import { WorkoutDetailView } from '~/app/[locale]/(dashboard)/profile/lifting/_components/WorkoutDetail';
import { ViolationsSection } from '~/app/[locale]/(dashboard)/profile/prop-calculator/accounts/_components/detail/ViolationsSection';

const AT = new Date('2026-10-01T09:00:00Z');

vi.mock('next/navigation', () => ({ useRouter: () => ({ push: vi.fn() }) }));
vi.mock('~/trpc/react', async () => {
    const { trpcDoubleReact } = await import('../../stubs/trpcDouble');
    const failed = {
        query: (_input: unknown, options?: { initialData?: unknown }) => ({
            data: options?.initialData,
            error: { message: 'down' },
            isError: true,
            isPending: false,
            refetch: vi.fn(),
        }),
    };
    const idle = { mutation: () => ({ isPending: false, mutate: vi.fn() }) };
    return trpcDoubleReact({
        procedures: {
            accounting: {
                credentials: { list: failed },
                ledgers: { list: failed },
                mutations: { latestDate: failed },
                rules: { list: failed },
                runs: { get: failed, updateBooking: idle },
                taxCodes: { list: failed },
            },
            lifting: {
                routine: { create: idle },
                settings: { get: failed },
                workout: { delete: idle, get: failed },
            },
            propAccounts: {
                decision: { listForAccount: failed },
                violation: { create: idle, remove: idle, update: idle },
            },
            queryClient: () => ({}),
        },
    });
});

const RUN = {
    accountingCredentialId: null,
    apiCredentialIds: [],
    bookingLocks: {},
    bookings: [],
    createdAt: AT,
    errorMessage: null,
    id: 'run-1',
    isInterrupted: false,
    outcomes: {},
    startDate: '2026-09-01',
    status: 'planned',
    summary: null,
    updatedAt: AT,
    userId: 'owner',
} as unknown as Parameters<typeof RunDetail>[0]['initial'];

const WORKOUT = {
    bodyweightKg: null,
    endedAt: AT,
    exercises: [],
    id: 'workout-1',
    name: 'Leg day',
    notes: null,
    startedAt: AT,
} as unknown as Parameters<typeof WorkoutDetailView>[0]['initial'];

const CASES: readonly [string, ReactNode, readonly string[]][] = [
    [
        'run without readable totals',
        <QueryClientProvider client={new QueryClient()} key="run">
            <RunDetail initial={RUN} />
        </QueryClientProvider>,
        [
            'Could not refresh this import.',
            'Could not load your connections.',
            'Could not load the booking rules.',
        ],
    ],
    [
        'workout',
        <WorkoutDetailView initial={WORKOUT} key="workout" />,
        [
            'Leg day',
            'Could not refresh the workout.',
            'Could not load your unit settings.',
        ],
    ],
    [
        'violation list',
        <ViolationsSection
            accountId="account"
            canRecord={false}
            key="violations"
            onFailure={vi.fn()}
            query={{ data: [], error: null }}
        />,
        ['Could not load your decisions.'],
    ],
];

describe('a detail page whose requests failed', () => {
    let container: HTMLDivElement;
    let root: Root;

    beforeEach(() => {
        vi.stubGlobal('IS_REACT_ACT_ENVIRONMENT', true);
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

    it.each(CASES)(
        'keeps the %s and names what failed',
        (_name, view, texts) => {
            act(() => {
                root.render(view);
            });
            for (const text of texts)
                expect(container.textContent).toContain(text);
        },
    );
});

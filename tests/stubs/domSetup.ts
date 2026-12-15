import type * as ReactQuery from '@tanstack/react-query';
import type { ReactNode } from 'react';

import { vi } from 'vitest';

import type * as SimulationTransport from '~/app/(app)/prop-calculator/_components/runSimulation';

vi.mock('@tanstack/react-query', async (importOriginal) => {
    const { trpcDoubleQuery } = await import('./trpcDouble');
    return trpcDoubleQuery(await importOriginal<typeof ReactQuery>());
});

vi.mock(
    '~/app/(app)/prop-calculator/_components/runSimulation',
    async (importOriginal) => {
        const { simulationJobs } =
            await import('~/app/(app)/prop-calculator/_workers/simulationJobs');
        return {
            ...(await importOriginal<typeof SimulationTransport>()),
            runSimulation: (
                _signal: AbortSignal,
                job: keyof typeof simulationJobs,
                input: never,
                transform?: (output: unknown) => unknown,
            ) => {
                const value = simulationJobs[job](input);
                return transform ? transform(value) : value;
            },
        };
    },
);

vi.mock('~/app/(app)/prop-calculator/_components/DeferredPanel', () => ({
    DeferredPanel: ({ children }: { children: ReactNode }) => children,
}));

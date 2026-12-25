import type * as ReactQuery from '@tanstack/react-query';
import type { ReactNode } from 'react';

import { vi } from 'vitest';

import type * as SimulationTransport from '~/app/[locale]/(dashboard)/profile/prop-calculator/_components/runSimulation';

vi.mock('@tanstack/react-query', async (importOriginal) => {
    const { trpcDoubleQuery } = await import('./trpcDouble');
    return trpcDoubleQuery(await importOriginal<typeof ReactQuery>());
});

vi.mock(
    '~/app/[locale]/(dashboard)/profile/prop-calculator/_components/runSimulation',
    async (importOriginal) => {
        const { simulationJobs } =
            await import('~/app/[locale]/(dashboard)/profile/prop-calculator/_workers/simulationJobs');
        return {
            ...(await importOriginal<typeof SimulationTransport>()),
            runSimulation: (
                signal: AbortSignal | undefined,
                job: keyof typeof simulationJobs,
                input: never,
                transform?: (output: unknown) => unknown,
            ) => {
                const value = structuredClone(
                    simulationJobs[job](structuredClone(input)),
                );
                const result = transform ? transform(value) : value;
                return signal === undefined ? result : Promise.resolve(result);
            },
        };
    },
);

vi.mock(
    '~/app/[locale]/(dashboard)/profile/prop-calculator/_components/DeferredPanel',
    () => ({
        DeferredPanel: ({ children }: { children: ReactNode }) => children,
    }),
);

Element.prototype.scrollIntoView = vi.fn();

import { act, type ReactElement } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { afterEach, beforeEach, expect, it, vi } from 'vitest';

import { FeesSection } from '~/app/[locale]/(dashboard)/profile/prop-calculator/accounts/_components/detail/FeesSection';
import { PayoutsSection } from '~/app/[locale]/(dashboard)/profile/prop-calculator/accounts/_components/detail/PayoutsSection';
import { ViolationsSection } from '~/app/[locale]/(dashboard)/profile/prop-calculator/accounts/_components/detail/ViolationsSection';

const harness = vi.hoisted(() => {
    function idle(): unknown {
        return new Proxy(
            {},
            {
                get: (_target, key) => {
                    if (key === 'query') {
                        return () => ({ data: undefined, error: null });
                    }
                    if (key === 'mutation') {
                        return () => ({ isPending: false, mutate: vi.fn() });
                    }
                    return idle();
                },
            },
        );
    }
    return { idle };
});

vi.mock('~/trpc/react', async () => {
    const { trpcDoubleReact } = await import('../../../../stubs/trpcDouble');
    return trpcDoubleReact({
        procedures: { propAccounts: harness.idle(), queryClient: () => ({}) },
    });
});

interface EmptyList {
    readonly data: never[];
    readonly error: Error | null;
}

const COMMON = { accountId: 'account', canRecord: true, onFailure: vi.fn() };
const SECTIONS: readonly [string, (query: EmptyList) => ReactElement][] = [
    ['Add payout', (query) => <PayoutsSection {...COMMON} query={query} />],
    [
        'Add fee',
        (query) => <FeesSection {...COMMON} plan={null} query={query} />,
    ],
    [
        'Add violation',
        (query) => <ViolationsSection {...COMMON} query={query} />,
    ],
];

const mounted: { root: null | Root } = { root: null };

beforeEach(() => {
    vi.stubGlobal('IS_REACT_ACT_ENVIRONMENT', true);
    const container = document.createElement('div');
    document.body.append(container);
    mounted.root = createRoot(container);
});

afterEach(() => {
    act(() => mounted.root?.unmount());
    document.body.replaceChildren();
    vi.unstubAllGlobals();
});

it.each(SECTIONS)(
    '%s waits while its list could not be refreshed',
    (label, section) => {
        const isDisabled = (error: Error | null) => {
            act(() => mounted.root?.render(section({ data: [], error })));
            return [...document.querySelectorAll('button')].find(
                (button) => button.textContent === label,
            )?.disabled;
        };
        expect(isDisabled(null)).toBe(false);
        expect(isDisabled(new Error('down'))).toBe(true);
    },
);

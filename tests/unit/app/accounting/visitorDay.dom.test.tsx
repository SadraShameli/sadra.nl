import { act, type ReactElement } from 'react';
import { hydrateRoot, type Root } from 'react-dom/client';
import { renderToString } from 'react-dom/server';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { AccountingDashboard } from '~/app/[locale]/(dashboard)/profile/accounting/_components/AccountingDashboard';
import { TransactionsBrowser } from '~/app/[locale]/(dashboard)/profile/accounting/_components/TransactionsBrowser';

const HALF_PAST_MIDNIGHT = new Date('2027-01-01T00:30:00+01:00');

const harness = vi.hoisted(() => ({ transactionInputs: [] as unknown[] }));

vi.mock('sonner', () => ({ toast: { error: vi.fn(), success: vi.fn() } }));
vi.mock('~/trpc/react', async () => {
    const { trpcDoubleReact } = await import('../../../stubs/trpcDouble');
    const loaded = (data: unknown) => () => ({
        data,
        error: null,
        isError: false,
        isFetching: false,
        isPending: false,
        refetch: vi.fn(),
    });
    const credential = (id: string, kind: string) => ({
        createdAt: new Date('2026-09-01T00:00:00Z'),
        id,
        isActive: true,
        kind,
        label: kind,
        lastUsedAt: null,
        meta: {},
    });
    return trpcDoubleReact({
        procedures: {
            accounting: {
                credentials: {
                    list: {
                        query: loaded([
                            credential('books', 'eboekhouden'),
                            credential('wise', 'wise'),
                        ]),
                    },
                },
                ledgers: { list: { query: loaded([]) } },
                mutations: { latestDate: { query: loaded(null) } },
                runs: {
                    list: { query: loaded({ items: [], totalCount: 0 }) },
                    unread: { query: loaded([]) },
                },
                transactions: {
                    list: {
                        query: (input: unknown) => {
                            harness.transactionInputs.push(input);
                            return loaded([])();
                        },
                    },
                },
            },
            queryClient: () => ({}),
        },
    });
});

describe('accounting default dates at 00:30 on New Year in Amsterdam', () => {
    let container: HTMLDivElement;
    let reported: unknown[];
    let root: null | Root = null;

    function hydrateInAmsterdam(view: () => ReactElement) {
        vi.stubEnv('TZ', 'UTC');
        container.innerHTML = renderToString(view());
        harness.transactionInputs.length = 0;
        vi.stubEnv('TZ', 'Europe/Amsterdam');
        act(() => {
            root = hydrateRoot(container, view(), {
                onRecoverableError: (error) => {
                    reported.push(error);
                },
            });
        });
    }

    beforeEach(() => {
        reported = [];
        vi.stubGlobal('IS_REACT_ACT_ENVIRONMENT', true);
        vi.useFakeTimers({ now: HALF_PAST_MIDNIGHT, toFake: ['Date'] });
        vi.spyOn(console, 'error').mockImplementation((...details) => {
            reported.push(details);
        });
        container = document.createElement('div');
        document.body.append(container);
    });

    afterEach(() => {
        act(() => root?.unmount());
        root = null;
        document.body.replaceChildren();
        vi.restoreAllMocks();
        vi.useRealTimers();
        vi.unstubAllEnvs();
        vi.unstubAllGlobals();
    });

    it('starts a run in the year of the visitor', () => {
        hydrateInAmsterdam(() => <AccountingDashboard />);
        expect(reported).toEqual([]);
        expect(
            container.querySelector<HTMLInputElement>(
                ':scope [data-slot="iso-date-input"]',
            )?.value,
        ).toBe('1 Jan 2027');
    });

    it('lists transactions up to the day of the visitor', () => {
        hydrateInAmsterdam(() => <TransactionsBrowser />);
        expect(reported).toEqual([]);
        expect(harness.transactionInputs.at(-1)).toMatchObject({
            from: '2026-10-03',
            to: '2027-01-01',
        });
        expect(container.textContent).toContain('1 Jan 2027');
    });
});

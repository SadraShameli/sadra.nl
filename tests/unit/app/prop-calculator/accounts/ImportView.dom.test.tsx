import { act } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { ImportView } from '~/app/[locale]/(dashboard)/profile/prop-calculator/accounts/import/ImportView';

import { clickColumnHeader, columnTexts } from '../tableSorting';

interface FakeQuery {
    data: unknown;
    error: Error | null;
    isError: boolean;
    isPending: boolean;
}

const harness = vi.hoisted(() => {
    const queries = new Map<string, FakeQuery>();
    const pending: FakeQuery = {
        data: undefined,
        error: null,
        isError: false,
        isPending: true,
    };
    function node(path: readonly string[]): unknown {
        return new Proxy(
            {},
            {
                get(_target, key) {
                    if (typeof key !== 'string') return;
                    const name = path.join('.');
                    if (key === 'query') {
                        return () => queries.get(name) ?? pending;
                    }
                    if (key === 'mutation') {
                        return () => ({
                            error: null,
                            isPending: false,
                            mutate: vi.fn(),
                            reset: vi.fn(),
                        });
                    }
                    return key === 'invalidate'
                        ? () => Promise.resolve()
                        : node([...path, key]);
                },
            },
        );
    }
    return {
        api: {
            propAccounts: node(['propAccounts']),
            queryClient: () => ({ propAccounts: node(['utils']) }),
        },
        queries,
    };
});

vi.mock('sonner', () => ({ toast: { error: vi.fn(), success: vi.fn() } }));

vi.mock('~/trpc/react', async () => {
    const { trpcDoubleReact } = await import('../../../../stubs/trpcDouble');
    return trpcDoubleReact({
        procedures: harness.api,
    });
});

const UNAUTHORIZED = 'UNAUTHORIZED';

function answer(data: unknown): FakeQuery {
    return { data, error: null, isError: false, isPending: false };
}

function failed(data: unknown): FakeQuery {
    return {
        data,
        error: new Error(UNAUTHORIZED),
        isError: true,
        isPending: false,
    };
}

describe('ImportView error notices', () => {
    let container: HTMLDivElement;
    let root: Root;

    function render() {
        act(() => {
            root.render(<ImportView />);
        });
    }

    function alertDescription(): null | string | undefined {
        return container.querySelector(
            ':scope [role="alert"] [data-slot="alert-description"]',
        )?.textContent;
    }

    function openSnapshotsTab() {
        const tab = [
            ...container.querySelectorAll<HTMLElement>('[role="tab"]'),
        ].find((candidate) => candidate.textContent === 'Snapshots');
        if (tab === undefined) throw new Error('no Snapshots tab');
        act(() => {
            tab.dispatchEvent(
                new MouseEvent('mousedown', { bubbles: true, button: 0 }),
            );
        });
    }

    beforeEach(() => {
        vi.stubGlobal('IS_REACT_ACT_ENVIRONMENT', true);
        harness.queries.clear();
        harness.queries.set('propAccounts.externalFirm.list', answer([]));
        harness.queries.set('propAccounts.snapshot.latestForAll', answer([]));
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

    it('ends the accounts failure with a full stop before saying the import is paused', () => {
        harness.queries.set('propAccounts.account.list', failed(undefined));
        render();
        expect(
            container.querySelector('[role="alert"]')?.textContent,
        ).toContain('The accounts could not be loaded');
        expect(alertDescription()).toBe(
            'UNAUTHORIZED. Import needs them to check labels, so it is paused.',
        );
    });

    it('ends the accounts refresh failure with a full stop before saying which list labels are checked against', () => {
        harness.queries.set('propAccounts.account.list', failed([]));
        render();
        const status = [...container.querySelectorAll('[role="status"]')].find(
            (candidate) =>
                candidate.textContent.includes(
                    'The account list could not be refreshed',
                ),
        );
        expect(status?.textContent).toContain(
            'UNAUTHORIZED. Labels are checked against the list loaded earlier',
        );
    });

    it('ends the firm list failure with a full stop before saying the account import is paused', () => {
        harness.queries.set('propAccounts.account.list', answer([]));
        harness.queries.set(
            'propAccounts.externalFirm.list',
            failed(undefined),
        );
        render();
        expect(
            container.querySelector('[role="alert"]')?.textContent,
        ).toContain('Your firms could not be loaded');
        expect(alertDescription()).toBe(
            'UNAUTHORIZED. Account import needs them to check firm names, so it is paused.',
        );
    });

    it('sorts the plan reference by account size as a number', () => {
        harness.queries.set('propAccounts.account.list', answer([]));
        render();
        const trigger = [...container.querySelectorAll('button')].find(
            (candidate) => candidate.textContent.trim() === 'Plan serials',
        );
        if (trigger === undefined) throw new Error('no plan reference button');
        act(() => {
            trigger.click();
        });
        const dialog = document.querySelector('[role="dialog"]');
        if (dialog === null) throw new Error('no plan reference dialog');
        clickColumnHeader(dialog, 'accountSize');
        const smallest = columnTexts(dialog, 'accountSize').map(Number);
        expect(smallest).toEqual(smallest.toSorted((a, b) => a - b));
        clickColumnHeader(dialog, 'accountSize');
        const largest = columnTexts(dialog, 'accountSize').map(Number);
        expect(largest).toEqual(largest.toSorted((a, b) => b - a));
        expect(largest[0]).toBeGreaterThan(smallest[0] ?? Infinity);
    });

    it('says the loaded firms and snapshots may be out of date when their refresh failed', () => {
        harness.queries.set('propAccounts.account.list', answer([]));
        harness.queries.set('propAccounts.externalFirm.list', failed([]));
        harness.queries.set('propAccounts.snapshot.latestForAll', failed([]));
        render();
        expect(container.textContent).toContain(
            'The firm list could not be refreshed',
        );
        openSnapshotsTab();
        expect(container.textContent).toContain(
            'The stored snapshots could not be refreshed',
        );
    });

    it('ends the stored snapshots failure with a full stop before saying the snapshot import is paused', () => {
        harness.queries.set('propAccounts.account.list', answer([]));
        harness.queries.set(
            'propAccounts.snapshot.latestForAll',
            failed(undefined),
        );
        render();
        openSnapshotsTab();
        expect(
            container.querySelector('[role="alert"]')?.textContent,
        ).toContain('The stored snapshots could not be loaded');
        expect(alertDescription()).toBe(
            'UNAUTHORIZED. Snapshot import needs them to avoid saving a second snapshot for the same account and date, so it is paused.',
        );
    });
});

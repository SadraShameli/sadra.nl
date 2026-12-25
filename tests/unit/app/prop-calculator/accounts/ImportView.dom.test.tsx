import { act } from 'react';
import { createRoot, hydrateRoot, type Root } from 'react-dom/client';
import { renderToString } from 'react-dom/server';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import {
    EXAMPLE_ACCOUNT_CSV,
    EXAMPLE_SNAPSHOT_CSV,
} from '~/app/[locale]/(dashboard)/profile/prop-calculator/accounts/import/exampleCsv';
import { ImportKind } from '~/app/[locale]/(dashboard)/profile/prop-calculator/accounts/import/importKind';
import { ImportView } from '~/app/[locale]/(dashboard)/profile/prop-calculator/accounts/import/ImportView';
import { RoundStatus } from '~/lib/prop-accounts';
import {
    csvIssues,
    previewAccountCsv,
    REQUIRED_SNAPSHOT_CSV_COLUMNS,
} from '~/lib/prop-accounts/csv';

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

function pageButton(name: string): HTMLButtonElement {
    const found = [...document.querySelectorAll('button')].find(
        (candidate) =>
            (candidate.getAttribute('aria-label') ??
                candidate.textContent.trim()) === name,
    );
    if (found === undefined) throw new Error(`no ${name} button`);
    return found;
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
        ].find((candidate) => candidate.textContent === 'Balances');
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
        harness.queries.set('propAccounts.round.list', answer([]));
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
            'UNAUTHORIZED. You can import once your accounts are loaded.',
        );
    });

    it('ends the accounts refresh failure with a full stop before saying which list labels are checked against', () => {
        harness.queries.set('propAccounts.account.list', failed([]));
        render();
        const status = [...container.querySelectorAll('[role="status"]')].find(
            (candidate) =>
                candidate.textContent.includes(
                    'Your accounts could not be refreshed',
                ),
        );
        expect(status?.textContent).toContain(
            'UNAUTHORIZED. The names are checked against an earlier list.',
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
            'UNAUTHORIZED. You can import once your firms are loaded.',
        );
    });

    function pasteCsv(text: string) {
        const area = container.querySelector('textarea');
        if (area === null) throw new Error('no text field');
        act(() => {
            Reflect.set(HTMLTextAreaElement.prototype, 'value', text, area);
            area.dispatchEvent(new Event('input', { bubbles: true }));
        });
    }

    it('copies the code of a plan', () => {
        const writeText = vi.fn(() => Promise.resolve());
        vi.stubGlobal('navigator', { clipboard: { writeText } });
        harness.queries.set('propAccounts.account.list', answer([]));
        render();
        act(() => {
            pageButton('Plan codes').click();
        });
        const copy = document.querySelector<HTMLButtonElement>(
            '[role="dialog"] [aria-label^="Copy "]',
        );
        if (copy === null) throw new Error('no copy button');
        const code = copy.getAttribute('aria-label')?.slice('Copy '.length);
        act(() => {
            copy.click();
        });
        expect(writeText).toHaveBeenCalledWith(code);
    });

    it('shows the needed columns on the page and the others on request', () => {
        harness.queries.set('propAccounts.account.list', answer([]));
        render();
        expect(container.textContent).toContain('purchasedOn');
        expect(container.textContent).not.toContain('retainedCushion');
        act(() => {
            pageButton('Show 17 optional columns').click();
        });
        expect(container.textContent).toContain('retainedCushion');
    });

    it('offers example files that can be imported as they are', () => {
        expect(csvIssues(previewAccountCsv(EXAMPLE_ACCOUNT_CSV, []))).toEqual(
            [],
        );
        expect(EXAMPLE_ACCOUNT_CSV).toMatch(/^[\n -~]+$/u);
        const [header = ''] = EXAMPLE_SNAPSHOT_CSV.split('\n', 1);
        expect(header.split(',')).toEqual([...REQUIRED_SNAPSHOT_CSV_COLUMNS]);
    });

    it('puts what is wrong right behind the line number and names no file for pasted text', () => {
        harness.queries.set('propAccounts.account.list', answer([]));
        render();
        pasteCsv(EXAMPLE_ACCOUNT_CSV.replace('2026-12-24', 'yesterday'));
        const table = container.querySelector('table');
        expect(
            [...(table?.querySelectorAll(':scope thead th') ?? [])].map(
                (cell) => cell.textContent,
            ),
        ).toEqual(['Line', 'Check', 'Name', 'Firm', 'Plan', 'Stage']);
        expect(table?.textContent).toContain(
            'Line 2Bought on: Enter a date like',
        );
        expect(container.textContent).toContain(
            '1 line read; 1 line needs your attention.',
        );
        expect(container.textContent).not.toContain('Choose another file');
    });

    it('reads text that was pasted before the page was ready', () => {
        harness.queries.set('propAccounts.account.list', answer([]));
        const page = document.createElement('div');
        document.body.append(page);
        page.innerHTML = renderToString(<ImportView />);
        const area = page.querySelector('textarea');
        if (area === null) throw new Error('no text field');
        area.value = EXAMPLE_ACCOUNT_CSV;
        const pageRoot: { current: null | Root } = { current: null };
        act(() => {
            pageRoot.current = hydrateRoot(page, <ImportView />);
        });
        expect(page.querySelector('table')?.textContent).toContain(
            'Line 2Ready',
        );
        act(() => {
            pageRoot.current?.unmount();
        });
    });

    it('keeps early text when the field is replaced while the page starts', async () => {
        harness.queries.set('propAccounts.account.list', answer([]));
        container.innerHTML = `<textarea data-early-text="${ImportKind.Accounts}"></textarea>`;
        const area = container.querySelector('textarea');
        if (area === null) throw new Error('no text field');
        area.value = EXAMPLE_ACCOUNT_CSV;
        vi.resetModules();
        const { takeEarlyText } =
            await import('~/app/[locale]/(dashboard)/profile/prop-calculator/accounts/import/earlyText');
        container.replaceChildren();
        expect(takeEarlyText(ImportKind.Accounts)).toBe(EXAMPLE_ACCOUNT_CSV);
        expect(takeEarlyText(ImportKind.Accounts)).toBe('');
    });

    it('shows the stage and the plan as the site writes them', () => {
        harness.queries.set('propAccounts.account.list', answer([]));
        render();
        pasteCsv(EXAMPLE_ACCOUNT_CSV);
        const table = container.querySelector('table');
        expect(table?.textContent).toContain('Eval');
        expect(table?.textContent).not.toContain('eval');
    });

    it('finds an open round by its name and not a closed one', () => {
        harness.queries.set('propAccounts.account.list', answer([]));
        harness.queries.set(
            'propAccounts.round.list',
            answer([
                { id: 'round-1', label: 'Spring', status: RoundStatus.Closed },
            ]),
        );
        render();
        const [header = '', line = ''] = EXAMPLE_ACCOUNT_CSV.split('\n', 2);
        pasteCsv(`${header},round\n${line},Spring`);
        expect(container.textContent).toContain(
            'Round: You have no open round called “Spring”.',
        );
    });

    it('names the columns that can be used when a header is unknown', () => {
        harness.queries.set('propAccounts.account.list', answer([]));
        render();
        openSnapshotsTab();
        pasteCsv('account,date,balance\nA,2026-12-24,1');
        expect(container.textContent).toContain(
            'These columns are not known: date. You can use: account, asOf, balance',
        );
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
            'The saved balances could not be refreshed',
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
        ).toContain('Your balances could not be loaded');
        expect(alertDescription()).toBe(
            'UNAUTHORIZED. You can import once your balances are loaded.',
        );
    });
});

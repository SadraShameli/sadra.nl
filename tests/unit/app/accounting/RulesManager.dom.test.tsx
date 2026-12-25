import { act } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { RulesManager } from '~/app/[locale]/(dashboard)/profile/accounting/_components/RulesManager';

import {
    cancelDialog,
    dialogButton,
    dialogControl,
    dialogTitled,
    submitDialog,
    typeInto,
} from '../../components/formDialog';
import {
    chooseRowAction,
    clickRowAction,
    confirmRowAction,
    openRowActions,
} from '../../components/rowActionsMenu';

const backend = vi.hoisted(() => {
    const ledger = { id: '4000', label: '4000 Office' };
    const rule = (id: string, match: string, sortOrder: number) => ({
        currency: null,
        dateFrom: null,
        dateTo: null,
        direction: 'OUT',
        display: `${match} counterpart`,
        id,
        ledger,
        match,
        matchType: 'contains',
        maxAmount: null,
        minAmount: null,
        patternProblem: null as null | string,
        sortOrder,
        taxCode: 'BI_EU_INK',
    });
    return {
        bankAccounts: [{ currency: 'EUR', id: 'bank-eur', ledger }],
        deleteBankAccount: vi.fn(),
        deleteRule: vi.fn(),
        isBacktestFetching: false,
        reorderRules: vi.fn(),
        rule,
        rules: [rule('rule-a', 'amazon', 0), rule('rule-b', 'bol', 1)],
        source: undefined as
            | undefined
            | { id: string; isActive: boolean; kind: string; label: string },
        taxCodes: [{ code: 'BI_EU_INK', label: 'EU purchase' }] as
            undefined | { code: string; label: string }[],
        updateRule: vi.fn(),
    };
});

vi.mock('~/trpc/react', async () => {
    const { trpcDoubleReact } = await import('../../../stubs/trpcDouble');
    const invalidate = { invalidate: vi.fn() };

    return trpcDoubleReact({
        procedures: {
            accounting: {
                bankAccounts: {
                    delete: mutationHook(backend.deleteBankAccount),
                    list: {
                        query: () => ({
                            data: backend.bankAccounts,
                            isPending: false,
                        }),
                    },
                    upsert: mutationHook(vi.fn()),
                },
                ledgers: { list: { query: () => ({ data: [] }) } },
                rules: {
                    backtest: {
                        query: () => ({
                            data: undefined,
                            isFetching: backend.isBacktestFetching,
                        }),
                    },
                    create: mutationHook(vi.fn()),
                    delete: mutationHook(backend.deleteRule),
                    list: {
                        query: () => ({
                            data: backend.rules,
                            isPending: false,
                        }),
                    },
                    reorder: mutationHook(backend.reorderRules),
                    update: mutationHook(backend.updateRule),
                },
                taxCodes: {
                    list: {
                        query: () => ({
                            data: backend.taxCodes,
                            isPending: backend.taxCodes === undefined,
                        }),
                    },
                },
            },
            queryClient: () => ({
                accounting: {
                    bankAccounts: { list: invalidate },
                    rules: { list: invalidate },
                },
            }),
        },
    });
});

vi.mock(
    '~/app/[locale]/(dashboard)/profile/accounting/_components/useActiveCredentials',
    () => ({
        useActiveCredentials: () => ({
            accounting: {
                id: 'books',
                isActive: true,
                kind: 'eboekhouden',
                label: 'Books',
            },
            isLoading: false,
            source: backend.source,
            sources: [],
        }),
    }),
);

function mutationHook(mutate: (input: unknown) => void) {
    return {
        mutation: () => ({
            isPending: false,
            mutate,
            variables: undefined,
        }),
    };
}

describe('the rules manager rows', () => {
    let container: HTMLDivElement;
    let root: Root;

    beforeEach(() => {
        vi.stubGlobal('IS_REACT_ACT_ENVIRONMENT', true);
        container = document.createElement('div');
        document.body.append(container);
        root = createRoot(container);
        act(() => {
            root.render(<RulesManager />);
        });
    });

    afterEach(() => {
        act(() => {
            root.unmount();
        });
        document.body.replaceChildren();
        backend.isBacktestFetching = false;
        for (const rule of backend.rules) {
            rule.matchType = 'contains';
            rule.patternProblem = null;
        }
        backend.source = undefined;
        vi.clearAllMocks();
        vi.unstubAllGlobals();
    });

    it('titles each rule card with its match', () => {
        const titles = [
            ...container.querySelectorAll(':scope tbody th[scope="row"]'),
        ].map((cell) => cell.textContent);
        expect(titles).toEqual(['EUR', 'amazon', 'bol']);
    });

    it('warns at the match field while an unsafe expression is typed, and cannot save it', async () => {
        const [rule] = backend.rules;
        if (rule === undefined) throw new Error('no rule');
        rule.matchType = 'regex';
        act(() => {
            root.render(<RulesManager key="regex" />);
        });
        chooseRowAction('amazon', 'Edit');
        const dialog = dialogTitled('Edit rule');
        const match = dialog.querySelector<HTMLInputElement>(
            ':scope input[placeholder="e.g. amazon"]',
        );
        if (match === null) throw new Error('no match field');
        typeInto(match, '(a+)+');
        expect(dialog.textContent).toContain(
            'This pattern can stall an import',
        );
        expect(match.getAttribute('aria-invalid')).toBe('true');
        await submitDialog(
            'Save',
            () => new Promise((resolve) => setTimeout(resolve, 0)),
        );
        expect(backend.updateRule).not.toHaveBeenCalled();
        typeInto(match, '[ab]+');
        await vi.waitFor(async () => {
            await act(() => Promise.resolve());
            expect(dialog.textContent).not.toContain(
                'This pattern can stall an import',
            );
        });
    });

    it('labels its fields like every other dialog, with a ledger field as wide as the rest', () => {
        chooseRowAction('amazon', 'Edit');
        const labels = [...dialogTitled('Edit rule').querySelectorAll('label')];
        expect(labels.length).toBeGreaterThan(5);
        for (const label of labels) {
            expect(label.className).not.toContain('uppercase');
            expect(dialogControl(label.textContent)).toBeDefined();
        }
        const widths = ['Ledger', 'VAT code'].map((label) =>
            dialogControl(label).classList.contains('w-full'),
        );
        expect(widths).toEqual([true, true]);
    });

    describe('a rule whose stored pattern is refused', () => {
        const REASON = 'The pattern can take too long to check.';

        beforeEach(() => {
            const [refused] = backend.rules;
            if (refused === undefined) throw new Error('no rule');
            refused.patternProblem = REASON;
            act(() => {
                root.render(<RulesManager key="refused" />);
            });
        });

        it('is marked with the reason in the list, and only that rule', () => {
            const cells = [
                ...container.querySelectorAll(':scope tbody th[scope="row"]'),
            ].map((cell) => cell.textContent);
            expect(cells).toEqual(['EUR', 'amazonNeeds a fix', 'bol']);
            expect(
                container.querySelector('[data-slot="row-note"]')?.textContent,
            ).toBe(REASON);
        });

        it('shows the reason under the match field until the pattern is changed', () => {
            chooseRowAction('amazon', 'Edit');
            const dialog = dialogTitled('Edit rule');
            const match = dialog.querySelector<HTMLInputElement>(
                ':scope input[placeholder="e.g. amazon"]',
            );
            if (match === null) throw new Error('no match field');
            expect(dialog.textContent).toContain(REASON);
            expect(match.getAttribute('aria-invalid')).toBe('true');
            typeInto(match, 'amazon eu');
            expect(dialog.textContent).not.toContain(REASON);
            expect(match.getAttribute('aria-invalid')).toBe('false');
        });
    });

    it('shows the place of each rule and saves a new order from its window', () => {
        const places = [...container.querySelectorAll(':scope table')]
            .at(-1)
            ?.querySelectorAll(':scope tbody tr > td:first-child');
        expect([...(places ?? [])].map((cell) => cell.textContent)).toEqual([
            '1',
            '2',
        ]);
        const open = [...container.querySelectorAll('button')].find((button) =>
            button.textContent.includes('Change order'),
        );
        act(() => open?.click());
        const window = dialogTitled('Change order');
        expect(window.textContent).toContain(
            'The first rule that matches wins.',
        );
        expect(
            [...window.querySelectorAll('li')].map((row) => row.textContent),
        ).toEqual(['1amazonamazon counterpart', '2bolbol counterpart']);
        expect(dialogButton('Save').disabled).toBe(true);
    });

    it('points out every missing field of a new rule and sends nothing', async () => {
        const open = [...container.querySelectorAll('button')].find((button) =>
            button.textContent.includes('Add rule'),
        );
        act(() => open?.click());
        const window = dialogTitled('Add rule');
        await submitDialog(
            'Add rule',
            () => new Promise((resolve) => setTimeout(resolve, 0)),
        );
        expect(
            [...window.querySelectorAll('[role="alert"]')].map(
                ({ textContent }) => textContent,
            ),
        ).toEqual([
            'Fill in this field.',
            'Enter a name.',
            'Choose a ledger.',
            'Choose a VAT code.',
        ]);
    });

    function rulesTable(): Element {
        const found = [
            ...container.querySelectorAll('[data-slot="data-table"]'),
        ].at(-1);
        if (found === undefined) throw new Error('no rules table');
        return found;
    }

    function search(text: string): void {
        const field = rulesTable().querySelector<HTMLInputElement>(
            ':scope input[type="search"]',
        );
        if (field === null) throw new Error('no search field');
        typeInto(field, text);
    }

    function matches(): string[] {
        return [
            ...rulesTable().querySelectorAll(':scope tbody th[scope="row"]'),
        ].map((cell) => cell.textContent);
    }

    function sortByVat(): void {
        const header = [
            ...rulesTable().querySelectorAll<HTMLButtonElement>(
                ':scope thead button',
            ),
        ].find((button) => button.textContent.includes('VAT'));
        act(() => {
            header?.click();
        });
    }

    describe('when the VAT codes arrive after the rules', () => {
        const [firstRules, firstCodes] = [backend.rules, backend.taxCodes];
        const VAT = ['4100', '4200'] as const;

        beforeEach(() => {
            backend.rules = Array.from({ length: 12 }, (_, index) => ({
                ...backend.rule(`late-${index}`, `shop ${index}`, index),
                taxCode: index < 6 ? VAT[1] : VAT[0],
            }));
            backend.taxCodes = undefined;
            act(() => {
                root.render(<RulesManager key="late" />);
            });
        });

        afterEach(() => {
            backend.rules = firstRules;
            backend.taxCodes = firstCodes;
        });

        function receiveCodes(): void {
            backend.taxCodes = [
                { code: VAT[0], label: 'Zero rate' },
                { code: VAT[1], label: 'High rate' },
            ];
            act(() => {
                root.render(<RulesManager key="late" />);
            });
        }

        it('finds and sorts the rules by the VAT label', () => {
            receiveCodes();
            search('high rate');
            expect(matches()).toHaveLength(6);
            search('');
            sortByVat();
            expect(matches()[0]).toBe('shop 0');
        });

        it('applies a search and an order that were already on', () => {
            sortByVat();
            expect(matches()[0]).toBe('shop 6');
            search('high rate');
            expect(matches()).toEqual([]);
            receiveCodes();
            expect(matches()).toHaveLength(6);
            search('');
            expect(matches()[0]).toBe('shop 0');
        });
    });

    it('asks before deleting a rule', () => {
        chooseRowAction('amazon', 'Delete');
        expect(backend.deleteRule).not.toHaveBeenCalled();
        expect(document.body.textContent).toContain(
            'Delete the rule for “amazon”?',
        );
        confirmRowAction('Delete');
        expect(backend.deleteRule).toHaveBeenCalledWith({ id: 'rule-a' });
    });

    it('edits a rule in its dialog and saves it unchanged', async () => {
        chooseRowAction('amazon', 'Edit');
        dialogTitled('Edit rule');
        await submitDialog(
            'Save',
            () => new Promise((resolve) => setTimeout(resolve, 0)),
        );
        expect(backend.updateRule).toHaveBeenCalledWith({
            currency: null,
            dateFrom: null,
            dateTo: null,
            direction: 'OUT',
            display: 'amazon counterpart',
            id: 'rule-a',
            ledger: { id: '4000', label: '4000 Office' },
            match: 'amazon',
            matchType: 'contains',
            maxAmount: null,
            minAmount: null,
            taxCode: 'BI_EU_INK',
        });
    });

    it('hands focus back to the rule row menu when its edit dialog closes', async () => {
        const trigger = openRowActions('amazon');
        clickRowAction('Edit');
        dialogTitled('Edit rule');
        cancelDialog();
        await act(async () => {
            await new Promise((resolve) => setTimeout(resolve, 10));
        });
        expect(document.activeElement).toBe(trigger);
    });

    it('announces the running backtest to assistive technology', () => {
        backend.source = {
            id: 'wise',
            isActive: true,
            kind: 'wise',
            label: 'Wise',
        };
        backend.isBacktestFetching = true;
        act(() => {
            root.render(<RulesManager />);
        });
        chooseRowAction('amazon', 'Edit');
        const status = dialogTitled('Edit rule').querySelector(
            ':scope [role="status"][aria-busy="true"]',
        );
        expect(status?.getAttribute('aria-label')).toBe(
            'Checking the last 90 days',
        );
    });

    it('asks before deleting a bank account', () => {
        chooseRowAction('EUR bank account', 'Delete');
        expect(backend.deleteBankAccount).not.toHaveBeenCalled();
        expect(document.body.textContent).toContain(
            'Delete the EUR bank account?',
        );
        confirmRowAction('Delete');
        expect(backend.deleteBankAccount).toHaveBeenCalledWith({
            id: 'bank-eur',
        });
    });
});

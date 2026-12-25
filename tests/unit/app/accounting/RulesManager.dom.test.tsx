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
    isRowActionDisabled,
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
        rules: [rule('rule-a', 'amazon', 0), rule('rule-b', 'bol', 1)],
        source: undefined as
            | undefined
            | { id: string; isActive: boolean; kind: string; label: string },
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
                            data: [
                                {
                                    code: 'BI_EU_INK',
                                    label: 'EU purchase',
                                },
                            ],
                            isPending: false,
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

    it('warns at the match field while an unsafe expression is typed, and cannot save it', () => {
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
        expect(dialogButton('Save changes').disabled).toBe(false);
        typeInto(match, '(a+)+');
        expect(dialog.textContent).toContain('Match repeats a group');
        expect(match.getAttribute('aria-invalid')).toBe('true');
        expect(dialogButton('Save changes').disabled).toBe(true);
        typeInto(match, '[ab]+');
        expect(dialog.textContent).not.toContain('Match repeats a group');
        expect(dialogButton('Save changes').disabled).toBe(false);
    });

    it('labels its fields like every other dialog, with a ledger field as wide as the rest', () => {
        chooseRowAction('amazon', 'Edit');
        const labels = [...dialogTitled('Edit rule').querySelectorAll('label')];
        expect(labels.length).toBeGreaterThan(8);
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
            expect(cells).toEqual(['EUR', `amazonNeeds a fix${REASON}`, 'bol']);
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

    it('moves a rule down in priority from its row menu', () => {
        openRowActions('amazon');
        expect(isRowActionDisabled('Move up')).toBe(true);
        clickRowAction('Move down');
        expect(backend.reorderRules).toHaveBeenCalledWith({
            credentialId: 'books',
            orderedIds: ['rule-b', 'rule-a'],
        });
    });

    it('keeps the last rule from moving further down', () => {
        openRowActions('bol');
        expect(isRowActionDisabled('Move down')).toBe(true);
        expect(isRowActionDisabled('Move up')).toBe(false);
    });

    it('locks reordering while the rules are filtered', () => {
        const [first] = backend.rules;
        if (first === undefined) throw new Error('no rule');
        for (let index = backend.rules.length; index < 10; index++) {
            backend.rules.push({
                ...first,
                id: `rule-${String(index)}`,
                match: `other ${String(index)}`,
                sortOrder: index,
            });
        }
        act(() => {
            root.render(<RulesManager key="ten" />);
        });
        backend.rules.splice(2);
        const search = container.querySelector<HTMLInputElement>(
            ':scope input[aria-label="Search rules"]',
        );
        if (search === null) throw new TypeError('no rules search');
        typeInto(search, 'amazon');
        openRowActions('amazon');
        expect(isRowActionDisabled('Move down')).toBe(true);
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
            'Save changes',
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

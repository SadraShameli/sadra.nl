import { act } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import {
    afterEach,
    beforeEach,
    describe,
    expect,
    it,
    type Mock,
    vi,
} from 'vitest';

import { defaultCalculatorState } from '~/app/[locale]/(dashboard)/profile/prop-calculator/_components/calculatorReducer';
import { buildSimInputs } from '~/app/[locale]/(dashboard)/profile/prop-calculator/_components/calculatorSimInputs';
import PortfolioPanel from '~/app/[locale]/(dashboard)/profile/prop-calculator/_components/PortfolioPanel';
import { type PortfolioEntry } from '~/app/[locale]/(dashboard)/profile/prop-calculator/_components/types';
import {
    ALL_FIRMS,
    InstrumentSymbol,
    type PlanOptIns,
} from '~/lib/prop-calculator';
import { CALCULATOR_SCALAR_BOUNDS } from '~/lib/schemas/url';

import { TOOLS_TEXT } from '../../../stubs/toolsText';
import {
    dialogControl,
    dialogField,
    isDialogOpen,
    submitDialog,
    typeInto,
} from '../../components/formDialog';
import {
    chooseRowAction,
    confirmRowAction,
    openRowActions,
    rowActionLabels,
} from '../../components/rowActionsMenu';
import { pickOption } from './accounts/pickOption';
import { expectDialogFieldGridsOneColumnBelowMd } from './dialogFieldGrids';
import { fieldValidation } from './labelledControl';
import {
    MISSING_REASON_IN_TABLE_SELECTOR,
    missingValueText,
} from './missingValue';
import { clickColumnHeader } from './tableSorting';

const NO_OPT_INS: PlanOptIns = {
    takesFundedReset: false,
    takesOneTimeEarlyWithdrawal: false,
};

const state = { ...defaultCalculatorState(), trials: 100 };
const { firm, plan } = state;
const ROW_LABEL = `${firm.displayName} ${plan.label}`;
const ACCOUNTS_LABEL = 'Accounts';
const STOP_LABEL = 'Stop (points)';
const STOP_POINTS_BOUNDS = CALCULATOR_SCALAR_BOUNDS.sp;

const entry: PortfolioEntry = {
    activationDiscountPercent: 0,
    count: 2,
    evalDiscountPercent: 0,
    firmId: firm.id,
    id: 'planner-row',
    instrument: null,
    linkActivationDiscount: false,
    monthlySubscriptionDiscountPercent: 0,
    planId: plan.id,
    resetDiscountPercent: 0,
    stopPoints: null,
};

function dialogText(): string {
    return document.querySelector('[role="dialog"]')?.textContent ?? '';
}

async function flush() {
    for (let round = 0; round < 4; round++) {
        await act(async () => {
            await vi.runOnlyPendingTimersAsync();
        });
    }
}

async function settle(): Promise<void> {
    await vi.advanceTimersByTimeAsync(0);
}

describe('the planner rows end in a row menu with an edit dialog', () => {
    let container: HTMLDivElement;
    let root: Root;
    let onPortfolioChange: Mock<(entries: PortfolioEntry[]) => void>;

    async function render(portfolio: PortfolioEntry[]) {
        act(() => {
            root.render(
                <PortfolioPanel
                    baseInputs={buildSimInputs(state)}
                    currentFirm={firm}
                    currentPlan={plan}
                    firms={ALL_FIRMS}
                    onPortfolioChange={onPortfolioChange}
                    planOptIns={NO_OPT_INS}
                    portfolio={portfolio}
                />,
            );
        });
        await flush();
    }

    beforeEach(() => {
        vi.useFakeTimers();
        vi.stubGlobal('IS_REACT_ACT_ENVIRONMENT', true);
        onPortfolioChange = vi.fn<(entries: PortfolioEntry[]) => void>();
        container = document.createElement('div');
        document.body.append(container);
        root = createRoot(container);
    });

    afterEach(() => {
        act(() => {
            root.unmount();
        });
        container.remove();
        document.body.replaceChildren();
        vi.clearAllTimers();
        vi.useRealTimers();
        vi.unstubAllGlobals();
    });

    it('keeps form controls out of the rows and names each row by its firm', async () => {
        await render([entry]);
        const body = container.querySelector('tbody');
        expect(
            body?.querySelectorAll('input, select, [role="combobox"]'),
        ).toHaveLength(0);
        expect(
            [...(body?.querySelectorAll('button') ?? [])].map((button) =>
                button.getAttribute('aria-label'),
            ),
        ).toEqual(['Show details', `Actions for ${ROW_LABEL}`]);
        expect(body?.querySelector('th[scope="row"]')?.textContent).toBe(
            `${firm.displayName}${plan.label}, no contract limit used`,
        );
        openRowActions(ROW_LABEL);
        expect(rowActionLabels()).toEqual(['Edit', 'Remove']);
    });

    it('keeps the field grids of its edit dialog one column below md', async () => {
        await render([entry]);
        chooseRowAction(ROW_LABEL, 'Edit');
        expectDialogFieldGridsOneColumnBelowMd();
    });

    it('empties the whole planner only after a question that names it', async () => {
        await render([entry]);
        const clear = container.querySelector<HTMLButtonElement>(
            'button[aria-label="Delete all"]',
        );
        act(() => {
            clear?.click();
        });
        expect(onPortfolioChange).not.toHaveBeenCalled();
        expect(
            document.querySelector('[role="alertdialog"]')?.textContent,
        ).toContain('Delete 1 firm?');
        confirmRowAction('Delete all');
        expect(onPortfolioChange).toHaveBeenCalledExactlyOnceWith([]);
    });

    it('shows only the discounts of fees that the plan has', async () => {
        await render([entry]);
        chooseRowAction(ROW_LABEL, 'Edit');
        const shown = dialogText();
        expect(shown.includes(TOOLS_TEXT.t('discount.eval'))).toBe(
            plan.fees.oneTimeEval > 0,
        );
        expect(shown.includes(TOOLS_TEXT.t('discount.activation'))).toBe(
            plan.fees.activation > 0,
        );
        expect(
            shown.includes(TOOLS_TEXT.t('discount.monthlySubscription')),
        ).toBe(plan.fees.monthlySubscription > 0);
        expect(shown).not.toContain('No monthly fee');
    });

    it('removes a row only after the remove is confirmed', async () => {
        await render([entry]);
        chooseRowAction(ROW_LABEL, 'Remove');
        expect(onPortfolioChange).not.toHaveBeenCalled();
        confirmRowAction('Remove');
        expect(onPortfolioChange).toHaveBeenCalledExactlyOnceWith([]);
    });

    it('saves a new account count from the edit dialog and refuses one above the firm cap', async () => {
        await render([entry]);
        chooseRowAction(ROW_LABEL, 'Edit');
        expect(dialogField(ACCOUNTS_LABEL).value).toBe(String(entry.count));
        typeInto(
            dialogField(ACCOUNTS_LABEL),
            String(firm.maxFundedAccounts(plan) + 1),
        );
        await submitDialog('Save', settle);
        expect(onPortfolioChange).not.toHaveBeenCalled();
        expect(isDialogOpen()).toBe(true);
        typeInto(dialogField(ACCOUNTS_LABEL), '3');
        await submitDialog('Save', settle);
        expect(onPortfolioChange).toHaveBeenCalledExactlyOnceWith([
            { ...entry, count: 3 },
        ]);
        expect(isDialogOpen()).toBe(false);
    });

    it.each(['150', '-10'])(
        'marks a discount of %s%% while typing and shows no price for it',
        async (typed) => {
            await render([entry]);
            chooseRowAction(ROW_LABEL, 'Edit');
            const field = dialogField(TOOLS_TEXT.t('discount.eval'));
            typeInto(field, '50');
            await act(settle);
            expect(dialogText()).toContain(' → ');
            typeInto(field, typed);
            await act(settle);
            expect(field.getAttribute('aria-invalid')).toBe('true');
            expect(dialogText()).not.toContain(' → ');
        },
    );

    it('needs a stop before an instrument overrides the global sizing', async () => {
        await render([entry]);
        chooseRowAction(ROW_LABEL, 'Edit');
        expect(dialogField(STOP_LABEL).disabled).toBe(true);
        await pickOption(dialogControl('Instrument'), InstrumentSymbol.MNQ);
        expect(dialogField(STOP_LABEL).disabled).toBe(false);
        await submitDialog('Save', settle);
        expect(onPortfolioChange).not.toHaveBeenCalled();
        typeInto(dialogField(STOP_LABEL), '8');
        await submitDialog('Save', settle);
        expect(onPortfolioChange).toHaveBeenCalledExactlyOnceWith([
            { ...entry, instrument: InstrumentSymbol.MNQ, stopPoints: 8 },
        ]);
    });

    it.each(['0', ''])(
        'reports an account count of "%s" on its own field and keeps the dialog open',
        async (text) => {
            await render([entry]);
            chooseRowAction(ROW_LABEL, 'Edit');
            typeInto(dialogField(ACCOUNTS_LABEL), text);
            await submitDialog('Save', settle);
            expect(isDialogOpen()).toBe(true);
            expect(fieldValidation(dialogField(ACCOUNTS_LABEL))).toEqual({
                hasError: true,
                isInvalid: true,
            });
            expect(onPortfolioChange).not.toHaveBeenCalled();
        },
    );

    it.each([
        String(STOP_POINTS_BOUNDS.min / 2),
        String(STOP_POINTS_BOUNDS.max * 2),
        '',
    ])(
        'reports a stop of "%s" on its own field and keeps the dialog open',
        async (text) => {
            await render([entry]);
            chooseRowAction(ROW_LABEL, 'Edit');
            await pickOption(dialogControl('Instrument'), InstrumentSymbol.MNQ);
            typeInto(dialogField(STOP_LABEL), text);
            await submitDialog('Save', settle);
            expect(isDialogOpen()).toBe(true);
            expect(fieldValidation(dialogField(STOP_LABEL))).toEqual({
                hasError: true,
                isInvalid: true,
            });
            expect(onPortfolioChange).not.toHaveBeenCalled();
        },
    );

    it('adds a firm through the same dialog, with nothing added until it is saved', async () => {
        await render([entry]);
        const add = [...container.querySelectorAll('button')].find(
            (button) => button.textContent === 'Add firm',
        );
        act(() => {
            add?.click();
        });
        expect(isDialogOpen()).toBe(true);
        expect(onPortfolioChange).not.toHaveBeenCalled();
        await submitDialog('Add firm', settle);
        expect(onPortfolioChange).toHaveBeenCalledExactlyOnceWith([
            entry,
            expect.objectContaining({
                count: 1,
                firmId: firm.id,
                planId: plan.id,
            }),
        ]);
    });
});

describe('a planner row waiting for its first run', () => {
    let container: HTMLDivElement;
    let root: Root;

    const added: PortfolioEntry = { ...entry, count: 1, id: 'added-row' };
    const refused: PortfolioEntry = {
        ...entry,
        count: 1,
        id: 'refused-row',
        instrument: InstrumentSymbol.NQ,
        stopPoints: 20,
    };

    function render(portfolio: PortfolioEntry[]) {
        act(() => {
            root.render(
                <PortfolioPanel
                    baseInputs={buildSimInputs(state)}
                    currentFirm={firm}
                    currentPlan={plan}
                    firms={ALL_FIRMS}
                    onPortfolioChange={vi.fn()}
                    planOptIns={NO_OPT_INS}
                    portfolio={portfolio}
                />,
            );
        });
    }

    function evalPassCells(): HTMLTableCellElement[] {
        const headers = [...container.querySelectorAll(':scope thead th')].map(
            (node) => node.textContent.trim(),
        );
        const column = headers.indexOf('Passed');
        return [
            ...container.querySelectorAll<HTMLTableRowElement>(
                ':scope tbody tr',
            ),
        ].flatMap((row) => {
            const cell = row.cells[column];
            return cell === undefined ? [] : [cell];
        });
    }

    beforeEach(() => {
        vi.useFakeTimers();
        vi.stubGlobal('IS_REACT_ACT_ENVIRONMENT', true);
        container = document.createElement('div');
        document.body.append(container);
        root = createRoot(container);
    });

    afterEach(() => {
        act(() => {
            root.unmount();
        });
        container.remove();
        document.body.replaceChildren();
        vi.clearAllTimers();
        vi.useRealTimers();
        vi.unstubAllGlobals();
    });

    it('shows a just-added row as loading, not as not simulated, before its debounced run starts', async () => {
        render([entry]);
        await flush();
        render([entry, added]);
        const addedCell = evalPassCells()[1];
        expect(
            addedCell?.querySelector('[data-slot="skeleton"]'),
        ).not.toBeNull();
        expect(
            addedCell?.querySelector(MISSING_REASON_IN_TABLE_SELECTOR),
        ).toBeNull();
        await flush();
        expect(evalPassCells()[1]?.textContent.trim()).toMatch(/^\d+%$/);
    });

    it('keeps a row without a result last in both sort directions', async () => {
        render([refused, entry]);
        await flush();
        for (let click = 0; click < 2; click++) {
            clickColumnHeader(container, 'Passed');
            expect(evalPassCells().at(-1)?.textContent).toContain(
                missingValueText(),
            );
        }
    });

    it('keeps a refused row not simulated, with its reason, before and after the run', async () => {
        render([entry]);
        await flush();
        render([entry, refused]);
        expect(
            evalPassCells()[1]?.querySelector(MISSING_REASON_IN_TABLE_SELECTOR),
        ).not.toBeNull();
        await flush();
        expect(evalPassCells()[1]?.textContent).toContain(missingValueText());
        expect(
            evalPassCells()[1]?.querySelector('[data-slot="skeleton"]'),
        ).toBeNull();
    });
});

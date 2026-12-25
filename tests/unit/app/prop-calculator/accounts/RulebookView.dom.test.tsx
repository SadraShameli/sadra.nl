import { act } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import {
    type TradingPlanSource,
    TradingPlanSourceKind,
} from '~/app/[locale]/(dashboard)/profile/prop-calculator/accounts/rulebook/rulebookFromTradingPlan';
import { RulebookView } from '~/app/[locale]/(dashboard)/profile/prop-calculator/accounts/rulebook/RulebookView';
import { NavigationBlockerProvider } from '~/components/NavigationBlocker';
import { Locale } from '~/lib/i18n/Locale';
import { LiveTransferRateUnavailable } from '~/lib/prop-accounts/firms';
import { DEFAULT_RULEBOOK } from '~/lib/prop-calculator/advisor';
import { fraction, TRADING_DAYS_PER_MONTH } from '~/lib/prop-calculator/core';
import {
    compoundedMultiple,
    kellyGrowthPerTrade,
} from '~/lib/prop-calculator/economics';
import {
    PropRecord,
    type PropRejection,
    PropStoredRecordRejection,
} from '~/lib/schemas/propAccountOutputs';
import { DEFAULT_PLAN } from '~/lib/trading/defaults';

import { withMessages } from '../../../../stubs/withMessages';
import { typeInto } from '../../../components/formDialog';
import { infoText } from '../infoPopover';
import { labelledSelect } from '../labelledControl';
import { pickOption } from './pickOption';

interface FakeRulebookQuery {
    data: unknown;
    error: Error | null;
    isError: boolean;
    isPending: boolean;
    isSuccess: boolean;
}

const harness = vi.hoisted(() => {
    const rulebookQuery: FakeRulebookQuery = {
        data: undefined,
        error: null,
        isError: false,
        isPending: true,
        isSuccess: false,
    };
    return {
        invalidate: vi.fn(() => Promise.resolve()),
        measured: {},
        measuredStatus: { failed: false, pending: false, refreshFailed: false },
        reset: vi.fn(() => Promise.resolve({ ok: true })),
        rulebookQuery,
        toastError: vi.fn(),
        toastSuccess: vi.fn(),
        unavailable: {},
        upsert: vi.fn((input: unknown) => Promise.resolve(input)),
    };
});

vi.mock('next/navigation', () => ({
    usePathname: () => '/profile/prop-calculator/accounts/rulebook',
    useRouter: () => ({ replace: vi.fn() }),
    useSearchParams: () => new URLSearchParams(),
}));

vi.mock('~/trpc/react', async () => {
    const { trpcDoubleReact } = await import('../../../../stubs/trpcDouble');
    return trpcDoubleReact({
        procedures: {
            propAccounts: {
                rulebook: {
                    get: { query: () => harness.rulebookQuery },
                    reset: {
                        mutation: () => ({
                            isPending: false,
                            mutateAsync: harness.reset,
                        }),
                    },
                    upsert: {
                        mutation: () => ({
                            isPending: false,
                            mutateAsync: harness.upsert,
                        }),
                    },
                },
            },
            queryClient: () => ({
                propAccounts: { invalidate: harness.invalidate },
            }),
        },
    });
});

vi.mock(
    '~/app/[locale]/(dashboard)/profile/prop-calculator/accounts/rulebook/useMeasuredHazards',
    () => ({
        useMeasuredHazards: () => ({
            ...harness.measuredStatus,
            measured: harness.measured,
            unavailable: harness.unavailable,
        }),
    }),
);

vi.mock('sonner', () => ({
    toast: { error: harness.toastError, success: harness.toastSuccess },
}));

const READY_PLAN: TradingPlanSource = {
    kind: TradingPlanSourceKind.Ready,
    name: 'My trading plan',
    risk: { ...DEFAULT_PLAN.risk, fundedDollars: 200, maxTradesPerWindow: 2 },
};

const INVALID_RULEBOOK_MESSAGE =
    'Your stored rulebook is not valid: x. Save a valid rulebook or reset it to the defaults';

function answered(data: unknown): FakeRulebookQuery {
    return {
        data,
        error: null,
        isError: false,
        isPending: false,
        isSuccess: true,
    };
}

function buttonIn(
    scope: ParentNode,
    name: string,
): HTMLButtonElement | undefined {
    return [...scope.querySelectorAll('button')].find(
        (button) => button.textContent.trim() === name,
    );
}

function click(button: HTMLButtonElement) {
    act(() => {
        button.focus();
        button.click();
    });
}

function confirmButton(): HTMLButtonElement {
    const question = document.querySelector('[role="alertdialog"]');
    if (question === null) throw new Error('no question');
    return requireButton(question, 'Back to standard');
}

function failed(error: Error): FakeRulebookQuery {
    return {
        data: undefined,
        error,
        isError: true,
        isPending: false,
        isSuccess: false,
    };
}

function invalidStoredRulebookError(): Error {
    const propRejection: PropRejection = {
        lifecycleRejection: null,
        limit: null,
        quota: null,
        reason: PropStoredRecordRejection.InvalidStoredRecord,
        record: PropRecord.Rulebook,
        recordId: null,
    };
    return Object.assign(new Error(INVALID_RULEBOOK_MESSAGE), {
        data: { propRejection },
    });
}

function isHeld(): boolean {
    const event = new Event('beforeunload', { cancelable: true });
    dispatchEvent(event);
    return event.defaultPrevented;
}

function isLiveTransferCardBusy(scope: HTMLElement): boolean {
    const heading = [...scope.querySelectorAll('h2')].find(
        (candidate) =>
            candidate.textContent === 'Chance to go live after a payout',
    );
    return (
        heading?.closest('[data-slot="card"]')?.getAttribute('aria-busy') ===
        'true'
    );
}

function openTab(scope: ParentNode, name: string): void {
    const tab = [...scope.querySelectorAll('[role="tab"]')].find(
        (candidate) => candidate.textContent === name,
    );
    if (tab === undefined) throw new Error(`no ${name} tab`);
    act(() => {
        tab.dispatchEvent(
            new MouseEvent('mousedown', { bubbles: true, button: 0 }),
        );
    });
}

function renderReadyPlan(root: Root): void {
    act(() => {
        root.render(
            <NavigationBlockerProvider>
                <RulebookView title="Rulebook" tradingPlan={READY_PLAN} />
            </NavigationBlockerProvider>,
        );
    });
}

function requireButton(scope: ParentNode, name: string): HTMLButtonElement {
    const button = buttonIn(scope, name);
    if (button === undefined) throw new Error(`no ${name} button`);
    return button;
}

describe('RulebookView import preview', () => {
    let container: HTMLDivElement;
    let root: Root;

    beforeEach(() => {
        vi.stubGlobal('IS_REACT_ACT_ENVIRONMENT', true);
        harness.rulebookQuery = answered(DEFAULT_RULEBOOK);
        harness.toastError.mockClear();
        harness.toastSuccess.mockClear();
        harness.upsert.mockClear();
        container = document.createElement('div');
        document.body.append(container);
        root = createRoot(container);
        act(() => {
            root.render(
                <NavigationBlockerProvider>
                    <RulebookView title="Rulebook" tradingPlan={READY_PLAN} />
                </NavigationBlockerProvider>,
            );
        });
    });

    afterEach(() => {
        act(() => {
            root.unmount();
        });
        container.remove();
        vi.unstubAllGlobals();
    });

    function buttonNamed(name: string): HTMLButtonElement | undefined {
        return [...container.querySelectorAll('button')].find(
            (button) => button.textContent.trim() === name,
        );
    }

    function openImport(): HTMLElement {
        const button = buttonNamed('From trading plan');
        if (button === undefined) throw new Error('no import button');
        click(button);
        const dialog = document.querySelector<HTMLElement>('[role="dialog"]');
        if (dialog === null) throw new Error('no import window');
        return dialog;
    }

    function inputLabelled(label: string): HTMLInputElement {
        const labelElement = [...container.querySelectorAll('label')].find(
            (candidate) => candidate.textContent.startsWith(label),
        );
        const input =
            labelElement === undefined
                ? null
                : container.querySelector(
                      `#${CSS.escape(labelElement.htmlFor)}`,
                  );
        if (!(input instanceof HTMLInputElement)) {
            throw new TypeError(`no input labelled ${label}`);
        }
        return input;
    }

    it('keeps the form but waits with saving while the rulebook could not be refreshed', () => {
        harness.rulebookQuery = {
            ...answered(DEFAULT_RULEBOOK),
            error: new Error('down'),
            isError: true,
        };
        renderReadyPlan(root);
        typeInto(inputLabelled('Risk per trade'), '300');
        expect(container.textContent).toContain(
            'The rulebook could not be refreshed',
        );
        expect(buttonIn(container, 'Save rulebook')?.disabled).toBe(true);
        harness.rulebookQuery = answered(DEFAULT_RULEBOOK);
        renderReadyPlan(root);
        expect(buttonIn(container, 'Save rulebook')?.disabled).toBe(false);
    });

    it('shows every setting with its value now and after the import', () => {
        const rows = [...openImport().querySelectorAll(':scope tbody tr')].map(
            (row) =>
                [...row.querySelectorAll('td')].map((cell) => cell.textContent),
        );
        expect(rows).toEqual([
            ['Risk per funded trade', '$250', '$200'],
            ['Take profit, fundedYou still win 2R per trade.', '$500', '$400'],
            ['Trades per window, at most', '1', '2'],
            [
                expect.stringContaining('Your plan says'),
                expect.any(String),
                expect.any(String),
            ],
        ]);
    });

    it('goes to the wrong field instead of opening the window while a field is wrong', async () => {
        openTab(container, 'Bankroll');
        typeInto(inputLabelled('Days between rounds'), 'abc');
        openTab(container, 'Basics');
        const button = buttonNamed('From trading plan');
        if (button === undefined) throw new Error('no import button');
        click(button);
        await act(async () => {
            await new Promise((resolve) => setTimeout(resolve, 20));
        });
        expect(document.querySelector('[role="dialog"]')).toBeNull();
        expect(document.activeElement).toBe(
            inputLabelled('Days between rounds'),
        );
    });

    it('fills the form from the trading plan without saving it', () => {
        click(requireButton(openImport(), 'Use these settings'));
        expect(inputLabelled('Risk per trade').value).toBe('200');
        expect(inputLabelled('Trades per window, at most').value).toBe('2');
        expect(harness.toastSuccess).toHaveBeenCalledWith(
            'Filled in. Save the rulebook to keep it.',
        );
        expect(requireButton(container, 'Save rulebook').disabled).toBe(false);
    });

    it('offers saving only once something changed', () => {
        expect(requireButton(container, 'Save rulebook').disabled).toBe(true);
        expect(buttonNamed('Discard')).toBeUndefined();
        typeInto(inputLabelled('Risk per trade'), '300');
        expect(requireButton(container, 'Save rulebook').disabled).toBe(false);
        expect(buttonNamed('Discard')).toBeDefined();
    });

    it('puts one setting back to its standard value', () => {
        typeInto(inputLabelled('Risk per trade'), '300');
        expect(container.textContent).toContain('Your own, standard: $250');
        const undo = container.querySelector<HTMLButtonElement>(
            '[aria-label="Put Risk per trade back to $250"]',
        );
        if (undo === null) throw new Error('no undo button');
        click(undo);
        expect(inputLabelled('Risk per trade').value).toBe('250');
        expect(container.textContent).not.toContain('Your own, standard');
    });

    it('counts the wrong fields of every tab and opens the first one after a failed save', async () => {
        openTab(container, 'Alerts');
        typeInto(inputLabelled('Few eval days left (days)'), 'x');
        openTab(container, 'Evals');
        typeInto(inputLabelled('Increase per step'), 'x');
        openTab(container, 'Basics');
        await act(async () => {
            requireButton(container, 'Save rulebook').click();
            await new Promise((resolve) => setTimeout(resolve, 0));
        });
        await act(async () => {
            await new Promise((resolve) => setTimeout(resolve, 20));
        });
        expect(harness.upsert).not.toHaveBeenCalled();
        expect(container.textContent).toContain('2 fields need your attention');
        expect(document.activeElement).toBe(inputLabelled('Increase per step'));
    });
});

describe('RulebookView in Dutch', () => {
    let container: HTMLDivElement;
    let root: Root;

    beforeEach(() => {
        vi.stubGlobal('IS_REACT_ACT_ENVIRONMENT', true);
        harness.rulebookQuery = answered(DEFAULT_RULEBOOK);
        harness.toastSuccess.mockClear();
        harness.upsert.mockClear();
        container = document.createElement('div');
        document.body.append(container);
        root = createRoot(container);
        act(() => {
            root.render(
                withMessages(
                    Locale.Dutch,
                    <NavigationBlockerProvider>
                        <RulebookView
                            title="Rulebook"
                            tradingPlan={READY_PLAN}
                        />
                    </NavigationBlockerProvider>,
                ),
            );
        });
    });

    afterEach(() => {
        act(() => {
            root.unmount();
        });
        container.remove();
        vi.unstubAllGlobals();
    });

    it('labels the fields in Dutch and shows every value in the notation the form reads', async () => {
        const values = [...container.querySelectorAll('input')].map(
            (input) => input.value,
        );
        expect(container.textContent).toContain('Risico per trade');
        expect(container.textContent).toContain('Winstpercentage');
        expect(container.textContent).toContain(
            'Minder dan $\u{A0}2.000 toestaan',
        );
        expect(container.textContent).not.toContain('Win rate');
        expect(values).toContain('2.000');
        openTab(container, 'Evals');
        expect(
            [...container.querySelectorAll('input')].map(
                (input) => input.value,
            ),
        ).toContain('20; 30; 40; 10');
        openTab(container, 'Bankroll');
        const rounds = labelled('Dagen tussen rondes');
        typeInto(rounds, '15');

        click(requireButton(container, 'Regelboek opslaan'));
        await act(async () => {
            await new Promise((resolve) => setTimeout(resolve, 0));
        });
        expect(harness.upsert).toHaveBeenCalledWith(
            expect.objectContaining({
                eval: DEFAULT_RULEBOOK.eval,
                funded: DEFAULT_RULEBOOK.funded,
                review: DEFAULT_RULEBOOK.review,
                strategy: DEFAULT_RULEBOOK.strategy,
            }),
        );
        expect(harness.toastSuccess).toHaveBeenCalledWith(
            'Regelboek opgeslagen.',
        );
    });

    function labelled(label: string): HTMLInputElement {
        const labelNode = [...container.querySelectorAll('label')].find(
            (candidate) => candidate.textContent.startsWith(label),
        );
        const control = container.querySelector<HTMLInputElement>(
            `#${CSS.escape(labelNode?.htmlFor ?? '')}`,
        );
        if (control === null) throw new Error(`no ${label} field`);
        return control;
    }

    async function save() {
        click(requireButton(container, 'Regelboek opslaan'));
        await act(async () => {
            await new Promise((resolve) => setTimeout(resolve, 0));
        });
    }

    it('saves numbers typed in the Dutch notation', async () => {
        harness.upsert.mockClear();
        typeInto(labelled('Winstpercentage'), '42,5');
        typeInto(labelled('Risico per trade'), '1.250,50');
        typeInto(labelled('Take profit per trade'), '2.501');
        await save();
        expect(harness.upsert).toHaveBeenCalledWith(
            expect.objectContaining({
                funded: {
                    ...DEFAULT_RULEBOOK.funded,
                    riskCents: 125_050,
                    takeProfitCents: 250_100,
                },
                strategy: { ...DEFAULT_RULEBOOK.strategy, winrate: 0.425 },
            }),
        );
    });

    it('explains a refused amount in Dutch with dollars instead of cents', async () => {
        harness.upsert.mockClear();
        typeInto(labelled('Risico per trade'), '0');
        typeInto(labelled('Take profit per trade'), '100.001');
        await save();
        expect(harness.upsert).not.toHaveBeenCalled();
        expect(container.textContent).toContain(
            'Vul een bedrag boven $\u{A0}0 in',
        );
        expect(container.textContent).toContain(
            'Vul een bedrag van hoogstens $\u{A0}100.000 in',
        );
        expect(container.textContent).not.toMatch(/Too (?:big|small)/u);
    });

    it('describes the import from the trading plan in Dutch', () => {
        click(requireButton(container, 'Uit tradingplan'));
        const dialog = document.querySelector('[role="dialog"]');
        expect(dialog?.textContent).toContain(
            'Risico per funded trade$\u{A0}250$\u{A0}200',
        );
        expect(dialog?.textContent).toContain('Deze instellingen gebruiken');
    });
});

describe('RulebookView when the rulebook cannot be read', () => {
    let container: HTMLDivElement;
    let root: Root;

    beforeEach(() => {
        vi.stubGlobal('IS_REACT_ACT_ENVIRONMENT', true);
        harness.invalidate.mockClear();
        harness.reset.mockClear();
        harness.upsert.mockClear();
        harness.toastError.mockClear();
        harness.toastSuccess.mockClear();
        container = document.createElement('div');
        document.body.append(container);
        root = createRoot(container);
    });

    afterEach(() => {
        act(() => {
            root.unmount();
        });
        container.remove();
        vi.unstubAllGlobals();
    });

    function render() {
        act(() => {
            root.render(
                <NavigationBlockerProvider>
                    <RulebookView title="Rulebook" tradingPlan={READY_PLAN} />
                </NavigationBlockerProvider>,
            );
        });
    }

    function fundedRiskInput(): HTMLInputElement | null {
        const label = [...container.querySelectorAll('label')].find(
            (candidate) => candidate.textContent.startsWith('Risk per trade'),
        );
        const input =
            label === undefined
                ? null
                : container.querySelector(`#${CSS.escape(label.htmlFor)}`);
        return input instanceof HTMLInputElement ? input : null;
    }

    it('offers a reset to the defaults and a new rulebook instead of only an alert when the stored rulebook is invalid', () => {
        harness.rulebookQuery = failed(invalidStoredRulebookError());
        render();

        expect(container.textContent).toContain(INVALID_RULEBOOK_MESSAGE);
        expect(buttonIn(container, 'Back to standard')).toBeDefined();
        expect(
            buttonIn(container, 'Replace with a new rulebook'),
        ).toBeDefined();
        expect(fundedRiskInput()).toBeNull();
    });

    it('resets the stored rulebook through rulebook.reset once the user confirms', async () => {
        harness.rulebookQuery = failed(invalidStoredRulebookError());
        render();

        click(requireButton(container, 'Back to standard'));
        expect(harness.reset).not.toHaveBeenCalled();
        await act(async () => {
            confirmButton().click();
            await Promise.resolve();
        });

        expect(harness.reset).toHaveBeenCalledTimes(1);
        expect(harness.upsert).not.toHaveBeenCalled();
        expect(harness.invalidate).toHaveBeenCalled();
        expect(harness.toastSuccess).toHaveBeenCalledWith(
            'The standard rules apply again.',
        );
    });

    it('reports a failed reset instead of claiming success', async () => {
        harness.rulebookQuery = failed(invalidStoredRulebookError());
        harness.reset.mockImplementationOnce(() =>
            Promise.reject(new Error('Too many requests')),
        );
        render();

        click(requireButton(container, 'Back to standard'));
        await act(async () => {
            confirmButton().click();
            await Promise.resolve();
        });

        expect(harness.toastError).toHaveBeenCalledWith('Too many requests');
        expect(harness.toastSuccess).not.toHaveBeenCalled();
        expect(harness.invalidate).toHaveBeenCalled();
    });

    it('opens the form on the skill defaults to overwrite the invalid rulebook, and saving upserts it', async () => {
        harness.rulebookQuery = failed(invalidStoredRulebookError());
        render();

        click(requireButton(container, 'Replace with a new rulebook'));

        expect(fundedRiskInput()?.value).toBe(
            String(DEFAULT_RULEBOOK.funded.riskCents / 100),
        );
        expect(container.textContent).toContain(
            'Your saved rulebook could not be read. When you save, this one replaces it.',
        );
        expect(harness.reset).not.toHaveBeenCalled();

        await act(async () => {
            requireButton(container, 'Save rulebook').click();
            await new Promise((resolve) => setTimeout(resolve, 0));
        });

        expect(harness.upsert).toHaveBeenCalledTimes(1);
        expect(harness.upsert).toHaveBeenCalledWith({
            ...DEFAULT_RULEBOOK,
            samples: { ...DEFAULT_RULEBOOK.samples, minEndedAccounts: null },
        });
        expect(harness.toastSuccess).toHaveBeenCalledWith('Rulebook saved.');
    });

    it('keeps the edits in the overwrite form while a failed save refetches the invalid rulebook', async () => {
        harness.rulebookQuery = failed(invalidStoredRulebookError());
        harness.upsert.mockImplementationOnce(() =>
            Promise.reject(new Error('Too many requests')),
        );
        render();
        click(requireButton(container, 'Replace with a new rulebook'));
        const input = fundedRiskInput();
        if (input === null) throw new Error('no funded risk input');
        typeInto(input, '175');

        await act(async () => {
            requireButton(container, 'Save rulebook').click();
            await new Promise((resolve) => setTimeout(resolve, 0));
        });
        expect(harness.toastError).toHaveBeenCalledWith('Too many requests');

        harness.rulebookQuery = {
            data: undefined,
            error: null,
            isError: false,
            isPending: true,
            isSuccess: false,
        };
        render();
        harness.rulebookQuery = failed(invalidStoredRulebookError());
        render();

        expect(fundedRiskInput()?.value).toBe('175');
        expect(buttonIn(container, 'Replace with a new rulebook')).toBe(
            undefined,
        );
    });

    it('shows the saved rulebook once the overwrite is stored and the query reads it back', () => {
        harness.rulebookQuery = failed(invalidStoredRulebookError());
        render();
        click(requireButton(container, 'Replace with a new rulebook'));

        harness.rulebookQuery = answered({
            ...DEFAULT_RULEBOOK,
            funded: { ...DEFAULT_RULEBOOK.funded, riskCents: 30_000 },
        });
        render();

        expect(fundedRiskInput()?.value).toBe('300');
        expect(container.textContent).not.toContain(
            'Your saved rulebook could not be read. When you save, this one replaces it.',
        );
    });

    it('keeps the stored rulebook and the edits when a refetch fails after an overwrite was stored and read back', async () => {
        const saved = {
            ...DEFAULT_RULEBOOK,
            funded: { ...DEFAULT_RULEBOOK.funded, riskCents: 30_000 },
        };
        harness.rulebookQuery = failed(invalidStoredRulebookError());
        render();
        click(requireButton(container, 'Replace with a new rulebook'));
        harness.rulebookQuery = answered(saved);
        render();
        const input = fundedRiskInput();
        if (input === null) throw new Error('no funded risk input');
        typeInto(input, '175');
        harness.upsert.mockImplementationOnce(() =>
            Promise.reject(new Error('Failed to fetch')),
        );

        await act(async () => {
            requireButton(container, 'Save rulebook').click();
            await new Promise((resolve) => setTimeout(resolve, 0));
        });
        harness.rulebookQuery = {
            data: saved,
            error: new Error('Failed to fetch'),
            isError: true,
            isPending: false,
            isSuccess: false,
        };
        render();

        expect(fundedRiskInput()?.value).toBe('175');
        expect(container.textContent).not.toContain(
            'Your saved rulebook could not be read. When you save, this one replaces it.',
        );
        expect(container.textContent).not.toContain(
            'You start with the standard rules',
        );
    });

    it('keeps the loaded rulebook form when a background refetch fails with the data kept', () => {
        harness.rulebookQuery = answered(DEFAULT_RULEBOOK);
        render();
        const input = fundedRiskInput();
        if (input === null) throw new Error('no funded risk input');
        typeInto(input, '175');

        harness.rulebookQuery = {
            data: DEFAULT_RULEBOOK,
            error: new Error('Failed to fetch'),
            isError: true,
            isPending: false,
            isSuccess: false,
        };
        render();

        expect(fundedRiskInput()?.value).toBe('175');
        expect(container.textContent).not.toContain(
            'Your rulebook could not be loaded',
        );
    });

    it('leaves overwrite mode once a rulebook is read, so a later refetch from an empty cache never reopens the defaults form', () => {
        harness.rulebookQuery = failed(invalidStoredRulebookError());
        render();
        click(requireButton(container, 'Replace with a new rulebook'));
        harness.rulebookQuery = answered(DEFAULT_RULEBOOK);
        render();

        harness.rulebookQuery = {
            data: undefined,
            error: null,
            isError: false,
            isPending: true,
            isSuccess: false,
        };
        render();

        expect(container.textContent).not.toContain(
            'Your saved rulebook could not be read. When you save, this one replaces it.',
        );
        expect(fundedRiskInput()?.value).toBe('');
        expect(container.querySelector('form')?.inert).toBe(true);
        expect(requireButton(container, 'Save rulebook').disabled).toBe(true);
    });

    it('drops the overwrite form for the load error when the refetch fails for another reason before any rulebook was read', () => {
        harness.rulebookQuery = failed(invalidStoredRulebookError());
        render();
        click(requireButton(container, 'Replace with a new rulebook'));

        harness.rulebookQuery = failed(new Error('Failed to fetch'));
        render();

        expect(container.textContent).toContain(
            'Your rulebook could not be loaded',
        );
        expect(container.textContent).not.toContain(
            'Your saved rulebook could not be read. When you save, this one replaces it.',
        );
        expect(fundedRiskInput()).toBeNull();
    });

    it('shows only the error, with no repair actions, when the rulebook fails for another reason', () => {
        harness.rulebookQuery = failed(new Error('Failed to fetch'));
        render();

        expect(container.textContent).toContain(
            'Your rulebook could not be loaded',
        );
        expect(container.textContent).toContain('Failed to fetch');
        expect(buttonIn(container, 'Back to standard')).toBeUndefined();
        expect(
            buttonIn(container, 'Replace with a new rulebook'),
        ).toBeUndefined();
        expect(fundedRiskInput()).toBeNull();
    });
});

describe('RulebookView v2 sections', () => {
    let container: HTMLDivElement;
    let root: Root;

    beforeEach(() => {
        vi.stubGlobal('IS_REACT_ACT_ENVIRONMENT', true);
        harness.rulebookQuery = answered(DEFAULT_RULEBOOK);
        harness.upsert.mockClear();
        harness.toastError.mockClear();
        harness.toastSuccess.mockClear();
        container = document.createElement('div');
        document.body.append(container);
        root = createRoot(container);
        act(() => {
            root.render(
                <NavigationBlockerProvider>
                    <RulebookView title="Rulebook" tradingPlan={READY_PLAN} />
                </NavigationBlockerProvider>,
            );
        });
    });

    afterEach(() => {
        act(() => {
            root.unmount();
        });
        container.remove();
        vi.unstubAllGlobals();
    });

    function labelled(label: string): HTMLLabelElement {
        const element = [...container.querySelectorAll('label')].find(
            (candidate) => candidate.textContent.startsWith(label),
        );
        if (element === undefined) throw new Error(`no label ${label}`);
        return element;
    }

    function inputLabelled(label: string): HTMLInputElement {
        const input = container.querySelector(
            `#${CSS.escape(labelled(label).htmlFor)}`,
        );
        if (!(input instanceof HTMLInputElement)) {
            throw new TypeError(`no input labelled ${label}`);
        }
        return input;
    }

    function itemOf(label: string): HTMLElement {
        const item = labelled(label).closest<HTMLElement>(
            '[data-slot="field"]',
        );
        if (item === null) {
            throw new TypeError(`no form item for ${label}`);
        }
        return item;
    }

    async function save() {
        await act(async () => {
            requireButton(container, 'Save rulebook').click();
            await new Promise((resolve) => setTimeout(resolve, 0));
        });
    }

    it('shows one part of the rulebook per tab', () => {
        const titles = () =>
            [
                ...container.querySelectorAll(
                    ':scope [data-slot="card-header"] h2',
                ),
            ].map((title) => title.textContent);
        const shown = ['Basics', 'Evals', 'Live', 'Bankroll', 'Alerts'].map(
            (tab) => {
                openTab(container, tab);
                return titles();
            },
        );
        openTab(container, 'Review and display');
        expect([...shown, titles()]).toEqual([
            ['Your trades', 'Funded accounts', 'Payouts'],
            ['Evals'],
            ['Live accounts', 'Chance to go live after a payout'],
            ['Bankroll', 'Goals'],
            [
                'Alerts',
                'When a result is too good',
                'How many results you want to see',
            ],
            ['Weekly review', 'Display'],
        ]);
    });

    it('hides the steps of the ladder while evals use the largest risk', async () => {
        openTab(container, 'Evals');
        expect(container.textContent).toContain('First step');
        await pickOption(
            labelledSelect(container, 'How you trade evals'),
            'Largest risk the plan allows',
        );
        expect(container.textContent).not.toContain('First step');
        expect(container.textContent).not.toContain('Increase per step');
    });

    it('offers no way back to standard while every value is standard', () => {
        expect(requireButton(container, 'Back to standard').disabled).toBe(
            true,
        );
    });

    it('says which standard value is not set', () => {
        openTab(container, 'Bankroll');
        expect(container.textContent).toContain('Standard: not set');
        openTab(container, 'Alerts');
        expect(container.textContent).toContain('Standard: off');
    });

    it('shows no plausibility note for the default 40% winrate at 1:2, a typical edge', () => {
        expect(itemOf('Win rate').textContent).not.toContain('edge:');
        const note = container.querySelector('[role="status"]');
        expect(note).not.toBeNull();
        expect(note?.textContent).toBe('');
    });

    it('flags an implausible edge live as the strategy fields change, naming the level and both entered inputs', () => {
        typeInto(inputLabelled('Win rate'), '90');
        const note = container.querySelector('[role="status"]');
        expect(note).not.toBeNull();
        expect(note?.textContent).toContain('Too good to be true');
        expect(note?.textContent).toContain('90%');
        expect(note?.textContent).toContain('and 2:1');
    });

    it('adds the full-Kelly growth and a capped one-month multiple at the strategy trades per day to the note (F-V22, PT-86)', () => {
        typeInto(inputLabelled('Win rate'), '90');
        const growth =
            kellyGrowthPerTrade(fraction(0.9), DEFAULT_RULEBOOK.strategy.rr)
                .value ?? NaN;
        const multiple =
            compoundedMultiple(
                growth,
                DEFAULT_RULEBOOK.strategy.tradesPerDayMax *
                    TRADING_DAYS_PER_MONTH,
            ).value ?? NaN;
        const text = container.querySelector('[role="status"]')?.textContent;
        expect(text).toContain(
            `${(Math.expm1(growth) * 100).toFixed(2)}% per trade`,
        );
        expect(text).toContain(
            `${String(DEFAULT_RULEBOOK.strategy.tradesPerDayMax)} trades a day`,
        );
        expect(multiple).toBeGreaterThan(1000);
        expect(text).toContain(
            'with a win rate of 90% and 2:1 (normal is up to +0.3R, strong up to +0.35R). Kelly would grow your own money by 102.23% per trade; with 4 trades a day for 21 trading days it becomes more than 1,000×',
        );
        expect(text).not.toContain(
            multiple.toLocaleString('en-US', { maximumFractionDigits: 2 }),
        );
        expect(text).toContain('Kelly would grow your own money by');
    });

    it('leaves the pace sentence out while the trades per day is not a number', () => {
        typeInto(inputLabelled('Win rate'), '90');
        typeInto(inputLabelled('Trades per day'), '');
        const text = container.querySelector('[role="status"]')?.textContent;
        expect(text).toContain('Too good to be true');
        expect(text).not.toContain('compounds to');
    });

    it('follows a live-edited plausibility threshold, not just the strategy fields', () => {
        openTab(container, 'Alerts');
        typeInto(inputLabelled('Normal up to (R per trade)'), '0.1');
        openTab(container, 'Basics');
        const note = container.querySelector('[role="status"]');
        expect(note).not.toBeNull();
        expect(note?.textContent).toContain(
            ': +0.2R per trade with a win rate of 40% and 2:1 (normal is up to +0.1R, strong up to +0.35R).',
        );
    });

    it('says which settings are off or not set, with an example only as help text', () => {
        openTab(container, 'Bankroll');
        const loss = inputLabelled('Accepted loss risk');
        expect(loss.value).toBe('');
        expect(loss.placeholder).toBe('Not set');
        expect(infoText(container, 'Accepted loss risk')).toContain(
            'Example: 0.5%.',
        );
        openTab(container, 'Alerts');
        expect(inputLabelled('Large loss in a day').placeholder).toBe('Off');
        expect(inputLabelled('Eval attempts').value).toBe('');
        expect(infoText(container, 'Eval attempts')).toContain('Example: 50.');
    });

    it('shows the defaults that are set and the risk display unit', () => {
        openTab(container, 'Bankroll');
        expect(inputLabelled('Days between rounds').value).toBe('14');
        openTab(container, 'Alerts');
        expect(inputLabelled('Normal up to (R per trade)').value).toBe('0.3');
        expect(inputLabelled('Strong up to (R per trade)').value).toBe('0.35');
        openTab(container, 'Review and display');
        expect(container.textContent).toContain('Dollars');
        expect(inputLabelled('Payout “soon” within (days)').value).toBe('7');
        openTab(container, 'Live');
        expect(inputLabelled('MyFundedFutures').value).toBe('');
    });

    it('saves the window that marks a next payout as soon, in whole days', async () => {
        openTab(container, 'Review and display');
        typeInto(inputLabelled('Payout “soon” within (days)'), '10');
        await save();

        expect(harness.upsert).toHaveBeenCalledWith({
            ...DEFAULT_RULEBOOK,
            display: {
                ...DEFAULT_RULEBOOK.display,
                nextPayoutHighlightDays: 10,
            },
        });
    });

    it('saves what was typed on several tabs, as fractions', async () => {
        openTab(container, 'Bankroll');
        typeInto(inputLabelled('Accepted loss risk'), '0.5');
        openTab(container, 'Alerts');
        typeInto(inputLabelled('Eval attempts'), '50');
        typeInto(inputLabelled('Ended accounts'), '25');
        openTab(container, 'Live');
        typeInto(inputLabelled('MyFundedFutures'), '10');
        await save();

        expect(harness.upsert).toHaveBeenCalledTimes(1);
        expect(harness.upsert).toHaveBeenCalledWith({
            ...DEFAULT_RULEBOOK,
            bankroll: {
                ...DEFAULT_RULEBOOK.bankroll,
                lossRiskThreshold: 0.005,
            },
            liveTransfer: { hazardPerPaidPayoutByFirm: { mffu: 0.1 } },
            samples: {
                ...DEFAULT_RULEBOOK.samples,
                minEndedAccounts: 25,
                minEvalAttempts: 50,
            },
        });
    });

    it('blocks a 100% firm hazard and states the bound in percent', async () => {
        openTab(container, 'Live');
        typeInto(inputLabelled('MyFundedFutures'), '100');
        await save();

        expect(harness.upsert).not.toHaveBeenCalled();
        expect(itemOf('MyFundedFutures').textContent).toContain(
            'Enter a percentage below 100%',
        );
    });

    it('blocks a save with an inverted plausibility pair on the typical field', async () => {
        openTab(container, 'Alerts');
        typeInto(inputLabelled('Normal up to (R per trade)'), '0.5');
        await save();

        expect(harness.upsert).not.toHaveBeenCalled();
        expect(container.textContent).toContain(
            'must not be above the limit for a strong one',
        );
    });
});

describe('RulebookView measured live-transfer rates (PT-73, F-V26)', () => {
    let container: HTMLDivElement;
    let root: Root;

    beforeEach(() => {
        vi.stubGlobal('IS_REACT_ACT_ENVIRONMENT', true);
        harness.rulebookQuery = answered(DEFAULT_RULEBOOK);
        harness.measured = {};
        harness.measuredStatus = {
            failed: false,
            pending: false,
            refreshFailed: false,
        };
        harness.unavailable = {};
        container = document.createElement('div');
        document.body.append(container);
        root = createRoot(container);
    });

    afterEach(() => {
        act(() => {
            root.unmount();
        });
        container.remove();
        vi.unstubAllGlobals();
        harness.measured = {};
        harness.measuredStatus = {
            failed: false,
            pending: false,
            refreshFailed: false,
        };
        harness.unavailable = {};
    });

    function render() {
        act(() => {
            root.render(
                <NavigationBlockerProvider>
                    <RulebookView title="Rulebook" tradingPlan={READY_PLAN} />
                </NavigationBlockerProvider>,
            );
        });
        openTab(container, 'Live');
    }

    function hazardItem(label: string): HTMLElement {
        const labelElement = [...container.querySelectorAll('label')].find(
            (candidate) => candidate.textContent.startsWith(label),
        );
        const item = labelElement?.parentElement;
        if (item === null || item === undefined) {
            throw new TypeError(`no form item for ${label}`);
        }
        return item;
    }

    it('holds the page while the rulebook has unsaved changes', () => {
        render();
        expect(isHeld()).toBe(false);
        const input = hazardItem('MyFundedFutures').querySelector('input');
        if (input === null) throw new TypeError('no hazard input');
        typeInto(input, '10');
        expect(isHeld()).toBe(true);
    });

    it('shows no measured line while nothing was measured', () => {
        render();
        expect(container.textContent).not.toContain('Measured:');
    });

    it('shows the measured rate with its counts under the firm field and offers it as a prefill', () => {
        harness.measured = {
            mffu: {
                movedLiveCount: 3,
                paidPayouts: 20,
                rate: 0.15,
                suggestedText: '15',
            },
        };
        render();
        const item = hazardItem('MyFundedFutures');
        expect(item.textContent).toContain(
            'From your own accounts: 15% (3 went live after 20 payouts).',
        );
        expect(buttonIn(item, 'Use 15%')).toBeDefined();
    });

    it('fills the field with the measured rate only when the user asks, and leaves it empty before', () => {
        harness.measured = {
            mffu: {
                movedLiveCount: 3,
                paidPayouts: 20,
                rate: 0.15,
                suggestedText: '15',
            },
        };
        render();
        const input = (): HTMLInputElement => {
            const found = hazardItem('MyFundedFutures').querySelector('input');
            if (found === null) throw new TypeError('no hazard input');
            return found;
        };
        expect(input().value).toBe('');
        click(requireButton(hazardItem('MyFundedFutures'), 'Use 15%'));
        expect(input().value).toBe('15');
    });

    it('shows a firm with no transfers seen but offers no prefill, since 0 is not accepted', () => {
        harness.measured = {
            mffu: {
                movedLiveCount: 0,
                paidPayouts: 12,
                rate: 0,
                suggestedText: null,
            },
        };
        render();
        const item = hazardItem('MyFundedFutures');
        expect(item.textContent).toContain(
            'From your own accounts: 0% (0 went live after 12 payouts).',
        );
        expect(
            [...item.querySelectorAll('button')].filter((button) =>
                button.textContent.startsWith('Use'),
            ),
        ).toEqual([]);
    });

    it('shows a measured rate that could not be refreshed with a warning and never offers it as a prefill', () => {
        harness.measured = {
            mffu: {
                movedLiveCount: 3,
                paidPayouts: 20,
                rate: 0.15,
                suggestedText: '15',
            },
        };
        harness.measuredStatus = {
            failed: false,
            pending: false,
            refreshFailed: true,
        };
        render();
        expect(hazardItem('MyFundedFutures').textContent).toContain(
            'From your own accounts: 15%',
        );
        expect(container.textContent).toContain(
            'These figures may be out of date',
        );
        expect(
            requireButton(hazardItem('MyFundedFutures'), 'Use 15%').disabled,
        ).toBe(true);
    });

    it('says the measurement is history, not a firm rule', () => {
        harness.measured = {
            mffu: {
                movedLiveCount: 3,
                paidPayouts: 20,
                rate: 0.15,
                suggestedText: '15',
            },
        };
        render();
        expect(hazardItem('MyFundedFutures').textContent).toContain(
            'From your own accounts:',
        );
    });

    it('names the firm on each prefill button so assistive technology can tell them apart', () => {
        const measured = {
            movedLiveCount: 3,
            paidPayouts: 20,
            rate: 0.15,
            suggestedText: '15',
        };
        harness.measured = { apex: measured, mffu: measured };
        render();
        const labels = [...container.querySelectorAll('button')]
            .map((button) => button.getAttribute('aria-label'))
            .filter((label) => label?.startsWith('Use 15%'));
        expect(labels).toHaveLength(2);
        expect(new Set(labels).size).toBe(2);
        expect(
            requireButton(
                hazardItem('MyFundedFutures'),
                'Use 15%',
            ).getAttribute('aria-label'),
        ).toBe('Use 15% for MyFundedFutures');
    });

    it('says once that the chance is a guess that counts everywhere for that firm', () => {
        render();
        expect(
            container.textContent.split('This is your own guess').length - 1,
        ).toBe(1);
    });

    it('says the measured rates are unavailable when the ledger could not be loaded', () => {
        harness.measuredStatus = {
            failed: true,
            pending: false,
            refreshFailed: false,
        };
        render();
        expect(container.textContent).toContain(
            'Your ledger could not be loaded, so your own figures are missing.',
        );
    });

    it('marks the live transfer card as computing while the ledger is read', () => {
        harness.measuredStatus = {
            failed: false,
            pending: true,
            refreshFailed: false,
        };
        render();
        expect(isLiveTransferCardBusy(container)).toBe(true);
        expect(container.textContent).not.toContain(
            'Your ledger could not be loaded, so your own figures are missing.',
        );
    });

    it('says why a firm has no measured rate under that firm only', () => {
        harness.unavailable = {
            mffu: {
                reason: LiveTransferRateUnavailable.MoreTransfersThanPayouts,
                text: '2 accounts went live after 1 payout',
            },
        };
        render();
        expect(hazardItem('MyFundedFutures').textContent).toContain(
            'Not known from your own accounts: 2 accounts went live after 1 payout',
        );
        expect(hazardItem('Apex').textContent).not.toContain(
            'Not known from your own accounts:',
        );
        expect(container.textContent).not.toContain(
            'Your ledger could not be loaded, so your own figures are missing.',
        );
    });

    it('shows no not-measured line when every rate was measured', () => {
        render();
        expect(container.textContent).not.toContain(
            'Not known from your own accounts:',
        );
    });

    it('discloses how many measured transfers are accounts recorded straight at Live', () => {
        harness.measured = {
            mffu: {
                movedLiveCount: 3,
                paidPayouts: 20,
                rate: 0.15,
                recordedAtLiveCount: 2,
                suggestedText: '15',
            },
        };
        render();
        expect(hazardItem('MyFundedFutures').textContent).toContain(
            '2 accounts added as live',
        );
    });

    it('says nothing about accounts recorded straight at Live when there are none', () => {
        harness.measured = {
            mffu: {
                movedLiveCount: 3,
                paidPayouts: 20,
                rate: 0.15,
                recordedAtLiveCount: 0,
                suggestedText: '15',
            },
        };
        render();
        expect(container.textContent).not.toContain('added as live');
    });

    it('shows neither notice when the rates were read', () => {
        render();
        expect(isLiveTransferCardBusy(container)).toBe(false);
        expect(container.textContent).not.toContain(
            'Your ledger could not be loaded, so your own figures are missing.',
        );
    });
});

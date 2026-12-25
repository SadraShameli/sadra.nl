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

const FIX_FIELDS_HINT = 'Correct the marked fields first..';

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

function renderReadyPlan(root: Root): void {
    act(() => {
        root.render(
            <NavigationBlockerProvider>
                <RulebookView tradingPlan={READY_PLAN} />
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
        container = document.createElement('div');
        document.body.append(container);
        root = createRoot(container);
        act(() => {
            root.render(
                <NavigationBlockerProvider>
                    <RulebookView tradingPlan={READY_PLAN} />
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

    function toggle(): HTMLButtonElement {
        const button =
            buttonNamed('Show the changes') ?? buttonNamed('Hide the changes');
        if (button === undefined) throw new Error('no preview toggle');
        return button;
    }

    function previewRegion(): HTMLElement {
        const region = container.querySelector<HTMLElement>(
            '[role="region"][aria-label="Changes"]',
        );
        if (region === null) throw new Error('no preview region');
        return region;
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
        expect(container.textContent).toContain(
            'The rulebook could not be refreshed',
        );
        expect(buttonIn(container, 'Save rulebook')?.disabled).toBe(true);
        harness.rulebookQuery = answered(DEFAULT_RULEBOOK);
        renderReadyPlan(root);
        expect(buttonIn(container, 'Save rulebook')?.disabled).toBe(false);
    });

    it('opens and closes the preview, reporting its state through aria-expanded and aria-controls', () => {
        const button = toggle();
        expect(button.getAttribute('aria-expanded')).toBe('false');
        expect(button.getAttribute('aria-controls')).toBe(previewRegion().id);
        expect(previewRegion().textContent).toBe('');

        click(button);
        expect(toggle().getAttribute('aria-expanded')).toBe('true');
        expect(toggle().textContent).toBe('Hide the changes');
        expect(previewRegion().textContent).toContain('Use these settings');

        click(toggle());
        expect(toggle().getAttribute('aria-expanded')).toBe('false');
        expect(toggle().textContent).toBe('Show the changes');
        expect(previewRegion().textContent).toBe('');
    });

    it('shows the fix-fields hint and keeps the toggle usable when the form turns invalid with the preview open', () => {
        click(toggle());
        typeInto(inputLabelled('Risk per trade ($)'), 'abc');

        expect(container.textContent).toContain(FIX_FIELDS_HINT);
        expect(previewRegion().textContent).toBe('');
        expect(toggle().getAttribute('aria-expanded')).toBe('true');
        expect(toggle().disabled).toBe(false);

        click(toggle());
        expect(toggle().getAttribute('aria-expanded')).toBe('false');
        expect(document.activeElement).toBe(toggle());
        expect(toggle().disabled).toBe(false);
        expect(toggle().getAttribute('aria-disabled')).toBe('true');
        expect(container.textContent).toContain(FIX_FIELDS_HINT);
    });

    it('keeps the unavailable toggle focusable, described by the hint, and inert while the form is invalid', () => {
        typeInto(inputLabelled('Risk per trade ($)'), 'abc');

        const button = toggle();
        expect(button.disabled).toBe(false);
        expect(button.getAttribute('aria-disabled')).toBe('true');
        const hintId = button.getAttribute('aria-describedby');
        expect(hintId).not.toBeNull();
        expect(
            container.querySelector(`#${CSS.escape(hintId ?? '')}`)
                ?.textContent,
        ).toBe(FIX_FIELDS_HINT);

        click(button);
        expect(document.activeElement).toBe(toggle());
        expect(toggle().getAttribute('aria-expanded')).toBe('false');
        expect(toggle().textContent).toBe('Show the changes');
        expect(previewRegion().textContent).toBe('');
    });

    it('hides the hint and makes the toggle available again once the form is valid', () => {
        const input = inputLabelled('Risk per trade ($)');
        typeInto(input, 'abc');
        expect(toggle().getAttribute('aria-disabled')).toBe('true');

        typeInto(input, '250');
        expect(toggle().disabled).toBe(false);
        expect(toggle().getAttribute('aria-disabled')).toBeNull();
        expect(toggle().getAttribute('aria-describedby')).toBeNull();
        expect(container.textContent).not.toContain(FIX_FIELDS_HINT);
    });

    it('returns focus to the toggle when the preview is cancelled', () => {
        click(toggle());
        const cancel = buttonNamed('Cancel');
        if (cancel === undefined) throw new Error('no cancel button');

        click(cancel);
        expect(document.activeElement).toBe(toggle());
        expect(toggle().getAttribute('aria-expanded')).toBe('false');
    });

    it('returns focus to the toggle after applying the import to the form', () => {
        click(toggle());
        const apply = buttonNamed('Use these settings');
        if (apply === undefined) throw new Error('no apply button');
        expect(apply.disabled).toBe(false);

        click(apply);
        expect(document.activeElement).toBe(toggle());
        expect(toggle().getAttribute('aria-expanded')).toBe('false');
        expect(inputLabelled('Risk per trade ($)').value).toBe('200');
        expect(inputLabelled('Trades per window, at most').value).toBe('2');
        expect(harness.toastSuccess).toHaveBeenCalledWith(
            'Filled in. Save the rulebook to keep it.',
        );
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
                        <RulebookView tradingPlan={READY_PLAN} />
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
        expect(container.textContent).toContain('Risico per trade ($)');
        expect(container.textContent).toContain('Winstpercentage (%)');
        expect(container.textContent).toContain('Minstens $\u{A0}2.000');
        expect(container.textContent).not.toContain('Win rate');
        expect(values).toContain('0,2; 0,3; 0,4; 0,1');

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
        typeInto(labelled('Winstpercentage (%)'), '42,5');
        typeInto(labelled('Risico per trade ($)'), '1.250,50');
        typeInto(labelled('Take profit per trade ($)'), '2.501');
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
        typeInto(labelled('Risico per trade ($)'), '0');
        typeInto(labelled('Take profit per trade ($)'), '100.001');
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
        click(requireButton(container, 'Wijzigingen tonen'));
        const region = container.querySelector(
            '[role="region"][aria-label="Wijzigingen"]',
        );
        expect(region?.textContent).toContain(
            'Risico per funded trade: $\u{A0}250 wordt $\u{A0}200 (standaardregel 5)',
        );
        expect(region?.textContent).toContain('Deze instellingen gebruiken');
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
                    <RulebookView tradingPlan={READY_PLAN} />
                </NavigationBlockerProvider>,
            );
        });
    }

    function fundedRiskInput(): HTMLInputElement | null {
        const label = [...container.querySelectorAll('label')].find(
            (candidate) =>
                candidate.textContent.startsWith('Risk per trade ($)'),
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
        expect(buttonIn(container, 'Back to the standard rules')).toBeDefined();
        expect(
            buttonIn(container, 'Replace with a new rulebook'),
        ).toBeDefined();
        expect(fundedRiskInput()).toBeNull();
    });

    it('resets the stored rulebook through rulebook.reset once the user confirms', async () => {
        harness.rulebookQuery = failed(invalidStoredRulebookError());
        render();

        click(requireButton(container, 'Back to the standard rules'));
        expect(harness.reset).not.toHaveBeenCalled();
        await act(async () => {
            requireButton(document.body, 'Back to standard').click();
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

        click(requireButton(container, 'Back to the standard rules'));
        await act(async () => {
            requireButton(document.body, 'Back to standard').click();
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
        expect(
            buttonIn(container, 'Back to the standard rules'),
        ).toBeUndefined();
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
                    <RulebookView tradingPlan={READY_PLAN} />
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
        const item = labelled(label).parentElement;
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

    it('renders a fieldset for every v2 section', () => {
        const titles = [
            ...container.querySelectorAll(
                ':scope [data-slot="card-header"] h2',
            ),
        ].map((title) => title.textContent);
        expect(titles).toEqual(
            expect.arrayContaining([
                'Bankroll',
                'How many results you want to see',
                'Goals',
                'When a result is too good',
                'Alerts',
                'Display',
                'Chance to go live after a payout',
            ]),
        );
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
        expect(container.querySelector('[role="status"]')?.textContent).toBe(
            '',
        );
        typeInto(inputLabelled('Normal up to (R per trade)'), '0.1');
        const note = container.querySelector('[role="status"]');
        expect(note).not.toBeNull();
        expect(note?.textContent).toContain(
            ': +0.2R per trade with a win rate of 40% and 2:1 (normal is up to +0.1R, strong up to +0.35R).',
        );
    });

    it("leaves the loss-risk and sample thresholds empty, naming the video author's values only as help text", () => {
        expect(inputLabelled('Accepted loss risk').value).toBe('');
        expect(inputLabelled('Eval attempts').value).toBe('');
        expect(inputLabelled('Funded accounts').value).toBe('');
        expect(itemOf('Accepted loss risk').textContent).toContain(
            'The highest chance you accept that your attempts pay back less than they cost. Example: 0.5%.',
        );
        expect(itemOf('Eval attempts').textContent).toContain(
            'With fewer evals your pass rate can be luck. Example: 50.',
        );
        expect(infoText(container, 'Accepted loss risk')).toContain(
            'Your own choice. Empty means that it is not used.',
        );
    });

    it('shows the defaults that are set and the risk display unit', () => {
        expect(inputLabelled('Days between rounds').value).toBe('14');
        expect(inputLabelled('Normal up to (R per trade)').value).toBe('0.3');
        expect(inputLabelled('Strong up to (R per trade)').value).toBe('0.35');
        expect(itemOf('Show risk in').textContent).toContain('Dollars');
        expect(inputLabelled('Payout “soon” within (days)').value).toBe('7');
        expect(inputLabelled('MyFundedFutures').value).toBe('');
    });

    it('saves the window that marks a next payout as soon, in whole days', async () => {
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

    it('saves the thresholds and firm hazards the user sets, as fractions', async () => {
        typeInto(inputLabelled('Accepted loss risk'), '0.5');
        typeInto(inputLabelled('Eval attempts'), '50');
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
                minEndedAccounts: null,
                minEvalAttempts: 50,
            },
        });
    });

    it('round-trips the ended-accounts threshold, saving a blank field as null', async () => {
        expect(inputLabelled('Ended accounts').value).toBe('');
        expect(itemOf('Ended accounts').textContent).toContain(
            'With fewer accounts the result can be luck. Empty uses the number of funded accounts.',
        );
        typeInto(inputLabelled('Ended accounts'), '25');
        await save();

        expect(harness.upsert).toHaveBeenCalledWith({
            ...DEFAULT_RULEBOOK,
            samples: { ...DEFAULT_RULEBOOK.samples, minEndedAccounts: 25 },
        });
    });

    it('blocks a 100% firm hazard and states the bound in percent', async () => {
        typeInto(inputLabelled('MyFundedFutures'), '100');
        await save();

        expect(harness.upsert).not.toHaveBeenCalled();
        expect(itemOf('MyFundedFutures').textContent).toContain(
            'Enter a percentage below 100%',
        );
    });

    it('keeps the documented rule label when only v2 fields change', () => {
        typeInto(inputLabelled('Normal up to (R per trade)'), '0.2');
        typeInto(inputLabelled('Accounts you can trade per day'), '8');
        expect(container.textContent).toContain(
            'The same as the standard rules',
        );
        expect(container.textContent).toContain('Your rule');
    });

    it('blocks a save with an inverted plausibility pair on the typical field', async () => {
        typeInto(inputLabelled('Normal up to (R per trade)'), '0.5');
        await save();

        expect(harness.upsert).not.toHaveBeenCalled();
        expect(itemOf('Normal up to (R per trade)').textContent).toContain(
            'must not exceed the strong one',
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
                    <RulebookView tradingPlan={READY_PLAN} />
                </NavigationBlockerProvider>,
            );
        });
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

    it('says a hazard entered for a firm is applied to every simulation built from the rulebook for that firm', () => {
        render();
        const text = infoText(container, 'Chance to go live after a payout');
        expect(text).toContain(
            'Your own guess; no firm publishes this. It counts in all calculations for accounts at that firm.',
        );
        expect(text).toContain(
            'Your own guess; no firm publishes this. It counts in all calculations for accounts at that firm.',
        );
        expect(text).toContain(
            'Your own guess; no firm publishes this. It counts in all calculations for accounts at that firm.',
        );
        expect(text).toContain(
            'Your own guess; no firm publishes this. It counts in all calculations for accounts at that firm.',
        );
        expect(text).toContain(
            'Your own guess; no firm publishes this. It counts in all calculations for accounts at that firm.',
        );
        expect(text).toContain(
            'Your own guess; no firm publishes this. It counts in all calculations for accounts at that firm.',
        );
        expect(text).toContain(
            'Your own guess; no firm publishes this. It counts in all calculations for accounts at that firm.',
        );
        expect(text).not.toContain('not yet used by any calculation');
        expect(text).not.toContain('keep its transfers unpriced');
    });

    it('says only the advisor run note states the hazard beside its figures, so the other surfaces do not hide it', () => {
        render();
        expect(
            infoText(container, 'Chance to go live after a payout'),
        ).toContain(
            'Your own guess; no firm publishes this. It counts in all calculations for accounts at that firm.',
        );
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

import { readFileSync } from 'node:fs';
import path from 'node:path';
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

import type {
    BankrollPlanVariantInputs,
    ToolsWorkerRequest,
    ToolsWorkerResult,
} from '~/app/[locale]/(dashboard)/profile/prop-calculator/_workers/toolsWorkerMessages';

import { RulebookSource } from '~/app/[locale]/(dashboard)/profile/prop-calculator/_components/bankroll/rulebookSource';
import { type ObjectiveChoice } from '~/app/[locale]/(dashboard)/profile/prop-calculator/_components/CalculatorProvider';
import {
    type CalculatorAction,
    defaultCalculatorState,
} from '~/app/[locale]/(dashboard)/profile/prop-calculator/_components/calculatorReducer';
import CopySplitSection from '~/app/[locale]/(dashboard)/profile/prop-calculator/_components/CopySplitSection';
import { ToolsWorkerPhase } from '~/app/[locale]/(dashboard)/profile/prop-calculator/_components/useToolsWorker';
import {
    ToolsRequestKind,
    ToolsResponseKind,
} from '~/app/[locale]/(dashboard)/profile/prop-calculator/_workers/toolsWorkerMessages';
import { Locale } from '~/lib/i18n/Locale';
import { DayStopRuleKind, FirmId } from '~/lib/prop-calculator';
import {
    DEFAULT_RULEBOOK,
    LifetimePayoutCapBasis,
    RebuyLagBasis,
    type RulebookParameters,
    SizingObjective,
} from '~/lib/prop-calculator/advisor';
import {
    type CopySplitBasis,
    CopySplitFundedSource,
    CopySplitRowKind,
} from '~/lib/prop-calculator/advisor/policy';

import { ENGINE_TEXT } from '../../../stubs/engineText';
import { withMessages } from '../../../stubs/withMessages';
import { hasComputingIndicator } from './computingIndicator';
import { infoText, withInfoTexts } from './infoPopover';
import { hasObjectiveSelect } from './objectiveSelect';

const COPY_SPLIT_BASIS: CopySplitBasis = {
    evalStop: null,
    fundedHorizonDays: 30,
    fundedRisk: 250,
    fundedRr: 2,
    fundedSource: CopySplitFundedSource.DefaultRulebook,
    fundedStop: { kind: DayStopRuleKind.None },
    fundedTradesPerDay: 4,
    isFundedRiskGiven: false,
    isLifetimeCapUnchecked: true,
    isSizedInContracts: false,
    measuredRebuyLagDays: null,
    payoutRequest: 500,
    retainedCushionRequest: 2000,
    rr: 2,
    winrate: 0.4,
};

interface SectionHarness {
    buildRequest: ((runId: number) => null | ToolsWorkerRequest) | null;
    choice: ObjectiveChoice;
    dispatch: Mock<(action: CalculatorAction) => void>;
    failure: null | string;
    objective: null | SizingObjective;
    phase: null | ToolsWorkerPhase;
    requestKey: null | string;
    result: null | ToolsWorkerResult;
    rulebook: null | RulebookParameters;
    rulebookSource: null | RulebookSource;
}

const harness = vi.hoisted((): SectionHarness => ({
    buildRequest: null,
    choice: { automaticBasis: null, queryFailure: null },
    dispatch: vi.fn(),
    failure: null,
    objective: null,
    phase: null,
    requestKey: null,
    result: null,
    rulebook: null,
    rulebookSource: null,
}));

const VARIANT: BankrollPlanVariantInputs = {
    base: {
        fundedHorizonDays: 30,
        maxEvalDays: 30,
        riskPerTrade: 250,
        rrRatio: 2,
        seed: 1,
        tradesPerDay: 1,
        trials: 500,
        winrate: 0.4,
    },
    plan: {
        firmId: FirmId.TopStep,
        optIns: {
            takesFundedReset: false,
            takesOneTimeEarlyWithdrawal: false,
        },
        planSerial: 'topstep-50000-standard-standard',
    },
    policy: {
        commissionPerRoundTrip: 0,
        fundedHorizonDays: 30,
        lifetimePayoutCapBasis: LifetimePayoutCapBasis.LiveTriggersNotChecked,
        lifetimePayoutCapOverride: null,
        payoutRequestOverride: 500,
        rebuyLagBasis: RebuyLagBasis.AssumedZero,
        rebuyLagDays: 0,
        retainedCushionRequest: 2000,
    },
};

vi.mock(
    '~/app/[locale]/(dashboard)/profile/prop-calculator/_components/CalculatorProvider',
    () => ({
        useCalculatorActions: () => ({ dispatch: harness.dispatch }),
        useCalculatorInputs: () => ({
            state: {
                ...defaultCalculatorState(),
                copyAccounts: 1,
                objective: harness.objective ?? SizingObjective.MonthlyNet,
            },
        }),
        useObjectiveChoice: () => harness.choice,
    }),
);

vi.mock(
    '~/app/[locale]/(dashboard)/profile/prop-calculator/_components/bankroll/useBankrollVariant',
    () => ({
        useBankrollVariant: () => ({
            rulebook: harness.rulebook ?? DEFAULT_RULEBOOK,
            rulebookSource:
                harness.rulebookSource ?? RulebookSource.DefaultSignedOut,
            variant: VARIANT,
        }),
    }),
);

vi.mock(
    '~/app/[locale]/(dashboard)/profile/prop-calculator/_components/bankroll/useToolsRequest',
    () => ({
        useToolsRequest: (
            requestKey: null | string,
            buildRequest: (runId: number) => null | ToolsWorkerRequest,
        ) => {
            harness.requestKey = requestKey;
            harness.buildRequest = buildRequest;
            return {
                cancel: vi.fn(),
                run: vi.fn(),
                state:
                    harness.failure === null
                        ? harness.phase === ToolsWorkerPhase.Running
                            ? { phase: ToolsWorkerPhase.Running }
                            : harness.result === null
                              ? { phase: ToolsWorkerPhase.Idle }
                              : {
                                    phase: ToolsWorkerPhase.Succeeded,
                                    result: harness.result,
                                }
                        : {
                              phase: ToolsWorkerPhase.Failed,
                              reason: harness.failure,
                          },
            };
        },
    }),
);

vi.mock(
    '~/app/[locale]/(dashboard)/profile/prop-calculator/_components/useDebouncedSimulation',
    () => ({ useDebouncedValue: <T,>(value: T) => value }),
);

function succeeded(
    overrides: Partial<{
        isObjectiveNotApplicable: boolean;
        objective: SizingObjective;
        requestedObjective: SizingObjective;
    }> = {},
): ToolsWorkerResult {
    return {
        kind: ToolsResponseKind.CopySplit,
        result: {
            basis: COPY_SPLIT_BASIS,
            indistinguishableSplits: [1],
            isObjectiveNotApplicable: false,
            objective: SizingObjective.MonthlyNet,
            requestedObjective: SizingObjective.MonthlyNet,
            rows: [
                {
                    cycleNet: { standardError: 20, value: 150 },
                    daysToPassP50: 8,
                    kind: CopySplitRowKind.Simulated,
                    netPerFeeDollar: 1.5,
                    passRate: 0.4,
                    placement: null,
                    riskPerAccount: 1000,
                    splitCount: 2,
                    totalFees: 100,
                    totalMonthlyNet: { standardError: 15, value: 300 },
                    trials: 150,
                },
                {
                    cycleNet: { standardError: 20, value: 140 },
                    daysToPassP50: 9,
                    kind: CopySplitRowKind.Simulated,
                    netPerFeeDollar: 1.4,
                    passRate: 0.3,
                    placement: null,
                    riskPerAccount: 2000,
                    splitCount: 1,
                    totalFees: 100,
                    totalMonthlyNet: { standardError: 15, value: 290 },
                    trials: 150,
                },
                {
                    kind: CopySplitRowKind.Refused,
                    reason: 'risk per account $200 is below one NQ contract',
                    riskPerAccount: 200,
                    splitCount: 10,
                },
            ],
            trialsPerSplit: 150,
            ...overrides,
        },
        runId: 1,
    };
}

function typeInto(input: HTMLInputElement | null, value: string) {
    if (input === null) throw new Error('input missing');
    const descriptor = Object.getOwnPropertyDescriptor(
        HTMLInputElement.prototype,
        'value',
    );
    act(() => {
        descriptor?.set?.call(input, value);
        input.dispatchEvent(new Event('input', { bubbles: true }));
    });
}

describe('CopySplitSection (PT-63, F-V24, VD-24)', () => {
    let container: HTMLDivElement;
    let root: Root;

    function render() {
        act(() => {
            root.render(<CopySplitSection />);
        });
    }

    function labelledInput(labelStart: string): HTMLInputElement | null {
        const label = [...container.querySelectorAll('label')].find((entry) =>
            entry.textContent.startsWith(labelStart),
        );
        return container.querySelector<HTMLInputElement>(
            `input[id="${CSS.escape(label?.htmlFor ?? '')}"]`,
        );
    }

    function fundedRiskInput(): HTMLInputElement | null {
        return labelledInput('Funded risk ($)');
    }

    function describedAlert(input: HTMLInputElement | null): string {
        const id = input?.getAttribute('aria-describedby') ?? '';
        return (
            container.querySelector(`[id="${CSS.escape(id)}"]`)?.textContent ??
            ''
        );
    }

    beforeEach(() => {
        vi.stubGlobal('IS_REACT_ACT_ENVIRONMENT', true);
        harness.dispatch.mockReset();
        harness.choice = { automaticBasis: null, queryFailure: null };
        harness.failure = null;
        harness.objective = SizingObjective.MonthlyNet;
        harness.result = null;
        harness.rulebook = null;
        harness.rulebookSource = RulebookSource.DefaultSignedOut;
        harness.phase = null;
        harness.requestKey = null;
        harness.buildRequest = null;
        container = document.createElement('div');
        document.body.append(container);
        root = createRoot(container);
    });

    afterEach(() => {
        act(() => {
            root.unmount();
        });
        container.remove();
    });

    it('asks the tools worker for a CopySplit request carrying the active objective', () => {
        harness.objective = SizingObjective.CycleCash;
        render();
        const request = harness.buildRequest?.(7);
        expect(request?.kind).toBe(ToolsRequestKind.CopySplit);
        if (request?.kind !== ToolsRequestKind.CopySplit) {
            throw new Error('expected a CopySplit request');
        }
        expect(request.objective).toBe(SizingObjective.CycleCash);
        expect(request.splits).toStrictEqual([1, 2, 5, 10]);
        expect(request.totalRisk).toBe(250);
        expect(request.variant).toStrictEqual({
            ...VARIANT,
            base: { ...VARIANT.base, fundedRiskPerTrade: 250 },
        });
        expect(request.runId).toBe(7);
    });

    it('reads the Dutch notation in all three fields', () => {
        harness.rulebook = {
            ...DEFAULT_RULEBOOK,
            funded: { ...DEFAULT_RULEBOOK.funded, riskCents: 31_250 },
        };
        act(() => {
            root.render(withMessages(Locale.Dutch, <CopySplitSection />));
        });
        const splits = labelledInput('Aantallen accounts');
        expect(splits?.value).toBe('1; 2; 5; 10');
        expect(fundedRiskInput()).toBeNull();
        const fundedRisk = labelledInput('Funded risico ($)');
        expect(fundedRisk?.value).toBe('312,5');
        typeInto(labelledInput('Totaal risico'), '2.500');
        typeInto(splits, '1, 2; 4');
        const request = harness.buildRequest?.(1);
        if (request?.kind !== ToolsRequestKind.CopySplit) {
            throw new Error('expected a CopySplit request');
        }
        expect(request.totalRisk).toBe(2500);
        expect(request.splits).toStrictEqual([1, 2, 4]);
        expect(request.variant.base.fundedRiskPerTrade).toBe(312.5);
        typeInto(fundedRisk, '1.250,50');
        const next = harness.buildRequest?.(2);
        expect(
            next?.kind === ToolsRequestKind.CopySplit
                ? next.variant.base.fundedRiskPerTrade
                : null,
        ).toBe(1250.5);
        typeInto(labelledInput('Totaal risico'), '1,2,3');
        expect(harness.buildRequest?.(3)).toBeNull();
    });

    it('prices the funded phase at the signed-in rulebook funded risk, shown in a funded risk input', () => {
        harness.rulebook = {
            ...DEFAULT_RULEBOOK,
            funded: { ...DEFAULT_RULEBOOK.funded, riskCents: 40_000 },
        };
        render();
        expect(fundedRiskInput()?.value).toBe('400');
        const request = harness.buildRequest?.(1);
        if (request?.kind !== ToolsRequestKind.CopySplit) {
            throw new Error('expected a CopySplit request');
        }
        expect(request.variant.base.fundedRiskPerTrade).toBe(400);
    });

    it('sends the funded risk the trader types, and an invalid one sends nothing and says why', () => {
        render();
        typeInto(fundedRiskInput(), '800');
        const request = harness.buildRequest?.(2);
        if (request?.kind !== ToolsRequestKind.CopySplit) {
            throw new Error('expected a CopySplit request');
        }
        expect(request.variant.base.fundedRiskPerTrade).toBe(800);
        typeInto(fundedRiskInput(), 'abc');
        expect(harness.requestKey).toBeNull();
        expect(container.textContent).toContain('Enter an amount above 0.');
    });

    it('sends the signed-in rulebook funded sizing to the worker and shows no stopgap warning', () => {
        harness.rulebookSource = RulebookSource.User;
        harness.rulebook = {
            ...DEFAULT_RULEBOOK,
            funded: {
                ...DEFAULT_RULEBOOK.funded,
                stopRule: { k: 2, kind: DayStopRuleKind.AfterKLosses },
            },
        };
        render();
        const request = harness.buildRequest?.(4);
        if (request?.kind !== ToolsRequestKind.CopySplit) {
            throw new Error('expected a CopySplit request');
        }
        expect(request.funded).toStrictEqual({
            parameters: harness.rulebook.funded,
            source: CopySplitFundedSource.UserRulebook,
        });
        expect(container.textContent).not.toContain(
            'is not applied to this split yet',
        );
    });

    it('never says this page ranks by ruin first when the bankroll chose ruin first automatically, and leaves the choice note to the page picker', () => {
        harness.objective = SizingObjective.RuinFirst;
        harness.choice = {
            automaticBasis: { availableCents: 100_000, switchCents: 500_000 },
            queryFailure: null,
        };
        harness.result = succeeded({
            isObjectiveNotApplicable: true,
            requestedObjective: SizingObjective.RuinFirst,
        });
        render();
        const text = container.textContent;
        expect(text).not.toContain('Chosen automatically');
        expect(text).toContain(
            'This table is sorted by net per month, because your goal has no effect here.',
        );
        expect(text).toContain('sorted by net per month');
        expect(text).not.toMatch(/page ranks by ruin first/i);
    });

    it('names the default rulebook as the funded sizing source for a signed-out visitor', () => {
        render();
        const request = harness.buildRequest?.(5);
        if (request?.kind !== ToolsRequestKind.CopySplit) {
            throw new Error('expected a CopySplit request');
        }
        expect(request.funded).toStrictEqual({
            parameters: DEFAULT_RULEBOOK.funded,
            source: CopySplitFundedSource.DefaultRulebook,
        });
    });

    it('names the user rulebook as the source even when it is the very object of the default rulebook', () => {
        harness.rulebookSource = RulebookSource.User;
        harness.rulebook = DEFAULT_RULEBOOK;
        render();
        const request = harness.buildRequest?.(6);
        if (request?.kind !== ToolsRequestKind.CopySplit) {
            throw new Error('expected a CopySplit request');
        }
        expect(request.funded.source).toBe(CopySplitFundedSource.UserRulebook);
        expect(container.textContent).not.toContain('could not be loaded');
    });

    it('names the default rulebook as the source for a copy of it when the signed-in query failed, and says the rulebook failed to load', () => {
        harness.rulebookSource = RulebookSource.DefaultFailed;
        harness.rulebook = structuredClone(DEFAULT_RULEBOOK);
        render();
        const request = harness.buildRequest?.(7);
        if (request?.kind !== ToolsRequestKind.CopySplit) {
            throw new Error('expected a CopySplit request');
        }
        expect(request.funded.source).toBe(
            CopySplitFundedSource.DefaultRulebook,
        );
        const alert = [...container.querySelectorAll('[role="alert"]')].find(
            (entry) =>
                entry.textContent.includes('Your rulebook could not be loaded'),
        );
        expect(alert?.textContent).toContain(
            'Your rulebook could not be loaded, so the standard rules are used.',
        );
    });

    it('says the rulebook is still loading and runs on the default rulebook meanwhile', () => {
        harness.rulebookSource = RulebookSource.DefaultLoading;
        harness.rulebook = structuredClone(DEFAULT_RULEBOOK);
        render();
        const request = harness.buildRequest?.(8);
        if (request?.kind !== ToolsRequestKind.CopySplit) {
            throw new Error('expected a CopySplit request');
        }
        expect(request.funded.source).toBe(
            CopySplitFundedSource.DefaultRulebook,
        );
        expect(container.textContent).toContain(
            'Your rulebook is loading. The standard rules are used until then.',
        );
    });

    it('says nothing about a rulebook load for a signed-out visitor', () => {
        render();
        expect(container.textContent).not.toContain('could not be loaded');
        expect(container.textContent).not.toContain(
            'Your rulebook is loading. The standard rules are used until then.',
        );
    });

    it('ties each invalid input to its alert and marks only the failing input invalid', () => {
        render();
        const total = labelledInput('Total risk');
        const splits = labelledInput('Numbers of accounts');
        const funded = fundedRiskInput();
        expect(total?.getAttribute('aria-invalid')).toBeNull();
        expect(splits?.getAttribute('aria-invalid')).toBeNull();
        expect(funded?.getAttribute('aria-invalid')).toBeNull();
        typeInto(splits, '2,2');
        expect(splits?.getAttribute('aria-invalid')).toBe('true');
        expect(total?.getAttribute('aria-invalid')).toBeNull();
        expect(describedAlert(splits)).toContain(
            'Enter each number only once.',
        );
        typeInto(total, 'abc');
        expect(total?.getAttribute('aria-invalid')).toBe('true');
        expect(describedAlert(total)).toContain('Enter an amount above 0.');
        typeInto(fundedRiskInput(), 'abc');
        expect(fundedRiskInput()?.getAttribute('aria-invalid')).toBe('true');
        expect(describedAlert(fundedRiskInput())).toContain(
            'Enter an amount above 0.',
        );
    });

    it('sends no request while the inputs are invalid and says why', () => {
        render();
        const label = [...container.querySelectorAll('label')].find((entry) =>
            entry.textContent.startsWith('Numbers of accounts'),
        );
        const splits = container.querySelector<HTMLInputElement>(
            `input[id="${CSS.escape(label?.htmlFor ?? '')}"]`,
        );
        if (splits === null) throw new Error('splits input missing');
        const descriptor = Object.getOwnPropertyDescriptor(
            HTMLInputElement.prototype,
            'value',
        );
        act(() => {
            descriptor?.set?.call(splits, '2,2');
            splits.dispatchEvent(new Event('input', { bubbles: true }));
        });
        expect(harness.requestKey).toBeNull();
        expect(container.textContent).toContain('Enter each number only once.');
    });

    it('asks the question of the block in its title and shows the whole-group figures per split', () => {
        harness.result = succeeded();
        render();
        const text = container.textContent;
        expect(text).toContain('One large account or several small ones?');
        expect(text).toContain('2 accounts at $1,000');
        expect(text).toContain('$300\u{A0}±\u{A0}$15');
        expect(text).toContain('$150\u{A0}±\u{A0}$20');
        expect(text).toContain(
            '150 simulations per row, with the usual payout size',
        );
        expect(text).toContain('below one NQ contract');
    });

    it('shows the basis lines, the funded risk used and the correlation of the copies', () => {
        harness.result = succeeded();
        render();
        const text = withInfoTexts(container);
        expect(text).toContain('When funded you risk $250 on every account.');
        expect(text).toContain(
            'All accounts take the same trades, so they win and lose together.',
        );
    });

    it('marks a row within noise and explains the mark', () => {
        harness.result = succeeded();
        render();
        const rows = [...container.querySelectorAll(':scope tbody tr')];
        const single = rows.find((row) =>
            row.textContent.startsWith('1 account at $2,000'),
        );
        expect(single?.textContent).toContain('Can be chance');
        const two = rows.find((row) =>
            row.textContent.startsWith('2 accounts at $1,000'),
        );
        expect(two?.textContent).not.toContain('Can be chance');
        expect(container.textContent).toContain(
            'For rows marked “can be chance”, the difference with the best row is too small to be sure of.',
        );
    });

    it('says it is computing while the worker runs, in a status region', () => {
        harness.phase = ToolsWorkerPhase.Running;
        render();
        expect(hasComputingIndicator(container)).toBe(true);
    });

    it('shows the table frame and the computing status before the worker starts, and no status once done', () => {
        render();
        expect(hasComputingIndicator(container)).toBe(true);
        expect(container.querySelector('thead')).not.toBeNull();
        harness.result = succeeded();
        render();
        expect(hasComputingIndicator(container)).toBe(false);
    });

    it('has no Contracts and no Margin column: both stand under the name of the row', () => {
        harness.result = succeeded();
        render();
        const headers = [...container.querySelectorAll(':scope thead th')].map(
            (header) => header.textContent.trim(),
        );
        expect(headers).not.toContain('Contracts');
        expect(headers).not.toContain('Margin');
        expect(headers).toContain('Average cost');
        expect(container.textContent).not.toContain('n/a');
    });

    it('holds skeleton rows under the computing indicator while the first run is in flight', () => {
        harness.phase = ToolsWorkerPhase.Running;
        render();
        expect(
            container.querySelector('[aria-busy="true"]')?.textContent,
        ).toContain('Computing');
        expect(
            container.querySelectorAll(':scope tbody [data-slot="skeleton"]')
                .length,
        ).toBeGreaterThan(0);
    });

    it('keeps the last table in place, dimmed and named as such, while the inputs are invalid', () => {
        harness.result = succeeded();
        render();
        expect(container.textContent).toContain('2 accounts at $1,000');
        const label = [...container.querySelectorAll('label')].find((entry) =>
            entry.textContent.startsWith('Numbers of accounts'),
        );
        const splits = container.querySelector<HTMLInputElement>(
            `input[id="${CSS.escape(label?.htmlFor ?? '')}"]`,
        );
        if (splits === null) throw new Error('splits input missing');
        const descriptor = Object.getOwnPropertyDescriptor(
            HTMLInputElement.prototype,
            'value',
        );
        act(() => {
            descriptor?.set?.call(splits, '2,2');
            splits.dispatchEvent(new Event('input', { bubbles: true }));
        });
        expect(container.textContent).toContain('Enter each number only once.');
        expect(container.textContent).toContain('2 accounts at $1,000');
        expect(container.textContent).toContain(
            'These are the last figures; correct the marked field to update them.',
        );
        expect(
            container
                .querySelector('[data-slot="data-table"]')
                ?.classList.contains('opacity-50'),
        ).toBe(true);
    });

    it('dims the rows of the earlier inputs and says so when a new calculation fails', () => {
        harness.result = succeeded();
        render();
        harness.failure = 'the worker stopped';
        render();
        expect(container.textContent).toContain('the worker stopped');
        expect(container.textContent).toContain('2 accounts at $1,000');
        expect(container.textContent).toContain(
            'These are the last figures, for your earlier inputs.',
        );
        expect(
            container
                .querySelector('[data-slot="data-table"]')
                ?.classList.contains('opacity-50'),
        ).toBe(true);
    });

    it('shows the fallback note when RuinFirst was requested', () => {
        harness.objective = SizingObjective.RuinFirst;
        harness.result = succeeded({
            isObjectiveNotApplicable: true,
            requestedObjective: SizingObjective.RuinFirst,
        });
        render();
        expect(container.textContent).toContain(
            ENGINE_TEXT.t('advisor.objective.ruinFirstNotApplicable'),
        );
        expect(container.textContent).toContain('sorted by net per month');
    });

    it('has no objective picker of its own, so the page-level picker is the only one', () => {
        harness.result = succeeded({});
        render();
        expect(hasObjectiveSelect(container)).toBe(false);
        expect(withInfoTexts(container)).toContain(
            'Is it better to take the same total risk on one account or to divide it over several copied accounts?',
        );
    });

    it('stacks its three fields on phone, with short labels and the detail behind info buttons', () => {
        render();
        const labels = [...container.querySelectorAll('label')].map(
            (label) => label.textContent,
        );
        expect(labels).toEqual([
            'Total risk ($)',
            'Numbers of accounts',
            'Funded risk ($)',
        ]);
        const grid = labelledInput('Total risk')?.closest('.grid');
        expect(labelledInput('Numbers of accounts')?.closest('.grid')).toBe(
            grid,
        );
        expect(labelledInput('Funded risk ($)')?.closest('.grid')).toBe(grid);
        expect(grid?.classList.contains('sm:grid-cols-3')).toBe(false);
        expect(grid?.classList.contains('md:grid-cols-3')).toBe(true);
        expect(infoText(container, 'Numbers of accounts')).toContain(
            '1, 2, 5, 10',
        );
        expect(infoText(container, 'Total risk ($)')).toContain(
            'Risk per trade of all accounts together. It is divided equally over them.',
        );
        expect(infoText(container, 'Funded risk ($)')).toContain(
            'Risk per funded trade on each account. It is not divided over the accounts.',
        );
    });

    it('never runs the engine on the main thread', () => {
        const source = readFileSync(
            path.join(
                process.cwd(),
                'src/app/[locale]/(dashboard)/profile/prop-calculator/_components/CopySplitSection.tsx',
            ),
            'utf8',
        );
        expect(source).not.toMatch(
            /runCopySplit|copySplitCandidates|simulate\(/,
        );
        expect(source).toContain('useToolsRequest');
    });
});

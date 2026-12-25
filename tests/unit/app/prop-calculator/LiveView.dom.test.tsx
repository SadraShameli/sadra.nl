import { readFileSync } from 'node:fs';
import path from 'node:path';
import { act, type ReactNode } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { LiveView } from '~/app/[locale]/(dashboard)/profile/prop-calculator/(tools)/live/LiveView';
import { EvalLadderScope } from '~/app/[locale]/(dashboard)/profile/prop-calculator/_components/AppliedEvalLadderNotice';
import { defaultCalculatorState } from '~/app/[locale]/(dashboard)/profile/prop-calculator/_components/calculatorReducer';
import { type CalculatorState } from '~/app/[locale]/(dashboard)/profile/prop-calculator/_components/types';
import {
    ALL_FIRMS,
    FirmId,
    InstrumentSymbol,
    type Plan,
} from '~/lib/prop-calculator';
import {
    DEFAULT_RULEBOOK,
    type RulebookParameters,
} from '~/lib/prop-calculator/advisor';
import {
    LiveApplicabilityKind,
    livePlanApplicability,
} from '~/lib/prop-calculator/firms';

import { TOOL_PAGES_TEXT } from '../../../stubs/toolPagesText';
import { typeInto } from '../../components/formDialog';

interface RulebookQueryResult {
    data: RulebookParameters | undefined;
}

const rulebookQueryMock = vi.fn(
    (_input?: unknown, _options?: unknown): RulebookQueryResult => ({
        data: undefined,
    }),
);
const sessionMock = vi.fn(() => ({
    data: null as null | { user: { id: string } },
    error: null,
    isPending: false,
}));

vi.mock('~/lib/auth/client', () => ({
    useSession: () => sessionMock(),
}));

vi.mock('~/trpc/react', async () => {
    const { trpcDoubleReact } = await import('../../../stubs/trpcDouble');
    return trpcDoubleReact({
        procedures: {
            propAccounts: {
                rulebook: {
                    get: {
                        query: (input: unknown, options: unknown) =>
                            rulebookQueryMock(input, options),
                    },
                },
            },
        },
    });
});

vi.mock(
    '~/app/[locale]/(dashboard)/profile/prop-calculator/_components/ToolPageHeading',
    () => ({
        ToolPageHeading: renderNothing,
    }),
);

const inputsSummaryProps = vi.hoisted(() => ({
    calls: [] as { evalLadderScope?: unknown }[],
}));

vi.mock(
    '~/app/[locale]/(dashboard)/profile/prop-calculator/_components/InputsSummary',
    () => ({
        InputsSummary: (props: { evalLadderScope?: unknown }) => {
            inputsSummaryProps.calls.push(props);
            return null;
        },
    }),
);

const actions = vi.hoisted(() => ({
    setInstrument: vi.fn(),
    setStopPoints: vi.fn(),
}));

const currentState = vi.hoisted(() => ({
    state: null as CalculatorState | null,
}));

vi.mock(
    '~/app/[locale]/(dashboard)/profile/prop-calculator/_components/CalculatorProvider',
    () => ({
        useCalculatorActions: () => actions,
        useCalculatorInputs: () => ({ state: currentState.state }),
    }),
);

const NOTICE = '.app-prop-calculator__simulation-failure';
const SKELETON = '.animate-pulse';

function apexPlan(): Plan {
    const firm = ALL_FIRMS.find((candidate) => candidate.id === FirmId.Apex);
    const plan = firm?.plans[0];
    if (plan === undefined) throw new Error('no Apex plan in registry');
    return plan;
}

function e8Plan(): Plan {
    const firm = ALL_FIRMS.find(
        (candidate) => candidate.id === FirmId.E8Futures,
    );
    const plan = firm?.plans[0];
    if (plan === undefined) throw new Error('no E8 Futures plan in registry');
    return plan;
}

function renderNothing(): null {
    return null;
}

function stateWith(patch: Partial<CalculatorState>): CalculatorState {
    return { ...defaultCalculatorState(), ...patch };
}

function topStepLfaPlan(): Plan {
    const firm = ALL_FIRMS.find((candidate) => candidate.id === FirmId.TopStep);
    const plan = firm?.plans.find(
        (candidate) =>
            livePlanApplicability(candidate.id).kind ===
            LiveApplicabilityKind.Builder,
    );
    if (plan === undefined) {
        throw new Error('no TopStep LFA-eligible plan in registry');
    }
    return plan;
}

describe('LiveView (PT-31b)', () => {
    let container: HTMLDivElement;
    let root: Root;

    async function render(node: ReactNode) {
        act(() => {
            root.render(node);
        });
        for (let round = 0; round < 4; round++) {
            await act(async () => {
                await vi.runOnlyPendingTimersAsync();
            });
        }
    }

    function noticeTexts(): string[] {
        return [...container.querySelectorAll(NOTICE)].map(
            (node) => node.textContent,
        );
    }

    beforeEach(() => {
        vi.useFakeTimers();
        vi.stubGlobal('IS_REACT_ACT_ENVIRONMENT', true);
        inputsSummaryProps.calls.length = 0;
        rulebookQueryMock.mockClear();
        rulebookQueryMock.mockReturnValue({ data: undefined });
        sessionMock.mockReturnValue({
            data: null,
            error: null,
            isPending: false,
        });
        container = document.createElement('div');
        document.body.append(container);
        root = createRoot(container);
    });

    afterEach(() => {
        act(() => {
            root.unmount();
        });
        container.remove();
        currentState.state = null;
        vi.clearAllTimers();
        vi.useRealTimers();
        vi.unstubAllGlobals();
    });

    it('starts with ToolPageHeading for Live, so the <h1> and toolbar come first', () => {
        const source = readLiveViewSource();
        expect(firstJsxTagAfterReturn(source)).toBe('ToolPageHeading');
        expect(source).toContain('<ToolPageHeading toolId={ToolId.Live} />');
    });

    it('tells the inputs summary the eval ladder is not used here, because the live result ignores it (PT-97 review)', async () => {
        currentState.state = stateWith({
            instrument: InstrumentSymbol.NQ,
            plan: apexPlan(),
            stopPoints: 10,
        });
        await render(<LiveView />);
        expect(inputsSummaryProps.calls.length).toBeGreaterThan(0);
        for (const props of inputsSummaryProps.calls) {
            expect(props.evalLadderScope).toBe(EvalLadderScope.NotUsedHere);
        }
    });

    it('shows a "no live stage modeled" notice for a firm with no live program, not a SimulationFailureNotice', async () => {
        currentState.state = stateWith({ plan: e8Plan() });
        await render(<LiveView />);
        expect(noticeTexts()).toEqual([]);
        expect(container.textContent).toContain(
            'No live account for this plan',
        );
        expect(container.querySelector(SKELETON)).toBeNull();
    });

    it('asks a first visitor for the instrument and the stop, without an error', async () => {
        currentState.state = stateWith({ plan: apexPlan() });
        await render(<LiveView />);
        expect(noticeTexts()).toEqual([]);
        expect(container.querySelector('[role="alert"]')).toBeNull();
        expect(container.textContent).toContain(
            'Choose an instrument and a stop first.',
        );
        expect(
            container.querySelector('#live-instrument')?.textContent,
        ).toContain('Choose an instrument');
        const stop = container.querySelector<HTMLInputElement>('#live-stop');
        if (stop === null) throw new Error('no stop field');
        typeInto(stop, '0');
        expect(stop.getAttribute('aria-invalid')).toBe('true');
        expect(actions.setStopPoints).not.toHaveBeenCalled();
        typeInto(stop, '25');
        expect(actions.setStopPoints).toHaveBeenCalledExactlyOnceWith(25);
        expect(container.querySelector(SKELETON)).toBeNull();
    });

    it('drops a refused stop once the inputs hold another stop', async () => {
        const inputs = {
            instrument: InstrumentSymbol.NQ,
            plan: apexPlan(),
            trials: 100,
        };
        currentState.state = stateWith({ ...inputs, stopPoints: 25 });
        await render(<LiveView />);
        const stop = container.querySelector<HTMLInputElement>('#live-stop');
        if (stop === null) throw new Error('no stop field');
        typeInto(stop, '');
        expect(stop.getAttribute('aria-invalid')).toBe('true');
        currentState.state = stateWith({ ...inputs, stopPoints: 10 });
        await render(<LiveView />);
        expect(stop.value).toBe('10');
        expect(stop.getAttribute('aria-invalid')).toBeNull();
        currentState.state = stateWith({ ...inputs, stopPoints: 25 });
        await render(<LiveView />);
        expect(stop.value).toBe('25');
        expect(stop.getAttribute('aria-invalid')).toBeNull();
        expect(container.textContent).toMatch(/chance to lose the account/i);
    });

    it('shows a SimulationFailureNotice, not a crash, when the payout request size is $0', async () => {
        currentState.state = stateWith({
            instrument: InstrumentSymbol.NQ,
            payoutRequestSize: 0,
            plan: apexPlan(),
            stopPoints: 10,
        });
        await render(<LiveView />);
        expect(noticeTexts()).toEqual([
            TOOL_PAGES_TEXT.t('live.refusal.payout-request'),
        ]);
        expect(container.querySelector(SKELETON)).toBeNull();
    });

    it('shows the firm-level approximation note for TopStep LFA, but not for a verified Apex plan', async () => {
        currentState.state = stateWith({
            instrument: InstrumentSymbol.NQ,
            plan: topStepLfaPlan(),
            stopPoints: 10,
        });
        await render(<LiveView />);
        expect(container.textContent).toContain(
            TOOL_PAGES_TEXT.t('live.note.approximation'),
        );

        currentState.state = stateWith({
            instrument: InstrumentSymbol.NQ,
            plan: apexPlan(),
            stopPoints: 10,
        });
        await render(<LiveView />);
        expect(container.textContent).not.toContain(
            TOOL_PAGES_TEXT.t('live.note.approximation'),
        );
    });

    it('shows a Skeleton while pending, then the result for a modeled plan with an instrument and stop', async () => {
        const state = stateWith({
            instrument: InstrumentSymbol.NQ,
            plan: apexPlan(),
            stopPoints: 10,
        });
        currentState.state = state;
        act(() => {
            root.render(<LiveView />);
        });
        expect(container.querySelector(SKELETON)).not.toBeNull();
        for (let round = 0; round < 4; round++) {
            await act(async () => {
                await vi.runOnlyPendingTimersAsync();
            });
        }
        expect(container.querySelector(SKELETON)).toBeNull();
        expect(noticeTexts()).toEqual([]);
        expect(container.textContent).toMatch(/chance to lose the account/i);
    });

    function yearlyAverage(): string {
        const label = TOOL_PAGES_TEXT.t('live.expectedAnnualWithdrawals');
        const cell = [...container.querySelectorAll('dt, dd, div')].find(
            (node) => node.textContent.startsWith(label),
        );
        if (cell === undefined) throw new Error(`no figure ${label}`);
        return cell.textContent.slice(label.length);
    }

    it('runs the simulations of the page inputs and gives the same figure with its margin on every visit', async () => {
        const state = stateWith({
            instrument: InstrumentSymbol.NQ,
            plan: apexPlan(),
            stopPoints: 25,
            trials: 700,
        });
        currentState.state = state;
        await render(<LiveView key="first" />);
        const first = yearlyAverage();
        expect(first).toMatch(/^\$[\d,]+\u{A0}±\u{A0}\$[\d,]+$/u);
        expect(container.textContent).toContain('700 simulations');
        await render(<LiveView key="second" />);
        expect(yearlyAverage()).toBe(first);
    });

    it('names the payout size it counts with and where it comes from', async () => {
        const inputs = {
            instrument: InstrumentSymbol.NQ,
            plan: apexPlan(),
            stopPoints: 25,
            trials: 100,
        };
        currentState.state = stateWith(inputs);
        await render(<LiveView />);
        expect(container.textContent).toContain(
            '$500 per payout, from the standard rules',
        );

        sessionMock.mockReturnValue({
            data: { user: { id: 'user-a' } },
            error: null,
            isPending: false,
        });
        rulebookQueryMock.mockReturnValue({
            data: {
                ...DEFAULT_RULEBOOK,
                payout: { ...DEFAULT_RULEBOOK.payout, requestCents: 100_000 },
            },
        });
        await render(<LiveView key="signed-in" />);
        expect(container.textContent).toContain(
            '$1,000 per payout, from your rulebook',
        );

        currentState.state = stateWith({ ...inputs, payoutRequestSize: 750 });
        await render(<LiveView key="entered" />);
        expect(container.textContent).toContain(
            '$750 per payout, from your inputs',
        );
    });

    it('queries the rulebook only with a session, and uses it once signed in', async () => {
        const state = stateWith({
            instrument: InstrumentSymbol.NQ,
            plan: apexPlan(),
            stopPoints: 10,
        });
        currentState.state = state;
        await render(<LiveView />);
        expect(rulebookQueryMock).toHaveBeenCalledWith(
            undefined,
            expect.objectContaining({ enabled: false }),
        );

        sessionMock.mockReturnValue({
            data: { user: { id: 'user-a' } },
            error: null,
            isPending: false,
        });
        rulebookQueryMock.mockReturnValue({
            data: {
                ...DEFAULT_RULEBOOK,
                payout: {
                    ...DEFAULT_RULEBOOK.payout,
                    retainedCushionCents: 90_000_000,
                },
            },
        });
        await render(<LiveView />);
        expect(rulebookQueryMock).toHaveBeenLastCalledWith(
            undefined,
            expect.objectContaining({ enabled: true }),
        );
    });
});

function firstJsxTagAfterReturn(source: string): string {
    const match = /return \(\s*<>\s*<(\w+)/.exec(source);
    return match?.[1] ?? '';
}

function readLiveViewSource(): string {
    return readFileSync(
        path.join(
            process.cwd(),
            'src',
            'app',
            '[locale]',
            '(dashboard)',
            'profile',
            'prop-calculator',
            '(tools)',
            'live',
            'LiveView.tsx',
        ),
        'utf8',
    );
}

import {
    act,
    type ReactNode,
    startTransition,
    useEffect,
    useState,
} from 'react';
import { createRoot, type Root } from 'react-dom/client';
import {
    afterEach,
    beforeEach,
    describe,
    expect,
    it,
    type MockInstance,
    vi,
} from 'vitest';

import {
    CalculatorProvider,
    useCalculatorActions,
    useCalculatorInputs,
} from '~/app/[locale]/(dashboard)/profile/prop-calculator/_components/CalculatorProvider';
import {
    type CalculatorAction,
    CalculatorActionType,
    defaultCalculatorState,
} from '~/app/[locale]/(dashboard)/profile/prop-calculator/_components/calculatorReducer';
import FirmComparisonTable from '~/app/[locale]/(dashboard)/profile/prop-calculator/_components/FirmComparisonTable';
import PlanComparisonTable from '~/app/[locale]/(dashboard)/profile/prop-calculator/_components/PlanComparisonTable';
import { type CalculatorState } from '~/app/[locale]/(dashboard)/profile/prop-calculator/_components/types';
import { encodeState } from '~/app/[locale]/(dashboard)/profile/prop-calculator/_components/urlState';
import {
    type OpenInSimulator,
    useOpenInSimulator,
} from '~/app/[locale]/(dashboard)/profile/prop-calculator/_components/useOpenInSimulator';
import {
    findFirm,
    FirmId,
    parseFirmId,
    serializePlanId,
} from '~/lib/prop-calculator';
import { SizingObjective } from '~/lib/prop-calculator/advisor';
import { OBJECTIVE_URL_PARAMETER } from '~/lib/schemas/url';
import { routes } from '~/lib/site/routes';

enum ComparisonTable {
    Firm = 'firm',
    Plan = 'plan',
}

const ORIGIN = 'http://localhost';
const ACTIONS_LABEL = /^Actions for (.+)$/;
const OPEN_ITEM = 'Open in the simulator';

const navigation = await vi.hoisted(async () => {
    const { createContext } = await import('react');
    const state: {
        setLocation: ((url: URL) => void) | null;
    } = { setLocation: null };
    return {
        LocationContext: createContext(new URL('http://localhost/')),
        router: {
            push: vi.fn((href: string) => {
                startTransition(() => {
                    state.setLocation?.(new URL(href, 'http://localhost'));
                });
            }),
            replace: vi.fn(),
        },
        state,
    };
});

vi.mock('next/navigation', async () => {
    const { useContext, useMemo } = await import('react');
    return {
        usePathname: () => useContext(navigation.LocationContext).pathname,
        useRouter: () => navigation.router,
        useSearchParams: () => {
            const url = useContext(navigation.LocationContext);
            return useMemo(() => new URLSearchParams(url.search), [url]);
        },
    };
});

vi.mock('~/lib/auth/client', () => ({
    useSession: () => ({ data: null, error: null, isPending: false }),
}));

vi.mock('~/trpc/react', async () => {
    const { trpcDoubleReact } = await import('../../../stubs/trpcDouble');
    return trpcDoubleReact({
        procedures: {
            propAccounts: {
                bankroll: {
                    summary: { query: () => ({ data: undefined }) },
                },
                rulebook: {
                    get: { query: () => ({ data: undefined }) },
                },
            },
        },
    });
});

const observed: {
    dispatch: ((action: CalculatorAction) => void) | null;
    handlers: OpenInSimulator[];
    location: null | URL;
    setWinrate: ((value: number) => void) | null;
    state: CalculatorState | null;
} = {
    dispatch: null,
    handlers: [],
    location: null,
    setWinrate: null,
    state: null,
};

function actionTriggers(): HTMLButtonElement[] {
    return [...document.querySelectorAll('button')].filter((button) =>
        ACTIONS_LABEL.test(button.getAttribute('aria-label') ?? ''),
    );
}

function CompareProbe({ table }: { table: ComparisonTable }) {
    const { firms, planOptIns, simInputs, state } = useCalculatorInputs();
    useEffect(() => {
        observed.state = state;
    }, [state]);
    return table === ComparisonTable.Plan ? (
        <PlanComparisonTable
            activePlan={state.plan}
            baseInputs={simInputs}
            firm={state.firm}
            planOptIns={planOptIns}
        />
    ) : (
        <FirmComparisonTable
            activeFirmId={state.firm.id}
            baseInputs={simInputs}
            firms={firms}
            planOptIns={planOptIns}
            targetAccountSize={state.plan.accountSize}
        />
    );
}

function HandlerProbe() {
    const { planOptIns, state } = useCalculatorInputs();
    const { dispatch, setWinrate } = useCalculatorActions();
    const open = useOpenInSimulator(planOptIns);
    useEffect(() => {
        observed.dispatch = dispatch;
        observed.handlers.push(open);
        observed.setWinrate = setWinrate;
        observed.state = state;
    }, [dispatch, open, setWinrate, state]);
    return null;
}

function Location({ children, start }: { children: ReactNode; start: string }) {
    const [url, setUrl] = useState(() => new URL(start, ORIGIN));
    useEffect(() => {
        navigation.state.setLocation = setUrl;
        observed.location = url;
    }, [url]);
    return (
        <navigation.LocationContext.Provider value={url}>
            {children}
        </navigation.LocationContext.Provider>
    );
}

function openItemOf(trigger: HTMLButtonElement): HTMLElement {
    act(() => {
        trigger.focus();
        trigger.dispatchEvent(
            new KeyboardEvent('keydown', { bubbles: true, key: 'Enter' }),
        );
    });
    const item = [
        ...document.body.querySelectorAll<HTMLElement>(
            ':scope [role="menuitem"]',
        ),
    ].find((candidate) => candidate.textContent === OPEN_ITEM);
    if (item === undefined) throw new Error(`no ${OPEN_ITEM} item`);
    return item;
}

function pathnameOf(url: string | URL = ''): string {
    return new URL(String(url), ORIGIN).pathname;
}

function pushedObjective(): null | string {
    const firm = findFirm(FirmId.TopStep);
    const plan = firm?.plans[0];
    if (firm === undefined || plan === undefined) {
        throw new Error('no plan to open');
    }
    act(() => {
        observed.handlers.at(-1)?.(firm, plan);
    });
    const pushed = new URL(
        String(navigation.router.push.mock.calls.at(-1)?.[0]),
        ORIGIN,
    );
    return pushed.searchParams.get(OBJECTIVE_URL_PARAMETER);
}

describe('Open in the simulator from a comparison table', () => {
    let container: HTMLDivElement;
    let root: Root;
    let replaceState: MockInstance<History['replaceState']>;

    beforeEach(() => {
        vi.useFakeTimers();
        vi.stubGlobal('IS_REACT_ACT_ENVIRONMENT', true);
        navigation.router.push.mockClear();
        navigation.router.replace.mockClear();
        observed.dispatch = null;
        observed.handlers = [];
        observed.location = null;
        observed.setWinrate = null;
        observed.state = null;
        window.sessionStorage.clear();
        replaceState = vi.spyOn(window.history, 'replaceState');
        container = document.createElement('div');
        document.body.append(container);
        root = createRoot(container);
    });

    afterEach(() => {
        act(() => {
            root.unmount();
        });
        document.body.replaceChildren();
        vi.clearAllTimers();
        vi.useRealTimers();
        vi.unstubAllGlobals();
        vi.restoreAllMocks();
    });

    async function renderCompare(table: ComparisonTable) {
        const start = {
            ...defaultCalculatorState(),
            trials: 100,
        };
        const compare = `${routes.propCalculator.compare}?${encodeState(start).toString()}`;
        window.history.replaceState(null, '', compare);
        act(() => {
            root.render(
                <Location start={compare}>
                    <CalculatorProvider>
                        <CompareProbe table={table} />
                    </CalculatorProvider>
                </Location>,
            );
        });
        await act(async () => {
            await vi.advanceTimersByTimeAsync(2000);
        });
        replaceState.mockClear();
    }

    function pickRow(
        table: ComparisonTable,
        current: CalculatorState,
    ): HTMLButtonElement {
        const currentLabels = new Set(
            (table === ComparisonTable.Plan
                ? [current.plan]
                : current.firm.plans
            ).map((plan) => `Actions for ${plan.label}`),
        );
        const candidate = actionTriggers().find(
            (button) =>
                !currentLabels.has(button.getAttribute('aria-label') ?? ''),
        );
        if (candidate === undefined) throw new Error('no row to open');
        return candidate;
    }

    it.each([ComparisonTable.Plan, ComparisonTable.Firm])(
        'the %s table moves to the simulator with the row plan and never rewrites the compare URL',
        async (table) => {
            await renderCompare(table);
            const before = observed.state;
            if (before === null) throw new Error('provider state not observed');
            const trigger = pickRow(table, before);
            const label = ACTIONS_LABEL.exec(
                trigger.getAttribute('aria-label') ?? '',
            )?.[1];
            const item = openItemOf(trigger);

            await act(async () => {
                item.click();
                await vi.advanceTimersByTimeAsync(0);
            });

            const rewritten = replaceState.mock.calls.map((call) =>
                pathnameOf(call[2] ?? undefined),
            );
            expect(rewritten).not.toContain(routes.propCalculator.compare);
            expect(navigation.router.push).toHaveBeenCalledTimes(1);
            const pushed = new URL(
                String(navigation.router.push.mock.calls[0]?.[0]),
                ORIGIN,
            );
            expect(pushed.pathname).toBe(routes.propCalculator.simulator);
            const firmId = parseFirmId(pushed.searchParams.get('firm') ?? '');
            const firm = firmId === undefined ? undefined : findFirm(firmId);
            const plan = firm?.findPlanBySerial(
                pushed.searchParams.get('plan') ?? '',
            );
            expect(plan?.label).toBe(label);

            const after = observed.state;
            expect(after?.firm.id).toBe(firm?.id);
            expect(
                table === ComparisonTable.Firm
                    ? after?.firm.id !== before.firm.id
                    : after?.plan.id !== before.plan.id,
            ).toBe(true);
            expect(after === null ? null : serializePlanId(after.plan.id)).toBe(
                pushed.searchParams.get('plan'),
            );
            expect(after?.takesFundedReset).toBe(before.takesFundedReset);
            expect(after?.takesOneTimeEarlyWithdrawal).toBe(
                before.takesOneTimeEarlyWithdrawal,
            );
            expect(observed.location?.pathname).toBe(
                routes.propCalculator.simulator,
            );
        },
    );

    it('keeps one handler while calculator inputs change, so the table columns are not rebuilt', async () => {
        const compare = `${routes.propCalculator.compare}?${encodeState(defaultCalculatorState()).toString()}`;
        window.history.replaceState(null, '', compare);
        act(() => {
            root.render(
                <Location start={compare}>
                    <CalculatorProvider>
                        <HandlerProbe />
                    </CalculatorProvider>
                </Location>,
            );
        });
        const before = observed.state?.winrate;
        act(() => {
            observed.setWinrate?.(0.61);
        });
        expect(observed.state?.winrate).not.toBe(before);
        expect(new Set(observed.handlers).size).toBe(1);
    });

    function openFromHandler(start: string): URL {
        const compare = `${routes.propCalculator.compare}${start}`;
        window.history.replaceState(null, '', compare);
        act(() => {
            root.render(
                <Location start={compare}>
                    <CalculatorProvider>
                        <HandlerProbe />
                    </CalculatorProvider>
                </Location>,
            );
        });
        return new URL(compare, ORIGIN);
    }

    it('carries a deliberately chosen MonthlyNet into the simulator link (PT-63d, F-V15)', () => {
        openFromHandler('');
        act(() => {
            observed.dispatch?.({
                objective: SizingObjective.MonthlyNet,
                type: CalculatorActionType.SetObjective,
            });
        });
        expect(pushedObjective()).toBe(SizingObjective.MonthlyNet);
    });

    it('carries an objective the page was opened with into the simulator link (PT-63d)', () => {
        openFromHandler(
            `?${encodeState({
                ...defaultCalculatorState(),
                objective: SizingObjective.CycleCash,
            }).toString()}`,
        );
        expect(pushedObjective()).toBe(SizingObjective.CycleCash);
    });

    it('writes no objective when none was chosen, so the simulator picks its own default (PT-63d)', () => {
        openFromHandler('');
        expect(pushedObjective()).toBeNull();
    });
});

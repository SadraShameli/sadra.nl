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

import {
    AccountCreator,
    AccountEditor,
} from '~/app/[locale]/(dashboard)/profile/prop-calculator/accounts/_components/AccountForm';
import { NavigationBlockerProvider } from '~/components/NavigationBlocker';
import {
    AccountStage,
    AccountStatus,
    AccountTracking,
    DashboardBalanceConvention,
    planNameOf,
} from '~/lib/prop-accounts';
import {
    ALL_FIRMS,
    type FirmId,
    NO_PLAN_OPT_INS,
    type Plan,
    PlanAvailability,
    serializePlanId,
    type TradingFirm,
} from '~/lib/prop-calculator';

const reorderState = vi.hoisted(() => ({ enabled: false }));

vi.mock(import('~/lib/prop-calculator'), async (importOriginal) => {
    const actual = await importOriginal();
    return {
        ...actual,
        findFirm(id: FirmId) {
            const real = actual.findFirm(id);
            if (real === undefined || !reorderState.enabled) return real;
            const discontinued = real.plans.find(
                (candidate) =>
                    candidate.availability ===
                    actual.PlanAvailability.Discontinued,
            );
            if (discontinued === undefined) return real;
            const reordered = [
                discontinued,
                ...real.plans.filter((candidate) => candidate !== discontinued),
            ];
            const clone = Object.create(
                Object.getPrototypeOf(real) as object,
            ) as TradingFirm;
            Object.assign(clone, real, { plans: reordered });
            return clone;
        },
    };
});

interface FakeQuery {
    data: unknown;
    error: Error | null;
    isError: boolean;
    isPending: boolean;
}

const harness = vi.hoisted(() => {
    const queries = new Map<string, FakeQuery>();
    const mutations = new Map<
        string,
        Mock<(input?: unknown) => Promise<unknown>>
    >();
    const pending: FakeQuery = {
        data: undefined,
        error: null,
        isError: false,
        isPending: true,
    };
    function mutateAsyncOf(path: string) {
        const existing = mutations.get(path);
        if (existing !== undefined) return existing;
        const created = vi.fn((_input?: unknown) =>
            Promise.resolve<unknown>({ id: 'created' }),
        );
        mutations.set(path, created);
        return created;
    }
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
                            isPending: false,
                            mutate: vi.fn(),
                            mutateAsync: mutateAsyncOf(name),
                        });
                    }
                    return key === 'invalidate' || key === 'cancel'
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
        mutateAsyncOf,
        queries,
        reset() {
            queries.clear();
            mutations.clear();
        },
    };
});

vi.mock('next/navigation', () => ({
    usePathname: () => '/profile/prop-calculator/accounts',
    useRouter: () => ({ push: vi.fn(), refresh: vi.fn(), replace: vi.fn() }),
    useSearchParams: () => new URLSearchParams(),
}));

vi.mock('sonner', () => ({ toast: { error: vi.fn(), success: vi.fn() } }));

vi.mock('~/trpc/react', async () => {
    const { trpcDoubleReact } = await import('../../../../stubs/trpcDouble');
    return trpcDoubleReact({
        procedures: harness.api,
    });
});

interface FirmPlan {
    readonly firm: TradingFirm;
    readonly plan: Plan;
}

function findFirmPlan(isMatch: (plan: Plan) => boolean): FirmPlan {
    for (const firm of ALL_FIRMS) {
        const plan = firm.plans.find((candidate) => isMatch(candidate));
        if (plan !== undefined) return { firm, plan };
    }
    throw new Error('no plan matches the predicate');
}

const DISCONTINUED = findFirmPlan(
    (plan) => plan.availability === PlanAvailability.Discontinued,
);
const PURCHASABLE_SIBLING = (() => {
    const plan = DISCONTINUED.firm.plans.find(
        (candidate) => candidate.availability === PlanAvailability.Purchasable,
    );
    if (plan === undefined) {
        throw new Error('the discontinued plan firm has no purchasable plan');
    }
    return plan;
})();
function optionValues(scope: ParentNode): string[] {
    return [...scope.querySelectorAll('option')].map((option) => option.value);
}

function query(data: unknown): FakeQuery {
    return { data, error: null, isError: false, isPending: false };
}

describe('the account form threads the new-purchase intent (PT-71f)', () => {
    let container: HTMLDivElement;
    let root: Root;

    beforeEach(() => {
        vi.stubGlobal('IS_REACT_ACT_ENVIRONMENT', true);
        harness.reset();
        reorderState.enabled = false;
        harness.queries.set('propAccounts.account.list', query([]));
        harness.queries.set('propAccounts.copyGroup.list', query([]));
        harness.queries.set('propAccounts.externalFirm.list', query([]));
        container = document.createElement('div');
        document.body.append(container);
        root = createRoot(container);
    });

    afterEach(() => {
        reorderState.enabled = false;
        act(() => {
            root.unmount();
        });
        document.body.replaceChildren();
        vi.unstubAllGlobals();
    });

    it('does not offer a discontinued plan when creating a modeled account', () => {
        act(() => {
            root.render(
                <NavigationBlockerProvider>
                    <AccountCreator
                        initialFirm={DISCONTINUED.firm.id}
                        initialOptIns={NO_PLAN_OPT_INS}
                        initialPlan={serializePlanId(PURCHASABLE_SIBLING.id)}
                    />
                </NavigationBlockerProvider>,
            );
        });
        expect(optionValues(container)).not.toContain(
            planNameOf(DISCONTINUED.plan.label),
        );
    });

    it('keeps an existing account on a discontinued plan selectable when editing', async () => {
        const stored = {
            accountSize: DISCONTINUED.plan.id.accountSize,
            archivedAt: null,
            copyGroupId: null,
            createdAt: new Date('2026-08-01T12:00:00Z'),
            dashboardConvention: DashboardBalanceConvention.Nominal,
            externalAlias: null,
            externalFirmId: null,
            firmId: DISCONTINUED.firm.id,
            firstFundedTradeOn: null,
            fundedOn: null,
            id: 'a2c1e4b6-9d3f-4a7e-8b2c-1d3e5f6a7b8c',
            label: 'Legacy-account',
            liveStartBalanceCents: null,
            notes: null,
            optIns: NO_PLAN_OPT_INS,
            personalRules: {},
            planLabel: null,
            planRulesFingerprint: null,
            planSerial: serializePlanId(DISCONTINUED.plan.id),
            purchasedOn: '2026-08-03',
            readIssues: [],
            replacesAccountId: null,
            roundId: null,
            stage: AccountStage.Funded,
            status: AccountStatus.Active,
            tags: [],
            tracking: AccountTracking.Modeled,
            updatedAt: new Date('2026-08-01T12:00:00Z'),
            userId: 'user-a',
        };
        harness.queries.set('propAccounts.account.get', query(stored));
        act(() => {
            root.render(
                <NavigationBlockerProvider>
                    <AccountEditor id="a2c1e4b6-9d3f-4a7e-8b2c-1d3e5f6a7b8c" />
                </NavigationBlockerProvider>,
            );
        });
        expect(optionValues(container)).toContain(
            planNameOf(DISCONTINUED.plan.label),
        );
        expect(container.textContent).toContain('No longer sold');
    });
});

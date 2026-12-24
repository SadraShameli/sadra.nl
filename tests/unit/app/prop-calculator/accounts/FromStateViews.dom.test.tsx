import { act } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import {
    overviewAccountRequestsFor,
    type OverviewOutcome,
    OverviewOutcomeKind,
    overviewOutcomeOf,
    type OverviewRequest,
    overviewRequestKey,
    OverviewRequestKind,
    ValueChainStepOutcomeKind,
} from '~/app/[locale]/(dashboard)/profile/prop-calculator/_workers/overviewWorkerMessages';
import { LiveTransitionPreviewCard } from '~/app/[locale]/(dashboard)/profile/prop-calculator/accounts/_components/detail/LiveTransitionPreviewCard';
import { PlanPayoutLink } from '~/app/[locale]/(dashboard)/profile/prop-calculator/accounts/_components/detail/PlanPayoutLink';
import { SimulateAccountLink } from '~/app/[locale]/(dashboard)/profile/prop-calculator/accounts/_components/detail/SimulateAccountLink';
import {
    AccountFromStateViewKind,
    accountFromStateViewOf,
} from '~/app/[locale]/(dashboard)/profile/prop-calculator/accounts/_components/overview/accountFromStateModel';
import { uniformSlotEngine } from '~/app/[locale]/(dashboard)/profile/prop-calculator/accounts/_components/overview/engineSlot';
import { NextPayoutCard } from '~/app/[locale]/(dashboard)/profile/prop-calculator/accounts/_components/overview/NextPayoutCard';
import { type NextPayoutCardModel } from '~/app/[locale]/(dashboard)/profile/prop-calculator/accounts/_components/overview/overviewModel';
import { Locale } from '~/lib/i18n/Locale';
import { AccountReadIssueKind, usdCents } from '~/lib/prop-accounts';
import {
    dollars,
    findFirm,
    FirmId,
    NO_PLAN_OPT_INS,
    type Plan,
    serializePlanId,
    TopStepVariant,
} from '~/lib/prop-calculator';
import {
    AccountReconstruction,
    type AccountSnapshotInput,
    DashboardBalanceConvention,
    DEFAULT_RULEBOOK,
    NO_PENDING_PAYOUT_COUNTS,
    SizingStage,
    StartBasis,
} from '~/lib/prop-calculator/advisor';
import {
    MilestoneKind,
    ValueResultKind,
} from '~/lib/prop-calculator/advisor/value';
import { routes } from '~/lib/site/routes';

import { ENGINE_TEXT } from '../../../../stubs/engineText';
import { OVERVIEW_TEXT } from '../../../../stubs/overviewText';
import { withMessages } from '../../../../stubs/withMessages';
import { infoContent, infoText, withInfoTexts } from '../infoPopover';
import { detailListEntries } from './detailListEntries';
import { NextPayoutSectionWithWorker } from './NextPayoutSectionWithWorker';

vi.mock(
    '~/components/PendingPage',
    () => import('../../../../stubs/pendingPage'),
);

vi.mock('next/navigation', () => ({
    usePathname: () => '/profile/prop-calculator/accounts/x',
    useRouter: () => ({ push: vi.fn(), replace: vi.fn() }),
    useSearchParams: () => new URLSearchParams(),
}));

function topStep(): Plan {
    const plan = findFirm(FirmId.TopStep)?.findPlan({
        accountSize: 50_000,
        firm: FirmId.TopStep,
        variant: TopStepVariant.StandardStandard,
    });
    if (!plan) throw new Error('TopStep 50K plan missing');
    return plan;
}

const PLAN = topStep();
const TINY_RUN = { maxEvalDays: 150, seed: 7, trials: 30 } as const;
const HEAVY_TEST_TIMEOUT_MS = 10_000;

const FUNDED: AccountSnapshotInput = {
    asOf: '2026-03-02',
    balance: dollars(52_000),
    dashboardConvention: DashboardBalanceConvention.Nominal,
    firstFundedTradeOn: '2026-01-05',
    highestEodBalance: dollars(52_000),
    highestIntradayBalance: dollars(52_000),
    payoutsTaken: 0,
    stage: SizingStage.Funded,
    tradingDays: 12,
};

function accountRequestOf(requests: readonly OverviewRequest[]) {
    return requests.find(
        (request) => request.kind === OverviewRequestKind.AccountFromState,
    );
}

function nextPayoutCardModel(): NextPayoutCardModel {
    const [request] = overviewAccountRequestsFor(
        [
            {
                account: FUNDED,
                firmId: FirmId.TopStep,
                measuredRebuyLag: null,
                optIns: NO_PLAN_OPT_INS,
                pendingPayoutCounts: NO_PENDING_PAYOUT_COUNTS,
                planSerial: serializePlanId(PLAN.id),
            },
        ],
        DEFAULT_RULEBOOK,
    );
    if (request === undefined) throw new Error('no request');
    return {
        disclosures: ['never merged into the fresh-start projection'],
        rows: [
            {
                accountId: 'a',
                label: 'Alpha',
                plan: 'TopStep 50K',
                view: readyView(request),
            },
            {
                accountId: 'b',
                label: 'Bravo',
                plan: 'TopStep 50K',
                view: { kind: AccountFromStateViewKind.Pending },
            },
            {
                accountId: 'c',
                label: 'Charlie',
                plan: 'TopStep 50K',
                view: {
                    kind: AccountFromStateViewKind.Refused,
                    reason: 'the stop is too wide',
                },
            },
        ],
        statusNote: null,
    };
}

function readyView(request: OverviewRequest) {
    const outcome: OverviewOutcome = {
        key: overviewRequestKey(request),
        kind: OverviewOutcomeKind.Succeeded,
        result: {
            figures: {
                milestone: {
                    debited: 1000,
                    kind: MilestoneKind.Funded,
                    received: 400,
                    unmetGates: [],
                    value: {
                        kind: ValueChainStepOutcomeKind.Value,
                        value: valueOf(2500),
                    },
                },
                nextPayout: null,
                stage: SizingStage.Eval,
                startBasis: StartBasis.FromState,
                trials: 2000,
                valueNow: valueOf(1800),
            },
            kind: OverviewRequestKind.AccountFromState,
        },
    };
    return accountFromStateViewOf(
        OVERVIEW_TEXT,
        ENGINE_TEXT,
        {
            ...uniformSlotEngine(null),
            outcomes: new Map([[outcome.key, outcome]]),
        },
        request,
    );
}

function requestOfKind(
    requests: readonly OverviewRequest[],
    kind: OverviewRequestKind,
) {
    return requests.find((request) => request.kind === kind);
}

async function settle() {
    await act(async () => {
        await new Promise((resolve) => {
            setTimeout(resolve, 30);
        });
    });
}

function valueOf(amount: number) {
    return {
        creditFree: { standardError: 70, value: amount },
        creditInclusive: { standardError: 70, value: amount + 150 },
        kind: ValueResultKind.Value as const,
        seed: 42,
        trials: 2000,
    };
}

describe('from-state views', () => {
    let container: HTMLDivElement;
    let root: Root;

    function render(node: React.ReactNode) {
        act(() => {
            root.render(node);
        });
    }

    beforeEach(() => {
        vi.stubGlobal('IS_REACT_ACT_ENVIRONMENT', true);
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

    describe('PlanPayoutLink', () => {
        const input = {
            paidPayoutsSinceLastLiveAccount: 0,
            pendingPayoutCounts: NO_PENDING_PAYOUT_COUNTS,
            plan: PLAN,
            snapshot: {
                asOf: '2026-12-10',
                balance: dollars(PLAN.accountSize + 3000),
                dashboardConvention: DashboardBalanceConvention.Nominal,
                highestEodBalance: dollars(PLAN.accountSize + 3000),
                payoutsTaken: 0,
                stage: SizingStage.Funded,
            },
        };

        it('opens the planner for an account whose rules were read', () => {
            render(
                <PlanPayoutLink
                    {...input}
                    account={{ personalRules: {}, readIssues: [] }}
                />,
            );
            expect(
                container
                    .querySelector('a')
                    ?.getAttribute('href')
                    ?.startsWith(`${routes.propCalculator.payoutPlanner}?`),
            ).toBe(true);
        });

        it('is written in Dutch for a Dutch reader', () => {
            render(
                withMessages(
                    Locale.Dutch,
                    <PlanPayoutLink
                        {...input}
                        account={{ personalRules: {}, readIssues: [] }}
                    />,
                ),
            );
            expect(container.querySelector('a')?.textContent).toBe(
                'Een payout plannen voor dit account',
            );
        });

        it('links nothing and says why when the personal rules could not be read', () => {
            render(
                <PlanPayoutLink
                    {...input}
                    account={{
                        personalRules: {},
                        readIssues: [
                            { kind: AccountReadIssueKind.CorruptPersonalRules },
                        ],
                    }}
                />,
            );
            expect(container.querySelector('a')).toBeNull();
            expect(container.textContent).toContain(
                'its personal rules could not be read',
            );
        });
    });

    describe('SimulateAccountLink', () => {
        it('links to the simulator with the plan and says it is a fresh start with the unsized funded risk caveat', () => {
            render(
                <SimulateAccountLink
                    personalMaxRiskPerTrade={null}
                    plan={PLAN}
                    rulebook={DEFAULT_RULEBOOK}
                    rulebookError={null}
                    stage={SizingStage.Funded}
                />,
            );
            const anchor = container.querySelector('a');
            expect(anchor?.textContent).toBe('Simulate this account');
            expect(
                anchor
                    ?.getAttribute('href')
                    ?.startsWith(`${routes.propCalculator.simulator}?`),
            ).toBe(true);
            expect(container.textContent.toLowerCase()).toContain(
                'fresh start',
            );
            expect(container.textContent).toContain('without whole contracts');
        });

        it('says the rulebook could not be loaded, with the error, and links nothing', () => {
            render(
                <SimulateAccountLink
                    personalMaxRiskPerTrade={null}
                    plan={PLAN}
                    rulebook={undefined}
                    rulebookError="the rulebook query failed"
                    stage={SizingStage.Funded}
                />,
            );
            expect(container.querySelector('a')).toBeNull();
            expect(container.textContent).toContain(
                'rulebook could not be loaded',
            );
            expect(container.textContent).toContain(
                'the rulebook query failed',
            );
        });

        it('says so when the rulebook has not loaded or the account is live, and links nothing', () => {
            render(
                <SimulateAccountLink
                    personalMaxRiskPerTrade={null}
                    plan={PLAN}
                    rulebook={undefined}
                    rulebookError={null}
                    stage={SizingStage.Funded}
                />,
            );
            expect(container.querySelector('a')).toBeNull();
            expect(container.textContent).toContain('rulebook has not loaded');
            render(
                <SimulateAccountLink
                    personalMaxRiskPerTrade={null}
                    plan={PLAN}
                    rulebook={DEFAULT_RULEBOOK}
                    rulebookError={null}
                    stage={SizingStage.Live}
                />,
            );
            expect(container.querySelector('a')).toBeNull();
            expect(container.textContent).toContain('live account');
        });
    });

    describe('LiveTransitionPreviewCard', () => {
        it('shows the TopStep live start with its range, since a capped balance under $10,000 starts lower (N-94)', () => {
            const account = AccountReconstruction.rebuild(
                FUNDED,
                PLAN,
                null,
                NO_PENDING_PAYOUT_COUNTS,
                DEFAULT_RULEBOOK.live.cushionPercent,
            );
            render(<LiveTransitionPreviewCard account={account} plan={PLAN} />);
            expect(container.textContent).toContain('$10,000');
            expect(container.textContent).toContain(
                'Between $1,000 and $10,000, depending on the reserve balance carried into the live account.',
            );
        });
    });

    describe('NextPayoutSection', () => {
        const posted: { requests: OverviewRequest[] }[] = [];

        class FakeWorker {
            protected listener: ((event: { data: unknown }) => void) | null =
                null;

            addEventListener(
                type: string,
                listener: (event: { data: unknown }) => void,
            ) {
                if (type === 'message') this.listener = listener;
            }

            postMessage(message: {
                request: { requests: OverviewRequest[] };
                runId: number;
            }) {
                posted.push(message.request);
                const outcomes: OverviewOutcome[] =
                    message.request.requests.map((request) => ({
                        ...overviewOutcomeOf({
                            ...request,
                            spec: { ...request.spec, run: TINY_RUN },
                        }),
                        key: overviewRequestKey(request),
                    }));
                queueMicrotask(() => {
                    this.listener?.({
                        data: {
                            kind: 'done',
                            result: { outcomes },
                            runId: message.runId,
                        },
                    });
                });
            }

            protected deliver(data: unknown) {
                this.listener?.({ data });
            }

            terminate() {
                this.listener = null;
            }
        }

        class ChainFailingWorker extends FakeWorker {
            override postMessage(message: {
                request: { requests: OverviewRequest[] };
                runId: number;
            }) {
                const isChain = message.request.requests.some(
                    (request) =>
                        request.kind === OverviewRequestKind.ValueChain,
                );
                if (!isChain) {
                    super.postMessage(message);
                    return;
                }
                posted.push(message.request);
                queueMicrotask(() => {
                    this.deliver({
                        kind: 'failed',
                        reason: 'the chain worker crashed',
                        runId: message.runId,
                    });
                });
            }
        }

        class SilentWorker extends FakeWorker {
            override postMessage(message: {
                request: { requests: OverviewRequest[] };
                runId: number;
            }) {
                posted.push(message.request);
            }
        }

        beforeEach(() => {
            posted.length = 0;
        });

        it(
            'computes the value, the milestone, the next payout, the payout path, the chain position and the retire information from the account state',
            async () => {
                vi.stubGlobal('Worker', FakeWorker);
                const account = AccountReconstruction.rebuild(
                    FUNDED,
                    PLAN,
                    null,
                    NO_PENDING_PAYOUT_COUNTS,
                    DEFAULT_RULEBOOK.live.cushionPercent,
                );
                render(
                    <NextPayoutSectionWithWorker
                        account={account}
                        input={FUNDED}
                        measuredRebuyLag={null}
                        plan={PLAN}
                        rulebook={DEFAULT_RULEBOOK}
                        rulebookError={null}
                    />,
                );
                await settle();
                const text = container.textContent;
                expect(text).toContain('Value from this state, credit-free');
                expect(text).toContain(
                    'From the account state as of 2 Mar 2026, not a fresh start',
                );
                expect(text).toContain('Expected time to the next payout');
                expect(text).toContain('Path to the next payout');
                expect(text).toContain(
                    'Position in the value chain of the plan',
                );
                expect(text).toContain('Keep or start a fresh account');
                expect(withInfoTexts(container)).toContain('Information only');
                const kinds = posted.flatMap((request) =>
                    request.requests.map((candidate) => candidate.kind),
                );
                expect(kinds).toContain(OverviewRequestKind.AccountFromState);
                expect(kinds).toContain(OverviewRequestKind.RetireComparison);
                expect(kinds).toContain(OverviewRequestKind.ValueChain);
                const everyRequest = posted.flatMap((entry) => entry.requests);
                for (const request of everyRequest) {
                    expect(JSON.stringify(request)).not.toContain(
                        'computeRisk',
                    );
                }
            },
            HEAVY_TEST_TIMEOUT_MS,
        );

        it(
            'shows the first payout eligible step assumptions in the chain position, the lines the tools card shows (PT-67e)',
            async () => {
                vi.stubGlobal('Worker', FakeWorker);
                const account = AccountReconstruction.rebuild(
                    FUNDED,
                    PLAN,
                    null,
                    NO_PENDING_PAYOUT_COUNTS,
                    DEFAULT_RULEBOOK.live.cushionPercent,
                );
                render(
                    <NextPayoutSectionWithWorker
                        account={account}
                        input={FUNDED}
                        measuredRebuyLag={null}
                        plan={PLAN}
                        rulebook={DEFAULT_RULEBOOK}
                        rulebookError={null}
                    />,
                );
                await settle();
                const list = infoContent(
                    container,
                    'Position in the value chain of the plan',
                ).querySelector(
                    'ul[aria-label="First payout eligible assumptions"]',
                );
                expect(list).not.toBeNull();
                expect(list?.querySelectorAll('li').length).toBeGreaterThan(1);
                expect(withInfoTexts(container)).toContain(
                    'First payout eligible assumptions',
                );
            },
            HEAVY_TEST_TIMEOUT_MS,
        );

        it(
            'carries the personal payout override and retained cushion into the account request and the payout path, as the header figures do (PT-68b)',
            async () => {
                vi.stubGlobal('Worker', FakeWorker);
                const account = AccountReconstruction.rebuild(
                    FUNDED,
                    PLAN,
                    null,
                    NO_PENDING_PAYOUT_COUNTS,
                    DEFAULT_RULEBOOK.live.cushionPercent,
                );
                const props = {
                    account,
                    input: FUNDED,
                    measuredRebuyLag: null,
                    plan: PLAN,
                    rulebook: DEFAULT_RULEBOOK,
                    rulebookError: null,
                };
                render(<NextPayoutSectionWithWorker {...props} />);
                await settle();
                const pathWithoutRules = container.textContent;
                const withoutRules = posted.flatMap((entry) => entry.requests);
                posted.length = 0;
                render(
                    <NextPayoutSectionWithWorker
                        {...props}
                        personalRules={{
                            payoutRequestOverrideCents: usdCents(40_000),
                            retainedCushionCents: usdCents(900_000),
                        }}
                    />,
                );
                await settle();
                const withRules = posted.flatMap((entry) => entry.requests);
                const personal = accountRequestOf(withRules);
                expect(personal?.spec.enginePolicy.payoutRequestOverride).toBe(
                    400,
                );
                expect(
                    personal?.spec.enginePolicy.retainedCushionRequest,
                ).toBeGreaterThanOrEqual(9000);
                expect(
                    accountRequestOf(withoutRules)?.spec.enginePolicy
                        .payoutRequestOverride,
                ).not.toBe(400);
                expect(container.textContent).not.toBe(pathWithoutRules);
            },
            HEAVY_TEST_TIMEOUT_MS,
        );

        it(
            'gives the retire and value chain requests the account personal rules, as PT-68g runs the retire comparison at the same limits (PT-67e)',
            async () => {
                vi.stubGlobal('Worker', FakeWorker);
                const account = AccountReconstruction.rebuild(
                    FUNDED,
                    PLAN,
                    null,
                    NO_PENDING_PAYOUT_COUNTS,
                    DEFAULT_RULEBOOK.live.cushionPercent,
                );
                const props = {
                    account,
                    input: FUNDED,
                    measuredRebuyLag: null,
                    plan: PLAN,
                    rulebook: DEFAULT_RULEBOOK,
                    rulebookError: null,
                };
                render(<NextPayoutSectionWithWorker {...props} />);
                await settle();
                const baseline = posted.flatMap((entry) => entry.requests);
                render(null);
                posted.length = 0;
                render(
                    <NextPayoutSectionWithWorker
                        {...props}
                        personalRules={{
                            retainedCushionCents: usdCents(900_000),
                        }}
                    />,
                );
                await settle();
                const withRules = posted.flatMap((entry) => entry.requests);
                for (const kind of [
                    OverviewRequestKind.RetireComparison,
                    OverviewRequestKind.ValueChain,
                ]) {
                    expect(
                        requestOfKind(withRules, kind)?.spec.enginePolicy
                            .retainedCushionRequest,
                    ).toBeGreaterThanOrEqual(9000);
                    expect(
                        requestOfKind(baseline, kind)?.spec.enginePolicy
                            .retainedCushionRequest,
                    ).toBeLessThan(9000);
                }
            },
            HEAVY_TEST_TIMEOUT_MS,
        );

        it(
            'keeps the account figures when the group of fresh-chain requests fails, and says only the chain is unavailable',
            async () => {
                posted.length = 0;
                vi.stubGlobal('Worker', ChainFailingWorker);
                const account = AccountReconstruction.rebuild(
                    FUNDED,
                    PLAN,
                    null,
                    NO_PENDING_PAYOUT_COUNTS,
                    DEFAULT_RULEBOOK.live.cushionPercent,
                );
                render(
                    <NextPayoutSectionWithWorker
                        account={account}
                        input={FUNDED}
                        measuredRebuyLag={null}
                        plan={PLAN}
                        rulebook={DEFAULT_RULEBOOK}
                        rulebookError={null}
                    />,
                );
                await settle();
                const text = container.textContent;
                expect(text).toContain('Value from this state, credit-free');
                expect(text).toContain('Expected time to the next payout');
                expect(text).toContain('Keep or start a fresh account');
                expect(text).toContain('Value chain: the chain worker crashed');
            },
            HEAVY_TEST_TIMEOUT_MS,
        );

        it(
            'says the account cannot be valued after the next payout request, while the value now and the next payout stay (TopStep 50K at 50,300)',
            async () => {
                vi.stubGlobal('Worker', FakeWorker);
                const nearThreshold: AccountSnapshotInput = {
                    ...FUNDED,
                    balance: dollars(50_300),
                    highestEodBalance: dollars(50_300),
                    highestIntradayBalance: dollars(50_300),
                };
                const account = AccountReconstruction.rebuild(
                    nearThreshold,
                    PLAN,
                    null,
                    NO_PENDING_PAYOUT_COUNTS,
                    DEFAULT_RULEBOOK.live.cushionPercent,
                );
                render(
                    <NextPayoutSectionWithWorker
                        account={account}
                        input={nearThreshold}
                        measuredRebuyLag={null}
                        plan={PLAN}
                        rulebook={DEFAULT_RULEBOOK}
                        rulebookError={null}
                    />,
                );
                await settle();
                const text = container.textContent;
                expect(text).toContain('Value from this state, credit-free');
                expect(text).toContain('Expected time to the next payout');
                expect(text).toContain(
                    'The account cannot be valued after the next payout request',
                );
                expect(text).not.toContain(
                    'Credit-free gain from the milestone',
                );
            },
            HEAVY_TEST_TIMEOUT_MS,
        );

        it('announces the pending figures through a status role', () => {
            vi.stubGlobal('Worker', SilentWorker);
            const account = AccountReconstruction.rebuild(
                FUNDED,
                PLAN,
                null,
                NO_PENDING_PAYOUT_COUNTS,
                DEFAULT_RULEBOOK.live.cushionPercent,
            );
            render(
                <NextPayoutSectionWithWorker
                    account={account}
                    input={FUNDED}
                    measuredRebuyLag={null}
                    plan={PLAN}
                    rulebook={DEFAULT_RULEBOOK}
                    rulebookError={null}
                />,
            );
            expect(
                container.querySelector('[role="status"]')?.textContent,
            ).toBe('Loading');
            expect(
                [...container.querySelectorAll('[role="status"]')].some(
                    ({ textContent }) =>
                        textContent.includes('Comparing with a fresh account'),
                ),
            ).toBe(true);
            for (const heading of [
                'Path to the next payout',
                'Position in the value chain of the plan',
                'Keep or start a fresh account',
                'Days left to earn',
            ]) {
                expect(container.textContent).toContain(heading);
            }
        });

        it('says the rulebook could not be loaded, with the error, instead of saying it has not loaded', () => {
            vi.stubGlobal('Worker', FakeWorker);
            const account = AccountReconstruction.rebuild(
                FUNDED,
                PLAN,
                null,
                NO_PENDING_PAYOUT_COUNTS,
                DEFAULT_RULEBOOK.live.cushionPercent,
            );
            render(
                <NextPayoutSectionWithWorker
                    account={account}
                    input={FUNDED}
                    measuredRebuyLag={null}
                    plan={PLAN}
                    rulebook={undefined}
                    rulebookError="the rulebook query failed"
                />,
            );
            expect(container.textContent).toContain(
                'rulebook could not be loaded',
            );
            expect(container.textContent).toContain(
                'the rulebook query failed',
            );
            expect(container.textContent).not.toContain('has not loaded');
            expect(posted).toHaveLength(0);
        });

        it('does not call a non-live account with an unresolvable plan a live account', () => {
            vi.stubGlobal('Worker', FakeWorker);
            const unlisted = Object.create(PLAN, {
                id: { value: { ...PLAN.id, accountSize: 12_345 } },
            }) as Plan;
            const account = AccountReconstruction.rebuild(
                FUNDED,
                PLAN,
                null,
                NO_PENDING_PAYOUT_COUNTS,
                DEFAULT_RULEBOOK.live.cushionPercent,
            );
            render(
                <NextPayoutSectionWithWorker
                    account={account}
                    input={FUNDED}
                    measuredRebuyLag={null}
                    plan={unlisted}
                    rulebook={DEFAULT_RULEBOOK}
                    rulebookError={null}
                />,
            );
            expect(container.textContent).not.toContain('live account');
            expect(container.textContent).toContain(
                'plan of this account is not modeled',
            );
            expect(posted).toHaveLength(0);
        });

        it('says the rulebook has not loaded instead of computing', () => {
            vi.stubGlobal('Worker', FakeWorker);
            const account = AccountReconstruction.rebuild(
                FUNDED,
                PLAN,
                null,
                NO_PENDING_PAYOUT_COUNTS,
                DEFAULT_RULEBOOK.live.cushionPercent,
            );
            render(
                <NextPayoutSectionWithWorker
                    account={account}
                    input={FUNDED}
                    measuredRebuyLag={null}
                    plan={PLAN}
                    rulebook={undefined}
                    rulebookError={null}
                />,
            );
            expect(container.textContent).toContain('rulebook has not loaded');
            expect(posted).toHaveLength(0);
        });

        it('says a live account has no from-state value model and posts nothing', () => {
            vi.stubGlobal('Worker', FakeWorker);
            const liveInput = { ...FUNDED, stage: SizingStage.Live };
            const account = AccountReconstruction.rebuild(
                liveInput,
                PLAN,
                null,
                NO_PENDING_PAYOUT_COUNTS,
                DEFAULT_RULEBOOK.live.cushionPercent,
            );
            render(
                <NextPayoutSectionWithWorker
                    account={account}
                    input={liveInput}
                    measuredRebuyLag={null}
                    plan={PLAN}
                    rulebook={DEFAULT_RULEBOOK}
                    rulebookError={null}
                />,
            );
            expect(container.textContent).toContain(
                'live account has no from-state value model',
            );
            expect(posted).toHaveLength(0);
        });

        it('explains that web workers are missing instead of showing a blank section', () => {
            vi.stubGlobal('Worker', undefined);
            const account = AccountReconstruction.rebuild(
                FUNDED,
                PLAN,
                null,
                NO_PENDING_PAYOUT_COUNTS,
                DEFAULT_RULEBOOK.live.cushionPercent,
            );
            render(
                <NextPayoutSectionWithWorker
                    account={account}
                    input={FUNDED}
                    measuredRebuyLag={null}
                    plan={PLAN}
                    rulebook={DEFAULT_RULEBOOK}
                    rulebookError={null}
                />,
            );
            expect(container.textContent).toContain(
                'Web workers are not available in this browser.',
            );
        });
    });

    describe('NextPayoutCard', () => {
        it('lists a ready account, a pending account and a refused account, each in its own state', () => {
            render(<NextPayoutCard model={nextPayoutCardModel()} />);
            const text = container.textContent;
            expect(text).toContain('$1,800 (SE $70)');
            expect(text).toContain('Not funded yet');
            expect(text).toContain('Computing');
            expect(text).toContain('Not available');
            expect(text).toContain('Charlie: the stop is too wide');
            expect(
                infoText(container, "Next payout and value from today's state"),
            ).toContain('never merged');
            expect(container.querySelectorAll(':scope tbody tr')).toHaveLength(
                3,
            );
        });

        it('lists the figures from a ready account state as labels beside their own values', () => {
            render(<NextPayoutCard model={nextPayoutCardModel()} />);
            const trigger = [
                ...container.querySelectorAll<HTMLButtonElement>(
                    'button[aria-expanded]',
                ),
            ].find(
                (candidate) =>
                    candidate.textContent.trim() ===
                    'Alpha: figures from its own state',
            );
            if (trigger === undefined) throw new Error('no Alpha figures');
            act(() => {
                trigger.click();
            });
            const entries = detailListEntries(container);
            expect(entries.slice(0, 2)).toStrictEqual([
                ['Value from this state, credit-free', '$1,800 (SE $70)'],
                [
                    'Value from this state, with end-of-horizon credit',
                    '$1,950 (SE $70)',
                ],
            ]);
            expect(entries.map(([label]) => label).slice(3)).toStrictEqual([
                'Credit-free gain from the milestone',
                'Payout requested at the milestone',
                'Cash you receive from that payout',
            ]);
            expect(entries[2]?.[1]).toMatch(
                /^\$[\d,]+ \(SE \$[\d,]+\) credit-free; \$[\d,]+ \(SE \$[\d,]+\) with credit$/u,
            );
        });

        it('shows the status note when there is no account to project', () => {
            render(
                <NextPayoutCard
                    model={{
                        disclosures: [],
                        rows: [],
                        statusNote: 'No active account has a snapshot.',
                    }}
                />,
            );
            expect(container.textContent).toContain(
                'No active account has a snapshot.',
            );
        });
    });
});

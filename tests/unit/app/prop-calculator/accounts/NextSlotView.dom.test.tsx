import { readFileSync } from 'node:fs';
import path from 'node:path';
import { act } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import {
    type DocumentedRunFigures,
    type OverviewOutcome,
    OverviewOutcomeKind,
    type OverviewRequest,
    overviewRequestKey,
    OverviewRequestKind,
} from '~/app/[locale]/(dashboard)/profile/prop-calculator/_workers/overviewWorkerMessages';
import { uniformSlotEngine } from '~/app/[locale]/(dashboard)/profile/prop-calculator/accounts/_components/overview/engineSlot';
import { type OverviewEngine } from '~/app/[locale]/(dashboard)/profile/prop-calculator/accounts/_components/overview/overviewModel';
import { NextSlotView } from '~/app/[locale]/(dashboard)/profile/prop-calculator/accounts/next-slot/NextSlotView';
import {
    ALL_FIRMS,
    CumulativeAmountTrigger,
    dollars,
    FirmAccountPolicy,
    PolicySourceKind,
    PolicyVerification,
} from '~/lib/prop-calculator';
import {
    DEFAULT_RULEBOOK,
    SizingObjective,
} from '~/lib/prop-calculator/advisor';

import { NEXT_SLOT_TEXT } from '../../../../stubs/accountPagesText';
import { ENGINE_TEXT } from '../../../../stubs/engineText';
import { infoContent, withInfoTexts } from '../infoPopover';
import { ariaLabelledSelect } from '../labelledControl';
import { clickColumnHeader } from '../tableSorting';
import { pickOption } from './pickOption';
import { inlineWarningNotes, warningNotes } from './warningNotes';

interface FakeQuery {
    data: unknown;
    error: Error | null;
    isError: boolean;
    isPending: boolean;
}

const TODAY = '2026-09-30';
const USER_ID = 'user-a';
const FEW_FIRMS = ALL_FIRMS.slice(0, 2);

const harness = vi.hoisted(() => {
    const queries = new Map<string, FakeQuery>();
    const pending: FakeQuery = {
        data: undefined,
        error: null,
        isError: false,
        isPending: true,
    };
    return {
        answer: {
            current: undefined as
                | ((request: OverviewRequest) => OverviewOutcome | undefined)
                | undefined,
        },
        queries,
        query: (name: string) => ({
            query: () => queries.get(name) ?? pending,
        }),
    };
});

vi.mock('~/lib/auth/client', () => ({
    useSession: () => ({ data: null, error: null, isPending: false }),
}));

vi.mock('~/trpc/react', async () => {
    const { trpcDoubleReact } = await import('../../../../stubs/trpcDouble');
    return trpcDoubleReact({
        procedures: {
            propAccounts: {
                account: { list: harness.query('account.list') },
                bankroll: { list: harness.query('bankroll.list') },
                edge: { summary: harness.query('edge.summary') },
                event: { list: harness.query('event.list') },
                fee: { list: harness.query('fee.list') },
                firmEngagement: {
                    list: harness.query('firmEngagement.list'),
                },
                payout: { list: harness.query('payout.list') },
                rulebook: { get: harness.query('rulebook.get') },
            },
        },
    });
});

vi.mock(
    '~/app/[locale]/(dashboard)/profile/prop-calculator/accounts/_components/overview/useOverviewWorker',
    () => {
        const engines = new WeakMap<
            readonly OverviewRequest[],
            OverviewEngine
        >();
        return {
            useOverviewWorker: (
                requests: readonly OverviewRequest[],
            ): OverviewEngine => {
                const cached = engines.get(requests);
                if (cached !== undefined) return cached;
                const outcomes = new Map<string, OverviewOutcome>();
                for (const request of requests) {
                    const outcome = harness.answer.current?.(request);
                    if (outcome !== undefined) {
                        outcomes.set(overviewRequestKey(request), outcome);
                    }
                }
                const engine: OverviewEngine = {
                    ...uniformSlotEngine(null),
                    outcomes,
                };
                engines.set(requests, engine);
                return engine;
            },
        };
    },
);

class VerifiedPolicy extends FirmAccountPolicy {
    override liveTriggersFor() {
        return [
            new CumulativeAmountTrigger(dollars(100_000), {
                fetchedOn: '2026-09-20',
                quote: 'a synthetic confirmed quote',
                sourceKind: PolicySourceKind.UserPaste,
                url: 'https://example.test/policy',
                verification: PolicyVerification.Confirmed,
            }),
        ];
    }
}

function answerAll(request: OverviewRequest): OverviewOutcome {
    return {
        key: overviewRequestKey(request),
        kind: OverviewOutcomeKind.Succeeded,
        result:
            request.kind === OverviewRequestKind.DocumentedRun
                ? {
                      figures: documentedFigures(),
                      kind: OverviewRequestKind.DocumentedRun,
                  }
                : {
                      figures: {
                          creditSensitive: false,
                          evaluatedSizes: 5,
                          expectedMonthlyNet: { standardError: 1, value: 320 },
                          expectedMonthlyRealizedNet: {
                              standardError: 1,
                              value: 300,
                          },
                          fundedBustProbability: {
                              standardError: 1,
                              value: 0.4,
                          },
                          requestSize: 750,
                      },
                      kind: OverviewRequestKind.PayoutSizeOptimum,
                  },
    };
}

function answered(data: unknown): FakeQuery {
    return { data, error: null, isError: false, isPending: false };
}

function answerEverything() {
    harness.queries.set('account.list', answered([]));
    harness.queries.set('bankroll.list', answered([]));
    harness.queries.set(
        'edge.summary',
        answered({ summary: { sampleSize: 0 } }),
    );
    harness.queries.set('event.list', answered([]));
    harness.queries.set('fee.list', answered([]));
    harness.queries.set('firmEngagement.list', answered([]));
    harness.queries.set('payout.list', answered([]));
    harness.queries.set('rulebook.get', answered(DEFAULT_RULEBOOK));
}

function documentedFigures(): DocumentedRunFigures {
    return {
        anyPayoutGivenFundedProbability: { standardError: 0, value: 0.5 },
        attemptPassProbability: { standardError: 1, value: 0.3 },
        costPerAttempt: { standardError: 1, value: 100 },
        costPerFundedAccount: 300,
        daysToPass: null,
        expectedMonthlyNet: { standardError: 1, value: 300 },
        expectedMonthlyRealizedNet: { standardError: 1, value: 280 },
        expectedNetPerAttempt: { standardError: 1, value: 50 },
        expectedPayoutPerFundedAccount: { standardError: 0, value: 800 },
        fundedBustProbability: { standardError: 1, value: 0.2 },
        fundedHorizonDays: 120,
        fundedPayoutCountDistribution: [0.5, 0.5],
        fundedSurvivalProbability: { standardError: 1, value: 0.55 },
        minRetainedCushion: 2000,
        payoutRequestSize: 500,
        payoutsPerFundedAccount: { standardError: 0, value: 0.5 },
        trials: 2000,
    };
}

function gradedAnswer(
    monthlyNetAt: (index: number) => number = (index) => 300 + index,
): (request: OverviewRequest) => OverviewOutcome {
    const order = new Map<string, number>();
    return (request) => {
        const index = order.get(request.planSerial) ?? order.size;
        order.set(request.planSerial, index);
        const base = answerAll(request);
        if (
            base.kind !== OverviewOutcomeKind.Succeeded ||
            base.result.kind !== OverviewRequestKind.DocumentedRun
        ) {
            return base;
        }
        return {
            ...base,
            result: {
                figures: {
                    ...base.result.figures,
                    expectedMonthlyNet: {
                        standardError: 1,
                        value: monthlyNetAt(index),
                    },
                    expectedMonthlyRealizedNet: {
                        standardError: 1,
                        value: 280 + index,
                    },
                    expectedNetPerAttempt: {
                        standardError: 1,
                        value: 500 - index,
                    },
                },
                kind: OverviewRequestKind.DocumentedRun,
            },
        };
    };
}

describe('NextSlotView', () => {
    let container: HTMLDivElement;
    let root: Root;
    const originals = ALL_FIRMS.map(
        (firm) => [firm, firm.accountPolicy] as const,
    );

    function render() {
        act(() => {
            root.render(<NextSlotView userId={USER_ID} />);
        });
    }

    function verifyEveryFirm() {
        verifyFirms(ALL_FIRMS);
    }

    function verifyFirms(firms: readonly (typeof ALL_FIRMS)[number][]) {
        for (const firm of firms) {
            (firm as { accountPolicy: FirmAccountPolicy }).accountPolicy =
                new VerifiedPolicy();
        }
    }

    function rankedPlans(): string[] {
        const region = container.querySelector(
            '[role="region"][aria-labelledby="next-slot-ranked"]',
        );
        return [...(region?.querySelectorAll(':scope tbody tr') ?? [])].map(
            (row) => row.querySelector(':scope > th')?.textContent ?? '',
        );
    }

    function sortTrigger(): HTMLButtonElement {
        const field = container.querySelector(
            '[data-slot="field"]:has(#next-slot-sort)',
        );
        if (field === null) throw new Error('no order for the plans');
        return ariaLabelledSelect(field, 'Sort by');
    }

    function headings(): string[] {
        return [...container.querySelectorAll('h2')].map(
            (heading) => heading.textContent,
        );
    }

    beforeEach(() => {
        vi.useFakeTimers({
            now: new Date(`${TODAY}T12:00:00Z`),
            toFake: ['Date'],
        });
        vi.stubGlobal('IS_REACT_ACT_ENVIRONMENT', true);
        harness.queries.clear();
        harness.answer.current = answerAll;
        container = document.createElement('div');
        document.body.append(container);
        root = createRoot(container);
    });

    afterEach(() => {
        act(() => {
            root.unmount();
        });
        for (const [firm, original] of originals) {
            (firm as { accountPolicy: FirmAccountPolicy }).accountPolicy =
                original;
        }
        document.body.replaceChildren();
        vi.useRealTimers();
        vi.unstubAllGlobals();
    });

    it('says why no plan has a place and still lists every plan with its figures, highest first', () => {
        answerEverything();
        harness.answer.current = gradedAnswer();
        render();
        expect(headings()).toEqual(['Before you buy', 'All plans']);
        expect(container.textContent).toContain('The plans are not ranked yet');
        expect(container.textContent).toContain(
            'it is not known when they move an account to live',
        );
        const table = container.querySelector(
            'table[aria-labelledby="next-slot-listed"]',
        );
        const nets = [
            ...(table?.querySelectorAll(':scope tbody tr') ?? []),
        ].map((row) =>
            Number(row.querySelectorAll('td')[1]?.textContent.replace('$', '')),
        );
        expect(nets.length).toBeGreaterThan(10);
        expect(nets).toEqual(nets.toSorted((left, right) => right - left));
        expect(table?.textContent).not.toContain('Move to live unknown.');
        expect(
            infoContent(container, 'All plans').querySelectorAll('p').length,
        ).toBe(3);
        expect(container.textContent).toContain('Everything that is used');
    });

    it('says first that there is no room for another account', () => {
        answerEverything();
        harness.queries.set(
            'rulebook.get',
            answered({
                ...DEFAULT_RULEBOOK,
                bankroll: {
                    ...DEFAULT_RULEBOOK.bankroll,
                    dailyAccountCapacity: 1,
                },
            }),
        );
        render();
        expect(container.textContent).toContain('Room for 1 more account');
    });

    it('renders the ranked table in a focusable named scroll region with column headers and the funded bust of the optimum', () => {
        answerEverything();
        verifyEveryFirm();
        render();
        const region = container.querySelector<HTMLElement>(
            '[role="region"][aria-labelledby="next-slot-ranked"]',
        );
        expect(region).not.toBeNull();
        expect(region?.tabIndex).toBe(0);
        const table = region?.querySelector('table');
        expect(table?.getAttribute('aria-labelledby')).toBe('next-slot-ranked');
        const headers = [
            ...(table?.querySelectorAll<HTMLTableCellElement>(
                ':scope thead th',
            ) ?? []),
        ];
        expect(headers.length).toBeGreaterThan(10);
        expect(headers.every((header) => header.scope === 'col')).toBe(true);
        const rowHeaders = [
            ...(table?.querySelectorAll<HTMLTableCellElement>(
                ':scope tbody th',
            ) ?? []),
        ];
        expect(rowHeaders.length).toBeGreaterThan(0);
        expect(rowHeaders.every((header) => header.scope === 'row')).toBe(true);
        expect(
            headers.some(
                (header) =>
                    header.textContent === 'Lost with the best payout amount',
            ),
        ).toBe(true);
        expect(table?.textContent).toContain('40%');
        expect(container.textContent).not.toContain(
            'The plans are not ranked yet',
        );
    });

    it('starts each plan note of a ranked row on its own line under the plan name', () => {
        answerEverything();
        verifyEveryFirm();
        render();
        const region = container.querySelector(
            '[role="region"][aria-labelledby="next-slot-ranked"]',
        );
        if (region === null) throw new Error('no ranked region');
        expect(warningNotes(region).length).toBeGreaterThan(0);
        expect(inlineWarningNotes(region)).toEqual([]);
    });

    it('labels every other table with its section heading', () => {
        answerEverything();
        render();
        const region = container.querySelector<HTMLElement>(
            '[role="region"][aria-labelledby="next-slot-listed"]',
        );
        expect(region?.tabIndex).toBe(0);
    });

    it('uses the shared DataTable for its named scroll regions and keeps no local scroll-table copy', () => {
        const source = readFileSync(
            path.resolve(
                import.meta.dirname,
                '../../../../../src/app/[locale]/(dashboard)/profile/prop-calculator/accounts/next-slot/NextSlotView.tsx',
            ),
            'utf8',
        );
        expect(source).toContain("from '~/components/ui/data-table'");
        expect(source).toMatch(/<DataTable\b/u);
        expect(source).not.toContain("from '~/components/ui/table'");
        expect(source).not.toContain('ScrollTable');
        expect(source).not.toContain('SCROLL_REGION_TAB_INDEX');
        expect(source).not.toMatch(/<table\b/u);
    });

    it('banners the ranking as provisional while engine runs are still pending', () => {
        answerEverything();
        verifyEveryFirm();
        harness.answer.current = (request) =>
            request.kind === OverviewRequestKind.DocumentedRun
                ? answerAll(request)
                : undefined;
        render();
        expect(
            container.querySelector(
                '[aria-labelledby="next-slot-ranked"][role="region"], #next-slot-ranked',
            ),
        ).not.toBeNull();
        expect(
            container.querySelector(':scope section [aria-busy="true"]'),
        ).not.toBeNull();
    });

    it('ranks nothing while the journal is loading so the scale gate never uses a zero trade count', () => {
        answerEverything();
        verifyEveryFirm();
        harness.queries.set('edge.summary', {
            data: undefined,
            error: null,
            isError: false,
            isPending: true,
        });
        render();
        expect(container.querySelector('[aria-busy="true"]')).not.toBeNull();
        expect(headings()).toEqual(['Before you buy', 'All plans']);
        expect(
            [...container.querySelectorAll(':scope tbody th')].filter(
                ({ textContent }) => textContent !== '',
            ),
        ).toEqual([]);
        expect(container.querySelector('[data-slot="empty"]')).toBeNull();
    });

    it.each(['account.list', 'edge.summary', 'rulebook.get'])(
        'keeps the ranking and says it may be out of date when refreshing %s fails',
        (name) => {
            answerEverything();
            harness.queries.set(name, {
                ...answered([]),
                ...harness.queries.get(name),
                error: new Error('refresh down'),
                isError: true,
            });
            render();
            expect(container.textContent).toContain(
                'The plans could not be refreshed',
            );
            expect(container.textContent).toContain('refresh down');
            expect(container.querySelectorAll('h2').length).toBeGreaterThan(0);
        },
    );

    it('shows the page with a note when the journal fails to load', () => {
        answerEverything();
        harness.queries.set('edge.summary', {
            data: undefined,
            error: new Error('journal down'),
            isError: true,
            isPending: false,
        });
        render();
        expect(container.textContent).toContain(
            'journal down. Until then your trades do not count for larger accounts.',
        );
        expect(container.querySelectorAll('h2').length).toBeGreaterThan(0);
    });

    it('mounts the objective chip with the three objectives and reorders the ranked rows when CycleCash is picked', async () => {
        answerEverything();
        verifyFirms(FEW_FIRMS);
        harness.answer.current = gradedAnswer();
        render();
        expect(sortTrigger().textContent).toBe('Net per month');
        const before = rankedPlans();
        expect(before.length).toBeGreaterThan(1);
        await pickOption(
            sortTrigger(),
            ENGINE_TEXT.t(
                `advisor.objective.label.${SizingObjective.CycleCash}`,
            ),
        );
        expect(sortTrigger().textContent).toBe('Net per cycle');
        expect(rankedPlans()).toEqual(before.toReversed());
        expect(container.textContent).toContain('Chosen by you.');
    });

    it('keeps monthly net with a note when RuinFirst is picked without a bankroll', async () => {
        answerEverything();
        verifyFirms(FEW_FIRMS);
        harness.answer.current = gradedAnswer();
        render();
        const before = rankedPlans();
        await pickOption(
            sortTrigger(),
            ENGINE_TEXT.t(
                `advisor.objective.label.${SizingObjective.RuinFirst}`,
            ),
        );
        expect(rankedPlans()).toEqual(before);
        expect(container.textContent).toContain(
            'Fill in your bankroll first. Until then the list is sorted by net per month.',
        );
    });

    it('sorts the ranked rows by the dollars of the monthly net from its header', () => {
        answerEverything();
        verifyFirms(FEW_FIRMS);
        harness.answer.current = gradedAnswer((index) => 200 * 5 ** index);
        render();
        const ranked = rankedPlans();
        expect(ranked.length).toBeGreaterThan(1);
        const region = container.querySelector(
            '[role="region"][aria-labelledby="next-slot-ranked"]',
        );
        if (region === null) throw new Error('no ranked region');
        clickColumnHeader(region, NEXT_SLOT_TEXT.t('columns.documented-net'));
        expect(rankedPlans()).toEqual(ranked.toReversed());
    });

    it('offers no order by screen hour until both hours inputs are set', async () => {
        answerEverything();
        verifyFirms(FEW_FIRMS);
        render();
        expect(container.textContent).toContain(
            'Fill in your rulebook how many hours and accounts you trade',
        );
        await expect(
            pickOption(sortTrigger(), 'Net per screen hour'),
        ).rejects.toThrow();
    });

    it('ranks by net per screen hour once both hours inputs are set and names that one key for the whole table', async () => {
        answerEverything();
        verifyFirms(FEW_FIRMS);
        harness.answer.current = gradedAnswer();
        harness.queries.set(
            'rulebook.get',
            answered({
                ...DEFAULT_RULEBOOK,
                bankroll: {
                    ...DEFAULT_RULEBOOK.bankroll,
                    accountsPerSession: 2,
                    sessionHoursPerDay: 4,
                },
            }),
        );
        render();
        await pickOption(
            sortTrigger(),
            ENGINE_TEXT.t(
                `advisor.objective.label.${SizingObjective.CycleCash}`,
            ),
        );
        const byObjective = rankedPlans();
        expect(withInfoTexts(container)).toContain(
            'Sorted by net per cycle, then by net per month.',
        );
        await pickOption(sortTrigger(), 'Net per screen hour');
        expect(sortTrigger().textContent).toBe('Net per screen hour');
        expect(rankedPlans()).toEqual(byObjective.toReversed());
        expect(withInfoTexts(container)).toContain(
            'Sorted by net per screen hour.',
        );
        expect(withInfoTexts(container)).not.toContain(
            'Sorted by net per cycle, then by net per month.',
        );
    });
});

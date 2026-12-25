import { act } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { EdgeView } from '~/app/[locale]/(dashboard)/profile/prop-calculator/accounts/edge/EdgeView';
import { EdgeDrift, type EdgeSummary } from '~/lib/prop-accounts/edge';
import { DEFAULT_RULEBOOK } from '~/lib/prop-calculator/advisor';
import { routes } from '~/lib/site/routes';

interface FakeQuery {
    data: unknown;
    error: Error | null;
    isError: boolean;
    isPending: boolean;
    isSuccess: boolean;
}

const harness = vi.hoisted(() => {
    const queries = new Map<string, FakeQuery>();
    const pending: FakeQuery = {
        data: undefined,
        error: null,
        isError: false,
        isPending: true,
        isSuccess: false,
    };
    return {
        queries,
        query: (name: string) => ({
            query: () => queries.get(name) ?? pending,
        }),
    };
});

vi.mock('next/navigation', () => ({
    usePathname: () => '/profile/prop-calculator/accounts/edge',
    useRouter: () => ({ replace: vi.fn() }),
    useSearchParams: () => new URLSearchParams(),
}));

vi.mock('~/trpc/react', async () => {
    const { trpcDoubleReact } = await import('../../../../stubs/trpcDouble');
    return trpcDoubleReact({
        procedures: {
            propAccounts: {
                edge: { summary: harness.query('edge.summary') },
                rulebook: { get: harness.query('rulebook.get') },
            },
        },
    });
});

function answer(data: unknown): FakeQuery {
    return {
        data,
        error: null,
        isError: false,
        isPending: false,
        isSuccess: true,
    };
}

function edgeSummary(sampleSize: number): EdgeSummary {
    const metric = {
        assumed: 0.4,
        drift: EdgeDrift.WithinNoise,
        observed: 0.4,
        standardError: 0.05,
    };
    return {
        expectancyR: metric,
        measuredRewardToRisk: null,
        rewardToRisk: 2,
        sampleSize,
        winRate: metric,
        winRateInterval: { lower: 0.3, upper: 0.5 },
    };
}

describe('EdgeView', () => {
    let container: HTMLDivElement;
    let root: Root;

    beforeEach(() => {
        vi.stubGlobal('IS_REACT_ACT_ENVIRONMENT', true);
        harness.queries.clear();
        harness.queries.set('rulebook.get', answer(DEFAULT_RULEBOOK));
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
            root.render(<EdgeView />);
        });
    }

    it('prints the 95% interval of the win rate beside its n and standard error (F-V10, PT-86)', () => {
        const summary = edgeSummary(10);
        harness.queries.set(
            'edge.summary',
            answer({
                summary: {
                    ...summary,
                    winRateInterval: { lower: 0.3127, upper: 0.8318 },
                },
                truncated: false,
            }),
        );
        render();
        expect(container.textContent).toContain('Most likely 31% to 83%');
    });

    it('gives the average per trade the same kind of range, with two decimals', () => {
        harness.queries.set(
            'edge.summary',
            answer({
                summary: {
                    ...edgeSummary(65),
                    expectancyR: {
                        assumed: 0.2,
                        drift: EdgeDrift.WithinNoise,
                        observed: 0.32,
                        standardError: 0.18,
                    },
                },
                truncated: false,
            }),
        );
        render();
        expect(container.textContent).toContain('+0.32R');
        expect(container.textContent).toContain('+0.20R');
        expect(container.textContent).toContain('Most likely -0.03R to +0.67R');
    });

    it('keeps the loaded edge and says it is not refreshed after a failed refresh', () => {
        harness.queries.set('edge.summary', {
            data: { summary: edgeSummary(10), truncated: false },
            error: new Error('edge down'),
            isError: true,
            isPending: false,
            isSuccess: false,
        });
        render();
        expect(container.textContent).toContain('Based on 10 trades');
        expect(container.textContent).toContain(
            'The results from your journal could not be refreshed',
        );
        expect(container.textContent).not.toContain('could not be loaded');
    });

    it('heads both figures with the same level', () => {
        harness.queries.set(
            'edge.summary',
            answer({ summary: edgeSummary(10), truncated: false }),
        );
        render();
        expect(
            [...container.querySelectorAll('h2')].map(
                (heading) => heading.textContent,
            ),
        ).toEqual(['Win rate', 'Average per trade']);
    });

    it('sends a journal without trades to the checklist and hides the filter', () => {
        harness.queries.set(
            'edge.summary',
            answer({
                summary: { ...edgeSummary(0), winRateInterval: null },
                truncated: false,
            }),
        );
        render();
        expect(container.textContent).toContain('No trades yet');
        expect(container.querySelector('a')?.textContent).toBe(
            'Start checklist',
        );
        expect(container.textContent).not.toContain('Any date');
    });

    it('shows no sample badge when the rulebook sets no trades threshold', () => {
        harness.queries.set(
            'edge.summary',
            answer({ summary: edgeSummary(10), truncated: false }),
        );
        render();
        expect(container.textContent).toContain('Based on 10 trades');
        expect(container.textContent).not.toContain('sample');
    });

    it('gives no verdict about the number of trades while the rulebook is loading', () => {
        harness.queries.set(
            'edge.summary',
            answer({ summary: edgeSummary(10), truncated: false }),
        );
        harness.queries.delete('rulebook.get');
        render();
        expect(
            container.querySelector('[data-slot="skeleton"]'),
        ).not.toBeNull();
    });

    it('shows a low-sample badge once the rulebook sets a trades threshold above the journal size', () => {
        harness.queries.set('rulebook.get', {
            data: {
                ...DEFAULT_RULEBOOK,
                samples: { ...DEFAULT_RULEBOOK.samples, minTrades: 50 },
            },
            error: null,
            isError: false,
            isPending: false,
            isSuccess: true,
        });
        harness.queries.set(
            'edge.summary',
            answer({
                summary: {
                    ...edgeSummary(10),
                    winRate: {
                        ...edgeSummary(10).winRate,
                        drift: EdgeDrift.TooFewTrades,
                    },
                },
                truncated: false,
            }),
        );
        render();
        expect(container.textContent).toContain('Few results');
        expect(container.querySelector('.invisible')?.textContent).toContain(
            'Too few trades',
        );
    });

    it('shows an adequate-sample badge once the journal meets the rulebook threshold', () => {
        harness.queries.set('rulebook.get', {
            data: {
                ...DEFAULT_RULEBOOK,
                samples: { ...DEFAULT_RULEBOOK.samples, minTrades: 5 },
            },
            error: null,
            isError: false,
            isPending: false,
            isSuccess: true,
        });
        harness.queries.set(
            'edge.summary',
            answer({ summary: edgeSummary(10), truncated: false }),
        );
        render();
        expect(container.textContent).toContain('Enough results');
    });

    it('links the measured win rate and the rulebook reward:risk into the calculator, disclosing which is which (F-V22)', () => {
        harness.queries.set(
            'edge.summary',
            answer({ summary: edgeSummary(10), truncated: false }),
        );
        render();
        const link = [...container.querySelectorAll('a')].find(
            (candidate) => candidate.textContent === 'Open in the calculator',
        );
        expect(link).toBeDefined();
        const href = link?.getAttribute('href') ?? '';
        expect(href.startsWith(routes.propCalculator.index)).toBe(true);
        const query = new URLSearchParams(href.split('?', 2)[1]);
        expect(query.get('wr')).toBe('0.400');
        expect(query.get('rr')).toBe('2.00');
        expect(container.textContent).toContain(
            'Uses your own win rate. The reward to risk of',
        );
    });

    it('carries no objective in the measured-edge link: this page has no calculator provider and no deliberate pick (PT-63d)', () => {
        harness.queries.set(
            'edge.summary',
            answer({ summary: edgeSummary(10), truncated: false }),
        );
        render();
        const link = [...container.querySelectorAll('a')].find(
            (candidate) => candidate.textContent === 'Open in the calculator',
        );
        const query = new URLSearchParams(
            (link?.getAttribute('href') ?? '').split('?', 2)[1],
        );
        expect(query.has('obj')).toBe(false);
    });

    it('carries only the calculator state the hub uses in the measured-edge link, not the default lab scenarios or portfolio', () => {
        harness.queries.set(
            'edge.summary',
            answer({ summary: edgeSummary(10), truncated: false }),
        );
        render();
        const link = [...container.querySelectorAll('a')].find(
            (candidate) => candidate.textContent === 'Open in the calculator',
        );
        const query = new URLSearchParams(
            (link?.getAttribute('href') ?? '').split('?', 2)[1],
        );
        expect(query.size).toBeGreaterThan(0);
        expect(query.has('lab')).toBe(false);
        expect(query.has('pf')).toBe(false);
    });

    it('shows no measured-edge link when the journal has no observed win rate', () => {
        harness.queries.set(
            'edge.summary',
            answer({
                summary: {
                    ...edgeSummary(10),
                    winRate: {
                        assumed: 0.4,
                        drift: EdgeDrift.NoTrades,
                        observed: null,
                        standardError: null,
                    },
                },
                truncated: false,
            }),
        );
        render();
        const link = [...container.querySelectorAll('a')].find(
            (candidate) => candidate.textContent === 'Open in the calculator',
        );
        expect(link).toBeUndefined();
    });

    it('never writes the rulebook: the page calls no upsert mutation, only a plain link (F-95)', () => {
        harness.queries.set(
            'edge.summary',
            answer({ summary: edgeSummary(10), truncated: false }),
        );
        render();
        const link = [...container.querySelectorAll('a')].find(
            (candidate) => candidate.textContent === 'Open in the calculator',
        );
        expect(link?.tagName).toBe('A');
    });

    it('carries the measured reward to risk into the calculator link and says so, once enough trades exist (PT-61e, F-V22)', () => {
        harness.queries.set(
            'edge.summary',
            answer({
                summary: {
                    ...edgeSummary(20),
                    measuredRewardToRisk: { sampleSize: 14, value: 1.85 },
                },
                truncated: false,
            }),
        );
        render();
        const link = [...container.querySelectorAll('a')].find(
            (candidate) => candidate.textContent === 'Open in the calculator',
        );
        expect(link).toBeDefined();
        const href = link?.getAttribute('href') ?? '';
        const query = new URLSearchParams(href.split('?', 2)[1]);
        expect(query.get('rr')).toBe('1.85');
        expect(container.textContent).toContain(
            'Uses your own win rate and reward to risk of 1.85:1, from 14 wins and losses. Break-even trades do not count for that.',
        );
        expect(container.textContent).toContain('from 14');
    });

    it('falls back to the rulebook reward:risk when the measured ratio would be silently clamped by the calculator (PT-61e, F-V22)', () => {
        harness.queries.set(
            'edge.summary',
            answer({
                summary: {
                    ...edgeSummary(20),
                    measuredRewardToRisk: { sampleSize: 14, value: 15 },
                },
                truncated: false,
            }),
        );
        render();
        const link = [...container.querySelectorAll('a')].find(
            (candidate) => candidate.textContent === 'Open in the calculator',
        );
        expect(link).toBeDefined();
        const href = link?.getAttribute('href') ?? '';
        const query = new URLSearchParams(href.split('?', 2)[1]);
        expect(query.get('rr')).toBe('2.00');
        expect(container.textContent).not.toContain('measured 1:15');
        expect(container.textContent).toContain(
            'Uses your own win rate. The reward to risk of',
        );
    });

    it('falls back to the rulebook reward:risk with a label when too few trades to measure it (PT-61e, F-V22)', () => {
        harness.queries.set(
            'edge.summary',
            answer({
                summary: {
                    ...edgeSummary(3),
                    measuredRewardToRisk: null,
                },
                truncated: false,
            }),
        );
        render();
        const link = [...container.querySelectorAll('a')].find(
            (candidate) => candidate.textContent === 'Open in the calculator',
        );
        expect(link).toBeDefined();
        const href = link?.getAttribute('href') ?? '';
        const query = new URLSearchParams(href.split('?', 2)[1]);
        expect(query.get('rr')).toBe('2.00');
        expect(container.textContent).not.toContain(
            'Uses your own win rate and reward to risk of',
        );
        expect(container.textContent).toContain(
            'Uses your own win rate. The reward to risk of',
        );
    });
});

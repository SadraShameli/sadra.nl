import { act } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { ruleSourceListText } from '~/app/[locale]/(dashboard)/profile/prop-calculator/accounts/_components/ruleSourceText';
import {
    type TradingPlanSource,
    TradingPlanSourceKind,
} from '~/app/[locale]/(dashboard)/profile/prop-calculator/accounts/rulebook/rulebookFromTradingPlan';
import { RulebookView } from '~/app/[locale]/(dashboard)/profile/prop-calculator/accounts/rulebook/RulebookView';
import { NavigationBlockerProvider } from '~/components/NavigationBlocker';
import {
    DEFAULT_RULEBOOK,
    documentedRuleLabel,
    type RulebookParameters,
    RuleSource,
} from '~/lib/prop-calculator/advisor';
import { DEFAULT_PLAN } from '~/lib/trading/defaults';

import { ENGINE_TEXT } from '../../../../stubs/engineText';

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
        isPending: false,
        isSuccess: true,
    };
    return { rulebookQuery };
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
                            mutateAsync: vi.fn(),
                        }),
                    },
                    upsert: {
                        mutation: () => ({
                            isPending: false,
                            mutateAsync: vi.fn(),
                        }),
                    },
                },
            },
            queryClient: () => ({
                propAccounts: {
                    invalidate: vi.fn(() => Promise.resolve()),
                },
            }),
        },
    });
});

vi.mock(
    '~/app/[locale]/(dashboard)/profile/prop-calculator/accounts/rulebook/useMeasuredHazards',
    () => ({
        useMeasuredHazards: () => ({
            failed: false,
            measured: {},
            pending: false,
            unavailable: {},
        }),
    }),
);

vi.mock('sonner', () => ({ toast: { error: vi.fn(), success: vi.fn() } }));

const DEVIATING_RULEBOOK: RulebookParameters = {
    ...DEFAULT_RULEBOOK,
    execution: { maxTradesPerWindow: 2 },
    funded: {
        ...DEFAULT_RULEBOOK.funded,
        riskCents: 30_000,
        takeProfitCents: 60_000,
    },
};

function planWith(
    fundedDollars: number,
    maxTradesPerWindow: number,
): TradingPlanSource {
    return {
        kind: TradingPlanSourceKind.Ready,
        name: 'My trading plan',
        risk: { ...DEFAULT_PLAN.risk, fundedDollars, maxTradesPerWindow },
    };
}

const PLAN_AT_DEFAULTS = planWith(250, 1);

const PLAN_OFF_DEFAULTS = planWith(200, 2);

function stored(rulebook: RulebookParameters) {
    harness.rulebookQuery = {
        data: rulebook,
        error: null,
        isError: false,
        isPending: false,
        isSuccess: true,
    };
}

describe('the rulebook deviation card and import preview (F-144)', () => {
    let container: HTMLDivElement;
    let root: Root;

    function render(tradingPlan: TradingPlanSource) {
        act(() => {
            root.render(
                <NavigationBlockerProvider>
                    <RulebookView tradingPlan={tradingPlan} />
                </NavigationBlockerProvider>,
            );
        });
    }

    function deviationCard(): HTMLElement {
        const title = [...container.querySelectorAll('*')].find(
            (candidate) =>
                candidate.children.length === 0 &&
                candidate.textContent.trim() ===
                    'Different from the standard rules',
        );
        const card = title?.closest('[data-slot="card"]');
        if (!(card instanceof HTMLElement)) {
            throw new TypeError('no deviation card');
        }
        return card;
    }

    function previewRegion(): HTMLElement {
        const region = container.querySelector<HTMLElement>(
            '[role="region"][aria-label="Changes"]',
        );
        if (region === null) throw new Error('no preview region');
        return region;
    }

    function openPreview() {
        const toggle = [...container.querySelectorAll('button')].find(
            (button) => button.textContent.trim() === 'Show the changes',
        );
        if (toggle === undefined) throw new Error('no preview toggle');
        act(() => {
            toggle.focus();
            toggle.click();
        });
    }

    function previewParagraph(prefix: string): string | undefined {
        return [...previewRegion().querySelectorAll('p')]
            .map((paragraph) => paragraph.textContent.trim())
            .find((text) => text.startsWith(prefix));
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
        container.remove();
        vi.unstubAllGlobals();
    });

    it('shows the custom headline preview and one badge per deviating source, and the preview lists what an import brings back in line', () => {
        stored(DEVIATING_RULEBOOK);
        render(PLAN_AT_DEFAULTS);
        const card = deviationCard();
        const sources = [RuleSource.HardRule5, RuleSource.HardRule6];
        expect(card.textContent).toContain(
            `Title above your advice: “${documentedRuleLabel(ENGINE_TEXT, sources)}”.`,
        );
        expect(card.textContent).toContain(
            `Your own rule (differs in ${ENGINE_TEXT.t(`advisor.rulebook.ruleSource.${RuleSource.HardRule5}`)}, ${ENGINE_TEXT.t(`advisor.rulebook.ruleSource.${RuleSource.HardRule6}`)})`,
        );
        expect(
            [...card.querySelectorAll('li')].map((item) =>
                item.textContent.trim(),
            ),
        ).toEqual([
            ENGINE_TEXT.t(
                `advisor.rulebook.ruleSource.${RuleSource.HardRule5}`,
            ),
            ENGINE_TEXT.t(
                `advisor.rulebook.ruleSource.${RuleSource.HardRule6}`,
            ),
        ]);
        expect(card.textContent).not.toContain(
            'The same as the standard rules',
        );

        openPreview();
        expect(previewParagraph('The same as the standard rules again:')).toBe(
            `The same as the standard rules again: ${ruleSourceListText(ENGINE_TEXT, [RuleSource.HardRule5, RuleSource.HardRule6])}.`,
        );
        expect(
            previewParagraph('Now different from the standard rules:'),
        ).toBeUndefined();
        expect(previewRegion().textContent).toContain(
            `Title above your advice after the import: “${documentedRuleLabel(ENGINE_TEXT, [])}”.`,
        );
    });

    it('says the rulebook matches the skill, and the preview lists the new deviations an import would add', () => {
        stored(DEFAULT_RULEBOOK);
        render(PLAN_OFF_DEFAULTS);
        const card = deviationCard();
        expect(card.textContent).toContain('The same as the standard rules');
        expect(card.textContent).toContain(
            `\u{201C}${documentedRuleLabel(ENGINE_TEXT, [])}\u{201D}`,
        );
        expect(card.querySelectorAll('li')).toHaveLength(0);

        openPreview();
        expect(previewParagraph('Now different from the standard rules:')).toBe(
            `Now different from the standard rules: ${ruleSourceListText(ENGINE_TEXT, [RuleSource.HardRule5, RuleSource.HardRule6])}.`,
        );
        expect(
            previewParagraph('The same as the standard rules again:'),
        ).toBeUndefined();
        expect(previewRegion().textContent).toContain(
            `Title above your advice after the import: “${documentedRuleLabel(ENGINE_TEXT, [RuleSource.HardRule5, RuleSource.HardRule6])}”.`,
        );
    });

    it('shows both paragraphs when an import adds one deviation and clears another', () => {
        stored({
            ...DEFAULT_RULEBOOK,
            execution: { maxTradesPerWindow: 2 },
        });
        render(planWith(200, 1));
        expect(deviationCard().textContent).toContain(
            `Your own rule (differs in ${ENGINE_TEXT.t(`advisor.rulebook.ruleSource.${RuleSource.HardRule6}`)})`,
        );
        openPreview();
        expect(previewParagraph('Now different from the standard rules:')).toBe(
            `Now different from the standard rules: ${ENGINE_TEXT.t(`advisor.rulebook.ruleSource.${RuleSource.HardRule5}`)}.`,
        );
        expect(previewParagraph('The same as the standard rules again:')).toBe(
            `The same as the standard rules again: ${ENGINE_TEXT.t(`advisor.rulebook.ruleSource.${RuleSource.HardRule6}`)}.`,
        );
    });
});

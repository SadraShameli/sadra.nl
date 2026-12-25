import { act, type ReactNode } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { firmSite } from '~/app/[locale]/(dashboard)/profile/prop-calculator/(tools)/rules/firmSites';
import { planRulesTable } from '~/app/[locale]/(dashboard)/profile/prop-calculator/(tools)/rules/planRulesTable';
import { RulesUrlParameter } from '~/app/[locale]/(dashboard)/profile/prop-calculator/(tools)/rules/RulesUrlParameter';
import { RulesView } from '~/app/[locale]/(dashboard)/profile/prop-calculator/(tools)/rules/RulesView';
import { defaultCalculatorState } from '~/app/[locale]/(dashboard)/profile/prop-calculator/_components/calculatorReducer';
import {
    toolCatalogEntry,
    ToolId,
} from '~/app/[locale]/(dashboard)/profile/prop-calculator/_components/toolCatalog';
import { ALL_FIRMS, FirmId, type TradingFirm } from '~/lib/prop-calculator';
import {
    firmDataProvenance,
    PlanRuleSegmentKind,
} from '~/lib/prop-calculator/describe';

import { ENGINE_TEXT } from '../../../stubs/engineText';
import { TOOL_PAGES_TEXT } from '../../../stubs/toolPagesText';
import { navigationLabel } from '../navigationLabel';
import { labelledSelect, optionTexts, selectedText } from './labelledControl';

const navigation = vi.hoisted(() => ({
    query: '',
    replace: vi.fn<(href: string) => void>(),
}));

vi.mock('next/navigation', () => ({
    usePathname: () => '/profile/prop-calculator/rules',
    useRouter: () => ({ replace: navigation.replace }),
    useSearchParams: () => new URLSearchParams(navigation.query),
}));

vi.mock(
    '~/app/[locale]/(dashboard)/profile/prop-calculator/_components/CalculatorProvider',
    () => ({
        useCalculatorInputs: () => ({ debouncedQuery: '' }),
    }),
);

vi.mock(
    '~/app/[locale]/(dashboard)/profile/prop-calculator/_components/CalculatorToolbar',
    () => ({
        CalculatorToolbar: () => (
            <button className="calculator-toolbar-under-test" type="button">
                share
            </button>
        ),
    }),
);

function firmNamed(isMatch: (firm: TradingFirm) => boolean): TradingFirm {
    const firm = ALL_FIRMS.find((candidate) => isMatch(candidate));
    if (firm === undefined) throw new Error('no firm matches');
    return firm;
}

function planChooser(container: Element): Element | null {
    return container.querySelector('button[aria-label="Plans to compare"]');
}

function rowOf(container: Element, label: string): Element | undefined {
    return [...container.querySelectorAll(':scope tbody tr')].find(
        (row) => row.querySelector('th')?.textContent === label,
    );
}

function textsOf(elements: Iterable<Element>): string[] {
    return [...elements].map((element) => element.textContent);
}

describe('RulesView', () => {
    let container: HTMLDivElement;
    let root: Root;
    let view: ReactNode;

    function render(query = '') {
        navigation.query = query;
        act(() => {
            root.render(view);
        });
    }

    function shownSections(): HTMLElement[] {
        return [
            ...container.querySelectorAll<HTMLElement>(
                ':scope .app-tool__panel[id^="rules-"]',
            ),
        ];
    }

    beforeEach(async () => {
        view = await RulesView();
        vi.stubGlobal('IS_REACT_ACT_ENVIRONMENT', true);
        navigation.replace.mockClear();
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

    it('renders one h1 with the Rules catalog label', () => {
        render();
        expect(textsOf(container.querySelectorAll('h1'))).toEqual([
            navigationLabel(toolCatalogEntry(ToolId.Rules).labelKey),
        ]);
    });

    it('shows one firm at a time, the calculator default firm when the link names none', () => {
        render();
        const defaultFirm = defaultCalculatorState().firm;
        expect(shownSections().map((section) => section.id)).toEqual([
            `rules-${defaultFirm.id}`,
        ]);
        expect(container.querySelectorAll('table')).toHaveLength(1);
    });

    it('shows the firm the link names, so a firm can be shared and reloaded', () => {
        const firm = firmNamed(
            (candidate) => candidate.id !== defaultCalculatorState().firm.id,
        );
        render(`${RulesUrlParameter.Firm}=${firm.id}`);
        const [section] = shownSections();
        expect(section?.id).toBe(`rules-${firm.id}`);
        expect(selectedText(labelledSelect(container, 'Firm'))).toBe(
            firm.displayName,
        );
    });

    it('offers every firm by name and keeps the chosen one in the link', async () => {
        render();
        const trigger = labelledSelect(container, 'Firm');
        expect(await optionTexts(trigger)).toEqual(
            ALL_FIRMS.map((firm) => firm.displayName),
        );
        const firm = firmNamed(
            (candidate) => candidate.id !== defaultCalculatorState().firm.id,
        );
        await act(async () => {
            trigger.focus();
            trigger.dispatchEvent(
                new KeyboardEvent('keydown', { bubbles: true, key: 'Enter' }),
            );
        });
        const option = [
            ...document.querySelectorAll<HTMLElement>('[role="option"]'),
        ].find(
            (candidate) => candidate.textContent.trim() === firm.displayName,
        );
        await act(async () => {
            option?.focus();
            option?.dispatchEvent(
                new KeyboardEvent('keydown', { bubbles: true, key: 'Enter' }),
            );
        });
        const href = navigation.replace.mock.calls.at(-1)?.[0] ?? '';
        expect(
            new URLSearchParams(href.slice(1)).get(RulesUrlParameter.Firm),
        ).toBe(firm.id);
    });

    it.each(ALL_FIRMS.map((firm) => [firm.displayName, firm] as const))(
        'compares up to four %s plans of one account size, one column per plan and one row per rule',
        (_name, firm) => {
            render(`${RulesUrlParameter.Firm}=${firm.id}`);
            const table = planRulesTable(ENGINE_TEXT, TOOL_PAGES_TEXT, firm);
            const plans = table.plans
                .filter(({ size }) => size === table.plans[0]?.size)
                .slice(0, 4);
            const headers = [
                ...container.querySelectorAll(':scope thead th'),
            ].slice(1);
            expect(headers.map((header) => header.textContent)).toEqual(
                plans.map(
                    ({ availability, name }) => `${name}${availability ?? ''}`,
                ),
            );
            expect(textsOf(container.querySelectorAll('tbody'))).toHaveLength(
                table.groups.length,
            );
            expect(
                container.querySelectorAll(':scope tbody th[scope="row"]'),
            ).toHaveLength(
                table.groups
                    .flatMap(({ rows }) => rows)
                    .filter(({ values }) =>
                        plans.some(
                            (plan) =>
                                values[table.plans.indexOf(plan)]?.text !==
                                null,
                        ),
                    ).length,
            );
            expect(container.textContent).not.toContain('n/a');
        },
    );

    it('gives every plan its own name, also at Vest Markets', () => {
        for (const firm of ALL_FIRMS) {
            const { plans } = planRulesTable(
                ENGINE_TEXT,
                TOOL_PAGES_TEXT,
                firm,
            );
            const names = plans.map(({ name, size }) => `${size} ${name}`);
            expect(new Set(names).size, firm.displayName).toBe(names.length);
        }
        const { plans } = planRulesTable(
            ENGINE_TEXT,
            TOOL_PAGES_TEXT,
            firmNamed(({ id }) => id === FirmId.Vest),
        );
        expect(plans.map(({ name }) => name)).toContain(
            '8% drawdown, 10% target, 80% split',
        );
        expect(plans.map(({ name }) => name).join(' ')).not.toMatch(/DD|DLL/u);
    });

    it('leaves out fees nobody pays, and says "None" instead of zero', () => {
        const { groups } = planRulesTable(
            ENGINE_TEXT,
            TOOL_PAGES_TEXT,
            firmNamed(({ id }) => id === FirmId.Vest),
        );
        const rows = groups.flatMap((group) => group.rows);
        expect(rows.map(({ id }) => id)).not.toContain(
            PlanRuleSegmentKind.MonthlyFee,
        );
        expect(rows.map(({ id }) => id)).not.toContain(
            PlanRuleSegmentKind.ActivationFee,
        );
        const days = rows.find(
            ({ id }) => id === PlanRuleSegmentKind.PayoutDayGate,
        );
        expect(days?.values.map(({ text }) => text)).toEqual(
            days?.values.map(() => 'None'),
        );
    });

    it('explains the one plan with as many micros as minis', () => {
        const { groups, plans } = planRulesTable(
            ENGINE_TEXT,
            TOOL_PAGES_TEXT,
            firmNamed(({ id }) => id === FirmId.Mffu),
        );
        const noted = groups
            .flatMap(({ rows }) => rows)
            .flatMap(({ values }) =>
                plans.filter((_plan, index) => values[index]?.note !== null),
            );
        expect(noted.map(({ name }) => name)).toContain('Pro');
    });

    it('writes a rule once when the compared plans share it', () => {
        render(`${RulesUrlParameter.Firm}=${FirmId.TopStep}`);
        expect(
            textsOf(
                rowOf(container, 'Profit target')?.querySelectorAll('td') ?? [],
            ),
        ).toEqual(['$3,000 · all 4 plans']);
        expect(
            textsOf(
                rowOf(container, 'Daily loss limit')?.querySelectorAll('td') ??
                    [],
            ),
        ).toEqual(['None', '$1,000', 'None', '$1,000']);
    });

    it.each([
        [FirmId.TopStep, '4 of 9 plans'],
        [FirmId.Apex, undefined],
    ])(
        'offers a choice of plans only when they do not fit beside each other (%s)',
        (firmId, chosen) => {
            render(`${RulesUrlParameter.Firm}=${firmId}`);
            expect(planChooser(container)?.textContent).toBe(chosen);
        },
    );

    it('writes no codes, no zero amounts and no amount twice', () => {
        for (const firm of ALL_FIRMS) {
            const { groups, plans } = planRulesTable(
                ENGINE_TEXT,
                TOOL_PAGES_TEXT,
                firm,
            );
            expect(plans.map(({ name }) => name).join(' ')).not.toContain(
                'DLL',
            );
            const rows = groups.flatMap((group) => group.rows);
            const textOf = (kind: PlanRuleSegmentKind, index: number) =>
                rows.find(({ id }) => id === kind)?.values[index]?.text ?? null;
            for (const index of plans.keys()) {
                const price = textOf(PlanRuleSegmentKind.EvalFee, index);
                expect(price, firm.displayName).not.toBe('$0');
                expect(
                    textOf(PlanRuleSegmentKind.MinPayoutRequest, index),
                    firm.displayName,
                ).not.toBe('$0');
                if (price !== null && price !== 'None') {
                    expect(
                        textOf(PlanRuleSegmentKind.EvalBreach, index) ?? '',
                        firm.displayName,
                    ).not.toMatch(new RegExp(`${RegExp.escape(price)}$`, 'u'));
                }
            }
        }
    });

    it('says the same when the contracts of a plan are not known', () => {
        const { groups } = planRulesTable(
            ENGINE_TEXT,
            TOOL_PAGES_TEXT,
            firmNamed(({ id }) => id === FirmId.Vest),
        );
        const texts = groups
            .flatMap(({ rows }) => rows)
            .filter(({ label }) => label === 'Contracts')
            .flatMap(({ values }) => values.map(({ text }) => text));
        expect(new Set(texts)).toEqual(new Set(['Not known']));
    });

    it('offers a choice of account size at a firm with more than one', () => {
        render(`${RulesUrlParameter.Firm}=${FirmId.FundedNext}`);
        const sizes = [...container.querySelectorAll('[role="radio"]')];
        expect(textsOf(sizes)).toEqual(['$50K', '$100K', '$150K']);
        act(() => {
            (sizes[2] as HTMLElement).click();
        });
        expect(
            textsOf(container.querySelectorAll(':scope thead th')).slice(1),
        ).toEqual(['Direct', 'Flex']);
    });

    it('offers no choice of account size at a firm with one', () => {
        render(`${RulesUrlParameter.Firm}=${FirmId.Apex}`);
        expect(container.querySelectorAll('[role="radio"]')).toHaveLength(0);
    });

    it('says when the rules were checked, links the firm and offers a share link', () => {
        for (const firm of ALL_FIRMS) {
            expect(firmSite(firm.id)).toMatch(/^https:/u);
        }
        render(`${RulesUrlParameter.Firm}=${FirmId.TopStep}`);
        expect(container.textContent).toContain(
            ENGINE_TEXT.format.date(
                firmDataProvenance(FirmId.TopStep).verifiedOn,
            ),
        );
        expect(container.textContent).not.toContain('.claude');
        expect(container.textContent).toContain(
            `${firmDataProvenance(FirmId.TopStep).openItems.length} things are not certain`,
        );
        const link = container.querySelector(
            ':scope .app-prop-calculator__rules a',
        );
        expect(link?.getAttribute('href')).toBe('https://www.topstep.com');
        expect(link?.textContent).toBe('topstep.com');
        expect(
            textsOf(
                container.querySelectorAll(
                    ':scope header [data-slot="page-actions"] button',
                ),
            ),
        ).toContain('Share link');
    });
});

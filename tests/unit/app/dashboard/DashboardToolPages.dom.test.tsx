import type * as NextLink from 'next/link';

import { act } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import {
    forgetCalculatorQuery,
    publishCalculatorQuery,
} from '~/app/[locale]/(dashboard)/_components/calculatorQuery';
import { DashboardToolPages } from '~/app/[locale]/(dashboard)/_components/DashboardToolPages';
import {
    dashboardGroupsFor,
    type DashboardItem,
} from '~/app/[locale]/(dashboard)/_components/navigationItems';
import {
    toolCatalogEntry,
    ToolId,
} from '~/app/[locale]/(dashboard)/profile/prop-calculator/_components/toolCatalog';
import { ROLE } from '~/lib/auth/roles';
import { routes } from '~/lib/site/routes';

import { basePath, hasToolPage } from '../prop-calculator/toolPageFiles';

const link = vi.hoisted(() => ({ pending: false }));

vi.mock('next/link', async (importOriginal) => ({
    ...(await importOriginal<typeof NextLink>()),
    useLinkStatus: () => link,
}));

function tool(href: string): DashboardItem {
    const found = dashboardGroupsFor(ROLE.ROOT)
        .flatMap((group) => group.items)
        .find((entry) => entry.href === href);
    if (found === undefined) throw new Error(`no tool at ${href}`);
    return found;
}

describe('the pages of a tool in the sidebar', () => {
    let container: HTMLDivElement;
    let root: Root;

    function render(href: string, activeHref: null | string = null) {
        act(() => {
            root.render(
                <DashboardToolPages
                    activeHref={activeHref}
                    tool={tool(href)}
                />,
            );
        });
    }

    function links(): HTMLAnchorElement[] {
        return [...container.querySelectorAll('a')];
    }

    function hrefOf(id: ToolId): null | string | undefined {
        const { route } = toolCatalogEntry(id);
        return links()
            .map((anchor) => anchor.getAttribute('href'))
            .find((href) => basePath(href ?? '') === route);
    }

    beforeEach(() => {
        vi.stubGlobal('IS_REACT_ACT_ENVIRONMENT', true);
        link.pending = false;
        container = document.createElement('div');
        document.body.append(container);
        root = createRoot(container);
    });

    afterEach(() => {
        act(() => {
            root.unmount();
            forgetCalculatorQuery();
        });
        container.remove();
        vi.unstubAllGlobals();
    });

    it('lists every accounting page and marks the open one', () => {
        render(routes.accounting.index, routes.accounting.rules);
        expect(links().map((anchor) => anchor.textContent)).toEqual([
            'New import',
            'Visualizations',
            'Imports',
            'Transactions',
            'Entries',
            'Ledgers',
            'Booking rules',
            'Connections',
        ]);
        expect(
            links()
                .filter(
                    (anchor) => anchor.getAttribute('aria-current') === 'page',
                )
                .map((anchor) => anchor.textContent),
        ).toEqual(['Booking rules']);
    });

    it('links only to calculator pages that exist', () => {
        render(routes.propCalculator.index);
        const tools = links().map((anchor) =>
            basePath(anchor.getAttribute('href') ?? ''),
        );
        expect(tools).not.toContain(routes.propCalculator.index);
        expect(tools.length).toBeGreaterThan(0);
        expect(tools.filter((href) => !hasToolPage(href))).toEqual([]);
    });

    it('carries the entered values to each tool, and page state only where it belongs (PT-119)', () => {
        render(routes.propCalculator.index);
        act(() => publishCalculatorQuery('firm=apex&lab=LAB&pf=PF'));
        const { route: strategy } = toolCatalogEntry(ToolId.StrategyLab);
        const { route: planner } = toolCatalogEntry(ToolId.Planner);
        expect(hrefOf(ToolId.StrategyLab)).toBe(
            `${strategy}?firm=apex&lab=LAB`,
        );
        expect(hrefOf(ToolId.Planner)).toBe(`${planner}?firm=apex&pf=PF`);
        expect(hrefOf(ToolId.CashFlow)).toBe(
            `${toolCatalogEntry(ToolId.CashFlow).route}?firm=apex`,
        );
        expect(hrefOf(ToolId.PayoutPlanner)).toBe(
            toolCatalogEntry(ToolId.PayoutPlanner).route,
        );
        act(() => publishCalculatorQuery('firm=topstep'));
        expect(hrefOf(ToolId.Live)).toBe(
            `${toolCatalogEntry(ToolId.Live).route}?firm=topstep`,
        );
    });

    it.each([true, false])(
        'shows on the link that its page is loading: %s',
        (pending) => {
            link.pending = pending;
            render(routes.accounting.index);
            expect(
                container.querySelector<HTMLElement>(':scope a > span')?.dataset
                    .pending,
            ).toBe(String(pending));
        },
    );
});

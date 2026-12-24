import { act } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { PropCalculatorSubnav } from '~/app/[locale]/(app)/prop-calculator/_components/PropCalculatorSubnav';
import {
    LINKED_TOOL_CATALOG,
    toolCatalogEntry,
    ToolId,
    toolsByGroup,
} from '~/app/[locale]/(app)/prop-calculator/_components/toolCatalog';

import { navigationLabel } from '../navigationLabel';
import { basePath } from './toolPageFiles';

const navigation = vi.hoisted(() => ({ pathname: '/' }));

vi.mock('next/navigation', () => ({
    usePathname: () => navigation.pathname,
}));

vi.mock(
    '~/app/[locale]/(app)/prop-calculator/_components/CalculatorProvider',
    () => ({
        useCalculatorInputs: () => ({
            debouncedQuery: 'firm=apex&lab=LAB&pf=PF',
        }),
    }),
);

describe('PropCalculatorSubnav', () => {
    let container: HTMLDivElement;
    let root: Root;

    function render(pathname: string) {
        navigation.pathname = pathname;
        act(() => {
            root.render(<PropCalculatorSubnav children={null} />);
        });
    }

    function links(): HTMLAnchorElement[] {
        return [
            ...container.querySelectorAll<HTMLAnchorElement>(':scope nav a'),
        ];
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

    it('renders a nav labelled Prop calculator tools with one link per tool group opening its first tool', () => {
        render(LINKED_TOOL_CATALOG[0]?.route ?? '/');
        const navs = container.querySelectorAll('nav');
        expect(navs).toHaveLength(1);
        expect(navs[0]?.getAttribute('aria-label')).toBe(
            'Prop calculator tools',
        );
        const groups = toolsByGroup(LINKED_TOOL_CATALOG);
        expect(
            links().map((link) => basePath(link.getAttribute('href') ?? '')),
        ).toEqual(groups.map((group) => group.tools[0].route));
        expect(links().map((link) => link.textContent)).toEqual(
            groups.map((group) =>
                navigationLabel(
                    group.tools.length === 1
                        ? group.tools[0].labelKey
                        : group.labelKey,
                ),
            ),
        );
    });

    it.each(
        LINKED_TOOL_CATALOG.map((entry): [string, string, string] => [
            navigationLabel(entry.labelKey),
            entry.route,
            toolsByGroup(LINKED_TOOL_CATALOG).find(
                (group) => group.group === entry.group,
            )?.tools[0].route ?? '',
        ]),
    )(
        'marks only the group of %s as the current page on its route',
        (_label, route, groupRoute) => {
            render(route);
            const current = links().filter(
                (link) => link.getAttribute('aria-current') === 'page',
            );
            expect(current).toHaveLength(1);
            expect(basePath(current[0]?.getAttribute('href') ?? '')).toBe(
                groupRoute,
            );
            expect(
                links().filter(
                    (link) => link.getAttribute('aria-current') !== null,
                ),
            ).toHaveLength(1);
        },
    );

    it('gives each group link the calculator query of its first tool, so the lab and portfolio state stay off the Labs and Plan links (PT-119)', () => {
        render(toolCatalogEntry(ToolId.Simulator).route);
        const hrefOf = (id: ToolId) =>
            links()
                .find(
                    (link) =>
                        basePath(link.getAttribute('href') ?? '') ===
                        toolCatalogEntry(id).route,
                )
                ?.getAttribute('href');
        expect(hrefOf(ToolId.LadderLab)).toBe(
            `${toolCatalogEntry(ToolId.LadderLab).route}?firm=apex`,
        );
        expect(hrefOf(ToolId.CashFlow)).toBe(
            `${toolCatalogEntry(ToolId.CashFlow).route}?firm=apex`,
        );
        expect(hrefOf(ToolId.Analysis)).toBe(
            `${toolCatalogEntry(ToolId.Analysis).route}?firm=apex`,
        );
    });

    it('marks no link on a route outside the tools', () => {
        render('/prop-calculator');
        expect(
            links().filter(
                (link) => link.getAttribute('aria-current') !== null,
            ),
        ).toEqual([]);
    });
});

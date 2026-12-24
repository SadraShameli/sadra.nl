import { act } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { renderToStaticMarkup } from 'react-dom/server';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import {
    HubRecentTools,
    RecentToolRecorder,
} from '~/app/[locale]/(dashboard)/profile/prop-calculator/_components/hub/HubRecentTools';
import { readRecentTools } from '~/app/[locale]/(dashboard)/profile/prop-calculator/_components/hub/recentTools';
import { writeLastToolQuery } from '~/app/[locale]/(dashboard)/profile/prop-calculator/_components/lastToolQuery';
import {
    toolCatalogEntry,
    ToolId,
} from '~/app/[locale]/(dashboard)/profile/prop-calculator/_components/toolCatalog';
import { routes } from '~/lib/site/routes';

import { navigationLabel } from '../navigationLabel';

const navigation = vi.hoisted(() => ({ pathname: '/' }));

vi.mock('next/navigation', () => ({
    usePathname: () => navigation.pathname,
}));

describe('recently used tools on the hub', () => {
    let container: HTMLDivElement;
    let root: Root;

    function visit(pathname: string) {
        navigation.pathname = pathname;
        act(() => {
            root.render(<RecentToolRecorder />);
        });
    }

    function renderHub() {
        act(() => {
            root.render(<HubRecentTools />);
        });
    }

    function recentLinks(): { href: string; label: string }[] {
        return [
            ...container.querySelectorAll<HTMLAnchorElement>(
                '.app-prop-calculator__recent-tool',
            ),
        ].map((link) => ({
            href: link.getAttribute('href') ?? '',
            label: link.textContent,
        }));
    }

    beforeEach(() => {
        vi.stubGlobal('IS_REACT_ACT_ENVIRONMENT', true);
        window.localStorage.clear();
        window.sessionStorage.clear();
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

    it('keeps its row before any tool visit, with a compact empty state instead of a plain note or links', () => {
        renderHub();
        expect(container.textContent).toContain('Recently used');
        const empty = container.querySelector('[data-slot="empty"]');
        expect(empty?.textContent).toContain('No tools opened yet');
        expect(container.querySelectorAll('a')).toHaveLength(0);
    });

    it('gives the loading row, the empty state and the tool list one row height, so nothing below it moves once it mounts', () => {
        const placeholderHeight = rowHeightClasses(serverPlaceholder());
        expect(placeholderHeight).toEqual(['h-9']);
        renderHub();
        const empty = container.querySelector('[data-slot="empty"]');
        expect(rowHeightClasses(empty)).toEqual(placeholderHeight);
        expect(empty?.querySelector('[data-slot="empty-icon"]')).toBeNull();
        expect(
            empty?.querySelector('[data-slot="empty-description"]'),
        ).toBeNull();
        expect(
            [...(empty?.classList ?? [])].filter(
                (name) =>
                    /^(?:md:)?p[bty]?-/.test(name) && !name.endsWith('-0'),
            ),
        ).toEqual([]);
        visit(routes.propCalculator.simulator);
        renderHub();
        expect(rowHeightClasses(container.querySelector('ul'))).toEqual(
            placeholderHeight,
        );
    });

    it('records each tool route the recorder sees, most recent first', () => {
        visit(routes.propCalculator.simulator);
        visit(routes.propCalculator.compare);
        expect(readRecentTools()).toEqual([ToolId.Compare, ToolId.Simulator]);
    });

    it('records nothing for the hub or a page outside the tools', () => {
        visit(routes.propCalculator.index);
        visit(routes.propCalculator.accounts.index);
        expect(readRecentTools()).toEqual([]);
    });

    it('lists the visited tools on the hub with the last tool query', () => {
        visit(routes.propCalculator.simulator);
        visit(routes.propCalculator.compare);
        writeLastToolQuery('firm=alphafutures');
        renderHub();
        const compare = toolCatalogEntry(ToolId.Compare);
        const simulator = toolCatalogEntry(ToolId.Simulator);
        expect(recentLinks()).toEqual([
            {
                href: `${compare.route}?firm=alphafutures`,
                label: navigationLabel(compare.labelKey),
            },
            {
                href: `${simulator.route}?firm=alphafutures`,
                label: navigationLabel(simulator.labelKey),
            },
        ]);
        expect(container.querySelector('#hub-recent-tools')?.textContent).toBe(
            'Recently used',
        );
    });
});

function rowHeightClasses(element: Element | null | undefined): string[] {
    return [...(element?.classList ?? [])].filter((name) =>
        /^(?:min-)?h-/.test(name),
    );
}

function serverPlaceholder(): Element | null {
    const template = document.createElement('template');
    template.innerHTML = renderToStaticMarkup(<HubRecentTools />);
    return template.content.querySelector('[aria-hidden="true"]');
}

import { act } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { navigationLabel } from '~tests/unit/app/navigationLabel';

import { HubToolCards } from '~/app/[locale]/(dashboard)/profile/prop-calculator/_components/HubToolCards';
import { writeLastToolQuery } from '~/app/[locale]/(dashboard)/profile/prop-calculator/_components/lastToolQuery';
import {
    LINKED_TOOL_CATALOG,
    type ToolCatalogEntry,
    toolsByGroup,
} from '~/app/[locale]/(dashboard)/profile/prop-calculator/_components/toolCatalog';
import type * as BrowserStorageModule from '~/lib/browserStorage';

import { basePath } from './toolPageFiles';

interface StorageHarness {
    mode: 'missing' | 'real' | 'throwing';
}

const harness = vi.hoisted((): StorageHarness => ({ mode: 'real' }));

vi.mock('~/lib/browserStorage', async (importOriginal) => {
    const actual = await importOriginal<typeof BrowserStorageModule>();
    return {
        ...actual,
        localStorageOrNull: () => {
            switch (harness.mode) {
                case 'missing': {
                    return null;
                }
                case 'real': {
                    return actual.localStorageOrNull();
                }
                case 'throwing': {
                    return {
                        getItem: blockedStorageAccess,
                        setItem: blockedStorageAccess,
                    };
                }
            }
        },
    };
});

const QUERY = 'firm=apex&wr=0.400';

function blockedStorageAccess(): never {
    throw new Error('blocked');
}

describe('HubToolCards', () => {
    let container: HTMLDivElement;
    let root: Root;

    function hrefOf(entry: ToolCatalogEntry): string {
        const link = [
            ...container.querySelectorAll<HTMLAnchorElement>(
                '.app-prop-calculator__hub-tool',
            ),
        ].find(
            (card) => basePath(card.getAttribute('href') ?? '') === entry.route,
        );
        if (link === undefined) throw new Error(`no card for ${entry.route}`);
        return link.getAttribute('href') ?? '';
    }

    function render() {
        act(() => {
            root.render(<HubToolCards />);
        });
    }

    beforeEach(() => {
        vi.stubGlobal('IS_REACT_ACT_ENVIRONMENT', true);
        window.localStorage.clear();
        harness.mode = 'real';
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

    it('renders one line per linked tool, with what it does', () => {
        render();
        expect(
            container.querySelectorAll('.app-prop-calculator__hub-tool'),
        ).toHaveLength(LINKED_TOOL_CATALOG.length);
    });

    it('heads each tool group with the catalog group label, in the catalog group order', () => {
        render();
        expect(
            [...container.querySelectorAll('h2')].map(
                (heading) => heading.textContent,
            ),
        ).toEqual(
            toolsByGroup(LINKED_TOOL_CATALOG).map((group) =>
                navigationLabel(group.labelKey),
            ),
        );
    });

    it('appends the last query to the cards of tools that use the calculator inputs, once the effect has read storage', () => {
        writeLastToolQuery(QUERY);
        render();
        for (const entry of LINKED_TOOL_CATALOG) {
            expect(hrefOf(entry)).toBe(
                entry.usesCalculatorInputs
                    ? `${entry.route}?${QUERY}`
                    : entry.route,
            );
        }
        expect(
            LINKED_TOOL_CATALOG.some((entry) => entry.usesCalculatorInputs),
        ).toBe(true);
        expect(
            LINKED_TOOL_CATALOG.some((entry) => !entry.usesCalculatorInputs),
        ).toBe(true);
    });

    it('links every bare route when nothing was stored', () => {
        render();
        for (const entry of LINKED_TOOL_CATALOG) {
            expect(hrefOf(entry)).toBe(entry.route);
        }
    });

    it('links every bare route when reading storage throws', () => {
        writeLastToolQuery(QUERY);
        harness.mode = 'throwing';
        render();
        for (const entry of LINKED_TOOL_CATALOG) {
            expect(hrefOf(entry)).toBe(entry.route);
        }
    });

    it('links every bare route when there is no local storage', () => {
        writeLastToolQuery(QUERY);
        harness.mode = 'missing';
        render();
        for (const entry of LINKED_TOOL_CATALOG) {
            expect(hrefOf(entry)).toBe(entry.route);
        }
    });
});

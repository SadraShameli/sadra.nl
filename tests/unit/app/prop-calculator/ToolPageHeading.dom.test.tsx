import { act } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { CalculatorProvider } from '~/app/[locale]/(app)/prop-calculator/_components/CalculatorProvider';
import {
    toolCatalogEntry,
    ToolId,
} from '~/app/[locale]/(app)/prop-calculator/_components/toolCatalog';
import { ToolPageHeading } from '~/app/[locale]/(app)/prop-calculator/_components/ToolPageHeading';
import { toolBlurbMessages } from '~/lib/i18n/messages/en/propToolPages/tools';
import { routes } from '~/lib/site/routes';

import { navigationLabel } from '../navigationLabel';
import { basePath } from './toolPageFiles';

const navigation = vi.hoisted(() => ({
    pathname: '/',
    router: { replace: vi.fn<(href: string) => void>() },
}));

vi.mock('next/navigation', () => ({
    usePathname: () => navigation.pathname,
    useRouter: () => navigation.router,
    useSearchParams: () => new URLSearchParams(window.location.search),
}));

vi.mock('~/lib/auth/client', () => ({
    useSession: () => ({ data: null, error: null, isPending: false }),
}));

vi.mock('~/trpc/react', async () => {
    const { trpcDoubleReact } = await import('../../../stubs/trpcDouble');
    return trpcDoubleReact({
        procedures: {
            propAccounts: {
                bankroll: {
                    summary: { query: () => ({ data: undefined }) },
                },
                rulebook: {
                    get: { query: () => ({ data: undefined }) },
                },
            },
        },
    });
});

vi.mock(
    '~/app/[locale]/(app)/prop-calculator/_components/ShareLinkButton',
    () => ({
        default: () => <button data-testid="share-link" type="button" />,
    }),
);

vi.mock(
    '~/app/[locale]/(app)/prop-calculator/_components/SavedScenarios',
    () => ({
        default: () => <div data-testid="saved-scenarios" />,
    }),
);

describe('ToolPageHeading', () => {
    let container: HTMLDivElement;
    let root: Root;

    function render(element: React.ReactElement) {
        act(() => {
            root.render(<CalculatorProvider>{element}</CalculatorProvider>);
        });
    }

    function orderOf(selectors: string[]): number[] {
        const nodes = [...container.querySelectorAll('*')];
        return selectors.map((selector) => {
            const found = container.querySelector(selector);
            return found === null ? -1 : nodes.indexOf(found);
        });
    }

    beforeEach(() => {
        vi.stubGlobal('IS_REACT_ACT_ENVIRONMENT', true);
        window.history.replaceState(null, '', routes.propCalculator.simulator);
        navigation.pathname = routes.propCalculator.simulator;
        window.sessionStorage.clear();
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

    it('renders the h1, the blurb and then the toolbar for a state tool', () => {
        const entry = toolCatalogEntry(ToolId.Analysis);
        render(<ToolPageHeading toolId={ToolId.Analysis} />);
        expect(container.querySelectorAll(':scope h1')).toHaveLength(1);
        expect(container.querySelector(':scope h1')?.textContent).toBe(
            navigationLabel(entry.labelKey),
        );
        expect(container.querySelector(':scope header p')?.textContent).toBe(
            toolBlurbMessages[entry.id],
        );
        expect(
            container.querySelectorAll('[data-testid="share-link"]'),
        ).toHaveLength(1);
        expect(
            container.querySelectorAll('[data-testid="saved-scenarios"]'),
        ).toHaveLength(1);
        const order = orderOf([
            'h1',
            'header p',
            '[data-testid="share-link"]',
            '[data-testid="saved-scenarios"]',
        ]);
        expect(order).not.toContain(-1);
        expect(order).toEqual(order.toSorted((a, b) => a - b));
    });

    it('renders the share button only, with no saved scenarios, for an own-codec tool', () => {
        const entry = toolCatalogEntry(ToolId.PositionSize);
        render(
            <ToolPageHeading
                ownQuery="risk=300"
                toolId={ToolId.PositionSize}
            />,
        );
        expect(container.querySelector(':scope h1')?.textContent).toBe(
            navigationLabel(entry.labelKey),
        );
        expect(
            container.querySelectorAll('[data-testid="share-link"]'),
        ).toHaveLength(1);
        expect(
            container.querySelector('[data-testid="saved-scenarios"]'),
        ).toBeNull();
    });

    it('renders the h1 and no toolbar for the rules browser', () => {
        const entry = toolCatalogEntry(ToolId.Rules);
        expect(entry.sharesState).toBe(false);
        render(<ToolPageHeading toolId={ToolId.Rules} />);
        expect(container.querySelector(':scope h1')?.textContent).toBe(
            navigationLabel(entry.labelKey),
        );
        expect(container.querySelector(':scope header p')?.textContent).toBe(
            toolBlurbMessages[entry.id],
        );
        expect(
            container.querySelector('[data-testid="share-link"]'),
        ).toBeNull();
        expect(
            container.querySelector('[data-testid="saved-scenarios"]'),
        ).toBeNull();
    });

    function tabs(): HTMLAnchorElement[] {
        return [
            ...container.querySelectorAll<HTMLAnchorElement>(
                ':scope header nav[aria-label="Prop calculator tools in this group"] a',
            ),
        ];
    }

    it('shows the tools of its group as tabs under the heading, with its own tool current', () => {
        navigation.pathname = routes.propCalculator.positionSize;
        render(
            <ToolPageHeading
                ownQuery="risk=300"
                toolId={ToolId.PositionSize}
            />,
        );
        expect(tabs().map((tab) => tab.textContent)).toEqual([
            navigationLabel(toolCatalogEntry(ToolId.Sizing).labelKey),
            navigationLabel(toolCatalogEntry(ToolId.PositionSize).labelKey),
        ]);
        expect(
            tabs()
                .filter((tab) => tab.getAttribute('aria-current') === 'page')
                .map((tab) => tab.textContent),
        ).toEqual([
            navigationLabel(toolCatalogEntry(ToolId.PositionSize).labelKey),
        ]);
        expect(basePath(tabs()[0]?.getAttribute('href') ?? '')).toBe(
            routes.propCalculator.sizing,
        );
        expect(tabs()[1]?.getAttribute('href')).toBe(
            routes.propCalculator.positionSize,
        );
    });

    it('shows the rules browser beside the compare tool, though it shares no state itself', () => {
        navigation.pathname = routes.propCalculator.rules;
        render(<ToolPageHeading toolId={ToolId.Rules} />);
        expect(tabs().map((tab) => tab.textContent)).toEqual([
            navigationLabel(toolCatalogEntry(ToolId.Compare).labelKey),
            navigationLabel(toolCatalogEntry(ToolId.Rules).labelKey),
        ]);
    });

    it('shows no tabs for a tool that is alone in its group', () => {
        navigation.pathname = routes.propCalculator.analysis;
        render(<ToolPageHeading toolId={ToolId.Analysis} />);
        expect(
            container.querySelector(
                'nav[aria-label="Prop calculator tools in this group"]',
            ),
        ).toBeNull();
    });
});

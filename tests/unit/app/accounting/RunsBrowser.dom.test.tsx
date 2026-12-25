import { act, type ReactNode } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { renderToString } from 'react-dom/server';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { RunsBrowser } from '~/app/[locale]/(dashboard)/profile/accounting/_components/RunsBrowser';
import { formatDisplayDateTime } from '~/lib/format';
import { routes } from '~/lib/site/routes';

const RUN = vi.hoisted(() => ({
    accountingCredentialId: null,
    bookingsCount: 3,
    createdAt: new Date('2026-10-01T09:30:00Z'),
    id: '00000000-0000-4000-8000-0000000000aa',
    isInterrupted: false,
    isUnconfirmed: false,
    startDate: '2026-09-01',
    status: 'planned',
    totals: { inEur: 100, outEur: 58, resultEur: 42 },
    unknownsCount: 0,
}));

vi.mock('next/link', () => ({
    default: ({
        children,
        href,
        prefetch: _prefetch,
        ...rest
    }: {
        children: ReactNode;
        href: string;
        prefetch?: boolean;
    }) => (
        <a href={href} {...rest}>
            {children}
        </a>
    ),
}));

vi.mock('~/trpc/react', async () => {
    const { trpcDoubleReact } = await import('../../../stubs/trpcDouble');
    return trpcDoubleReact({
        procedures: {
            accounting: {
                credentials: { list: { query: () => ({ data: [] }) } },
                runs: {
                    list: {
                        query: () => ({
                            data: { items: [RUN], totalCount: 31 },
                            error: null,
                            isPending: false,
                        }),
                    },
                },
            },
        },
    });
});

describe('the runs table', () => {
    let container: HTMLDivElement;
    let root: Root;

    beforeEach(() => {
        vi.stubGlobal('IS_REACT_ACT_ENVIRONMENT', true);
        container = document.createElement('div');
        document.body.append(container);
        root = createRoot(container);
        act(() => {
            root.render(<RunsBrowser />);
        });
    });

    afterEach(() => {
        act(() => {
            root.unmount();
        });
        document.body.replaceChildren();
        vi.unstubAllGlobals();
    });

    it('opens a run page from its name, without a menu', () => {
        const created = formatDisplayDateTime(RUN.createdAt);
        expect(
            container.querySelector(':scope tbody th[scope="row"]')
                ?.textContent,
        ).toBe(created);
        expect(
            container
                .querySelector(':scope tbody th[scope="row"] a')
                ?.getAttribute('href'),
        ).toBe(routes.accounting.run(RUN.id));
        expect(container.querySelector('.app-row-actions')).toBeNull();
    });

    it('shows money in, money out and the result apart', () => {
        const row = container.querySelector(':scope tbody tr')?.textContent;
        expect(row).toContain('€100');
        expect(row).toContain('€58');
        expect(row).toContain('+€42');
        expect(row).not.toContain('€158');
    });

    it('can filter on the interrupted imports', () => {
        const filter = container.querySelector<HTMLElement>(
            ':scope [role="combobox"][aria-label="Status"]',
        );
        act(() => {
            filter?.dispatchEvent(
                new KeyboardEvent('keydown', { bubbles: true, key: 'Enter' }),
            );
        });
        const choices = [...document.querySelectorAll('[role="option"]')].map(
            ({ textContent }) => textContent,
        );
        expect(choices).toContain('Interrupted, check it');
    });

    it('counts every run the server holds in the page footer', () => {
        expect(container.textContent).toContain('1-1 of 31');
        const next = [...container.querySelectorAll('button')].find(
            (button) => button.getAttribute('aria-label') === 'Go to next page',
        );
        expect(next?.disabled).toBe(false);
    });
});

it('renders the Dutch time before hydration', () => {
    const html = renderToString(<RunsBrowser />);
    expect(html).toContain('1 Oct 2026, 11:30');
});

it('names an interrupted run in the list', () => {
    const { isInterrupted, status } = RUN;
    Object.assign(RUN, { isInterrupted: true, status: 'posting' });
    const html = renderToString(<RunsBrowser />);
    Object.assign(RUN, { isInterrupted, status });
    expect(html).toContain('Interrupted, check it');
});

it.each([
    ['may be posted', true, 'Not confirmed', 'Failed'],
    ['was refused', false, 'Failed', 'Not confirmed'],
])(
    'names a run in the list whose booking %s',
    (_name, isUnconfirmed, shown, hidden) => {
        const { status } = RUN;
        Object.assign(RUN, { isUnconfirmed, status: 'failed' });
        const html = renderToString(<RunsBrowser />);
        Object.assign(RUN, { isUnconfirmed: false, status });
        expect(html).toContain(shown);
        expect(html).not.toContain(hidden);
    },
);

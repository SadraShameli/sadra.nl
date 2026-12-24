import { act, type ReactNode } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { MutationsBrowser } from '~/app/[locale]/(dashboard)/profile/accounting/_components/MutationsBrowser';
import { MutationType } from '~/lib/accounting/providers/eboekhouden/enums';
import { Locale } from '~/lib/i18n/Locale';
import { localeFormat } from '~/lib/i18n/LocaleFormat';
import { routes } from '~/lib/site/routes';

import { pickOption } from '../prop-calculator/accounts/pickOption';

interface Harness {
    credentials: {
        id: string;
        isActive: boolean;
        kind: string;
        label: string;
    }[];
    ledgersError: null | { message: string };
    loaded: number;
    totalCount: null | number;
}

const harness = vi.hoisted((): Harness => ({
    credentials: [],
    ledgersError: null,
    loaded: 137,
    totalCount: 137,
}));

const BANK_LEDGER_ID = '46557223';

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
                credentials: {
                    list: {
                        query: () => ({
                            data: harness.credentials,
                            isPending: false,
                        }),
                    },
                },
                ledgers: {
                    list: {
                        query: () => ({
                            data:
                                harness.ledgersError === null
                                    ? [
                                          {
                                              category: 'BAL',
                                              code: '1100',
                                              description: 'Wise EUR',
                                              externalId: BANK_LEDGER_ID,
                                              group: null,
                                          },
                                      ]
                                    : undefined,
                            error: harness.ledgersError,
                            isPending: false,
                        }),
                    },
                },
                mutations: {
                    count: {
                        query: () => ({ data: harness.totalCount }),
                    },
                    list: {
                        query: () => {
                            return {
                                data: Array.from(
                                    { length: harness.loaded },
                                    (_, index) => ({
                                        amount: index === 0 ? 1906.86 : 12,
                                        date: '2026-10-07',
                                        description: null,
                                        externalId: String(index + 1),
                                        ledgerId: BANK_LEDGER_ID,
                                        paymentReference: null,
                                        rows: [],
                                        type:
                                            index === 0
                                                ? MutationType.MoneyReceived
                                                : MutationType.MoneySent,
                                    }),
                                ),
                                error: null,
                                isPending: false,
                            };
                        },
                    },
                },
            },
        },
    });
});

const BOOKS = {
    id: '00000000-0000-4000-8000-0000000000b1',
    isActive: true,
    kind: 'eboekhouden',
    label: 'Main',
};

function headers(container: HTMLElement): string[] {
    return [...container.querySelectorAll(':scope thead th')].map(
        (cell) => cell.textContent,
    );
}

describe('the mutations table', () => {
    let container: HTMLDivElement;
    let root: Root;

    beforeEach(() => {
        vi.stubGlobal('IS_REACT_ACT_ENVIRONMENT', true);
        harness.credentials = [BOOKS];
        harness.ledgersError = null;
        harness.loaded = 137;
        harness.totalCount = 137;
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

    function render() {
        act(() => {
            root.render(<MutationsBrowser />);
        });
    }

    it('names the ledger by its code and name instead of its raw id', () => {
        render();
        const body = container.querySelector('tbody')?.textContent ?? '';
        expect(body).toContain('1100 Wise EUR');
        expect(body).not.toContain(BANK_LEDGER_ID);
    });

    it('blames the failed ledger list instead of calling the ledger unknown', () => {
        harness.ledgersError = { message: 'Rate limit reached' };
        render();
        const about = container.querySelector<HTMLButtonElement>(
            ':scope tbody button[aria-label="About Not available"]',
        );
        if (about === null) throw new Error('no ledger reason');
        act(() => {
            about.click();
        });
        const popover = document.body.querySelector(
            ':scope [data-slot="popover-content"]',
        );
        expect(popover?.textContent).toContain(BANK_LEDGER_ID);
        expect(popover?.textContent).toContain('Rate limit reached');
        expect(popover?.textContent).not.toContain('is not in the ledger list');
    });

    it('shows each amount in euros and hides the columns no row fills', () => {
        render();
        expect(headers(container)).toContain('Amount');
        expect(headers(container)).not.toContain('Description');
        expect(headers(container)).not.toContain('Reference');
        expect(container.querySelector('tbody')?.textContent).toContain(
            localeFormat(Locale.English).euros(1906.86),
        );
    });

    it('filters by type over every loaded mutation, not over one page', async () => {
        render();
        expect(container.textContent).toContain('1 to 25 of 137');
        const typeFilter = [
            ...container.querySelectorAll<HTMLElement>('[role="combobox"]'),
        ].find((trigger) => trigger.textContent === 'All types');
        if (typeFilter === undefined) throw new Error('no type filter');
        await pickOption(typeFilter, 'Money received');
        expect(container.textContent).toContain('1 to 1 of 1');
        expect(container.textContent).not.toContain('The newest');
    });

    it('says so when the backend holds more mutations than are listed', () => {
        harness.loaded = 2000;
        harness.totalCount = 2310;
        render();
        expect(container.textContent).toContain(
            'The newest 2,000 mutations are listed of 2,310. Pick dates to see older ones.',
        );
    });

    it('sends you to Connections when no accounting connection exists', () => {
        harness.credentials = [];
        render();
        expect(container.textContent).not.toContain('above');
        expect(
            container.querySelector(
                `a[href="${CSS.escape(routes.accounting.connections)}"]`,
            )?.textContent,
        ).toBe('Open connections');
    });
});

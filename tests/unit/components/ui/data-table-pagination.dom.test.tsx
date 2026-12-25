import { act } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { DataTable, DataTableKind } from '~/components/ui/data-table';
import { DataTableServerPaginationControls } from '~/components/ui/data-table-pagination';

describe('the server pagination footer', () => {
    let container: HTMLDivElement;
    let root: Root;

    function render(rowCount: number, totalCount?: number) {
        act(() => {
            root.render(
                <DataTableServerPaginationControls
                    pagination={{
                        hasNextPage: true,
                        onPageIndexChange: vi.fn(),
                        pageIndex: 1,
                        pageSize: 25,
                        totalCount,
                    }}
                    rowCount={rowCount}
                />,
            );
        });
    }

    function label(): string {
        return container.querySelector(':scope span')?.textContent ?? '';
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

    it('names the rows on the page and the total when the server knows it', () => {
        render(25, 1312);
        expect(label()).toBe('26-50 of 1,312');
    });

    it('names only the rows on the page when the total is unknown', () => {
        render(25);
        expect(label()).toBe('26-50');
    });

    it('says there are no results on an empty page', () => {
        render(0, 25);
        expect(label()).toBe('No results');
    });

    function pagers(): number {
        return container.querySelectorAll('[data-slot="data-table-pager"]')
            .length;
    }

    it.each([
        { page: 1, shown: ['1', '2', '3', '4', '5', '23'] },
        { page: 5, shown: ['1', '4', '5', '6', '23'] },
        { page: 23, shown: ['1', '19', '20', '21', '22', '23'] },
    ])(
        'always offers the first and the last page on page $page',
        ({ page, shown }) => {
            act(() => {
                root.render(
                    <DataTableServerPaginationControls
                        pagination={{
                            hasNextPage: page < 23,
                            onPageIndexChange: vi.fn(),
                            pageIndex: page - 1,
                            pageSize: 25,
                            totalCount: 564,
                        }}
                        rowCount={25}
                    />,
                );
            });
            expect(
                [...container.querySelectorAll('button')]
                    .map(({ textContent }) => textContent)
                    .filter((text) => text !== ''),
            ).toEqual(shown);
        },
    );

    it.each([
        { jumps: 1, top: -400 },
        { jumps: 0, top: 120 },
    ])(
        'goes $jumps times to the top of a table that starts at $top',
        ({ jumps, top }) => {
            const scrollIntoView = vi.fn();
            act(() => {
                root.render(
                    <DataTable
                        columns={[{ accessorKey: 'name', header: 'Name' }]}
                        data={Array.from({ length: 60 }, (_, row) => ({
                            name: String(row),
                        }))}
                    />,
                );
            });
            const table = container.querySelector<HTMLElement>(
                '[data-slot="data-table"]',
            );
            if (table === null) throw new Error('no table');
            table.scrollIntoView = scrollIntoView;
            table.getBoundingClientRect = () => new DOMRect(0, top, 800, 900);
            act(() => {
                container
                    .querySelector<HTMLButtonElement>(
                        'button[aria-label="Go to next page"]',
                    )
                    ?.click();
            });
            expect(container.textContent).toContain('26-50 of 60');
            expect(scrollIntoView).toHaveBeenCalledTimes(jumps);
        },
    );

    it('does not say there are no results while a page still loads', () => {
        act(() => {
            root.render(
                <DataTable
                    columns={[{ accessorKey: 'name', header: 'Name' }]}
                    data={[]}
                    isLoading
                    serverPagination={{
                        hasNextPage: false,
                        onPageIndexChange: vi.fn(),
                        pageIndex: 0,
                        pageSize: 25,
                    }}
                />,
            );
        });
        expect(container.textContent).not.toContain('No results');
        expect(pagers()).toBe(1);
    });

    it.each([
        { footers: 0, rows: 9 },
        { footers: 1, rows: 10 },
    ])(
        'keeps $footers footers on a comparison of $rows rows, loading or not',
        ({ footers, rows }) => {
            for (const isLoading of [true, false]) {
                act(() => {
                    root.render(
                        <DataTable
                            columns={[{ accessorKey: 'name', header: 'Name' }]}
                            data={
                                isLoading
                                    ? []
                                    : Array.from(
                                          { length: rows },
                                          (_, row) => ({
                                              name: String(row),
                                          }),
                                      )
                            }
                            isLoading={isLoading}
                            kind={DataTableKind.Comparison}
                            skeletonRows={rows}
                        />,
                    );
                });
                expect(pagers()).toBe(footers);
            }
        },
    );
});

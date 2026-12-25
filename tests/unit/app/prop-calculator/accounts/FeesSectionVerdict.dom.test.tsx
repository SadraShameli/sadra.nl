import { readdirSync, readFileSync } from 'node:fs';
import path from 'node:path';
import { act } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { FeesSection } from '~/app/[locale]/(dashboard)/profile/prop-calculator/accounts/_components/detail/FeesSection';
import {
    FeeKind,
    feePrefillCents,
    formatUsdCents,
    usdCents,
} from '~/lib/prop-accounts';
import { ALL_FIRMS, type Plan } from '~/lib/prop-calculator';

import { clickColumnHeader, columnTexts } from '../tableSorting';

const ACCOUNT_ID = 'a1111111-1111-4111-8111-111111111111';

const harness = vi.hoisted(() => {
    function procedure(): unknown {
        return new Proxy(
            {},
            {
                get: (_target, key) => {
                    if (key === 'query') {
                        return () => ({ data: undefined, error: null });
                    }
                    if (key === 'mutation') {
                        return () => ({
                            isPending: false,
                            mutate: vi.fn(),
                            mutateAsync: vi.fn(),
                        });
                    }
                    return procedure();
                },
            },
        );
    }
    return { procedure };
});

vi.mock('next/navigation', () => ({
    usePathname: () => '/profile/prop-calculator/accounts',
    useRouter: () => ({ push: vi.fn(), replace: vi.fn() }),
    useSearchParams: () => new URLSearchParams(),
}));

vi.mock('sonner', () => ({ toast: { error: vi.fn(), success: vi.fn() } }));

vi.mock('~/trpc/react', async () => {
    const { trpcDoubleReact } = await import('../../../../stubs/trpcDouble');
    return trpcDoubleReact({
        procedures: {
            propAccounts: harness.procedure(),
            queryClient: () => ({
                propAccounts: { invalidate: () => Promise.resolve() },
            }),
        },
    });
});

function pricedPlan(): { listCents: number; plan: Plan } {
    for (const firm of ALL_FIRMS) {
        for (const plan of firm.plans) {
            const listCents = feePrefillCents(plan, FeeKind.EvalPurchase);
            if (listCents !== null && listCents > 2000) {
                return { listCents, plan };
            }
        }
    }
    throw new Error('no plan with an eval list price above 20 dollars');
}

const { listCents: LIST_CENTS, plan: PLAN } = pricedPlan();

function feeRow(
    id: string,
    kind: FeeKind,
    amountCents: number,
    paidOn: string,
) {
    return {
        accountId: ACCOUNT_ID,
        amountCents: usdCents(amountCents),
        createdAt: new Date('2026-09-01T12:00:00Z'),
        id,
        kind,
        note: null,
        paidOn,
        updatedAt: new Date('2026-09-01T12:00:00Z'),
        userId: 'user-a',
    };
}

function headingsOf(container: ParentNode): readonly string[] {
    return [...container.querySelectorAll(':scope thead th')].map(
        ({ textContent }) => textContent,
    );
}

describe('the fee row shows its price verdict (PT-91, F-V32)', () => {
    let container: HTMLDivElement;
    let root: Root;

    function render(plan: null | Plan, rows: ReturnType<typeof feeRow>[]) {
        act(() => {
            root.render(
                <FeesSection
                    accountId={ACCOUNT_ID}
                    canRecord={false}
                    onFailure={vi.fn()}
                    plan={plan}
                    query={{ data: rows, error: null }}
                />,
            );
        });
    }

    function differenceCell(rowIndex: number): string {
        const rows = [...container.querySelectorAll(':scope tbody tr')];
        const cell =
            rows[rowIndex]?.querySelector(
                ':scope > td[data-label="Difference"]',
            ) ?? null;
        if (cell === null) throw new Error(`no difference cell ${rowIndex}`);
        return cell.textContent;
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
        document.body.replaceChildren();
        vi.unstubAllGlobals();
    });

    it('prints the signed difference for a fee below the list price', () => {
        render(PLAN, [
            feeRow('f1', FeeKind.EvalPurchase, LIST_CENTS - 1000, '2026-09-01'),
        ]);
        const text = differenceCell(0);
        expect(text).toContain(formatUsdCents(usdCents(-1000)));
        expect(formatUsdCents(usdCents(-1000))).toContain('-');
    });

    it('says when a fee is the list price, and prints what is paid above it', () => {
        render(PLAN, [
            feeRow('f1', FeeKind.EvalPurchase, LIST_CENTS, '2026-09-02'),
            feeRow('f2', FeeKind.EvalPurchase, LIST_CENTS + 1500, '2026-09-01'),
        ]);
        expect(differenceCell(0)).toContain('List price');
        expect(differenceCell(1)).toContain(formatUsdCents(usdCents(1500)));
    });

    it('shows a refund as money back, without a list price to compare it with', () => {
        render(PLAN, [
            feeRow('f1', FeeKind.EvalPurchase, 42_000, '2026-09-02'),
            feeRow('f2', FeeKind.Refund, 10_000, '2026-09-01'),
        ]);
        expect(columnTexts(container, 'Amount')).toEqual(['-$420', '$100']);
        expect(differenceCell(1)).toContain('No list price');
    });

    it('sorts the fees by amount and by difference as numbers, a fee without a list price last', () => {
        render(PLAN, [
            feeRow('f1', FeeKind.EvalPurchase, 100_000, '2026-09-03'),
            feeRow('f2', FeeKind.EvalPurchase, 20_000, '2026-09-02'),
            feeRow('f3', FeeKind.Other, 50_000, '2026-09-01'),
        ]);
        clickColumnHeader(container, 'Amount');
        expect(columnTexts(container, 'Amount')).toEqual([
            '-$1,000',
            '-$500',
            '-$200',
        ]);
        clickColumnHeader(container, 'Difference');
        expect(columnTexts(container, 'Amount')).toEqual([
            '-$200',
            '-$1,000',
            '-$500',
        ]);
        clickColumnHeader(container, 'Difference');
        expect(columnTexts(container, 'Amount')).toEqual([
            '-$1,000',
            '-$200',
            '-$500',
        ]);
    });

    it('leaves out the columns that say nothing on any row', () => {
        render(PLAN, [feeRow('f1', FeeKind.Other, 500, '2026-09-01')]);
        expect(headingsOf(container)).not.toContain('Difference');
        expect(headingsOf(container)).not.toContain('List price');
        render(null, [
            feeRow('f2', FeeKind.EvalPurchase, LIST_CENTS, '2026-09-01'),
        ]);
        expect(headingsOf(container)).not.toContain('Difference');
        expect(headingsOf(container)).not.toContain('Note');
    });
});

describe('the list price of a fee is computed in one place (PT-91, F-V32)', () => {
    const src = path.resolve(import.meta.dirname, '../../../../../src');
    const metrics = path.join(src, 'lib/prop-accounts/metrics');
    const feesSection = path.join(
        src,
        'app/[locale]/(dashboard)/profile/prop-calculator/accounts/_components/detail/FeesSection.tsx',
    );

    it('finds feePrefillCents among the fee and reconciliation metrics files only in FeeReconciliation.ts', () => {
        const holders = readdirSync(metrics)
            .filter((file) => /^(Fee|Firm)Reconciliation\.ts$/.test(file))
            .filter((file) =>
                readFileSync(path.join(metrics, file), 'utf8').includes(
                    'feePrefillCents',
                ),
            );
        expect(holders).toEqual(['FeeReconciliation.ts']);
    });

    it('keeps no list price lookup or subtraction in the fee row', () => {
        const source = readFileSync(feesSection, 'utf8');
        expect(source).not.toContain('feePrefillCents(plan, row.kind)');
        expect(source).not.toContain('row.amountCents - listCents');
        expect(source).toContain('feeCheckRowOf');
    });
});

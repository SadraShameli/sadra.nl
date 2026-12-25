import { act, type ReactNode } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { CapUsageCard } from '~/app/[locale]/(dashboard)/profile/prop-calculator/accounts/_components/overview/CapUsageCard';
import { CushionBoardCard } from '~/app/[locale]/(dashboard)/profile/prop-calculator/accounts/_components/overview/CushionBoardCard';
import { DiversificationCard } from '~/app/[locale]/(dashboard)/profile/prop-calculator/accounts/_components/overview/DiversificationCard';
import { FunnelCard } from '~/app/[locale]/(dashboard)/profile/prop-calculator/accounts/_components/overview/FunnelCard';
import {
    type CushionBoardCardModel,
    type TimelineCardModel,
} from '~/app/[locale]/(dashboard)/profile/prop-calculator/accounts/_components/overview/overviewModel';
import { TimelineCard } from '~/app/[locale]/(dashboard)/profile/prop-calculator/accounts/_components/overview/TimelineCard';
import { ViolationsCard } from '~/app/[locale]/(dashboard)/profile/prop-calculator/accounts/_components/overview/ViolationsCard';
import { RuleViolationKind } from '~/lib/prop-accounts';

type CushionRow = CushionBoardCardModel['rows'][number];

type TimelineRow = TimelineCardModel['entries'][number];

function cushionRow(
    account: string,
    rank: number,
    cushionCents: number,
    cushion: string,
): CushionRow {
    return {
        account,
        asOf: '2026-09-25',
        basis: 'Funded',
        cushion,
        floor: '$50,000',
        key: account,
        rank: String(rank),
        ratio: `${String(rank)}.0R`,
        sortValues: {
            cushion: cushionCents,
            floor: 5_000_000,
            rank,
            ratio: rank,
        },
    };
}

function entry(
    account: string,
    on: string,
    amount: null | string,
    amountCents: null | number,
): TimelineRow {
    return {
        account,
        amount,
        amountCents,
        description: amount === null ? 'Purchased' : 'Payout paid',
        key: account,
        on,
    };
}

describe('sorting the overview cards', () => {
    let container: HTMLDivElement;
    let root: Root;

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

    function render(node: ReactNode) {
        act(() => {
            root.render(node);
        });
    }

    function sortBy(header: string) {
        const button = [
            ...container.querySelectorAll<HTMLButtonElement>(
                ':scope thead button',
            ),
        ].find((candidate) => candidate.textContent === header);
        if (button === undefined) throw new Error(`no sort button ${header}`);
        act(() => {
            button.click();
        });
    }

    function search(text: string) {
        const input = container.querySelector('input');
        if (input === null) throw new Error('no search box');
        act(() => {
            Object.getOwnPropertyDescriptor(
                HTMLInputElement.prototype,
                'value',
            )?.set?.call(input, text);
            input.dispatchEvent(new Event('input', { bubbles: true }));
        });
    }

    function column(index: number): (string | undefined)[] {
        return [...container.querySelectorAll(':scope tbody tr')].map(
            (row) => row.querySelectorAll('th, td')[index]?.textContent,
        );
    }

    it('lists the timeline newest first, and sorts its cash by amount with entries without cash last both ways', () => {
        render(
            <TimelineCard
                model={{
                    entries: [
                        entry('Newest', '2026-09-04', null, null),
                        entry('Thousand', '2026-09-03', '+$1,000', 100_000),
                        entry('Two hundred', '2026-09-02', '+$200', 20_000),
                        entry('Fee', '2026-09-01', '-$150', -15_000),
                    ],
                }}
            />,
        );
        expect(column(1)).toEqual(['Newest', 'Thousand', 'Two hundred', 'Fee']);
        sortBy('Amount');
        expect(column(1)).toEqual(['Fee', 'Two hundred', 'Thousand', 'Newest']);
        sortBy('Amount');
        expect(column(1)).toEqual(['Thousand', 'Two hundred', 'Fee', 'Newest']);
        sortBy('Date');
        expect(column(1)[0]).toBe('Fee');
    });

    it('searches a timeline of ten entries or more', () => {
        render(
            <TimelineCard
                model={{
                    entries: [
                        entry('Thousand', '2026-09-12', '+$1,000', 100_000),
                        ...Array.from({ length: 9 }, (_, index) =>
                            entry(
                                `Other ${String(index)}`,
                                `2026-09-0${String(index + 1)}`,
                                null,
                                null,
                            ),
                        ),
                    ],
                }}
            />,
        );
        search('thousand');
        expect(column(1)).toEqual(['Thousand']);
    });

    it('starts the cushion board in rank order and keeps an account without a cushion last both ways', () => {
        render(
            <CushionBoardCard
                model={{
                    disclosure: 'Ranked by cushion in risk units.',
                    rows: [
                        cushionRow('Large', 1, 100_000, '$1,000'),
                        cushionRow('Small', 2, 20_000, '$200'),
                    ],
                    unavailable: [
                        {
                            account: 'Unread',
                            isAwaitingSnapshot: true,
                            key: 'unread',
                            reason: 'it has no balance yet',
                        },
                    ],
                }}
            />,
        );
        expect(column(1)).toEqual(['Large', 'Small', 'Unread']);
        sortBy('Cushion');
        expect(column(1)).toEqual(['Small', 'Large', 'Unread']);
        sortBy('Cushion');
        expect(column(1)).toEqual(['Large', 'Small', 'Unread']);
    });

    it('starts the firm shares at the largest amount and sorts them by the number', () => {
        render(
            <DiversificationCard
                model={{
                    funding: [
                        {
                            amount: '$1,000',
                            firm: 'Alpha',
                            key: 'alpha',
                            share: '83.3%',
                            sortValues: { amount: 100_000, share: 0.833 },
                        },
                        {
                            amount: '$200',
                            firm: 'Beta',
                            key: 'beta',
                            share: '16.7%',
                            sortValues: { amount: 20_000, share: 0.167 },
                        },
                    ],
                    payouts: [],
                }}
            />,
        );
        expect(column(0)).toEqual(['Alpha', 'Beta']);
        sortBy('Amount');
        expect(column(0)).toEqual(['Beta', 'Alpha']);
    });

    it('sorts the violation kinds by cost in cents', () => {
        render(
            <ViolationsCard
                model={{
                    byKind: [
                        {
                            cost: '$1,000',
                            costCents: 100_000,
                            count: 1,
                            key: RuleViolationKind.Oversize,
                            kind: RuleViolationKind.Oversize,
                        },
                        {
                            cost: '$200',
                            costCents: 20_000,
                            count: 3,
                            key: RuleViolationKind.ChasedLoss,
                            kind: RuleViolationKind.ChasedLoss,
                        },
                    ],
                    detectedCount: 0,
                    disclosures: [],
                    manualCount: 4,
                    netCost: '$1,200',
                    netCostShareOfNetCash: null,
                }}
            />,
        );
        sortBy('Cost');
        expect(column(2)).toEqual(['$200', '$1,000']);
    });

    it('sorts figure columns by their raw count', () => {
        render(
            <CapUsageCard
                model={{
                    disclosure: 'Caps are counted per plan.',
                    rows: ['10', '9'].map((cap) => ({
                        cap,
                        freeSlots: cap,
                        key: cap,
                        note: null,
                        plan: `Plan ${cap}`,
                        sortValues: {
                            cap: Number(cap),
                            freeSlots: Number(cap),
                            used: 0,
                        },
                        used: '0',
                    })),
                    unresolvedNote: null,
                }}
            />,
        );
        sortBy('Still allowed');
        expect(column(0)).toEqual(['Plan 9', 'Plan 10']);
    });

    it('leaves the dollars per funnel stage in stage order', () => {
        render(
            <FunnelCard
                model={{
                    biggestWeakness: 'pending',
                    diagnosticIssues: [],
                    disclosures: [],
                    rows: [],
                    stageDollars: [
                        {
                            fees: '$350',
                            firm: 'Alpha',
                            key: 'alpha-purchased',
                            net: '-$350',
                            netPayouts: '$0',
                            stage: 'Purchased',
                        },
                    ],
                    unresolvedNote: null,
                    untestedWeaknesses: [],
                    weaknesses: [],
                }}
            />,
        );
        expect(container.querySelector(':scope thead button')).toBeNull();
    });
});

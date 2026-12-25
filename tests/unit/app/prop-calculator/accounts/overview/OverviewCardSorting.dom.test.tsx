import { act, type ReactNode } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { CushionBoardCard } from '~/app/[locale]/(dashboard)/profile/prop-calculator/accounts/_components/overview/CushionBoardCard';
import { DiversificationCard } from '~/app/[locale]/(dashboard)/profile/prop-calculator/accounts/_components/overview/DiversificationCard';
import { FunnelCard } from '~/app/[locale]/(dashboard)/profile/prop-calculator/accounts/_components/overview/FunnelCard';
import {
    type CushionBoardCardModel,
    type FunnelCardModel,
    FunnelCohortStage,
    PooledCapScope,
    type TimelineCardModel,
} from '~/app/[locale]/(dashboard)/profile/prop-calculator/accounts/_components/overview/overviewModel';
import { PooledCapCard } from '~/app/[locale]/(dashboard)/profile/prop-calculator/accounts/_components/overview/PooledCapCard';
import { TimelineCard } from '~/app/[locale]/(dashboard)/profile/prop-calculator/accounts/_components/overview/TimelineCard';
import { ViolationsCard } from '~/app/[locale]/(dashboard)/profile/prop-calculator/accounts/_components/overview/ViolationsCard';

type CushionRow = CushionBoardCardModel['rows'][number];

type StageDollarsRow = FunnelCardModel['stageDollars'][number];

type TimelineRow = TimelineCardModel['entries'][number];

function cushionRow(
    account: string,
    cushion: string,
    basis: string,
): CushionRow {
    return {
        account,
        asOf: '2026-09-25',
        basis,
        cushion,
        floor: '$50,000',
        key: account,
        lossesLeft: '4',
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

function stageDollars(
    firm: string,
    netCents: Partial<Record<FunnelCohortStage, number>>,
): StageDollarsRow {
    const figuresOf = (stage: FunnelCohortStage) => {
        const net = netCents[stage];
        if (net === undefined) return null;
        const dollars = Math.abs(net / 100).toLocaleString('en-US');
        return {
            fees: `$${dollars}`,
            net: `-$${dollars}`,
            netPayouts: '$0',
            sortValues: { fees: -net, net, netPayouts: 0 },
        };
    };
    return {
        firm,
        key: firm,
        stages: {
            [FunnelCohortStage.FirstPayout]: figuresOf(
                FunnelCohortStage.FirstPayout,
            ),
            [FunnelCohortStage.Funded]: figuresOf(FunnelCohortStage.Funded),
            [FunnelCohortStage.MovedLive]: figuresOf(
                FunnelCohortStage.MovedLive,
            ),
            [FunnelCohortStage.Passed]: figuresOf(FunnelCohortStage.Passed),
            [FunnelCohortStage.Purchased]: figuresOf(
                FunnelCohortStage.Purchased,
            ),
        },
    };
}

function violation(account: string, cost: string, costCents: number) {
    return {
        account,
        cost,
        costCents,
        href: `/profile/prop-calculator/accounts/${account}` as const,
        key: account,
        kind: 'Position too large',
        occurredOn: '2026-09-25',
        source: 'Added by you',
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

    function headers(): string[] {
        return [...container.querySelectorAll(':scope thead th')].map(
            ({ textContent }) => textContent,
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
                notices={[]}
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
                notices={[]}
            />,
        );
        search('thousand');
        expect(column(1)).toEqual(['Thousand']);
    });

    it('keeps the cushion board in the order of the ranking, per stage', () => {
        render(
            <CushionBoardCard
                model={{
                    disclosure: 'Ranked per stage.',
                    rows: [
                        cushionRow('Near', '$200', 'Funded'),
                        cushionRow('Eval', '$500', 'Eval'),
                        cushionRow('Far', '$1,000', 'Funded'),
                    ],
                    unavailable: [],
                }}
            />,
        );
        expect(column(0)).toEqual(['Funded', 'Near', 'Far', 'Eval', 'Eval']);
        expect(container.querySelector(':scope thead button')).toBeNull();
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

    it('sorts the violations by cost in cents', () => {
        render(
            <ViolationsCard
                model={{
                    disclosures: [],
                    netCost: '$1,200',
                    netCostShareOfNetCash: null,
                    rows: [
                        violation('large', '$1,000', 100_000),
                        violation('small', '$200', 20_000),
                    ],
                }}
            />,
        );
        sortBy('Cost');
        expect(column(2)).toEqual(['$200', '$1,000']);
    });

    it('sorts figure columns by their raw count', () => {
        render(
            <PooledCapCard
                model={{
                    countingNote: 'Active accounts count.',
                    householdNote: null,
                    leftOutNote: null,
                    rows: ['10', '9'].map((cap) => ({
                        cap,
                        freeSlots: cap,
                        key: cap,
                        note: null,
                        plan: `Plan ${cap}`,
                        poolFreeSlots: 'n/a',
                        scope: PooledCapScope.CapScopeUnverified,
                        sortValues: {
                            cap: Number(cap),
                            freeSlots: Number(cap),
                            poolFreeSlots: null,
                            used: 0,
                        },
                        used: '0',
                    })),
                    scopeNote: null,
                }}
            />,
        );
        sortBy('Still allowed');
        expect(column(0)).toEqual(['Plan 9', 'Plan 10']);
    });

    it('sorts the firms by the dollars of a stage and keeps the stages in order', () => {
        render(
            <FunnelCard
                model={{
                    biggestWeakness: 'pending',
                    diagnosticIssues: [],
                    disclosures: [],
                    rows: [],
                    stageDollars: [
                        stageDollars('Large', {
                            [FunnelCohortStage.Passed]: -100_000,
                            [FunnelCohortStage.Purchased]: -100_000,
                        }),
                        stageDollars('Unpassed', {
                            [FunnelCohortStage.Purchased]: -35_000,
                        }),
                        stageDollars('Small', {
                            [FunnelCohortStage.Passed]: -20_000,
                            [FunnelCohortStage.Purchased]: -20_000,
                        }),
                    ],
                    unresolvedNote: null,
                    untestedWeaknesses: [],
                    weaknesses: [],
                }}
            />,
        );
        const stages = [
            'Firm',
            'Purchased',
            'Passed',
            'Funded',
            'First payout',
            'Went live',
        ];
        expect(headers()).toEqual(stages);
        expect(column(0)).toEqual(['Small', 'Unpassed', 'Large']);
        sortBy('Passed');
        expect(column(0)).toEqual(['Large', 'Small', 'Unpassed']);
        sortBy('Passed');
        expect(column(0)).toEqual(['Small', 'Large', 'Unpassed']);
        expect(headers()).toEqual(stages);
    });
});

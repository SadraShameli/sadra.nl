import { act, type ReactElement } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import {
    type EvSwingRowView,
    type OneStepTreeView,
    type RiskCandidatesView,
    ValueSectionKind,
} from '~/app/[locale]/(dashboard)/profile/prop-calculator/accounts/_components/advice/adviceValueModel';
import { NextTradeTable } from '~/app/[locale]/(dashboard)/profile/prop-calculator/accounts/_components/advice/NextTradeTable';
import { RiskCandidatesTable } from '~/app/[locale]/(dashboard)/profile/prop-calculator/accounts/_components/advice/RiskCandidatesTable';
import {
    type ChainPositionView,
    ChainPositionViewKind,
    type RetireModel,
    RetireViewKind,
} from '~/app/[locale]/(dashboard)/profile/prop-calculator/accounts/_components/detail/fromStateDetail';
import { KeepOrStartAgain } from '~/app/[locale]/(dashboard)/profile/prop-calculator/accounts/_components/detail/ValueOutlook';

import { withInfoTexts } from '../infoPopover';
import { clickColumnHeader, columnTexts } from '../tableSorting';

const TREE: OneStepTreeView = {
    continuation: { standardError: 12, value: 980 },
    replacementFee: null,
    valueAfterLoss: { standardError: 8, value: 700 },
    valueAfterWin: { standardError: 10, value: 1400 },
    valueNow: { standardError: 10, value: 1000 },
    winProbability: 0.4,
};

function riskOf(text: string) {
    return { disclosure: null, isFallback: false, label: 'Dollars', text };
}

const FIRST_TRADE: EvSwingRowView = {
    bust: null,
    index: 1,
    lossDelta: { standardError: 5, value: -300 },
    risk: riskOf('$250'),
    riskDollars: 250,
    rr: 2,
    winDelta: { standardError: 6, value: 400 },
    winProbability: 0.4,
};

const CANDIDATES: RiskCandidatesView = {
    creditNote: null,
    isRanked: true,
    label: 'compared for one trade',
    liveTransferNotes: [],
    rows: [
        {
            continuation: { standardError: 6, value: 1500 },
            contracts: 2,
            contractsText: '2 contracts',
            creditFreeNetOfDurationCharge: 1450,
            isDocumented: false,
            monthlyNetCharge: 20,
            netOfDurationCharge: 1480,
            rank: 1,
            risk: riskOf('$125'),
            riskDollars: 125,
        },
        {
            continuation: { standardError: 6, value: 1100 },
            contracts: null,
            contractsText: null,
            creditFreeNetOfDurationCharge: 1050,
            isDocumented: true,
            monthlyNetCharge: 20,
            netOfDurationCharge: 1080,
            rank: 2,
            risk: riskOf('$250'),
            riskDollars: 250,
        },
    ],
    sizingNote: null,
};

const RETIRE: RetireModel = {
    comparedWith: 'Compared with a new account on the same plan.',
    isComparable: true,
    keepRate: { amount: '$3.02', margin: 'per day, ± $0.18' },
    liveTransferNotes: ['Keep this account. Chance to go live: 30%.'],
    reason: 'A new account earns less than this one.',
    remainingDays: '252 days',
    switchCost: '$49',
    switchRate: { amount: '-$1.54', margin: 'per day, ± $0.12' },
    verdict: 'Keep this account',
};

const CHAIN: ChainPositionView = {
    kind: ChainPositionViewKind.Ready,
    model: {
        eligibleAssumptions: {
            heading: 'How this is calculated: First payout ready',
            lines: ['One trade per day until the first payout'],
        },
        steps: [
            {
                amount: '-$567',
                isAccount: false,
                label: 'New eval',
                value: -567,
            },
            { amount: '$691', isAccount: true, label: null, value: 691 },
        ],
        unavailable: [
            {
                reason: 'the balance is too low',
                step: 'After the first payout',
            },
        ],
    },
};

function keepPanel(model: RetireModel) {
    return (
        <KeepOrStartAgain
            chain={CHAIN}
            isComputing={false}
            retire={{ kind: RetireViewKind.Ready, model }}
        />
    );
}

describe('the outlook of an account', () => {
    let container: HTMLDivElement;
    let root: Root;

    function render(element: ReactElement) {
        act(() => {
            root.render(element);
        });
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

    describe('what the next trade can do', () => {
        it('shows the risk, what a win and a loss change with their margins, and the chance to win', () => {
            render(
                <NextTradeTable
                    swings={[
                        {
                            kind: ValueSectionKind.Ready,
                            row: FIRST_TRADE,
                        },
                    ]}
                    tree={TREE}
                />,
            );
            expect(columnTexts(container, 'Risk')).toEqual(['$250']);
            expect(columnTexts(container, 'If you win')).toEqual([
                '+$400\u{A0}±\u{A0}$6',
            ]);
            expect(columnTexts(container, 'If you lose')).toEqual([
                '-$300\u{A0}±\u{A0}$5',
            ]);
            expect(columnTexts(container, 'Chance to win')).toEqual(['40%']);
            expect(container.textContent).toContain(
                'The account is worth $1,000 now and on average $980\u{A0}±\u{A0}$12 after the first trade.',
            );
            expect(container.textContent).not.toContain('you lose the account');
        });

        it('names the trade that can cost the account, the price of a new eval and the days before it starts', () => {
            const second = {
                ...FIRST_TRADE,
                bust: { rebuyLagDays: 2, replacementFee: 109 },
                index: 2,
            };
            const swings = [
                {
                    kind: ValueSectionKind.Ready as const,
                    row: FIRST_TRADE,
                },
                {
                    kind: ValueSectionKind.Ready as const,
                    row: second,
                },
            ];
            render(<NextTradeTable swings={swings} tree={TREE} />);
            expect(container.textContent).toContain(
                'If you lose trade 2, you lose the account. A new eval costs $109 and starts after 2 days.',
            );
        });

        it('says why a trade has no figures instead of dropping it', () => {
            render(
                <NextTradeTable
                    swings={[
                        {
                            index: 1,
                            kind: ValueSectionKind.Failed,
                            reason: 'the engine refused',
                        },
                        { index: 2, kind: ValueSectionKind.NotModeled },
                    ]}
                    tree={null}
                />,
            );
            expect(container.textContent).toContain(
                'Trade 1: not calculated: the engine refused',
            );
            expect(container.textContent).toContain(
                'Trade 2: not calculated for this account.',
            );
        });
    });

    describe('other risks compared', () => {
        it('puts the best risk of a funded account first and marks it and your rule', () => {
            render(<RiskCandidatesTable view={CANDIDATES} />);
            const [first, second] = columnTexts(container, 'Risk');
            expect(first).toContain('$125');
            expect(first).toContain('Best for one trade');
            expect(second).toContain('$250');
            expect(second).toContain('Your rule');
        });

        it('keeps an evaluation in order of risk and states that the largest allowed risk is the rule', () => {
            render(
                <RiskCandidatesTable
                    view={{
                        ...CANDIDATES,
                        isRanked: false,
                        sizingNote:
                            'You take the largest risk the plan allows.',
                    }}
                />,
            );
            expect(columnTexts(container, 'Risk')[0]).toContain('$250');
            expect(container.textContent).toContain(
                'You take the largest risk the plan allows.',
            );
        });

        it('shows each value with its margin and sorts by the number, not by its text', () => {
            render(<RiskCandidatesTable view={CANDIDATES} />);
            clickColumnHeader(container, 'With the last open payout');
            expect(columnTexts(container, 'With the last open payout')).toEqual(
                ['$1,100\u{A0}±\u{A0}$6', '$1,500\u{A0}±\u{A0}$6'],
            );
        });
    });

    describe('keep it or start again', () => {
        it('gives the answer, both amounts per day, the cost and the days, with the basis behind the info icon', () => {
            render(keepPanel(RETIRE));
            for (const text of [
                'A new account earns less than this one.',
                '$3.02',
                '-$1.54',
                '$49',
                '252 days',
            ]) {
                expect(container.textContent).toContain(text);
            }
            const all = withInfoTexts(container);
            expect(all).toContain(
                'Compared with a new account on the same plan.',
            );
            expect(all).toContain('Chance to go live: 30%.');
            expect(all).toContain('One trade per day until the first payout');
        });

        it('leaves the amount of a new account out when the two cannot be compared', () => {
            render(keepPanel({ ...RETIRE, isComparable: false }));
            expect(container.textContent).toContain('$3.02');
            expect(container.textContent).not.toContain('-$1.54');
        });

        it('places the account among the steps and says why a step has no value', () => {
            render(keepPanel(RETIRE));
            expect(container.textContent).toContain(
                'New eval-$567This account$691',
            );
            expect(container.textContent).toContain(
                'After the first payout: not calculated: the balance is too low',
            );
        });
    });
});

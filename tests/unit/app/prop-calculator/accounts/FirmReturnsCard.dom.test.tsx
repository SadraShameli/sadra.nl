import { act } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { FirmReturnsCard } from '~/app/[locale]/(dashboard)/profile/prop-calculator/accounts/_components/overview/FirmReturnsCard';
import {
    type CostCardModel,
    type FirmReturnsCardModel,
} from '~/app/[locale]/(dashboard)/profile/prop-calculator/accounts/_components/overview/overviewModel';

import { infoText } from '../infoPopover';

type FirmReturnRow = FirmReturnsCardModel['rows'][number];

const NO_CASH: FirmReturnRow['sortValues'] = {
    accountsWithPayout: 0,
    attempts: 1,
    firstPayoutOn: null,
    fundedAccounts: 0,
    lastPayoutOn: null,
    multiple: null,
    net: 0,
    payouts: 0,
    spend: 0,
};

function row(
    overrides: Partial<FirmReturnRow> &
        Pick<FirmReturnRow, 'firm' | 'key' | 'multiple'>,
): FirmReturnRow {
    return {
        accounts: '1',
        accountsWithPayout: '0',
        attempts: '1',
        attemptsSampleLevel: null,
        coverageNote: null,
        firstPayoutOn: 'n/a',
        fundedAccounts: '0',
        fundedSampleLevel: null,
        lastPayoutOn: 'n/a',
        net: '$0.00',
        payouts: '$0.00',
        sortValues: NO_CASH,
        spend: '$0.00',
        verdict: 'Too few results',
        ...overrides,
    };
}

const NO_COSTS: CostCardModel = {
    byAccountSize: [],
    byFirm: [],
    byFirmAttemptCost: [],
    byKind: [],
    disclosures: [],
    discountsByFirm: [],
    discountsNote: null,
    perPlan: [],
};

describe('FirmReturnsCard', () => {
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

    it('sorts a zero-spend firm with a not applicable multiple after every real multiple, including a genuine 0.00x', () => {
        const model: FirmReturnsCardModel = {
            rows: [
                row({ firm: 'Zero spend firm', key: 'zero', multiple: 'n/a' }),
                row({
                    firm: 'Real zero firm',
                    key: 'realzero',
                    multiple: '0.00x',
                    sortValues: { ...NO_CASH, multiple: 0 },
                }),
                row({
                    firm: 'Winner firm',
                    key: 'winner',
                    multiple: '2.00x',
                    sortValues: { ...NO_CASH, multiple: 2 },
                }),
            ],
        };
        act(() => {
            root.render(
                <FirmReturnsCard cost={NO_COSTS} model={model} notices={[]} />,
            );
        });
        const multipleHeader = [...container.querySelectorAll('button')].find(
            (button) => button.textContent === 'Return',
        );
        act(() => {
            multipleHeader?.dispatchEvent(
                new MouseEvent('click', { bubbles: true }),
            );
        });
        const firmNames = [
            ...container.querySelectorAll(':scope tbody tr'),
        ].map((tableRow) => tableRow.querySelector(':scope th')?.textContent);
        expect(firmNames).toEqual([
            'Real zero firm',
            'Winner firm',
            'Zero spend firm',
        ]);
    });

    it('adds the cost per attempt of the firm to its only table and links to the firms', () => {
        act(() => {
            root.render(
                <FirmReturnsCard
                    cost={{
                        ...NO_COSTS,
                        byFirmAttemptCost: [
                            {
                                attempts: '4',
                                attemptsSampleLevel: null,
                                costPerAttempt: '$133',
                                firm: 'Alpha Prop',
                                impliedAttempts: '3.5',
                                key: 'alpha',
                                retryFeeAttempts: '0',
                                sortValues: {
                                    attempts: 4,
                                    costPerAttempt: 13_250,
                                    impliedAttempts: 3.5,
                                    retryFeeAttempts: 0,
                                },
                            },
                        ],
                    }}
                    model={{
                        rows: [
                            row({
                                firm: 'Alpha Prop',
                                key: 'alpha',
                                multiple: '1×',
                            }),
                        ],
                    }}
                    notices={['Harbor has no plan.']}
                />,
            );
        });
        expect(container.querySelector(':scope tbody')?.textContent).toContain(
            '$133',
        );
        expect(
            [...container.querySelectorAll('a')].map(
                (link) => link.textContent,
            ),
        ).toContain('Open your firms');
        expect(infoText(container, 'Return per firm')).toContain(
            'Harbor has no plan.',
        );
    });

    it('discloses the accounts of a firm that have no timeline', () => {
        const model: FirmReturnsCardModel = {
            rows: [
                row({
                    coverageNote:
                        '1 account with an old plan and 1 account without a plan are not fully counted.',
                    firm: 'Mixed firm',
                    key: 'mixed',
                    multiple: '1.00x',
                }),
            ],
        };
        act(() => {
            root.render(
                <FirmReturnsCard cost={NO_COSTS} model={model} notices={[]} />,
            );
        });
        expect(container.textContent).toContain(
            'Mixed firm: 1 account with an old plan and 1 account without a plan are not fully counted.',
        );
    });
});

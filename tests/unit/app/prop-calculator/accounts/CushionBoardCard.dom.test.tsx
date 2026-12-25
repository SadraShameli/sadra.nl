import { act } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { CushionBoardCard } from '~/app/[locale]/(dashboard)/profile/prop-calculator/accounts/_components/overview/CushionBoardCard';
import { type CushionBoardCardModel } from '~/app/[locale]/(dashboard)/profile/prop-calculator/accounts/_components/overview/overviewModel';

import { infoText } from '../infoPopover';

type Row = CushionBoardCardModel['rows'][number];

function row(overrides: Partial<Row> = {}): Row {
    return {
        account: 'MFF Pro A',
        asOf: '2026-09-25',
        basis: 'Funded',
        cushion: '$1,000.00',
        floor: '$52,000.00',
        key: 'a',
        lossesLeft: '4',
        ...overrides,
    };
}

describe('CushionBoardCard', () => {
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

    it('groups the accounts per stage, closest to the limit first, and names each account without a cushion with its reason (PT-113)', () => {
        const model: CushionBoardCardModel = {
            disclosure: 'Ranked by cushion in risk units.',
            rows: [
                row(),
                row({
                    account: 'Apex EOD B',
                    asOf: '2026-09-24',
                    basis: 'Eval',
                    cushion: '$2,500.00',
                    floor: '$48,000.00',
                    key: 'b',
                    lossesLeft: '12',
                }),
            ],
            unavailable: [
                {
                    account: 'TopStep C',
                    isAwaitingSnapshot: true,
                    key: 'c',
                    reason: 'it has no balance yet',
                },
            ],
        };
        act(() => {
            root.render(<CushionBoardCard model={model} />);
        });
        const cells = [...container.querySelectorAll(':scope tbody tr')].map(
            (tr) =>
                [...tr.querySelectorAll('th, td')].map((td) => td.textContent),
        );
        expect(cells).toEqual([
            ['Funded'],
            ['MFF Pro A', '$1,000.00', '4', '$52,000.00', '25 Sep 2026'],
            ['Eval'],
            ['Apex EOD B', '$2,500.00', '12', '$48,000.00', '24 Sep 2026'],
        ]);
        expect(leftOut()).toEqual(['TopStep C: It has no balance yet.']);
        expect(infoText(container, 'Closest to the drawdown limit')).toContain(
            'Ranked by cushion in risk units.',
        );
        expect(container.textContent).not.toContain(
            'No account has a usable balance snapshot yet.',
        );
    });

    function leftOut(): readonly string[] {
        return [
            ...container.querySelectorAll(
                ':scope [aria-label="Not in this table"] li',
            ),
        ].map((item) => item.textContent);
    }

    function render(model: CushionBoardCardModel) {
        act(() => {
            root.render(<CushionBoardCard model={model} />);
        });
    }

    it('asks for balances when every account without a cushion only lacks a snapshot', () => {
        render({
            disclosure: 'Ranked by cushion in risk units.',
            rows: [],
            unavailable: [
                {
                    account: 'TopStep C',
                    isAwaitingSnapshot: true,
                    key: 'c',
                    reason: 'it has no balance yet',
                },
            ],
        });
        expect(container.textContent).toContain('Enter balances first');
        expect(container.querySelector('table')).toBeNull();
    });

    it('lists each account and its reason, not a request for balances, when no account has a cushion for a reason a balance does not fix', () => {
        render({
            disclosure: 'Ranked by cushion in risk units.',
            rows: [],
            unavailable: [
                {
                    account: 'Hola',
                    isAwaitingSnapshot: false,
                    key: 'h',
                    reason: 'you only keep track of the money here',
                },
                {
                    account: 'TopStep C',
                    isAwaitingSnapshot: true,
                    key: 'c',
                    reason: 'it has no balance yet',
                },
            ],
        });
        expect(container.textContent).not.toContain('Enter balances');
        expect(container.querySelector('table')).toBeNull();
        expect(leftOut()).toEqual([
            'Hola: You only keep track of the money here.',
            'TopStep C: It has no balance yet.',
        ]);
        expect(infoText(container, 'Closest to the drawdown limit')).toContain(
            'Ranked by cushion in risk units.',
        );
    });
});

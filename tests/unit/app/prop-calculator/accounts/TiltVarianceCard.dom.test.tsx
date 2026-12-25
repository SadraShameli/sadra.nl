import { act } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { type TiltVarianceCardModel } from '~/app/[locale]/(dashboard)/profile/prop-calculator/accounts/_components/overview/overviewModel';
import {
    TiltVarianceCard,
    violatedRowsOf,
} from '~/app/[locale]/(dashboard)/profile/prop-calculator/accounts/_components/overview/TiltVarianceCard';

function model(
    overrides: Partial<TiltVarianceCardModel> = {},
): TiltVarianceCardModel {
    return {
        disclosure: 'Not path-adjusted: a cash-basis estimate only.',
        droppedNote: null,
        rows: [
            {
                firm: 'Alpha Prop',
                hasUnpriced: false,
                key: 'alpha-2026-02',
                month: '2026-02',
                netCash: '$0.00',
                netWithoutViolations: '$200.00',
                sortValues: {
                    netCash: 0,
                    netWithoutViolations: 20_000,
                    violationCost: 20_000,
                },
                violationCost: '$200.00',
            },
        ],
        unpricedNote: null,
        ...overrides,
    };
}

describe('TiltVarianceCard', () => {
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

    it('shows a violation of a month with no cash as a row', () => {
        act(() => {
            root.render(<TiltVarianceCard model={model()} />);
        });
        expect(container.textContent).toContain('Feb 2026');
        expect(container.textContent).toContain('$200.00');
    });

    it('leaves out a month without a broken rule, but keeps one whose cost is not known', () => {
        const [first] = model().rows;
        if (first === undefined) throw new Error('no row');
        const free = {
            ...first,
            key: 'free',
            sortValues: { ...first.sortValues, violationCost: 0 },
        };
        const unpriced = { ...free, hasUnpriced: true, key: 'unpriced' };
        expect(
            violatedRowsOf(model({ rows: [first, free, unpriced] })).map(
                ({ key }) => key,
            ),
        ).toEqual([first.key, 'unpriced']);
    });

    it('states how many violations the split dropped', () => {
        act(() => {
            root.render(
                <TiltVarianceCard
                    model={model({
                        droppedNote:
                            '1 violation has no account and is not counted.',
                    })}
                />,
            );
        });
        expect(container.textContent).toContain(
            '1 violation has no account and is not counted.',
        );
    });

    it('states how many violations have no cost', () => {
        const unpricedNote = '1 violation has no amount and is not counted.';
        act(() => {
            root.render(<TiltVarianceCard model={model({ unpricedNote })} />);
        });
        expect(container.textContent).toContain(unpricedNote);
    });

    it('prints no dropped note when every violation is in the split', () => {
        act(() => {
            root.render(<TiltVarianceCard model={model()} />);
        });
        expect(container.textContent).not.toContain('no account and');
    });
});

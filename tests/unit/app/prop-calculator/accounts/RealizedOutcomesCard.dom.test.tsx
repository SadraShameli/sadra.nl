import { act } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { PENDING_FIGURE } from '~/app/[locale]/(dashboard)/profile/prop-calculator/accounts/_components/figureValues';
import { type OutcomesCardModel } from '~/app/[locale]/(dashboard)/profile/prop-calculator/accounts/_components/overview/overviewModel';
import { RealizedOutcomesCard } from '~/app/[locale]/(dashboard)/profile/prop-calculator/accounts/_components/overview/RealizedOutcomesCard';

import { calculationNotesText } from './calculationNotes';

type Row = OutcomesCardModel['rows'][number];

function row(overrides: Partial<Row> = {}): Row {
    return {
        fundedSurvival: '100.0% (n = 1)',
        fundedSurvivalCounts: '3 accounts, 1 separate',
        key: 'plan-a',
        modeledFundedSurvival: PENDING_FIGURE,
        modeledPassRate: PENDING_FIGURE,
        modeledSessionsToFunded: '12.5 trading days ± 0.4',
        openFunded: '0',
        passRate: '100.0% (n = 1)',
        passRateCounts: '3 attempts, 1 separate',
        plan: 'Alpha Prop $50K',
        sessionsToFunded: 'n/a',
        sortValues: {
            fundedSurvival: 1,
            modeledFundedSurvival: null,
            modeledPassRate: null,
            modeledSessionsToFunded: 12.5,
            openFunded: 0,
            passRate: 1,
            sessionsToFunded: null,
        },
        ...overrides,
    };
}

describe('RealizedOutcomesCard', () => {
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

    it('shows three copies as 3 accounts, 1 independent, beside the rate they collapse into', () => {
        act(() => {
            root.render(
                <RealizedOutcomesCard
                    model={{ disclosures: [], rateNote: '', rows: [row()] }}
                />,
            );
        });
        expect(container.textContent).toContain('3 attempts, 1 separate');
        expect(container.textContent).toContain('3 accounts, 1 separate');
    });

    it('shows the modeled sessions to funded beside the realized ones (PT-113)', () => {
        act(() => {
            root.render(
                <RealizedOutcomesCard
                    model={{ disclosures: [], rateNote: '', rows: [row()] }}
                />,
            );
        });
        expect(container.textContent).toContain('Trading days until funded');
        expect(container.textContent).toContain(
            'Expected 12.5 trading days ± 0.4',
        );
    });

    it('shows n = 0 and the level none for a rate with no decided attempt', () => {
        act(() => {
            root.render(
                <RealizedOutcomesCard
                    model={{
                        disclosures: [],
                        rateNote: '',
                        rows: [
                            row({
                                fundedSurvivalCounts: '0 accounts, 0 separate',
                                passRate: 'n/a (n = 0), no sample',
                                passRateCounts: '0 attempts, 0 separate',
                            }),
                        ],
                    }}
                />,
            );
        });
        expect(container.textContent).toContain('n/a (n = 0), no sample');
    });

    it('prints the majority vote rule as help text', () => {
        const rule =
            'Accounts bought together in one copy group count once, as passed when more than half of them did.';
        act(() => {
            root.render(
                <RealizedOutcomesCard
                    model={{ disclosures: [rule], rateNote: '', rows: [row()] }}
                />,
            );
        });
        expect(calculationNotesText(container)).toContain(rule);
    });
});

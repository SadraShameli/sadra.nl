import { describe, expect, it } from 'vitest';

import { PENDING_FIGURE } from '~/app/[locale]/(dashboard)/profile/prop-calculator/accounts/_components/figureValues';
import {
    finishedOverviewOf,
    isOverviewRunning,
    withLastOverview,
} from '~/app/[locale]/(dashboard)/profile/prop-calculator/accounts/_components/overview/lastOverviewFigures';
import {
    type OverviewModel,
    OverviewSectionStatus,
} from '~/app/[locale]/(dashboard)/profile/prop-calculator/accounts/_components/overview/overviewModel';

function overviewOf(row: {
    readonly costPerFunded: string;
    readonly modeled: string;
    readonly realizedMinusModeled: string;
}): OverviewModel {
    return {
        evSources: { kind: OverviewSectionStatus.Pending },
        ledger: {
            cards: { costs: { perPlan: [{ key: 'plan-a', ...row }] } },
            kind: OverviewSectionStatus.Ready,
        },
        nextPayout: { kind: OverviewSectionStatus.Pending },
        projection: { kind: OverviewSectionStatus.Pending },
    } as unknown as OverviewModel;
}

const WAITING = overviewOf({
    costPerFunded: '$500',
    modeled: PENDING_FIGURE,
    realizedMinusModeled: PENDING_FIGURE,
});

describe('the overview figures of last time', () => {
    it('never puts an old difference next to a new amount of your own', () => {
        const last = finishedOverviewOf(
            overviewOf({
                costPerFunded: '$400',
                modeled: '$300',
                realizedMinusModeled: '+$100',
            }),
            new Map(),
            WAITING,
        );
        const stored = {
            ...last,
            texts: {
                ...last.texts,
                'ledger/cards/costs/perPlan/plan-a/realizedMinusModeled':
                    '+$100',
            },
        };
        expect(last.texts).toEqual({
            'ledger/cards/costs/perPlan/plan-a/modeled': '$300',
        });
        expect(withLastOverview(WAITING, stored)).toEqual(
            overviewOf({
                costPerFunded: '$500',
                modeled: '$300',
                realizedMinusModeled: PENDING_FIGURE,
            }),
        );
    });

    it('does not take a name that somebody typed for a figure that is still calculated', () => {
        expect(isOverviewRunning(WAITING)).toBe(true);
        expect(
            isOverviewRunning(
                overviewOf({
                    costPerFunded: 'Pending',
                    modeled: 'Pending',
                    realizedMinusModeled: '+$100',
                }),
            ),
        ).toBe(false);
    });
});

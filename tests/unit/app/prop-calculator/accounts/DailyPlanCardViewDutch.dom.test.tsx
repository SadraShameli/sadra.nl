import { act } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { type DailyPlanCardViewModel } from '~/app/[locale]/(dashboard)/profile/prop-calculator/accounts/_components/advice/adviceViewModel';
import { DailyPlanCardView } from '~/app/[locale]/(dashboard)/profile/prop-calculator/accounts/_components/advice/DailyPlanCardView';
import { Locale } from '~/lib/i18n/Locale';
import { RungPlacement, SizingConstraint } from '~/lib/prop-calculator/advisor';

import { withMessages } from '../../../../stubs/withMessages';

const CARD: DailyPlanCardViewModel = {
    consistencyNoteText: null,
    cushion: 2000,
    dailyLossCap: {
        amount: 1000.5,
        constraint: SizingConstraint.DailyLossCap,
        text: 'Beperkt door de daily loss limit.',
    },
    dailyLossRoom: null,
    dailyProfitCeiling: null,
    emptyText: '',
    maxTradesPerWindow: 1,
    oneContractRisk: 620,
    profitCeiling: null,
    rungPlacements: [
        RungPlacement.BelowOneContract,
        RungPlacement.BelowOneContract,
    ],
    rungs: [
        {
            cappedByText: [],
            risk: 450,
            runningLossAfter: 450,
            takeProfit: 900,
        },
        {
            cappedByText: [],
            risk: 250,
            runningLossAfter: 700,
            takeProfit: 500,
        },
    ],
    stopCappedByText: [],
    stopReasonText: 'Gestopt: elke rung van de ladder is gebruikt.',
    valueAfterLoss: 800,
    valueAfterWin: 1900,
    valueNow: 1400,
    windowRuleText: 'Handelsvenster: hoogstens één trade per handelsvenster',
};

describe('the daily plan card in Dutch', () => {
    let container: HTMLElement;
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
        container.remove();
        vi.unstubAllGlobals();
    });

    it('keeps every amount, condition and warning of the card', () => {
        act(() => {
            root.render(
                withMessages(
                    Locale.Dutch,
                    <DailyPlanCardView
                        card={CARD}
                        stopText="Gestopt: de stopregel van vandaag is geactiveerd."
                    />,
                ),
            );
        });
        const text = container.textContent.replaceAll('\u{A0}', ' ');

        expect(text).toContain('Rungs van het plan van vandaag');
        expect(text).toContain(
            'Dagelijkse verlieslimiet $ 1.000,50. Beperkt door de daily loss limit.',
        );
        expect(text).toContain(
            'Stop voor vandaag: Gestopt: de stopregel van vandaag is geactiveerd.',
        );
        expect(text).toContain(
            'Waarde nu $ 1.400; na een winst $ 1.900; na een verlies $ 800 (verwachte cash zonder credit, als de volgende trade op de eerste rung wordt genomen).',
        );
        expect(text).toContain(
            'Trades 1 en 2 zijn niet te plaatsen: onder één contract bij deze stop, waarbij één contract $ 620,00 riskeert.',
        );
    });
});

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
        text: 'Vanwege de limiet voor dagverlies.',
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
    stopReasonText: 'Alle stappen van de ladder zijn gebruikt.',
    valueAfterLoss: 800,
    valueAfterWin: 1900,
    valueNow: 1400,
    windowRuleText: 'Hoogstens één trade per venster',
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
                        stopText="Je regel zegt: stop voor vandaag."
                    />,
                ),
            );
        });
        const text = container.textContent.replaceAll('\u{A0}', ' ');

        expect(text).toContain('Je trades voor vandaag');
        expect(text).toContain(
            'Je kunt vandaag hoogstens $ 1.000,50 verliezen. Vanwege de limiet voor dagverlies.',
        );
        expect(text).toContain(
            'Stop voor vandaag: Je regel zegt: stop voor vandaag.',
        );
        expect(text).toContain(
            'Het account is nu $ 1.400 waard, $ 1.900 na winst en $ 800 na verlies.',
        );
        expect(text).toContain(
            'Trades 1 en 2: te klein voor één contract bij deze stop, dat $ 620 riskeert.',
        );
    });
});

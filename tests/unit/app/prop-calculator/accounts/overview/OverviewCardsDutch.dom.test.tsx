import { act, type ReactNode } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { FirmReturnsCard } from '~/app/[locale]/(dashboard)/profile/prop-calculator/accounts/_components/overview/FirmReturnsCard';
import {
    type FirmReturnsCardModel,
    type PooledCapCardModel,
    PooledCapScope,
} from '~/app/[locale]/(dashboard)/profile/prop-calculator/accounts/_components/overview/overviewModel';
import { PooledCapCard } from '~/app/[locale]/(dashboard)/profile/prop-calculator/accounts/_components/overview/PooledCapCard';
import { Locale } from '~/lib/i18n/Locale';
import { localeFormat } from '~/lib/i18n/LocaleFormat';
import { SampleLevel } from '~/lib/prop-accounts';

import { DUTCH_OVERVIEW_TEXT } from '../../../../../stubs/overviewText';
import { withMessages } from '../../../../../stubs/withMessages';

type FirmReturnRow = FirmReturnsCardModel['rows'][number];

const FORMAT = localeFormat(Locale.Dutch);

function returnRow(firm: string, net: number): FirmReturnRow {
    return {
        accounts: '1',
        accountsWithPayout: '1',
        attempts: '1',
        attemptsSampleLevel: SampleLevel.Low,
        coverageNote: null,
        firm,
        firstPayoutOn: FORMAT.date('2026-08-15'),
        fundedAccounts: '1',
        fundedSampleLevel: null,
        key: firm,
        lastPayoutOn: FORMAT.notApplicable,
        multiple: FORMAT.notApplicable,
        net: FORMAT.currency(net, Number.isSafeInteger(net) ? 0 : 2),
        payouts: FORMAT.currency(net),
        sortValues: {
            accountsWithPayout: 1,
            attempts: 1,
            firstPayoutOn: '2026-08-15',
            fundedAccounts: 1,
            lastPayoutOn: null,
            multiple: null,
            net,
            payouts: net,
            spend: 0,
        },
        spend: FORMAT.currency(0),
        verdict: DUTCH_OVERVIEW_TEXT.t('firmReturns.verdict.within-noise'),
    };
}

describe('the overview cards in Dutch', () => {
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

    function render(node: ReactNode): string {
        act(() => {
            root.render(withMessages(Locale.Dutch, node));
        });
        return container.textContent;
    }

    it('shows the firm returns with Dutch labels and sorts the net by amount, not by its Dutch notation', () => {
        const text = render(
            <FirmReturnsCard
                model={{
                    rows: [
                        returnRow('Klein', 950.5),
                        returnRow('Groot', 12_000),
                        returnRow('Midden', 1100),
                    ],
                }}
            />,
        );
        expect(text).toContain('Rendement per firm');
        expect(text).toContain('Oordeel over ruis');
        expect(text).toContain('Binnen de ruis');
        expect(text).toContain('Weinig data');
        expect(text).toContain('15 aug. 2026');
        expect(text).not.toContain('n.v.t.');
        const header = [...container.querySelectorAll('button')].find(
            (button) => button.textContent === 'Netto',
        );
        act(() => {
            header?.dispatchEvent(new MouseEvent('click', { bubbles: true }));
        });
        expect(
            [...container.querySelectorAll(':scope tbody tr')].map(
                (row) => row.querySelector(':scope th')?.textContent,
            ),
        ).toEqual(['Klein', 'Midden', 'Groot']);
    });

    it('shows the pooled caps with the cap scope and the unverified firms in Dutch', () => {
        const model: PooledCapCardModel = {
            countingNote: DUTCH_OVERVIEW_TEXT.t('caps.poolCounting'),
            disclosure: DUTCH_OVERVIEW_TEXT.t('caps.disclosure.pooledPartial'),
            householdNote: null,
            rows: [
                {
                    cap: '5',
                    freeSlots: '2',
                    key: 'plan-a',
                    note: DUTCH_OVERVIEW_TEXT.t('caps.suspended', { count: 1 }),
                    plan: 'Firm A 50K',
                    poolFreeSlots: '2',
                    scope: PooledCapScope.SharedPool,
                    sortValues: {
                        cap: 5,
                        freeSlots: 2,
                        poolFreeSlots: 2,
                        used: 3,
                    },
                    used: '3',
                },
                {
                    cap: '5',
                    freeSlots: '4',
                    key: 'plan-b',
                    note: null,
                    plan: 'Firm B 100K',
                    poolFreeSlots: DUTCH_OVERVIEW_TEXT.t('caps.unverified'),
                    scope: PooledCapScope.CapScopeUnverified,
                    sortValues: {
                        cap: 5,
                        freeSlots: 4,
                        poolFreeSlots: null,
                        used: 1,
                    },
                    used: '1',
                },
            ],
            unverifiedFirms: ['Firm B'],
        };
        const text = render(<PooledCapCard model={model} />);
        expect(text).toContain('Gezamenlijke limieten');
        expect(text).toContain('Bereik van de limiet niet geverifieerd');
        expect(text).toContain('1 opgeschort account telt mee voor de limiet');
        expect(text).toContain(
            'Firm B: bereik van de limiet niet geverifieerd',
        );
        expect(text).not.toMatch(/scope|unverified|slots/iu);
    });
});

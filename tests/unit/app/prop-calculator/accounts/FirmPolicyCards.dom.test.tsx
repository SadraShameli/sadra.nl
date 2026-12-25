import { act } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { LiveProximityCard } from '~/app/[locale]/(dashboard)/profile/prop-calculator/accounts/_components/overview/LiveProximityCard';
import {
    type LiveProximityCardModel,
    type PooledCapCardModel,
    PooledCapScope,
} from '~/app/[locale]/(dashboard)/profile/prop-calculator/accounts/_components/overview/overviewModel';
import { PooledCapCard } from '~/app/[locale]/(dashboard)/profile/prop-calculator/accounts/_components/overview/PooledCapCard';

import { infoText } from '../infoPopover';

const POOLED: PooledCapCardModel = {
    countingNote: 'Active and suspended funded accounts count toward a cap.',
    disclosure:
        'Not every firm says how it counts accounts, so it can allow fewer than shown.',
    householdNote: null,
    rows: [
        {
            cap: '5',
            freeSlots: '0',
            key: 'plan-a',
            note: null,
            plan: 'Firm A 50K',
            poolFreeSlots: '0',
            scope: PooledCapScope.SharedPool,
            sortValues: { cap: 5, freeSlots: 0, poolFreeSlots: 0, used: 4 },
            used: '4',
        },
        {
            cap: '5',
            freeSlots: '4',
            key: 'plan-b',
            note: null,
            plan: 'Firm B 100K',
            poolFreeSlots: 'Unverified',
            scope: PooledCapScope.CapScopeUnverified,
            sortValues: { cap: 5, freeSlots: 4, poolFreeSlots: null, used: 1 },
            used: '1',
        },
    ],
    unverifiedFirms: ['Firm B'],
};

const PROXIMITY: LiveProximityCardModel = {
    accounts: [
        {
            account: 'Alpha',
            key: 'alpha',
            paidPayouts: '2',
            plan: 'Firm A 50K',
            remaining: '1',
            requestedPayouts: '1',
            sortValues: {
                paidPayouts: 2,
                remaining: 1,
                requestedPayouts: 1,
                trigger: 3,
            },
            sourceText:
                '“per account quote” https://example.test/a, 2026-09-01',
            trigger: '3',
        },
    ],
    disclosure: 'Distances come only from a confirmed trigger.',
    firms: [
        {
            firm: 'Firm A',
            isVerified: true,
            key: 'firm-a',
            paidSinceLastLive: '8',
            remaining: '0',
            requestedSinceLastLive: '2',
            since: '2026-09-08',
            sinceOn: '2026-09-08',
            sortValues: {
                paidSinceLastLive: 8,
                remaining: 0,
                requestedSinceLastLive: 2,
                trigger: 10,
            },
            sourceText: '“firm total quote” https://example.test/b, 2026-09-02',
            trigger: '10',
        },
        {
            firm: 'Firm B',
            isVerified: false,
            key: 'firm-b',
            paidSinceLastLive: '1',
            remaining: 'Unverified',
            requestedSinceLastLive: '0',
            since: 'Always',
            sinceOn: null,
            sortValues: {
                paidSinceLastLive: 1,
                remaining: null,
                requestedSinceLastLive: 0,
                trigger: null,
            },
            sourceText: 'Not known',
            trigger: 'Unverified',
        },
    ],
    openFundedAccounts: 3,
    singleDayFacts: [
        {
            fetchedOn: '2026-09-03',
            firm: 'Firm A',
            key: 'plan-a-single-day',
            plan: 'Firm A 50K',
            quote: 'a synthetic firm quote',
            source: 'https://example.test/policy',
            text: '$10,000.00 profit in one day moves the account to live',
        },
    ],
    unlistedNote: '1 account is at a firm that does not say when you go live.',
    unmeasuredNote:
        'Firm C 50K also moves to live after $100,000.00 of payouts. That is not counted here.',
};

describe('PooledCapCard and LiveProximityCard', () => {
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

    function rowTexts(): string[] {
        return [...container.querySelectorAll(':scope tbody tr')].map((row) =>
            [...row.querySelectorAll('th, td')]
                .map((cell) => cell.textContent)
                .join('|'),
        );
    }

    it('shows each plan with its cap scope and says which firms are cap scope unverified', () => {
        act(() => {
            root.render(<PooledCapCard model={POOLED} />);
        });
        expect(rowTexts()).toEqual([
            'Firm A 50K|All plans together|4|5|0|0',
            'Firm B 100K|Not known|1|5|Unverified|4',
        ]);
        expect(infoText(container, 'Accounts allowed per firm')).toContain(
            POOLED.countingNote,
        );
        const list = container.querySelector(
            '[aria-label="Firms that do not say how they count"]',
        );
        expect(list?.textContent).toBe(
            'Firm B: not known how accounts are counted',
        );
        expect(infoText(container, 'Accounts allowed per firm')).toContain(
            POOLED.disclosure,
        );
    });

    it('says no plan is in use and lists no unverified firm when there are no rows', () => {
        act(() => {
            root.render(
                <PooledCapCard
                    model={{
                        ...POOLED,
                        rows: [],
                        unverifiedFirms: [],
                    }}
                />,
            );
        });
        expect(container.textContent).toContain('No funded accounts yet');
        expect(container.querySelector('table')).toBeNull();
        expect(
            container.querySelector(
                '[aria-label="Firms that do not say how they count"]',
            ),
        ).toBeNull();
    });

    it('shows the household disclosure when the model carries one', () => {
        act(() => {
            root.render(
                <PooledCapCard
                    model={{
                        ...POOLED,
                        householdNote: 'Firm A counts a household.',
                    }}
                />,
            );
        });
        expect(infoText(container, 'Accounts allowed per firm')).toContain(
            'Firm A counts a household.',
        );
    });

    it('shows a firm total, a per-account distance, the single-day quote and the unlisted note, never a number for an unverified firm', () => {
        act(() => {
            root.render(<LiveProximityCard model={PROXIMITY} />);
        });
        expect(rowTexts()).toEqual([
            'Firm A|8|2|2026-09-08|10|0|“firm total quote” https://example.test/b, 2026-09-02',
            'Firm B|1|0|Always|Unverified|Unverified|Not known',
            'Alpha|Firm A 50K|2|1|3|1|“per account quote” https://example.test/a, 2026-09-01',
        ]);
        const facts = container.querySelector(
            '[aria-label="Live after one good day"]',
        );
        expect(facts?.textContent).toContain(
            '$10,000.00 profit in one day moves the account to live',
        );
        expect(facts?.textContent).toContain('a synthetic firm quote');
        expect(facts?.textContent).toContain('https://example.test/policy');
        expect(facts?.textContent).toContain('3 Sep 2026');
        expect(infoText(container, 'Payouts until live')).toContain(
            PROXIMITY.unmeasuredNote ?? 'missing',
        );
        expect(infoText(container, 'Payouts until live')).toContain(
            PROXIMITY.disclosure,
        );
        expect(container.textContent).toContain(
            PROXIMITY.unlistedNote ?? 'missing',
        );
    });

    it('shows the requested payouts beside the paid ones, with no payouts left at the cap', () => {
        act(() => {
            root.render(<LiveProximityCard model={PROXIMITY} />);
        });
        const heads = [...container.querySelectorAll('th')].map(
            (cell) => cell.textContent,
        );
        expect(heads).toContain('Requested payouts');
        expect(rowTexts()[0]).toContain('|8|2|2026-09-08|10|0|');
    });

    it('says not checked, never zero paid or a distance, when the count is unknown', () => {
        act(() => {
            root.render(
                <LiveProximityCard
                    model={{
                        ...PROXIMITY,
                        accounts: [
                            {
                                account: 'Alpha',
                                key: 'alpha',
                                paidPayouts: 'Not checked',
                                plan: 'Firm A 50K',
                                remaining: 'Not checked',
                                requestedPayouts: 'Not checked',
                                sortValues: {
                                    paidPayouts: null,
                                    remaining: null,
                                    requestedPayouts: null,
                                    trigger: 3,
                                },
                                sourceText: 'a source',
                                trigger: '3',
                            },
                        ],
                        firms: [
                            {
                                firm: 'Firm A',
                                isVerified: true,
                                key: 'firm-a',
                                paidSinceLastLive: 'Not checked',
                                remaining: 'Not checked',
                                requestedSinceLastLive: 'Not checked',
                                since: 'Not checked',
                                sinceOn: null,
                                sortValues: {
                                    paidSinceLastLive: null,
                                    remaining: null,
                                    requestedSinceLastLive: null,
                                    trigger: 10,
                                },
                                sourceText: 'a source',
                                trigger: '10',
                            },
                        ],
                    }}
                />,
            );
        });
        expect(rowTexts()).toEqual([
            'Firm A|Not checked|Not checked|Not checked|10|Not checked|a source',
            'Alpha|Firm A 50K|Not checked|Not checked|3|Not checked|a source',
        ]);
    });

    it('says there is nothing to measure when no open funded account exists', () => {
        act(() => {
            root.render(
                <LiveProximityCard
                    model={{
                        accounts: [],
                        disclosure: PROXIMITY.disclosure,
                        firms: [],
                        openFundedAccounts: 0,
                        singleDayFacts: [],
                        unlistedNote: null,
                        unmeasuredNote: null,
                    }}
                />,
            );
        });
        expect(container.textContent).toContain('No funded accounts');
        expect(container.querySelector('table')).toBeNull();
    });

    it('shows the unlisted note and no nothing-to-show line when the only count trigger of the open funded accounts is unconfirmed', () => {
        act(() => {
            root.render(
                <LiveProximityCard
                    model={{
                        accounts: [],
                        disclosure: PROXIMITY.disclosure,
                        firms: [],
                        openFundedAccounts: 1,
                        singleDayFacts: [],
                        unlistedNote: PROXIMITY.unlistedNote,
                        unmeasuredNote: null,
                    }}
                />,
            );
        });
        expect(container.textContent).toContain(
            PROXIMITY.unlistedNote ?? 'missing',
        );
        expect(container.textContent).not.toContain(
            'Your firms have no fixed number of payouts',
        );
        expect(container.textContent).not.toContain('No funded accounts');
    });

    it('says no firm of the open funded accounts has a count to show, not that there is no account, when every trigger is of another kind', () => {
        act(() => {
            root.render(
                <LiveProximityCard
                    model={{
                        accounts: [],
                        disclosure: PROXIMITY.disclosure,
                        firms: [],
                        openFundedAccounts: 2,
                        singleDayFacts: [],
                        unlistedNote: null,
                        unmeasuredNote: null,
                    }}
                />,
            );
        });
        expect(container.textContent).not.toContain('No funded accounts');
        expect(container.textContent).toContain(
            'Your firms have no fixed number of payouts',
        );
    });
});

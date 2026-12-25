import { act } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import {
    type AccountValueColumns,
    AtRiskKind,
    EvPerAttemptKind,
    ExpectedPayoutsKind,
    type NextActionView,
    NextPayoutKind,
} from '~/app/[locale]/(dashboard)/profile/prop-calculator/accounts/_components/accountValueColumns';
import { type AccountRoom } from '~/app/[locale]/(dashboard)/profile/prop-calculator/accounts/_components/detail/accountRoom';
import {
    AccountStrip,
    NowCard,
} from '~/app/[locale]/(dashboard)/profile/prop-calculator/accounts/_components/detail/NowCard';
import { AlertActionTarget } from '~/app/[locale]/(dashboard)/profile/prop-calculator/accounts/_components/overview/alertAction';
import { type OverviewAlert } from '~/app/[locale]/(dashboard)/profile/prop-calculator/accounts/_components/overview/overviewModel';
import { AlertKind, AlertSeverity } from '~/lib/prop-accounts';
import { AccountAction } from '~/lib/prop-calculator/advisor';
import { routes } from '~/lib/site/routes';

const ROOM: AccountRoom = {
    asOf: '2026-12-23',
    balance: 49_640,
    cushion: 190,
    deducted: 0,
    isLimitFixed: false,
    limit: 49_450,
};

const NEAR_LIMIT: OverviewAlert = {
    action: {
        href: routes.propCalculator.accounts.review,
        target: AlertActionTarget.Balance,
    },
    disclosures: [],
    href: null,
    key: 'near',
    kind: AlertKind.NearFloor,
    kindLabel: 'Close to the limit',
    message: 'You have $190 left to the drawdown limit.',
    severity: AlertSeverity.Critical,
    subjectLabel: 'Topstep',
};

const TRADE: NextActionView = {
    action: AccountAction.Trade,
    reason: 'Because of your own limit.',
    text: 'Trade with a risk of $100',
};

const ENTER_BALANCE: NextActionView = {
    action: AccountAction.EnterSnapshot,
    reason: 'You had a payout after your last balance.',
    text: 'Enter today’s balance',
};

describe('the top of an account page', () => {
    let container: HTMLDivElement;
    let root: Root;
    const onEnterBalance = vi.fn();

    function render(action: NextActionView, urgent: null | OverviewAlert) {
        act(() => {
            root.render(
                <NowCard
                    action={action}
                    issues={[]}
                    onEnterBalance={onEnterBalance}
                    room={ROOM}
                    urgent={urgent}
                />,
            );
        });
    }

    beforeEach(() => {
        vi.stubGlobal('IS_REACT_ACT_ENVIRONMENT', true);
        onEnterBalance.mockClear();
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

    it('is an alert that names the money left when the account is close to its limit', () => {
        render(TRADE, NEAR_LIMIT);
        const alert = container.querySelector('[role="alert"]');
        expect(alert?.querySelector('h2')?.textContent).toBe(
            'Only $190 left before you lose this account',
        );
        expect(alert?.textContent).toContain('Trade with a risk of $100.');
    });

    it('is no alert when nothing is urgent, and says what to do next', () => {
        render(TRADE, null);
        expect(container.querySelector('[role="alert"]')).toBeNull();
        expect(container.textContent).toContain('Trade with a risk of $100');
        expect(container.querySelector('button')).toBeNull();
    });

    it('offers the balance form when a balance is needed', () => {
        render(ENTER_BALANCE, null);
        act(() => {
            container.querySelector('button')?.click();
        });
        expect(onEnterBalance).toHaveBeenCalledTimes(1);
    });

    it('says that a payout is already taken off the cushion', () => {
        act(() => {
            root.render(
                <AccountStrip
                    columns={undefined}
                    last={null}
                    room={{ ...ROOM, cushion: 3680, deducted: 2000 }}
                />,
            );
        });
        expect(container.textContent).toContain(
            'Cushion$3,680After your payout of $2,000',
        );
        expect(container.textContent).toContain('Can take a few minutes');
    });

    it('shows why the cushion is not known instead of leaving it out', () => {
        act(() => {
            root.render(
                <AccountStrip
                    columns={undefined}
                    last={null}
                    room={null}
                    roomGap="Enter a balance first"
                />,
            );
        });
        expect(container.textContent).toContain(
            'Cushion-Enter a balance first',
        );
    });

    describe('the cost of losing an eval', () => {
        const EVAL_COLUMNS: AccountValueColumns = {
            action: TRADE,
            atRisk: {
                amount: null,
                kind: AtRiskKind.AtLeast,
                note: null,
                text: 'At least $100',
            },
            evPerAttempt: {
                kind: EvPerAttemptKind.Unavailable,
                reason: 'New run',
            },
            expectedPayouts: {
                amount: '$700',
                creditFree: 700,
                kind: ExpectedPayoutsKind.Ready,
                margin: '$40',
                text: '$700',
            },
            nextPayout: {
                days: null,
                detail: null,
                headline: null,
                isSoon: false,
                kind: NextPayoutKind.NotFunded,
                note: null,
                payingShare: null,
                text: '',
            },
        };

        function renderStrip(
            atRisk: AccountValueColumns['atRisk'],
            hasLast: boolean,
        ) {
            act(() => {
                root.render(
                    <AccountStrip
                        columns={{ ...EVAL_COLUMNS, atRisk }}
                        last={
                            hasLast
                                ? {
                                      figures: {
                                          atRisk: {
                                              amount: '$450',
                                              kind: AtRiskKind.Exact,
                                              note: null,
                                              text: '$450',
                                          },
                                          expected: {
                                              amount: '$691',
                                              margin: '$44',
                                          },
                                          nextPayout: EVAL_COLUMNS.nextPayout,
                                      },
                                      savedAt: '2026-12-24T10:00:00.000Z',
                                      seconds: 60,
                                  }
                                : null
                        }
                        room={ROOM}
                    />,
                );
            });
        }

        it('says from when a kept amount is while the new one is still calculated', () => {
            renderStrip(EVAL_COLUMNS.atRisk, true);
            expect(container.textContent).toContain('$450From 24 Dec 2026');
            expect(container.textContent).not.toContain('New run');
            expect(container.textContent).toContain('$700± $40');
        });

        it.each([true, false])(
            'leaves the amount out when it cannot be calculated (kept figures: %s)',
            (hasLast) => {
                renderStrip(
                    {
                        amount: null,
                        kind: AtRiskKind.Unavailable,
                        note: null,
                        text: 'Not known',
                    },
                    hasLast,
                );
                expect(container.textContent).not.toContain('$450');
                expect(container.textContent).not.toContain(
                    'Cost if you lose it',
                );
            },
        );
    });

    it('says of every kept figure from when it is while the new ones are calculated', () => {
        act(() => {
            root.render(
                <AccountStrip
                    columns={undefined}
                    last={{
                        figures: {
                            atRisk: null,
                            expected: { amount: '$691', margin: '$44' },
                            nextPayout: {
                                days: 166,
                                detail: '29% chance.',
                                headline: 'About 166 days',
                                isSoon: false,
                                kind: NextPayoutKind.InDays,
                                note: null,
                                payingShare: 0.29,
                                text: '166 days',
                            },
                        },
                        savedAt: '2026-12-24T10:00:00.000Z',
                        seconds: 60,
                    }}
                    room={ROOM}
                />,
            );
        });
        const text = container.textContent;
        expect(text).toContain('About 166 days29% chance. From 24 Dec 2026');
        expect(text.match(/calculating again/gu)).toHaveLength(2);
    });
});

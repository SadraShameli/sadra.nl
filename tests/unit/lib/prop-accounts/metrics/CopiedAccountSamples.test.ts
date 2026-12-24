import { describe, expect, it } from 'vitest';

import {
    AccountEventKind,
    FeeKind,
    PayoutStatus,
} from '~/lib/prop-accounts/core';
import {
    firmReturns,
    fundedPayoutDistribution,
    payoutLag,
    payoutSizeStats,
    perAttemptNetCents,
    realizedAttemptEconomics,
    realizedOutcomes,
    replacementStats,
} from '~/lib/prop-accounts/metrics';

import {
    account,
    EVAL_PLAN,
    event,
    fee,
    INSTANT_PLAN,
    ledger,
    payout,
    purchased,
} from './ledgerFixtures';

const AS_OF = '2026-09-30';
const HORIZON_DAYS = 30;

function copiedPayouts() {
    const copy = { copyGroupId: 'group', purchasedOn: '2026-01-01' };
    const leader = account(INSTANT_PLAN, copy);
    const follower = account(INSTANT_PLAN, copy);
    const alone = account(INSTANT_PLAN, { purchasedOn: '2026-01-01' });
    const accounts = [leader, follower, alone];
    return ledger({
        accounts,
        events: accounts.map(purchased),
        fees: accounts.map((owner) =>
            fee(owner, FeeKind.EvalPurchase, 10_000, '2026-01-01'),
        ),
        payouts: [
            payout(leader, 20_000, { netCents: 20_000, paidOn: '2026-01-10' }),
            payout(follower, 40_000, {
                netCents: 40_000,
                paidOn: '2026-01-10',
            }),
            payout(alone, 90_000, { netCents: 90_000, paidOn: '2026-01-10' }),
        ],
    });
}

describe('copied accounts count as one sample in every average', () => {
    it('averages payout sizes over independent payouts and still counts every payout', () => {
        const stats = payoutSizeStats(copiedPayouts());

        expect(stats.count).toBe(3);
        expect(stats.mean).toMatchObject({ n: 2, value: 60_000 });
        expect(stats.byFirm[0]?.mean).toMatchObject({ n: 2, value: 60_000 });
        expect(stats.byStage[0]?.mean).toMatchObject({ n: 2, value: 60_000 });
        expect(stats.byAccountSize[0]?.mean).toMatchObject({
            n: 2,
            value: 60_000,
        });
        expect(stats.byBalance.noSnapshot.mean).toMatchObject({
            n: 2,
            value: 60_000,
        });
    });

    it('averages the value of a funded account and the payouts of an attempt', () => {
        const distribution = fundedPayoutDistribution(
            copiedPayouts(),
            AS_OF,
            HORIZON_DAYS,
        );
        const [economics] = realizedAttemptEconomics(
            copiedPayouts(),
            AS_OF,
            HORIZON_DAYS,
        ).perPlan;

        expect(distribution.perPlan[0]?.realizedFundedValue).toMatchObject({
            n: 2,
            value: 60_000,
        });
        expect(economics?.averagePayout).toMatchObject({ n: 2, value: 60_000 });
        expect(economics?.payoutsPerPaidFundedEstimate).toMatchObject({
            n: 2,
            value: 1,
        });
    });

    it('pairs the copies on the payouts that count, not on a denied or cancelled one', () => {
        const copy = { copyGroupId: 'group', purchasedOn: '2026-01-01' };
        const leader = account(INSTANT_PLAN, copy);
        const follower = account(INSTANT_PLAN, copy);
        const refused = (requestedOn: string, status: PayoutStatus) =>
            payout(leader, 50_000, {
                approvedOn: requestedOn,
                paidOn: null,
                requestedOn,
                status,
            });
        const paid = (
            owner: typeof leader,
            cents: number,
            requestedOn: string,
            paidOn: string,
        ) => payout(owner, cents, { netCents: cents, paidOn, requestedOn });
        const book = ledger({
            accounts: [leader, follower],
            events: [leader, follower].map(purchased),
            fees: [leader, follower].map((owner) =>
                fee(owner, FeeKind.EvalPurchase, 10_000, '2026-01-01'),
            ),
            payouts: [
                refused('2026-01-03', PayoutStatus.Denied),
                refused('2026-01-04', PayoutStatus.Cancelled),
                paid(leader, 90_000, '2026-01-10', '2026-01-12'),
                paid(follower, 90_000, '2026-01-10', '2026-01-12'),
                paid(follower, 10_000, '2026-01-20', '2026-01-30'),
            ],
        });

        expect(payoutSizeStats(book).mean).toMatchObject({
            n: 2,
            value: 50_000,
        });
        expect(
            realizedAttemptEconomics(book, AS_OF, HORIZON_DAYS).perPlan[0]
                ?.averagePayout,
        ).toMatchObject({ n: 2, value: 50_000 });
        expect(payoutLag(book).perFirm[0]?.requestToPaid).toMatchObject({
            n: 2,
            value: 6,
        });
    });

    it('pools the net of an attempt once per copy group', () => {
        expect(
            perAttemptNetCents(copiedPayouts(), AS_OF, HORIZON_DAYS),
        ).toEqual([20_000, 80_000]);
    });

    it('does not call a firm better on copies of one account', () => {
        const copy = { copyGroupId: 'group', purchasedOn: '2026-01-01' };
        const copies = Array.from({ length: 6 }, () =>
            account(INSTANT_PLAN, copy),
        );
        const others = Array.from({ length: 6 }, () => account(EVAL_PLAN));
        const accounts = [...copies, ...others];
        const verdictOf = (copyGroupId: null | string) =>
            firmReturns(
                ledger({
                    accounts: accounts.map((owner) =>
                        owner.copyGroupId === null
                            ? owner
                            : { ...owner, copyGroupId },
                    ),
                    events: accounts.map(purchased),
                    payouts: copies.map((owner, index) =>
                        payout(owner, 90_000 + index, {
                            netCents: 90_000 + index,
                        }),
                    ),
                }),
            ).firms.find((firm) => firm.payouts > 0)?.verdict;

        expect(verdictOf('group')).not.toBe(verdictOf(null));
    });

    it('averages the sessions to funded and the replacement lag', () => {
        const copy = { copyGroupId: 'group', purchasedOn: '2026-06-01' };
        const first = [
            account(EVAL_PLAN, copy),
            account(EVAL_PLAN, copy),
            account(EVAL_PLAN, { purchasedOn: '2026-06-01' }),
        ];
        const next = first.map((owner, index) =>
            account(EVAL_PLAN, {
                copyGroupId: index < 2 ? 'next' : null,
                purchasedOn: index < 2 ? '2026-06-22' : '2026-06-24',
                replacesAccountId: owner.id,
            }),
        );
        const passedOn = ['2026-06-02', '2026-06-04', '2026-06-08'];
        const book = ledger({
            accounts: [...first, ...next],
            events: [
                ...[...first, ...next].map(purchased),
                ...first.flatMap((owner, index) => [
                    event(
                        owner,
                        AccountEventKind.EvalPassed,
                        passedOn[index] ?? '',
                    ),
                    event(owner, AccountEventKind.Busted, '2026-06-19'),
                ]),
            ],
        });
        const [outcomes] = realizedOutcomes(book).perPlan;
        const [replacements] = replacementStats(book).perPlan;

        expect(outcomes?.sessionsToFunded).toMatchObject({ n: 2, value: 4.5 });
        expect(replacements?.lagSessions).toMatchObject({ n: 2, value: 1 });
        expect(replacements?.lagSamples).toBe(2);
    });
});

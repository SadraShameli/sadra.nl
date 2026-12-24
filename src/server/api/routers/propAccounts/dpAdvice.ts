import 'server-only';
import { z } from 'zod';

import {
    compareText,
    payoutDebitedOn,
    type PayoutDebitFields,
    payoutsDebitedBetween,
} from '~/lib/prop-accounts/core';
import {
    type DpAdviceRecord,
    DpAdviceRepo,
    ownerIsoDate,
    PropAccountRepo,
    withPlanRulesChanged,
} from '~/lib/prop-accounts/server';
import { dpAdviceStaleness } from '~/lib/prop-calculator/advisor';
import { payoutDebitDayOf } from '~/lib/prop-calculator/firms';
import { accountIdSchema } from '~/lib/schemas/propAccounts';
import { propDpAdviceOutputSchema } from '~/lib/schemas/propRecordOutputs';
import { createTRPCRouter } from '~/server/api/trpc';
import {
    type PropAccountSnapshotRow,
    type PropPayoutRow,
} from '~/server/db/schemas/prop';

import { propProcedure } from './mutationGuard';

const UNKNOWN_CURRENT_VALUE = '';

type AccountWithFingerprint = Awaited<
    ReturnType<typeof withPlanRulesChanged>
>[number];

type StalenessPayoutRow = PayoutDebitFields &
    Pick<PropPayoutRow, 'accountId' | 'updatedAt'>;

export const propDpAdviceRouter = createTRPCRouter({
    latestForAll: propProcedure
        .output(z.array(propDpAdviceOutputSchema))
        .query(async ({ ctx }) => {
            const records = await new DpAdviceRepo(
                ctx.db,
                ctx.userId,
            ).latestPerAccount();
            if (records.length === 0) return [];
            const repo = new PropAccountRepo(ctx.db, ctx.userId);
            const [accounts, payouts, snapshots] = await Promise.all([
                repo.listAccounts({ includeArchived: true }),
                repo.listPayouts(),
                repo.latestSnapshots(),
            ]);
            return withStaleness(
                records,
                snapshots,
                payouts,
                await withPlanRulesChanged(accounts),
            );
        }),

    listForAccount: propProcedure
        .input(accountIdSchema)
        .output(z.array(propDpAdviceOutputSchema))
        .query(async ({ ctx, input }) => {
            const repo = new PropAccountRepo(ctx.db, ctx.userId);
            const account = await repo.loadListedAccountOrThrow(input.id);
            const records = await new DpAdviceRepo(
                ctx.db,
                ctx.userId,
            ).listForAccount(account.id);
            return records.length === 0
                ? []
                : withStaleness(
                      records,
                      await repo.latestSnapshots(),
                      await repo.listPayouts(account.id),
                      await withPlanRulesChanged([account]),
                  );
        }),
});

function hasPayoutSinceSolve(
    record: Pick<DpAdviceRecord, 'accountId' | 'solvedAt'>,
    snapshotAsOf: string | undefined,
    payouts: readonly StalenessPayoutRow[],
    firmId: null | string,
): boolean {
    if (snapshotAsOf === undefined) return false;
    const debitDay = payoutDebitDayOf(firmId);
    const solvedAt = new Date(record.solvedAt);
    const solvedOn = ownerIsoDate(solvedAt);
    return payoutsDebitedBetween(
        payouts.filter((payout) => payout.accountId === record.accountId),
        snapshotAsOf,
        ownerIsoDate(new Date()),
        debitDay,
    ).some(
        (payout) =>
            payout.updatedAt > solvedAt ||
            compareText(payoutDebitedOn(payout, debitDay) ?? '', solvedOn) > 0,
    );
}

function withStaleness(
    records: readonly DpAdviceRecord[],
    latestSnapshots: readonly Pick<
        PropAccountSnapshotRow,
        'accountId' | 'asOf' | 'id'
    >[],
    payouts: readonly StalenessPayoutRow[],
    accounts: readonly Pick<
        AccountWithFingerprint,
        'currentPlanRulesFingerprint' | 'firmId' | 'id'
    >[],
) {
    const snapshotIds = new Map(
        latestSnapshots.map((snapshot) => [snapshot.accountId, snapshot.id]),
    );
    const snapshotDates = new Map(
        latestSnapshots.map((snapshot) => [snapshot.accountId, snapshot.asOf]),
    );
    const firmIds = new Map(
        accounts.map((account) => [account.id, account.firmId]),
    );
    const fingerprints = new Map(
        accounts.map((account) => [
            account.id,
            account.currentPlanRulesFingerprint,
        ]),
    );
    return records.map((record) => ({
        ...record,
        staleness: [
            ...dpAdviceStaleness(record, {
                currentPlanRulesFingerprint:
                    fingerprints.get(record.accountId) ?? UNKNOWN_CURRENT_VALUE,
                hasNewerPayout: hasPayoutSinceSolve(
                    record,
                    snapshotDates.get(record.accountId),
                    payouts,
                    firmIds.get(record.accountId) ?? null,
                ),
                latestSnapshotId:
                    snapshotIds.get(record.accountId) ?? UNKNOWN_CURRENT_VALUE,
            }),
        ],
    }));
}

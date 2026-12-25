import {
    AccountEventKind,
    type AccountStage,
    accountStageOn,
    compareText,
    latestEventOn,
    type PlanLifecycleFacts,
    type UsdCents,
    usdCentsToDollars,
} from '~/lib/prop-accounts';
import { type Dollars } from '~/lib/prop-calculator';

export interface BalancePoint {
    readonly asOf: string;
    readonly balance: Dollars;
    readonly id: string;
    readonly isInStage: boolean;
    readonly limit: null | number;
}

export interface PointEvent {
    readonly kind: AccountEventKind;
    readonly occurredOn: string;
}

export interface PointSnapshot {
    readonly asOf: string;
    readonly balanceCents: UsdCents;
    readonly createdAt: Date;
    readonly id: string;
}

interface StagedAccount {
    readonly fundedOn: null | string;
    readonly purchasedOn: string;
    readonly stage: AccountStage;
}

export function balancePointsOf<Snapshot extends PointSnapshot>({
    account,
    cushionAt,
    events,
    facts,
    snapshots,
}: {
    readonly account: StagedAccount;
    readonly cushionAt: (snapshot: Snapshot) => null | number;
    readonly events: readonly PointEvent[];
    readonly facts: null | Pick<PlanLifecycleFacts, 'isInstantFunded'>;
    readonly snapshots: readonly Snapshot[];
}): readonly BalancePoint[] {
    const stageStarts = {
        evalPassedOn: latestEventOn(events, AccountEventKind.EvalPassed),
        movedLiveOn: latestEventOn(events, AccountEventKind.MovedLive),
    };
    return snapshots.toSorted(compareSnapshots).map((snapshot) => {
        const balance = usdCentsToDollars(snapshot.balanceCents);
        const cushion = cushionAt(snapshot);
        return {
            asOf: snapshot.asOf,
            balance,
            id: snapshot.id,
            isInStage:
                facts === null ||
                accountStageOn(account, facts, stageStarts, snapshot.asOf) ===
                    account.stage,
            limit: cushion === null ? null : balance - cushion,
        };
    });
}

function compareSnapshots(left: PointSnapshot, right: PointSnapshot): number {
    return (
        compareText(left.asOf, right.asOf) ||
        left.createdAt.getTime() - right.createdAt.getTime() ||
        compareText(left.id, right.id)
    );
}

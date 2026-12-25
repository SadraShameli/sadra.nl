import { AccountEventKind } from './AccountEventKind';
import { type PlanLifecycleFacts } from './AccountLifecycle';
import {
    accountStageOn,
    type KindDatedEvent,
    latestEventOn,
    type StagedAccount,
} from './AccountStageOnDate';
import { compareText } from './IsoDate';

export interface DatedBalance {
    readonly asOf: string;
    readonly createdAt: Date | null;
}

export interface RecordedEvent extends KindDatedEvent {
    readonly createdAt: Date;
}

const RESTARTING_EVENTS: ReadonlySet<AccountEventKind> = new Set([
    AccountEventKind.EvalPassed,
    AccountEventKind.FundedReset,
    AccountEventKind.MovedLive,
]);

const LOSS_ENDING_EVENTS: ReadonlySet<AccountEventKind> = new Set([
    AccountEventKind.BustReversed,
    AccountEventKind.FundedReset,
    AccountEventKind.Reopened,
]);

export function hasRestartedAfter(
    account: StagedAccount,
    facts: null | Pick<PlanLifecycleFacts, 'isInstantFunded'>,
    events: readonly RecordedEvent[],
    balance: DatedBalance,
): boolean {
    return (
        restartsOf(events).some((event) => isEventAfter(event, balance)) ||
        (facts !== null &&
            accountStageOn(
                account,
                facts,
                {
                    evalPassedOn: latestEventOn(
                        events,
                        AccountEventKind.EvalPassed,
                    ),
                    movedLiveOn: latestEventOn(
                        events,
                        AccountEventKind.MovedLive,
                    ),
                },
                balance.asOf,
            ) !== account.stage)
    );
}

function compareRecorded(left: RecordedEvent, right: RecordedEvent): number {
    return (
        compareText(left.occurredOn, right.occurredOn) ||
        left.createdAt.getTime() - right.createdAt.getTime()
    );
}

function isEventAfter(event: RecordedEvent, balance: DatedBalance): boolean {
    const order = compareText(event.occurredOn, balance.asOf);
    return order === 0
        ? balance.createdAt !== null && event.createdAt > balance.createdAt
        : order > 0;
}

function restartsOf(
    events: readonly RecordedEvent[],
): readonly RecordedEvent[] {
    const restarts: RecordedEvent[] = [];
    let isLost = false;
    for (const event of events.toSorted(compareRecorded)) {
        if (
            RESTARTING_EVENTS.has(event.kind) ||
            (isLost && event.kind === AccountEventKind.Reopened)
        ) {
            restarts.push(event);
        }
        if (event.kind === AccountEventKind.Busted) {
            isLost = true;
        } else if (LOSS_ENDING_EVENTS.has(event.kind)) {
            isLost = false;
        }
    }
    return restarts;
}

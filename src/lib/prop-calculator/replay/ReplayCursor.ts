import { isTurned, turnedToStop } from './EdgeCut';
import { type ReplayCalendar } from './ReplayCalendar';
import { type ReplayDiary } from './ReplayDiary';
import { type ReplayTally } from './ReplayTally';
import { type SessionTrade } from './SessionTrades';

export interface OpenPosition {
    readonly atRisk: number;
    readonly bestPnL: number;
    readonly exitDay: number;
    readonly exitTime: number;
    readonly pnl: number;
    readonly risk: number;
    readonly worstPnL: number;
}

export interface ReplayCursorInit {
    readonly calendar: Pick<ReplayCalendar, 'sourceDayAt'>;
    readonly commissionPerContract: number;
    readonly diary: null | ReplayDiary;
    readonly giveUpBelowRoom: number;
    readonly roundsUpToOneContract: boolean;
    readonly seed: number;
    readonly sessions: readonly (readonly SessionTrade[])[];
    readonly startDay: number;
    readonly tally: ReplayTally;
    readonly trial: number;
}

export class ReplayCursor {
    private isWindingDown = false;

    private nextDay: number;

    private sourceDayNow = 0;

    readonly commissionPerContract: number;

    readonly diary: null | ReplayDiary;

    readonly giveUpBelowRoom: number;

    isGivenUp = false;

    readonly lostOn: number[] = [];

    open: OpenPosition[] = [];

    readonly roundsUpToOneContract: boolean;

    readonly tally: ReplayTally;

    constructor(private readonly init: ReplayCursorInit) {
        this.nextDay = init.startDay;
        this.commissionPerContract = init.commissionPerContract;
        this.diary = init.diary;
        this.giveUpBelowRoom = init.giveUpBelowRoom;
        this.roundsUpToOneContract = init.roundsUpToOneContract;
        this.tally = init.tally;
    }

    get day(): number {
        return this.nextDay - 1;
    }

    get sourceDay(): number {
        return this.sourceDayNow;
    }

    get takesEntries(): boolean {
        return !this.isWindingDown;
    }

    isClearToSettle(shouldSettle: boolean): boolean {
        this.isWindingDown = shouldSettle && this.open.length > 0;
        return !this.isWindingDown;
    }

    loseAccount(): void {
        this.lostOn.push(this.day);
        this.startAccount();
    }

    nextSession(): readonly SessionTrade[] {
        const sourceDay = this.init.calendar.sourceDayAt(this.nextDay);
        this.sourceDayNow = sourceDay;
        this.nextDay += 1;
        const { seed, sessions, trial } = this.init;
        return (sessions[sourceDay] ?? []).map((trade) =>
            trade.turn !== undefined && isTurned(trade.turn, seed, trial)
                ? turnedToStop(trade)
                : trade,
        );
    }

    startAccount(): void {
        this.open = [];
        this.isWindingDown = false;
    }
}

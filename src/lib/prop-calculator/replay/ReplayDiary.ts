import { type SignalOutcome } from './ReplayTally';

export interface DiaryDay {
    readonly balance: number;
    readonly closed: readonly number[];
    readonly floor: number;
    readonly qualifyingDays: number;
    readonly signals: readonly DiarySignal[];
    readonly sourceDay: number;
}

export interface DiaryPayout {
    readonly balance: number;
    readonly day: number;
    readonly debited: number;
    readonly floor: number;
    readonly received: number;
}

export interface DiarySignal {
    readonly entryTime: number;
    readonly oneContractRisk: null | number;
    readonly outcome: SignalOutcome;
    readonly risk: number;
    readonly room: number;
    readonly stopPoints: null | number;
    readonly strategy: string;
}

export class ReplayDiary {
    private closed: number[] = [];

    private readonly followed: DiaryDay[] = [];

    private readonly paid: DiaryPayout[] = [];

    private signals: DiarySignal[] = [];

    get days(): readonly DiaryDay[] {
        return this.followed;
    }

    get payouts(): readonly DiaryPayout[] {
        return this.paid;
    }

    addClosed(pnl: number): void {
        this.closed.push(pnl);
    }

    addPayout(payout: Omit<DiaryPayout, 'day'>): void {
        this.paid.push({ ...payout, day: this.followed.length });
    }

    addSignal(signal: DiarySignal): void {
        this.signals.push(signal);
    }

    endDay(day: Omit<DiaryDay, 'closed' | 'signals'>): void {
        this.followed.push({
            ...day,
            closed: this.closed,
            signals: this.signals,
        });
        this.closed = [];
        this.signals = [];
    }
}

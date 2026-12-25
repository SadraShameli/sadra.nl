export class AttemptRecord {
    private lossesValue = 0;

    private netRValue = 0;

    private winsValue = 0;

    readonly dayCloseFalls: number[] = [0];

    get losses(): number {
        return this.lossesValue;
    }

    get netR(): number {
        return this.netRValue;
    }

    get trades(): number {
        return this.winsValue + this.lossesValue;
    }

    get wins(): number {
        return this.winsValue;
    }

    recordTrade(isWon: boolean, pnl: number, risk: number): void {
        if (isWon) this.winsValue += 1;
        else this.lossesValue += 1;
        if (risk > 0) this.netRValue += pnl / risk;
    }
}

export class DrawdownTracker {
    private peak: number;

    constructor(
        startingBalance: number,
        private readonly totals: TradeTotals,
    ) {
        this.peak = startingBalance;
    }

    fallAt(balance: number): number {
        return Math.min(0, balance - this.peak);
    }

    recordBalance(balance: number): void {
        if (balance > this.peak) this.peak = balance;
        this.totals.advanceMaxDrawdown(this.peak - balance);
    }

    recordWithdrawal(amount: number): void {
        this.peak -= amount;
    }

    restart(balance: number): void {
        this.peak = balance;
    }
}

export class LossStreak {
    private current = 0;

    constructor(private readonly totals: TradeTotals) {}

    recordLoss(): void {
        this.current += 1;
        this.totals.advanceMaxLosingStreak(this.current);
    }

    recordWin(): void {
        this.current = 0;
    }
}

export class PhaseStats {
    private tradesInPhase = 0;

    constructor(
        readonly totals: TradeTotals,
        readonly streak: LossStreak,
        private readonly drawdown: DrawdownTracker,
        readonly attempt: AttemptRecord = new AttemptRecord(),
    ) {}

    get tradesTaken(): number {
        return this.tradesInPhase;
    }

    recordDayClose(balance: number): void {
        this.attempt.dayCloseFalls.push(this.drawdown.fallAt(balance));
    }

    recordTrade(
        isWon: boolean,
        pnl: number,
        balance: number,
        risk: number,
    ): void {
        this.tradesInPhase += 1;
        this.attempt.recordTrade(isWon, pnl, risk);
        if (isWon) {
            this.totals.recordWin(pnl, risk);
            this.streak.recordWin();
        } else {
            this.totals.recordLoss(pnl, risk);
            this.streak.recordLoss();
        }
        this.drawdown.recordBalance(balance);
    }

    recordWithdrawal(amount: number): void {
        this.drawdown.recordWithdrawal(amount);
    }

    restartDrawdown(balance: number): void {
        this.drawdown.restart(balance);
    }
}

export class TradeTotals {
    private grossLossesValue = 0;

    private grossWinsValue = 0;

    private maxDrawdownValue = 0;

    private maxLosingStreakValue = 0;

    private riskedValue = 0;

    private tradesTakenValue = 0;

    get grossLosses(): number {
        return this.grossLossesValue;
    }

    get grossWins(): number {
        return this.grossWinsValue;
    }

    get maxDrawdown(): number {
        return this.maxDrawdownValue;
    }

    get maxLosingStreak(): number {
        return this.maxLosingStreakValue;
    }

    get risked(): number {
        return this.riskedValue;
    }

    get tradesTaken(): number {
        return this.tradesTakenValue;
    }

    advanceMaxDrawdown(candidate: number): void {
        if (candidate > this.maxDrawdownValue) {
            this.maxDrawdownValue = candidate;
        }
    }

    advanceMaxLosingStreak(candidate: number): void {
        if (candidate > this.maxLosingStreakValue) {
            this.maxLosingStreakValue = candidate;
        }
    }

    recordLoss(pnl: number, risk: number): void {
        this.tradesTakenValue += 1;
        this.riskedValue += risk;
        this.grossLossesValue += -pnl;
    }

    recordWin(pnl: number, risk: number): void {
        this.tradesTakenValue += 1;
        this.riskedValue += risk;
        this.grossWinsValue += pnl;
    }
}

export function newPhaseStats(
    startingBalance: number,
    totals: TradeTotals,
    streak: LossStreak,
    attempt?: AttemptRecord,
): PhaseStats {
    return new PhaseStats(
        totals,
        streak,
        new DrawdownTracker(startingBalance, totals),
        attempt,
    );
}
